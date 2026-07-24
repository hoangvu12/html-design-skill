# Provenance

## Where these rules came from

The typography and visual rules in `SKILL.md` were derived from the prompt fragments shipped in [aura.build](https://www.aura.build)'s public client bundle — `/assets/promptUtils-usWxYZ9V.js`, which is served unauthenticated to every visitor and is readable via View Source.

That module exports four strings:

| Export | Role |
|---|---|
| `DEFAULT_SYSTEM_INSTRUCTION` | Base rules — structure, typography, visual style |
| `CREATIVE_ENHANCEMENT_INSTRUCTION` | Appended for a first generation |
| `ITERATE_PROMPT_ADDON` | Appended when modifying an existing page |
| `REMIX_PROMPT_ADDON` | Appended when adapting a template |

Tracing the consumer chunks showed how they compose — the useful part, and not something the fragments alone reveal:

| Flow | Chunk | System instruction | User prompt |
|---|---|---|---|
| New page | `Create` | `DEFAULT + CREATIVE` | user text |
| Iterate | `Editor` | `DEFAULT` (bare) | `"Please modify the HTML based on the user's request." + ITERATE` |
| Remix | `RemixPopover` | `DEFAULT` (bare) | `Adapt from "<title>". Adapt while respecting from the original.` |

Two things worth noting: only `CREATIVE` is appended to the *system* instruction (`DEFAULT + CREATIVE`) — `ITERATE` and `REMIX` ride on the **user message** instead. And the Editor flow separates the directive from the user's raw words, passing the latter in its own field.

The three-intent split is the substantive idea. A single static prompt can't be right for both "invent a page" and "change this one button" — those want opposite behavior, and the intent split is what stops a one-line request from triggering a redesign.

## What was changed, and why

This skill is **not** a copy of those fragments. It targets a coding agent with file tools, not a chat model returning a code block, so the output contract is different:

- **Dropped** "Only code in HTML/Tailwind in a single code block" and "Start with a response, then code and finish with a response." These describe a chat transcript. An agent should call Write. Kept verbatim, they'd cause agents to paste pages into chat instead of creating files.
- **Dropped** "Don't mention about tokens, Tailwind or HTML." That's a consumer-product tic — hiding implementation detail from non-technical end users. Counterproductive when talking to a developer who needs to know what was built.
- **Added** the scope gate. The original assumes a standalone-file sandbox and never says so, because it never had to. Loose in an agent skill, rules like "avoid setting tailwind config" and "use tailwind directly in html tags" would corrupt a real Tailwind project. Hence the hard "when NOT to use" section.
- **Added** the CDN caveat. `cdn.tailwindcss.com` is the v3 Play CDN, explicitly not production-ready. Aura's rendered previews are the product, so it never mattered there; for an agent writing files a user may deploy, it does.
- **Added** rationale throughout. The originals are bare imperatives ("For font weight, use one level thinner"). Agents generalize better when they know a rule exists because generated pages skew heavy.
- **Added** real-copy guidance, icon sizing, and the failure-mode table — not in the source, but they address the same "looks generated" problem.
- **Made the icon library configurable.** The source hardcodes Iconify Solar Linear.

## Second pass: the design-system module and the /learn guides

A later sweep pulled two more aura sources.

**`designSystemPromptContext-BnlLfRb1.js`** (24KB, same public bundle) is the module behind aura's DESIGN.md picker — it turns token selections into prompt text. It yielded the entire contents of `design-system.md`: the three exact "Beautiful Shadows" utilities, eight named font pairings, eight palettes, spacing rhythms, radii scales, elevation and motion levels, section briefs, icon-set characters, and the 12,000-character DESIGN.md truncation limit.

Worth noting, since it settles an earlier question: the shadow block is labelled **"Beautiful Shadows Skill"** inside aura's own bundle. That material is aura's product, not a third-party add-on, so folding it in is in scope. It also closes a gap measured directly in our output — an audit found generated pages using only default Tailwind shadow scales (1 and 5 occurrences, 1 arbitrary each), which is exactly what these utilities exist to replace.

**The `/learn` guides** at `prompt-for-typography`, `prompt-for-styling`, `prompt-for-animation`, and `prompt-for-layout` supplied the animation duration table, stagger increments, the transform/opacity performance rule, the responsive type ramp, and the four named responsive patterns.

Two corrections came out of this rather than additions:
- Our motion guidance said "under 500ms for anything clicked." Aura's actual table is tighter for the common case — **hover and buttons under 300ms** — with 400–600ms reserved for modals and 700ms–1s for page transitions. Stagger is 100ms for cards, not the 150ms we had.
- Our Iconify snippets used `<span class="iconify" data-icon="…">`. Aura specifies the `<iconify-icon>` element and explicitly says to use it *instead of full SVG code*.

Negative results, recorded so nobody re-runs them: `/learn/how-to-prompt` doesn't exist (it falls through to the video-tutorials page, byte-identical), and `/learn/how-to-design` is editor UI documentation with no design rules in it. The slugs are `prompt-for-*`, not `*-prompting`.

## Third pass: interactive verification of the /learn guides (2026-07)

A live-browser sweep (real Chrome over CDP) of `/learn/tips-for-prompting` and all four `prompt-for-*` guides, exercising the interactive widgets instead of trusting the page text alone. Facts established, recorded so nobody re-runs them:

- **The font-category pills** on tips-for-prompting ("Sans-Serif UI Fonts / Monospace / Serif / Display") **are decorative, not tabs.** Verified two ways: computed `cursor: auto`, and a trusted CDP click at the pill's coordinates changed nothing. The section always shows the same six fonts.
- **The Typography, Animation, and Layout Prompt Builders are live widgets**; their generated output is where the prompt templates now in `design-tips.md` come from. The typography builder maps family → representative font (selecting Serif swaps the prompt to Merriweather).
- **The animation demo tiles are illustrative only.** Every tile's computed style is `2s ease-in-out infinite`; the "Sequence" demo staggers 0/200/400ms. They encode no production timing — the guidance is in the surrounding text.
- **Stagger correction to the second pass:** the 150ms figure is still live on tips-for-prompting ("each item appears 150ms after the previous one"), while the animation guide's recipes say 100ms for words/cards. Both are aura's published numbers; `design-tips.md` now records both with 100ms as the default, instead of treating 150ms as an error.
- This pass added: interaction recipes and alert-motion rules (`prompt-for-animation`), the typography prompt template, pro tips and worked examples (`prompt-for-typography`), style types, color psychology, breakpoint strategy and the 3:1 large-text floor (`prompt-for-styling`), the layout prompt shape, bento principles and new named patterns (`prompt-for-layout`), and the device-framing template with contextual elements (tips + layout pages).
- **Not mined at the time:** the video curriculum, including the Gemini-specific sessions. (This pass assumed those pages were video-only; the fourth pass below found they carry full written articles and mined all of them.)

The same pass applied format-only changes from Anthropic's published skill-authoring guidance (allowed under the scope rule below): a table of contents in `design-tips.md`, the copyable workflow checklist in `SKILL.md`, `scripts/verify.mjs` replacing the grep pipeline so Step 5 is deterministic and shell-independent, and `evals/evals.md` freezing three graded briefs.

## Fourth pass: the video-guide companion pages (2026-07)

The sitemap lists 35 `/learn` URLs. Beyond the five prompting guides, twenty video-guide companion pages carry substantive written text (6–20KB each — articles, not bare embeds; an earlier note here calling them "video-only" was wrong). All twenty were rendered in a browser, dumped to files, and distilled by three parallel readers against a list of what the skill already contained — so only deltas were reported.

Yield: `prompt-library.md` (verbatim fragments plus Gemini model notes), and in `design-tips.md`: the slop-tells and pass-ordering rules, the media system (video loop/once/hover taxonomy, asset recipes), DESIGN.md authoring guidance, new pairings and palette alternatives, scroll-reveal implementation rules, Lenis/Particles/Matter additions, and the Tailwind color-number/spacing vocabulary. Plus the icon taste note in `icons.md`.

Contradictions found, and how each was resolved:

- **"Don't use opacity 0"** (scroll reveals, gemini-3-animations) vs entrance recipes that fade in: recorded as an implementation rule — `animation-fill-mode: both`, no persistent opacity-0 resting state — not a ban on fades. The rationale is content surviving script failure.
- **"90% neutral, 10% accent"** (improving-ai-designs) vs the bundle's 60-30-10 (70–80% neutrals): both are aura's. The catalogue keeps the bundle figure since that's what ships in the product prompt.
- **Lucide**: the older guides recommend it; the newer Gemini masterclass calls it the "AI slob" baseline and pushes Solar Duotone Bold for character. Recorded as a taste note in `icons.md`. The generator default stays `lucide` — an open decision, deliberately not changed silently.
- **"fade-in … duration of 2s"** (prompt-for-ui example) contradicts every duration table aura publishes; ignored as an outlier on a thin page.
- **Model rankings from aura's tests**: Gemini 3 best at UI and animation ("not even close"), GPT-5.5 Thinking above Claude Opus 4.8 on visual polish, GPT-5.1 for fast trivial edits. Supports this skill's Gemini backend; the "route small edits to a fast model" advice maps here to tightly-scoped `iterate` passes.
- **aura-image-to-html's adapt-don't-clone stance** is not a contradiction of `recreate` — it's the `--image` + `create` divergence mode. `prompt-library.md` labels both contracts explicitly.

Not yet mined from this pass: nothing — all twenty pages were read. The remaining unread `/learn` pages (introduction, quick-start, custom-domain, seo-settings, selling-templates, video-tutorials, documentation, faq, how-to-design) are product documentation with no design rules (how-to-design was verified as such in the second pass).

## Scope rule for future edits

Design *content* in this skill comes from aura.build and Meng To only. That's the whole reason it exists — the rules are aura's real production prompts, reverse-engineered from its client bundle, plus Meng To's published guidance. Blending in generic design advice from other sources dilutes exactly that.

Outside sources are for skill **format** only — structure, frontmatter, progressive disclosure, where a section belongs. Not for what a page should look like.

(An earlier revision imported design content from Anthropic's `frontend-design` skill — a planning process, a list of AI-design clichés, copywriting rules. It was reverted for this reason. Aura already answers the same problem with `CREATIVE_ENHANCEMENT_INSTRUCTION` and the DESIGN.md guardrails.)

## Why the quality floor moved to the end

This was driven by measurement, not preference. An audit of pages this skill had already produced found `dashboard-v2.html` shipping **13 animation directives and zero `prefers-reduced-motion`** — even though that exact rule had been added to the system instruction *before* the page was generated. The rule was present and ignored.

Restating it last, framed as "check before returning" rather than as another imperative, changed the outcome:

| | animation | `prefers-reduced-motion` | focus states |
|---|---|---|---|
| before (mid-instruction rule) | 13 | 0 | 2 |
| after (terminal checklist) | 25 | 2 | 46 |

Different prompts, so this is a strong signal rather than a controlled experiment — but the direction is unambiguous, and it's why `buildSystemInstruction()` appends `QUALITY_FLOOR` after the intent addon and the design system. Nothing should be appended after it.

The general lesson, which applies to any future addition: a rule buried in a long instruction is not the same as a rule that takes effect. Adding more instructions has diminishing returns; position and framing carry real weight.

## Legal note

The prompt fragments are publicly-served client-side strings, obtained by reading a public JS bundle. They're short functional instructions rather than creative work, and this skill reworks them for a different execution model — but they did originate with aura.build.

This matters less than it first appeared. Aura's creator, **Meng To**, publishes the same body of material himself at [github.com/MengTo/Skills](https://github.com/MengTo/Skills) under the **MIT license** — 2.5k stars, described as "agent skills for designers and builders using Codex, Claude, Cursor, and other AI coding agents." Openly licensing agent skills for exactly this use is about as clear a signal of intent as one gets. The published `/learn` guidance this skill draws on is likewise public documentation.

## Complementary resources

Deliberately *not* absorbed into this skill, because they're better used directly:

- [MengTo/Skills](https://github.com/MengTo/Skills) — 73 web-design skills covering GSAP timelines and ScrollTrigger, Three.js, Vanta/COBE/globe.gl, Matter.js physics, CSS border gradients, alpha masking, progressive blur, scroll-reveal, plus ready-made visual style presets. Reach for these when a page needs a technique this skill doesn't cover.
- [vercel-labs/web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines) — interface/accessibility review checklist.
