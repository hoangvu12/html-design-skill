#!/usr/bin/env node
/**
 * Generates a standalone HTML page with Gemini via Antigravity / Code Assist.
 *
 *   node scripts/generate.mjs "pricing page for a developer tool"
 *   node scripts/generate.mjs --intent iterate --in page.html "make the CTA green"
 *   node scripts/generate.mjs --intent remix  --in ref.html  "turn this into a docs site"
 *   node scripts/generate.mjs --image shot.png "rebuild this screenshot"
 */

import { readFile, writeFile } from "node:fs/promises";
import { basename, extname, resolve } from "node:path";
import { resolveModel, generate } from "./lib/antigravity.mjs";
import {
  buildSystemInstruction,
  buildDesignSystemBlock,
  extractHtml,
  ICON_LIBRARIES,
  INTENTS,
} from "./lib/prompt.mjs";
import {
  GROUPS,
  POLISH,
  SECTIONS,
  resolveOption,
  formatCatalogue,
} from "./lib/tokens.mjs";

// ---------------------------------------------------------------------------
// Args
// ---------------------------------------------------------------------------

const HELP = `
Generate a standalone HTML page with Gemini.

Usage:
  node scripts/generate.mjs [options] "<prompt>"

Options:
  --intent <${INTENTS.join("|")}>   default: create (auto-switches to iterate with --in)
  --in <file>       existing HTML to iterate on or remix from
  --out <file>      output path (default: design.html, or --in for iterate)
  --model <id>      model to use (default: best available; see models.mjs)
  --icons <key>     ${Object.keys(ICON_LIBRARIES).join(", ")} (default: lucide)
  --design <file>   DESIGN.md design system to use as prompt context
  --image <file|url> reference screenshot (png/jpg/webp/gif), repeatable
  --temperature <n> default 1
  --stdout          print HTML instead of writing a file
  -h, --help

Design tokens (all optional; combine freely with --design):
  --fonts --palette --spacing --radius --elevation --motion --style <value>
  --polish <a,b,c>    stacking add-ons
  --sections <a,b,c>  content requirements (order is not page order)
  --list-tokens       print every value these accept
`.trim();

const argv = process.argv.slice(2);
if (!argv.length || argv.includes("-h") || argv.includes("--help")) {
  console.log(HELP);
  process.exit(argv.length ? 0 : 1);
}
if (argv.includes("--list-tokens")) {
  console.log(formatCatalogue());
  process.exit(0);
}

const opts = { images: [], tokens: {}, polish: [], sections: [] };
const positional = [];

/** Accepts both `--polish a,b` and repeated `--polish a --polish b`. */
const splitList = (v) =>
  v
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  const val = () => {
    const v = argv[++i];
    if (v === undefined) {
      console.error(`Missing value for ${a}`);
      process.exit(1);
    }
    return v;
  };
  if (a === "--intent") opts.intent = val();
  else if (a === "--in") opts.in = val();
  else if (a === "--out") opts.out = val();
  else if (a === "--model") opts.model = val();
  else if (a === "--icons") opts.icons = val();
  else if (a === "--design") opts.design = val();
  else if (a === "--image") opts.images.push(val());
  else if (a === "--temperature") opts.temperature = Number(val());
  else if (a === "--stdout") opts.stdout = true;
  // Token groups share one shape, so resolve them generically rather than
  // repeating a branch per flag.
  else if (a.startsWith("--") && GROUPS[a.slice(2)]) opts.tokens[a.slice(2)] = val();
  else if (a === "--polish") opts.polish.push(...splitList(val()));
  else if (a === "--sections") opts.sections.push(...splitList(val()));
  else if (a.startsWith("--")) {
    console.error(`Unknown option: ${a}`);
    process.exit(1);
  } else positional.push(a);
}

const prompt = positional.join(" ").trim();
if (!prompt) {
  console.error("A prompt is required.\n");
  console.log(HELP);
  process.exit(1);
}

// Editing an existing file almost always means "iterate" — defaulting to
// create here is exactly what causes a one-line request to trigger a redesign.
// An image with no existing file is almost always a reconstruction, and
// create's "be creative with layouts" pull actively fights fidelity there.
const intent =
  opts.intent ||
  (opts.in ? "iterate" : opts.images.length ? "recreate" : "create");
if (!INTENTS.includes(intent)) {
  console.error(`Unknown intent "${intent}". Expected: ${INTENTS.join(", ")}`);
  process.exit(1);
}
// iterate/remix work from an existing file; recreate can work from either a
// file or a reference image.
if ((intent === "iterate" || intent === "remix") && !opts.in) {
  console.error(`--intent ${intent} needs --in <file> to work from.`);
  process.exit(1);
}
if (intent === "recreate" && !opts.in && !opts.images.length) {
  console.error(`--intent recreate needs --in <file> or --image <file|url>.`);
  process.exit(1);
}
if (opts.icons && !ICON_LIBRARIES[opts.icons]) {
  console.error(
    `Unknown icon set "${opts.icons}". Options: ${Object.keys(ICON_LIBRARIES).join(", ")}`,
  );
  process.exit(1);
}

// Overwriting the input is intended for iterate, but only when the user didn't
// name a different output.
const outPath = opts.out || opts.in || "design.html";

// ---------------------------------------------------------------------------
// Build request parts
// ---------------------------------------------------------------------------

const MIME = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

// Inline data rides in the request body, so this is bounded by the request
// limit rather than by disk. Warn well before the model starts rejecting them.
const MAX_IMAGE_BYTES = 7 * 1024 * 1024;

/** Loads an image from a local path or an http(s) URL. */
async function loadImage(ref) {
  if (/^https?:\/\//i.test(ref)) {
    const res = await fetch(ref);
    if (!res.ok) {
      throw new Error(`fetch failed (${res.status} ${res.statusText})`);
    }
    // Trust Content-Type over the URL, since CDN links often carry query
    // strings or no extension at all.
    const ct = (res.headers.get("content-type") || "").split(";")[0].trim();
    const buf = Buffer.from(await res.arrayBuffer());
    const mimeType = Object.values(MIME).includes(ct)
      ? ct
      : MIME[extname(new URL(ref).pathname).toLowerCase()];
    if (!mimeType) {
      throw new Error(`unsupported content-type "${ct || "unknown"}"`);
    }
    return { mimeType, buf };
  }
  const mimeType = MIME[extname(ref).toLowerCase()];
  if (!mimeType) throw new Error(`unsupported image type`);
  return { mimeType, buf: await readFile(ref) };
}

const parts = [];

// Images first so the model has visual context before the instruction.
for (const img of opts.images) {
  let loaded;
  try {
    loaded = await loadImage(img);
  } catch (e) {
    console.error(`Could not load image ${img}: ${e.message}`);
    process.exit(1);
  }
  if (loaded.buf.length > MAX_IMAGE_BYTES) {
    console.error(
      `Image ${img} is ${(loaded.buf.length / 1e6).toFixed(1)}MB — too large to inline. Resize it below ${MAX_IMAGE_BYTES / 1e6}MB.`,
    );
    process.exit(1);
  }
  console.error(
    `Image:  ${img} (${loaded.mimeType}, ${Math.round(loaded.buf.length / 1024)}KB)`,
  );
  parts.push({
    inlineData: { mimeType: loaded.mimeType, data: loaded.buf.toString("base64") },
  });
}

if (opts.in) {
  const existing = await readFile(opts.in, "utf8").catch((e) => {
    console.error(`Could not read ${opts.in}: ${e.message}`);
    process.exit(1);
  });
  const label =
    intent === "remix"
      ? "Adapt from this existing page:"
      : intent === "recreate"
        ? "Reproduce this source page faithfully:"
        : "Here is the current page. Modify it based on the request below:";
  parts.push({ text: `${label}\n\n\`\`\`html\n${existing}\n\`\`\`` });
}

parts.push({ text: prompt });

// ---------------------------------------------------------------------------
// Generate
// ---------------------------------------------------------------------------

let designMarkdown = null;
if (opts.design) {
  designMarkdown = await readFile(opts.design, "utf8").catch((e) => {
    console.error(`Could not read design system ${opts.design}: ${e.message}`);
    process.exit(1);
  });
}

// Resolve token selections up front so a typo fails before we spend a request.
const selections = {};
const chosen = [];
try {
  for (const [group, value] of Object.entries(opts.tokens)) {
    selections[group] = resolveOption(group, value);
    chosen.push(`${group}=${value}`);
  }
} catch (e) {
  console.error(e.message);
  process.exit(1);
}

const polish = [];
for (const id of opts.polish) {
  if (!POLISH.options[id]) {
    console.error(
      `Unknown --polish value "${id}". Options: ${Object.keys(POLISH.options).join(", ")}`,
    );
    process.exit(1);
  }
  polish.push(POLISH.options[id]);
}

const sections = [];
for (const id of opts.sections) {
  if (!SECTIONS[id]) {
    console.error(
      `Unknown --sections value "${id}". Options: ${Object.keys(SECTIONS).join(", ")}`,
    );
    process.exit(1);
  }
  sections.push({ id, description: SECTIONS[id] });
}

const designSystemBlock = buildDesignSystemBlock({
  selections,
  polish,
  sections,
  designMarkdown,
  markdownName: opts.design ? basename(opts.design) : "DESIGN.md",
});

try {
  const model = await resolveModel(opts.model);
  console.error(`Model:  ${model}`);
  console.error(`Intent: ${intent}`);
  if (designMarkdown) console.error(`Design: ${opts.design}`);
  if (chosen.length) console.error(`Tokens: ${chosen.join(" ")}`);
  if (polish.length) console.error(`Polish: ${opts.polish.join(", ")}`);
  if (sections.length) console.error(`Sections: ${opts.sections.join(", ")}`);

  const text = await generate({
    model,
    systemInstruction: buildSystemInstruction(
      intent,
      opts.icons || "lucide",
      designSystemBlock,
    ),
    parts,
    temperature: Number.isFinite(opts.temperature) ? opts.temperature : 1,
  });

  const html = extractHtml(text);
  if (!html) {
    console.error("No HTML found in the model response. Raw output:\n");
    console.error(text.slice(0, 1000));
    process.exit(1);
  }

  if (opts.stdout) {
    process.stdout.write(html);
  } else {
    await writeFile(outPath, html, "utf8");
    console.error(`Wrote ${resolve(outPath)}`);
  }
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
