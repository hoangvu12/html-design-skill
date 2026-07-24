/**
 * Design instruction composition.
 *
 * Note this keeps the "single code block" framing that SKILL.md deliberately
 * drops. That isn't an inconsistency: SKILL.md targets an agent with file
 * tools, which should call Write; here we're driving a raw chat model over
 * generateContent, so a fenced block is exactly the contract we want, and
 * extractHtml() below parses it back out.
 */

import { GROUPS, POLISH } from "./tokens.mjs";

export const ICON_LIBRARIES = {
  lucide: {
    name: "Lucide",
    scriptTag:
      '<script src="https://unpkg.com/lucide@latest/dist/umd/lucide.min.js"></script>',
    initScript: "<script>lucide.createIcons();</script>",
    usage: "Use lucide icons, 1.5 strokewidth",
  },
  "solar": {
    name: "Iconify Solar",
    scriptTag:
      '<script src="https://code.iconify.design/3/3.1.1/iconify.min.js"></script>',
    initScript: null,
    usage:
      'Use Iconify Solar Linear icons, 1.5 strokewidth: <iconify-icon icon="solar:icon-name-linear"></iconify-icon> instead of full SVG code',
  },
  "phosphor": {
    name: "Iconify Phosphor",
    scriptTag:
      '<script src="https://code.iconify.design/3/3.1.1/iconify.min.js"></script>',
    initScript: null,
    usage:
      'Use Iconify Phosphor icons: <iconify-icon icon="ph:icon-name"></iconify-icon> instead of full SVG code',
  },
  "tabler": {
    name: "Iconify Tabler",
    scriptTag:
      '<script src="https://code.iconify.design/3/3.1.1/iconify.min.js"></script>',
    initScript: null,
    usage:
      'Use Iconify Tabler icons: <iconify-icon icon="tabler:icon-name"></iconify-icon> instead of full SVG code',
  },
  "heroicons": {
    name: "Iconify Heroicons",
    scriptTag:
      '<script src="https://code.iconify.design/3/3.1.1/iconify.min.js"></script>',
    initScript: null,
    usage:
      'Use Iconify Heroicons: <iconify-icon icon="heroicons:icon-name"></iconify-icon> instead of full SVG code',
  },
  fontawesome: {
    name: "Font Awesome",
    scriptTag:
      '<script src="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/js/all.min.js"></script>',
    initScript: null,
    usage: 'Use Font Awesome: <i class="fa-solid fa-icon-name"></i>',
  },
  bootstrap: {
    name: "Bootstrap Icons",
    scriptTag:
      '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">',
    initScript: null,
    usage: 'Use Bootstrap Icons: <i class="bi bi-icon-name"></i>',
  },
};

const TAILWIND_CDN = '<script src="https://cdn.tailwindcss.com"></script>';

function base(iconKey) {
  const lib = ICON_LIBRARIES[iconKey] || ICON_LIBRARIES.lucide;
  return (
    // --- Output contract -------------------------------------------------
    `Only code in HTML/Tailwind in a single code block. Any CSS styles should be in the style attribute. ` +
    `Start with a response, then code and finish with a response. Always include the html, head and body tags. ` +
    `Avoid setting tailwind config or css classes, use tailwind directly in html tags. ` +
    `Don't put tailwind classes in the html tag, put them in the body tags ` +
    `(except scroll-smooth and dark, which must sit on the html tag to work). ` +
    `${lib.usage}. Make it responsive.` +
    // --- Visual direction ------------------------------------------------
    `\n\nUnless style is specified by user, work at the craft level of Linear, Stripe, Vercel, Tailwind UI ` +
    `(IMPORTANT: don't mention these names). Use subtle contrast: off-black text rather than pure black, ` +
    `muted borders, generous whitespace. Checkboxes, sliders, dropdowns, toggles should be custom ` +
    `(don't add, only include if part of the UI).` +
    // --- Typography ------------------------------------------------------
    `\n\nBe extremely accurate with fonts. For font weight, use one level thinner: for example, Bold should be ` +
    `Semibold. Titles above 20px should use tracking-tight. Important: do not use px or em values for font sizes — ` +
    `use the Tailwind scale, never text-[13px]. Minimum font size should be xs. ` +
    `Target this scale: display text-5xl, headings text-3xl, subheadings text-2xl, body text-base, ` +
    `small text-sm, captions text-xs. When no font is specified, prefer Inter, Geist, Plus Jakarta Sans, ` +
    `or Manrope from Google Fonts, and actually load it in the head.` +
    // --- Elevation (layered "beautiful shadows" utilities) ----------------
    // The layered stacks are the whole point; approximating them collapses
    // back to the default Tailwind look these exist to replace.
    `\n\nWhen a surface needs elevation, use these exact utilities rather than the default Tailwind shadow scale. ` +
    `Compact cards, form controls and pills: ` +
    `shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.1),0px_1px_0px_0px_rgba(25,28,33,0.02),0px_0px_0px_1px_rgba(25,28,33,0.08)]. ` +
    `Cards, panels and popovers (the default elevated surface): ` +
    `shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06),0px_1px_1px_-0.5px_rgba(0,0,0,0.06),0px_3px_3px_-1.5px_rgba(0,0,0,0.06),_0px_6px_6px_-3px_rgba(0,0,0,0.06),0px_12px_12px_-6px_rgba(0,0,0,0.06),0px_24px_24px_-12px_rgba(0,0,0,0.06)]. ` +
    `Hero media, feature callouts and modal-like containers: ` +
    `shadow-[0_2.8px_2.2px_rgba(0,_0,_0,_0.034),_0_6.7px_5.3px_rgba(0,_0,_0,_0.048),_0_12.5px_10px_rgba(0,_0,_0,_0.06),_0_22.3px_17.9px_rgba(0,_0,_0,_0.072),_0_41.8px_33.4px_rgba(0,_0,_0,_0.086),_0_100px_80px_rgba(0,_0,_0,_0.12)]. ` +
    `Don't mix these with default Tailwind shadow scales on the same component, and keep them neutral rather than ` +
    `tinting them with strong colors.` +
    // --- Motion ----------------------------------------------------------
    `\n\nMotion must be subtle and purposeful. Hover effects and button feedback stay under 300ms; micro-interactions ` +
    `around 100ms; modals and alerts 400-600ms; page transitions 700ms-1s. Entrance and hero reveals can take around ` +
    `800ms with ease-in-out. Stagger card and list entrances by 100ms. Animate only transform and opacity — animating ` +
    `width, height or margin forces layout reflow and will stutter. Never put a critical action behind hover alone.` +
    // --- Content ---------------------------------------------------------
    `\n\nWrite real, specific copy — never Lorem ipsum, "Your headline here", or "Feature One". Invent plausible ` +
    `product names, concrete numbers, and real-sounding testimonials. For logos, use letters only with tight tracking.` +
    // --- Anti-generic guardrails ------------------------------------------
    `\n\nDo not flatten the design into a generic card grid or generic SaaS sections. Give the first viewport a clear ` +
    `focal point. Keep buttons, cards, and badges aligned to the same radius and border language.` +
    `\n\nRequired head: ${TAILWIND_CDN} ${lib.scriptTag}` +
    (lib.initScript ? ` At the end of body: ${lib.initScript}` : "")
  );
}

/**
 * Quality floor, composed *last* — after the intent addon — as a checklist.
 *
 * Deliberately terminal and framed as verification rather than as more rules.
 * Measured on real output, these same requirements were ignored when they sat
 * mid-instruction as ordinary imperatives: a generated dashboard shipped with
 * 13 animation directives and zero prefers-reduced-motion. Recency and an
 * explicit "check before returning" framing are what make them land, so
 * nothing may be appended after this block.
 */
const QUALITY_FLOOR =
  "\n\nBefore returning the code, check the page against each of these and fix what's missing:" +
  "\n- If the page uses transition, animate-, or @keyframes anywhere, it MUST also contain a " +
  "@media (prefers-reduced-motion: reduce) block disabling non-essential motion. Do not skip this." +
  "\n- Layout works down to 375px wide with no horizontal scroll and no overlapping text." +
  "\n- Every interactive element has a visible focus state; never outline:none without a replacement." +
  "\n- Buttons at least 44px tall on mobile, ~16px between interactive elements." +
  "\n- Body text reaches 4.5:1 contrast. Subtle is good; illegible is not." +
  "\n- aria-label on every icon-only button." +
  "\n- Every state the page's own JS can enter (tab switch, toggle, modal open) also lays out " +
  "correctly: swapped panels live in normal document flow and take the hidden panel's place. " +
  "Never absolutely position a content panel over in-flow content — absolute positioning is for " +
  "decorative overlays, not for content that replaces other content.";
// Deliberately NOT here: "no arbitrary px font sizes". It was tried in this
// block and failed — 7 violations before, 10 after. The floor works for
// additive fixes (append a media query) but not for pervasive constraints that
// must hold across every class string as the page is written. Enforce that one
// deterministically instead; see snapFontSizes() below.

/** Appended for a first generation — pushes design variety. */
const CREATE_ADDON =
  " Be creative with fonts, layouts, and make it functional. If design, code or html is provided, IMPORTANT: respect the original design, fonts, colors, style as much as possible. Use subtle contrast. For logos, use letters only with tight tracking.";

/** Appended when modifying an existing page — clamps it to a minimal diff. */
const ITERATE_ADDON =
  " Focus on iterative improvements while maintaining the existing design structure. Important: change as little as possible. Keep the original design structure, code, scripts, styles, fonts, colors as much as possible. Only change what is requested by the user.";

/** Appended when adapting an existing page into a new one. */
const REMIX_ADDON = " Adapt while respecting the original.";

/**
 * High-fidelity reconstruction from a screenshot or source page.
 *
 * `create` is the wrong mode for this: its "be creative with fonts and layouts"
 * pull actively fights faithful reproduction. The constraints below exist to
 * match the source rather than produce a cleaned-up reinterpretation of it.
 */
const RECREATE_ADDON =
  " Reproduce the reference with high visual fidelity. The result must match the supplied reference, not a" +
  " cleaned-up reinterpretation of it. Preserve the source's quirks, visible hierarchy, first-screen composition," +
  " section rhythm, density, and interaction tone. Match the exact palette, type scale, weights, corner radii," +
  " border treatment, and spacing you observe — measure against the reference rather than substituting defaults." +
  " Transcribe every visible label, number, and heading exactly as written. Rebuild bespoke shapes, gradients," +
  " glows, and diagrams as faithfully as you can rather than approximating them with generic components." +
  " When the reference stacks controls, text, and cards in one column, reproduce the shared column width and" +
  " text alignment exactly — don't give each element its own width." +
  " Do not flatten distinctive source structures into a generic card grid, and do not swap the color mode." +
  // Fidelity and the type rules genuinely conflict here, and left unresolved
  // the model reaches for text-[11px] to match a small label exactly — which
  // breaks both the no-arbitrary-px rule and the text-xs accessibility floor.
  // Measured: 7 violations on a single screenshot rebuild. Snapping is the
  // right call because a 1px difference is invisible while an 11px label is a
  // real legibility problem, but it has to be said or the model has to guess.
  " One exception to fidelity: still never use arbitrary pixel font sizes. Snap the sizes you measure to the" +
  " nearest Tailwind scale step (an 11px label becomes text-xs, a 28px heading becomes text-3xl) and never go" +
  " below text-xs, even if the reference does. Match everything else exactly; type sizes snap to the scale.";

const ADDONS = {
  create: CREATE_ADDON,
  iterate: ITERATE_ADDON,
  remix: REMIX_ADDON,
  recreate: RECREATE_ADDON,
};

export const INTENTS = Object.keys(ADDONS);

/**
 * Preamble injected when a design system is attached. The final clause
 * matters most: it resolves conflicts in favour of the direct source, so a
 * design system can't override an explicit screenshot or user request.
 */
const DESIGN_SYSTEM_PREAMBLE =
  "Design system context:\nTreat this as supplemental design-system guidance for the prompt. Preserve its colors," +
  " typography, spacing rhythm, shapes, elevation, component styling, animation direction, polish rules, icon" +
  " direction, accessibility cues, and motion preferences. If this conflicts with a direct screenshot, source HTML," +
  " or explicit user request, the direct source wins.";

/** An attached DESIGN.md is truncated at this length before sending. */
const DESIGN_MD_LIMIT = 12000;

/**
 * Builds the design-system block from token selections and/or a DESIGN.md.
 *
 * `selections` is `{ groupKey: option }` where each option is the catalogue
 * entry ({label, description}); `polish` and `sections` are arrays of entries.
 * Returns "" when there's nothing to say, so callers can append unconditionally.
 */
export function buildDesignSystemBlock({
  selections = {},
  polish = [],
  sections = [],
  designMarkdown = null,
  markdownName = "DESIGN.md",
} = {}) {
  const settings = [];

  for (const [key, group] of Object.entries(GROUPS)) {
    const opt = selections[key];
    if (opt) settings.push(`${group.label}: ${opt.label} - ${opt.description}`);
  }

  if (polish.length) {
    settings.push(
      `${POLISH.label}: ${polish.map((p) => p.label).join(", ")}. ` +
        polish.map((p) => `${p.label}: ${p.description}`).join(" "),
    );
  }

  // The section list needs an explicit instruction not to be read as a page
  // outline — without it, a list of sections gets rendered in the order
  // given, which is rarely the right information architecture.
  if (sections.length) {
    settings.push(
      `Page section types to include: ${sections.map((s) => s.id).join(", ")}. ` +
        "Treat these as content requirements, then choose the natural information architecture and page flow " +
        `for the product instead of following the list order. ${sections.map((s) => s.description).join(" ")}`,
    );
  }

  let md = "";
  if (designMarkdown?.trim()) {
    const trimmed = designMarkdown.trim();
    md =
      trimmed.length <= DESIGN_MD_LIMIT
        ? trimmed
        : `${trimmed.slice(0, DESIGN_MD_LIMIT).trim()}\n\n<!-- DESIGN.md truncated for prompt size -->`;
  }

  if (!settings.length && !md) return "";

  const out = [DESIGN_SYSTEM_PREAMBLE];
  if (settings.length) out.push("Selected design-system settings:", ...settings);
  if (md) out.push(`Uploaded ${markdownName}:`, "```markdown", md, "```");
  return out.join("\n");
}

/**
 * Builds the system instruction for an intent.
 * `create` diverges; `iterate` and `remix` preserve. Getting this wrong is what
 * makes a one-line request trigger a full redesign.
 */
export function buildSystemInstruction(
  intent = "create",
  iconKey = "lucide",
  designSystemBlock = null,
) {
  if (!ADDONS[intent]) {
    throw new Error(
      `Unknown intent "${intent}". Expected one of: ${INTENTS.join(", ")}`,
    );
  }
  let out = base(iconKey) + ADDONS[intent];
  if (designSystemBlock?.trim()) {
    out += `\n\n${designSystemBlock.trim()}`;
  }
  // Always last — see the note on QUALITY_FLOOR.
  return out + QUALITY_FLOOR;
}

/** Extracts HTML from a fenced code block, tolerating a missing closing fence. */
export function extractHtml(text) {
  const complete = text.match(/```(?:html)?\s*([\s\S]*?)```/);
  if (complete) return complete[1].trim();

  const partial = text.match(/```(?:html)?\s*([\s\S]+)$/);
  if (partial) {
    const html = partial[1].trim();
    if (html.startsWith("<")) return html;
  }
  // Some models skip the fence entirely and return a bare document.
  const bare = text.trim();
  if (/^<(!doctype|html)/i.test(bare)) return bare;

  return null;
}

// ---------------------------------------------------------------------------
// Deterministic post-processing. These two rules are prompted for AND enforced
// here, because measured output shows the model keeps violating them anyway —
// they're the QUALITY_FLOOR note's "pervasive constraints" that prompt text
// alone doesn't hold.
// ---------------------------------------------------------------------------

/** Tailwind text scale in px, for snapping arbitrary sizes to a step. */
const TEXT_STEPS = [
  ["text-xs", 12],
  ["text-sm", 14],
  ["text-base", 16],
  ["text-lg", 18],
  ["text-xl", 20],
  ["text-2xl", 24],
  ["text-3xl", 30],
  ["text-4xl", 36],
  ["text-5xl", 48],
  ["text-6xl", 60],
  ["text-7xl", 72],
  ["text-8xl", 96],
  ["text-9xl", 128],
];

/**
 * Replaces arbitrary pixel font sizes (text-[13px]) with the nearest Tailwind
 * step, flooring at text-xs — the accessibility floor holds even when the
 * reference genuinely uses smaller type.
 */
export function snapFontSizes(html) {
  return html.replace(/text-\[(\d+(?:\.\d+)?)px\]/g, (_, px) => {
    const n = Number(px);
    let best = TEXT_STEPS[0];
    for (const step of TEXT_STEPS) {
      if (Math.abs(step[1] - n) < Math.abs(best[1] - n)) best = step;
    }
    return best[0];
  });
}

/**
 * Moves utility classes off <html> and onto <body>, where they belong.
 * scroll-smooth and dark stay — they only work on the root element.
 */
export function fixHtmlClasses(html) {
  const htmlTag = html.match(/<html\b[^>]*>/i);
  if (!htmlTag) return html;
  const classAttr = htmlTag[0].match(/\sclass\s*=\s*"([^"]*)"/i);
  if (!classAttr) return html;

  const keep = [];
  const move = [];
  for (const cls of classAttr[1].split(/\s+/).filter(Boolean)) {
    (cls === "scroll-smooth" || cls === "dark" ? keep : move).push(cls);
  }
  if (!move.length) return html;

  const newHtmlTag = keep.length
    ? htmlTag[0].replace(classAttr[0], ` class="${keep.join(" ")}"`)
    : htmlTag[0].replace(classAttr[0], "");
  let out = html.replace(htmlTag[0], newHtmlTag);

  const bodyTag = out.match(/<body\b[^>]*>/i);
  if (!bodyTag) return out;
  const bodyClass = bodyTag[0].match(/\sclass\s*=\s*"([^"]*)"/i);
  const newBodyTag = bodyClass
    ? bodyTag[0].replace(bodyClass[0], ` class="${move.join(" ")} ${bodyClass[1]}"`)
    : bodyTag[0].replace(/<body\b/i, `<body class="${move.join(" ")}"`);
  return out.replace(bodyTag[0], newBodyTag);
}

/** The full deterministic pass generate.mjs runs on extracted HTML. */
export function postProcessHtml(html) {
  return fixHtmlClasses(snapFontSizes(html));
}
