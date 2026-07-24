#!/usr/bin/env node
/**
 * Deterministic checks for a generated page — the Step 5 quality gate from
 * SKILL.md, encoded once instead of re-derived as a grep pipeline per run.
 * Works anywhere Node runs; no POSIX shell needed. Exit 1 on failure so an
 * agent can gate on it.
 *
 * These mirror the QUALITY_FLOOR in lib/prompt.mjs. A rule in the system
 * instruction is not a guarantee it appears in the output — that gap is
 * measured, which is why this script exists.
 */
import { readFileSync } from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("usage: node scripts/verify.mjs <page.html>");
  process.exit(2);
}
const html = readFileSync(file, "utf8");

const problems = [];
const warnings = [];

const motion = (html.match(/transition|animate-|@keyframes/g) || []).length;
if (motion > 0 && !html.includes("prefers-reduced-motion")) {
  problems.push(
    `${motion} motion directives but no prefers-reduced-motion block — ` +
      `iterate with: "wrap the animations in a prefers-reduced-motion media query"`,
  );
}

const px = html.match(/text-\[[0-9.]+px\]/g) || [];
if (px.length) {
  problems.push(
    `arbitrary px font sizes (${[...new Set(px)].join(", ")}) — ` +
      `snap to the Tailwind scale, never below text-xs`,
  );
}

const defShadows = html.match(/shadow-(sm|md|lg|xl|2xl)\b/g) || [];
if (defShadows.length) {
  warnings.push(
    `${defShadows.length} default Tailwind shadow utilities — prefer the layered ` +
      `"Beautiful Shadows" stacks (reference/design-system.md)`,
  );
}

const htmlTag = html.match(/<html[^>]*class="([^"]*)"/);
if (htmlTag) {
  const stray = htmlTag[1]
    .split(/\s+/)
    .filter((c) => c && c !== "scroll-smooth" && c !== "dark");
  if (stray.length) {
    problems.push(
      `classes on <html> besides scroll-smooth/dark: ${stray.join(", ")} — move them to <body>`,
    );
  }
}

if (/lorem ipsum|your headline here|feature one/i.test(html)) {
  problems.push(
    `placeholder copy detected — the page must use real, specific copy`,
  );
}

for (const w of warnings) console.log(`warn: ${w}`);
for (const p of problems) console.error(`FAIL: ${p}`);
if (problems.length) process.exit(1);
console.log(
  `ok: ${file} passed${warnings.length ? " (with warnings)" : ""} — ` +
    `now render it and look; a screenshot catches what these checks cannot.`,
);
