---
name: html-design
version: 3
description: Generate standalone single-file HTML pages with Gemini — landing pages, marketing sites, dashboards, pricing pages, UI mockups, or rebuilding a design from a reference screenshot. Wraps a zero-dependency CLI that calls Gemini through the account's Antigravity subscription. Use this whenever the user wants a self-contained .html file, says "design"/"mock up"/"make a landing page"/"build a dashboard", or supplies a screenshot to recreate — even if they don't say "generate". Do NOT use for React/Vue/Svelte/Next.js work or projects with a Tailwind build pipeline.
---

# HTML design

Generates standalone `.html` files by calling Gemini through `scripts/generate.mjs`.

**Do not write the page markup directly.** The generator's system instruction already carries the full design rule set — typography, motion timing, accessibility floor, shadow utilities, anti-generic guardrails. Hand-writing HTML bypasses all of it. The job here is to compose a good prompt, pick the right flags, run it, and check what comes back.

Copy this checklist and check items off as you work:

```
Design run:
- [ ] 1. Intent picked (create / iterate / remix / recreate)
- [ ] 2. Prompt composed — subject, content, structure, constraints
- [ ] 3. Tokens chosen, or user asked
- [ ] 4. generate.mjs run
- [ ] 5. Output verified — node scripts/verify.mjs, then render and look
- [ ] 6. Remaining issues fixed in iterate passes
```

## When NOT to use

Skip this for React/Vue/Svelte components, or any project with `tailwind.config.*`, `postcss.config.*`, or Tailwind in `package.json` — the generated file uses the Tailwind CDN and inline utilities, which are wrong in a real build. Also skip it when the user wants a design *system* or tokens rather than a page.

## Setup

One-time, opens a browser:

```bash
node scripts/auth.mjs
node scripts/models.mjs     # what this account can call
```

The model isn't hardcoded — the best available is picked automatically, so paid-tier models appear on their own. Node 18+, no dependencies.

## Step 1 — pick the intent

The single biggest quality lever. Usually inferred correctly from the flags, but override with `--intent` when the inference is wrong.

| Situation | Intent | Auto-selected when |
|---|---|---|
| Nothing exists yet | `create` | default |
| A page exists, user wants a change | `iterate` | `--in` is passed |
| Adapt an existing page into a different one | `remix` | never — pass explicitly |
| Reproduce a reference faithfully | `recreate` | `--image` or `--video` with no `--in` |

`iterate` is the one that matters most in practice: it clamps the model to a minimal diff so "make the CTA green" doesn't trigger a redesign. `recreate` matters because `create`'s "be creative with fonts and layouts" actively fights fidelity — never use `create` for a screenshot rebuild.

## Step 2 — compose the prompt

The system instruction already handles *how a page should look*. Don't restate it — repeating "use tracking-tight" or "make it responsive" wastes tokens and can conflict with rules already there.

The prompt should carry what the system instruction can't know: **subject, content, structure, and specific constraints.**

Concrete beats descriptive at every level:

- **Name the subject and audience.** "status dashboard for a self-hosted database monitoring tool" beats "a dashboard".
- **Name breakpoints explicitly.** "3 columns above 1024px, 2 from 768–1023px, 1 below" beats "make it responsive".
- **Name known patterns** — bento grid, sidebar nav with active states, off-canvas drawer, masonry. See `reference/design-tips.md`.
- **Give real constraints** — hex codes, radii, spacing, counts — rather than adjectives.
- **Reference known products** for style ("in the style of Apple's iOS settings"). The output copy won't name them; the system instruction forbids that.

Verbatim reusable fragments — reference-image prompts, the Style Thief JSON technique, scroll-reveal rules, animation one-liners, and guard phrases that clamp `iterate` scope — live in `reference/prompt-library.md`.

Meng To's template, useful as a shape:

```
Create a landing page in the style of {reference} for {concept}.
Use {primary button} and {secondary button}.
Use this {hero} and {features, testimonials, cta, footer}.
Apply {snippet} to all strokes.
Animate {keyframes, scroll behavior}.
Use these assets for avatars: {…} and larger images: {…}
```

## Step 3 — pick design tokens, or ask

When the brief doesn't pin down a visual direction, don't let the model default — it picks the same safe look every time. Either choose tokens from `reference/design-system.md`, or **ask the user** with concrete named choices.

Ask about at most three or four things, and only ones that visibly change the result:

| Ask about | Flag | Because |
|---|---|---|
| Palette | `--palette` | Sets the mood; hardest to change later |
| Font pairing | `--fonts` | Second-biggest personality lever |
| Density / radius | `--spacing` `--radius` | Separates a dashboard from a marketing page |
| Motion level | `--motion` | Static, subtle, or scroll reveals |

Offer 3–4 options that suit *this* brief rather than listing all eight — a dashboard doesn't want the luxury-editorial serif pairing. "Warm paper and olive, or charcoal with a lime accent?" is answerable instantly; "what palette do you want?" is not.

**Skip asking** when the user described a style, supplied a reference image or DESIGN.md, asked for something quick, or the intent is `iterate`/`recreate` — both are anchored to something that already exists.

`node scripts/generate.mjs --list-tokens` prints every accepted value.

## Step 4 — run it

```bash
# from scratch
node scripts/generate.mjs --out pricing.html "pricing page for a time-tracking tool for freelancers, three tiers"

# with tokens
node scripts/generate.mjs --palette sage --fonts technical --radius crisp --motion subtle \
  --out app.html "status dashboard for a database monitoring tool"

# from a reference screenshot — local path or URL, repeatable
node scripts/generate.mjs --image ref.png --out rebuild.html "rebuild this dashboard"

# from a screen recording — rebuilds the motion too: entrances, hovers, transitions
node scripts/generate.mjs --video ref.mp4 --out rebuild.html "rebuild this flow with its animations"

# iterate (overwrites in place unless --out differs)
node scripts/generate.mjs --in pricing.html "make the CTA emerald green"

# borrow a look without copying the layout
node scripts/generate.mjs --image palette.png "a signup page using this color palette and type treatment"

# attach a DESIGN.md as context (truncated at 12,000 chars)
node scripts/generate.mjs --design brand.md "pricing page"
```

Output goes to a file; progress goes to stderr — so `--stdout` pipes clean HTML. Full flag list: `--help`.

## Step 5 — verify what came back

**Always check the generated file.** A rule in the system instruction is not a guarantee it appears in the output — this has been measured, not assumed. Run the checker:

```bash
node scripts/verify.mjs out.html
```

It exits non-zero with actionable messages on: motion without `prefers-reduced-motion`, arbitrary px font sizes, placeholder copy, and stray classes on `<html>`; it warns on default Tailwind shadow scales. Same checks as the old grep pipeline, encoded once and shell-independent.

Then **render it and look** if a browser tool is available — a screenshot catches broken layout, invisible text, and clipped sections that grep cannot.

Anything wrong is a fix-by-iterating job, not a hand-edit:

```bash
node scripts/generate.mjs --in out.html "wrap the scroll animations in a prefers-reduced-motion media query"
```

## Step 6 — chain, don't one-shot

Treat the first output as a draft. Aura's own guidance is to refine copy, motion, and missing sections in separate passes — that's exactly what `iterate` is for, and it keeps each diff reviewable.

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| `Required parameter is missing: response_type` | Stale auth state — rerun `node scripts/auth.mjs` |
| Small edit rewrote the whole page | Intent was `create`; pass `--in` (or `--intent iterate`) |
| Screenshot rebuild came back "cleaned up" | Intent was `create`; use `--intent recreate` |
| `No HTML found in the model response` | Model returned prose; rerun, or lower `--temperature` |
| Page looks generic | No tokens were passed — see Step 3 |

## Reference

- `reference/design-system.md` — the token catalogue: palettes, font pairings, spacing/radius/elevation/motion, section briefs, exact shadow utilities. **Read when a brief is vague** or when writing a DESIGN.md.
- `reference/design-tips.md` — type scale and responsive ramp, motion duration table, named layout patterns, device framing, media rules, AI-slop tells, prompt-composition technique
- `reference/prompt-library.md` — reusable prompt fragments and Gemini model notes; **read when composing animation, reference-image, or media prompts**
- `reference/icons.md` — icon libraries and what `--icons` accepts
- `evals/evals.md` — frozen briefs with expected behaviors; **re-run after any edit to `prompt.mjs` or `tokens.mjs`**
- `scripts/verify.mjs` — the Step 5 quality gate; run it, don't reimplement it
- `scripts/lib/prompt.mjs` — **the design rules themselves.** Edit here, not in this file.
- `scripts/lib/tokens.mjs` — token catalogue source
- `scripts/lib/antigravity.mjs` — OAuth + Code Assist client
