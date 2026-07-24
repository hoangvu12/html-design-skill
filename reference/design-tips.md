# Design tips

Distilled from aura.build's published prompting guides — `/learn/tips-for-prompting` and the four `prompt-for-*` guides — by Meng To, founder of Design+Code. These are *additive* to the rules in `SKILL.md` — nothing here contradicts them.

**Contents:** [Type scale](#type-scale) · [Fonts](#fonts) · [Typography prompts](#typography-prompt-template) · [Motion](#motion) · [Style types](#style-types) · [Avoiding AI slop](#avoiding-ai-slop) · [Touch and accessibility](#touch-and-accessibility) · [Layout patterns](#layout-patterns-worth-naming) · [Layout prompt shape](#layout-prompt-shape) · [Device framing](#device-framing) · [Media](#media-images-and-video) · [Writing a DESIGN.md](#writing-a-designmd) · [Libraries](#libraries-for-richer-pages) · [Prompting technique](#prompting-technique)

Verbatim reusable prompt fragments (reference-image prompts, Style Thief, animation one-liners, guard phrases) live in `prompt-library.md`.

## Type scale

A concrete scale to reach for, with the Tailwind class that expresses it. Never write the px value — the rule against `text-[Npx]` still holds; this table is for choosing the right step.

| Role | Size | Tailwind |
|---|---|---|
| H1 / display | 40–48px | `text-5xl` |
| H2 / heading | 28–32px | `text-3xl` |
| H3 / subheading | 20–24px | `text-2xl` |
| Body | 16px | `text-base` |
| Small | 14px | `text-sm` |
| Micro / caption | 12px | `text-xs` |

Note the 20px line: it's exactly where `tracking-tight` starts applying, and it's the same threshold aura's own editor uses to split "headings" from "body text" (its bulk font editor literally targets "all text larger than 20px"). Anything at `text-2xl` or above wants tighter tracking.

### Scaling it down

Type shouldn't hold its desktop size on a phone. Aura's published ramp:

| Role | Desktop | Tablet | Mobile |
|---|---|---|---|
| Headings | 48px | 36px | 24px |
| Subheadings | 36px | 28px | 18px |
| Body | 18px | 16px | 14px |
| Button text | 16px | 14px | 12px |

Express these with responsive Tailwind steps (`text-2xl md:text-4xl lg:text-5xl`), never arbitrary px — the rule against `text-[Npx]` still holds. The px column is for picking the right step, not for writing.

Fluid typography via `clamp()` is the alternative when a design genuinely wants continuous scaling: headings `clamp(32px, 5vw, 64px)`, subheadings `clamp(24px, 3vw, 36px)`, body `clamp(16px, 1vw, 18px)`. This is CSS, not a Tailwind class, so it doesn't violate the no-`text-[Npx]` rule — but prefer responsive steps unless the brief asks for fluid type.

## Fonts

A shortlist that reliably looks current. All are on Google Fonts, so `<link>` them in `<head>`.

| Font | Character |
|---|---|
| **Inter** | Versatile, highly legible, the safe default |
| **Geist** | Vercel's; compact spacing, softly bent arcs |
| **Plus Jakarta Sans** | Friendly, rounder, good for consumer products |
| **Manrope** | Geometric, clean, balanced |
| **IBM Plex Sans** | Corporate, enterprise-appropriate |
| **Geist Mono** | Monospace companion for code/data |

Pairing headings and body from *different* families only works when they contrast clearly (a serif display over a sans body). Same-family pairing (Inter/Inter) differentiated by weight is safer and rarely looks wrong.

More pairings and faces from the customization guides: **Playfair Display + Inter** (elegant), **Instrument Serif + Inter** (contemporary serif), **Space Grotesk + Inter** (tech/data; Space Grotesk reads futuristic), **Nunito** (rounded, friendly), **Quicksand** (playful). Newsreader has a particularly good italic. Serif titles suit newspaper/book-style apps.

The AI-default typography tell is titles that are too bold with excessive tracking. Fix: Medium (500) / Semibold (600) headings with tighter tracking — around −0.025em on h1, −0.01em on h2.

Weight-to-role ladder: Light 300 for refined subtitles, Regular 400 for body, Medium 500 for emphasis and subheadings, Semibold 600 for buttons and strong emphasis, Bold 700 for headings only. Tracking-to-mood: tight reads modern/condensed, tighter reads premium, normal for body, wide only sparingly. Usable ranges: headings −0.05em to +0.02em, body −0.02em to +0.02em, ALL CAPS +0.02em to +0.15em (~+0.05em default, up to +0.1em for extra-wide label treatments).

## Typography prompt template

Aura's own Typography Prompt Builder (a live widget on `/learn/tips-for-prompting` and `/learn/prompt-for-typography`) generates prompts in this shape — a per-role spec list rather than adjectives:

```
Create a landing page using {font} font with the following typography scale:
• Headings: {40-60px}, font-weight: {600}, letter-spacing: {-0.02em}
• Subheadings: {20-28px}, font-weight: {500}, letter-spacing: {0em}
• Body text: {16-20px}, font-weight: {400}, line-height: 1.5
• Button text: {16px}, font-weight: {500}
• Ensure proper contrast and hierarchy between text elements
```

Px values are fine *in the prompt* — the system instruction snaps output to the Tailwind scale; the no-`text-[Npx]` rule governs the generated classes, not what you ask for.

Aura's pro tips for typography prompts:

- Specify exact weights rather than "bold" — 700, not "bold".
- Include letter-spacing for headings and ALL-CAPS text (caps want ~+0.05em).
- Always give line-height for body text: 1.5 for UI, 1.6 for longform.
- Name fallback categories alongside exact fonts ("Playfair Display, an elegant serif").
- Cap longform text containers at ~680px max-width for readability.

Worked examples from `/learn/prompt-for-typography`, condensed to their specs:

- **Editorial blog** — Playfair Display titles 56px/700/1.1 line-height, section headings 32px/600/1.2, Merriweather body 18px/400/1.6, pull quotes Playfair italic 24px/1.4, category labels Merriweather Bold 12px ALL CAPS +0.05em, 680px text column.
- **SaaS landing** — Bricolage Grotesque hero 64px/700/−0.03em, feature titles 28px/600/−0.01em, Inter UI text 16px/400/1.5, buttons Inter 14px/600/+0.01em.
- **E-commerce** — Plus Jakarta Sans throughout: page titles 40px/800, product names 24px/700/1.2, descriptions 16px/400/1.5, prices 18px/700, category labels 12px/600/+0.02em.
- **Modern business site** — headings 48px/700/−0.02em, subheadings 24px/600/−0.01em, body 16px/400/1.5, buttons 16px/600, captions 12px/400/+0.02em.

## Motion

Timing discipline matters more than which effect you pick. Aura publishes an explicit duration table:

| Band | Duration | Use |
|---|---|---|
| Ultra-fast | 100ms | Micro-interactions |
| Fast | 200–300ms | Hover effects, buttons |
| Medium | 400–600ms | Modals, alerts |
| Slow | 700ms–1s | Page transitions |

Hover and button feedback specifically should stay **under 300ms** — the guidance is tighter than the general "under 500ms for anything clicked", because a hover that lags reads as a broken control rather than a slow one. Aura refines further: **150–250ms for button hovers**, 400–500ms for entrance reveals to create emphasis; hero moments can stretch toward 800ms with `ease-in-out`.

**Stagger increments**, from aura's text-animation recipes:

| Effect | Delay between items |
|---|---|
| Character reveal (typing) | 50ms |
| Combined fade + slide + blur, per letter | 60ms |
| Letter-by-letter with scale | 80ms |
| Word fade-up | 100ms |
| Card / list entrance | 100ms |

(Aura's `/learn/tips-for-prompting` page separately suggests **150ms** between list items; both figures are aura's published guidance. Default to 100ms.)

Other named recipes worth reaching for: **blur-in** (`filter: blur(10px)` → `blur(0)` on viewport entry — reads as expensive, costs nothing), **clipped reveal** (clip-path wipe left-to-right over 800ms, ease-out), **gradient text** (animate the gradient position over ~3s in a loop), **3D flip** (rotateY with perspective, ~700ms). A **negative `animation-delay`** (e.g. `-2s`) starts a looping animation partway through its cycle — the cheap way to desync repeated loops so they don't pulse in unison. Bounce easing exists as an option, but reserve it for genuinely playful moments; ease-out and ease-in-out cover everything else. Animate only headings or key phrases, never full paragraphs.

**Interaction recipes** from `/learn/prompt-for-animation`, with aura's own numbers:

| Recipe | Spec |
|---|---|
| Sequenced hero entrance | Heading fades in and slides up from 20px below; subheading +200ms; CTA +300ms; 600ms, ease-out |
| Multi-state button | Hover: scale 1.03 with a subtle shadow lift over 200ms; click: scale 0.98 momentarily over 150ms |
| Card hover | `translateY(-5px)` with increased shadow, icon inside scales to 1.1, 300ms ease-out |
| Tilt | Cursor-tracking 3D tilt on cards, max 10° rotation, shadow shifts with the angle |
| Flip card | rotateY 180° on hover revealing back-face content |
| Page transition | Old page fades out sliding to `translateX(-20px)`, new page fades in from `+20px`; 350ms ease-in-out |
| Loading dots | Three dots scale 0.5→1.2 and fade 0.2→1 in sequence, 200ms apart, looping |

Alert and toast motion has its own rules: match intensity to importance (subtle for info, more noticeable for warnings/errors), auto-dismiss only non-critical alerts and keep errors visible until acknowledged, indicate remaining time on auto-dismissing alerts, and give alerts proper ARIA roles so screen readers announce them.

Scroll-reveal implementation rules from the Gemini animations guide: use `animation-fill-mode: both` rather than `forwards`, and never leave elements resting at `opacity: 0` before the animation runs — content must survive if scripts fail. Directional offsets: content entering from the left slides from `translateX(-30px)`, from the right `+30px`, from below `translateY(20px)`. Background reveals: clip-path, column by column. On dark backgrounds, stronger shadows are allowed than the light-mode defaults — and a single harsh shadow is always wrong; layer them.

Shader and canvas effects must name the technology ("Three.js", "shader") in the prompt, or the model recreates the effect in CSS and fails.

**Performance:** animate only `transform` and `opacity`. These are hardware-accelerated and don't trigger layout. Animating `width`, `height`, or `margin` forces reflow and will stutter.

**Accessibility:** always respect `prefers-reduced-motion` — wrap non-essential animation in the media query. And never put a critical action behind hover alone; touch and keyboard users can't reach it.

Keep it subtle and purposeful. Motion that announces itself is the fastest way to make a page look templated.

## Style types

Named visual languages from `/learn/prompt-for-styling` — naming one beats describing it, same as layout patterns:

| Style | Character / when to use |
|---|---|
| **Flat** | Clean solid colors, no shadows; minimal distraction, maximum readability |
| **Glassmorphism** | Backdrop blur, subtle transparency, soft shadows; premium modern apps |
| **iOS** | Rounded corners and depth; native-feeling consumer apps |
| **Material** | Elevation and shadows carry hierarchy; Android / Google-style interfaces |
| **Neumorphic** | Soft extruded plastic-like surfaces; tactile, creative apps |
| **Brutalist** | Bold raw geometric elements, high contrast; artistic portfolios — expand with: bold typography, sharp spacing, strong grid blocks, high-contrast sections, confident image treatment, direct raw visual rhythm |
| **Outline** | Transparent backgrounds with visible borders; airy, structural |
| **Minimalist** | Simple, clean design with subtle elements; content-first pages |

Color psychology, as aura prompts it: **blue** = trust/stability (corporate, finance), **green** = growth and positive values, **red** = energy/urgency (CTAs, warnings, negative values), **purple** = creativity/luxury, **yellow** = optimism/creativity, **gray** = neutrality/sophistication. Limit a page to 3–5 colors total.

Breakpoint strategy: mobile below 768px (single column, large touch targets, simplified nav), tablet 768–1023px (two columns, adaptive nav), desktop 1024px+ (multi-column, hover states, detailed interactions). (Aura's guides vary on the mobile/tablet split — the layout guide still uses 640px — but 768/1024 is the current default across the styling and prompting guides.)

The guide's example prompts follow a **style-first shape**: name the style type, theme, primary accent hex, shadow level, per-theme background/border colors, target device, supporting palette, and an accessibility floor — e.g. "Create a modern SaaS dashboard with glassmorphism design using an adaptive theme… blue (#3B82F6) as the primary accent… background white in light mode and dark gray (#111827) in dark mode… accessible with WCAG AA compliance."

Color-harmony vocabulary for prompts: **monochromatic** (elegant, cohesive), **analogous** (adjacent on the wheel — harmonious, low tension), **complementary** (high contrast), **triadic** (vibrant, balanced). Named palette alternatives to the default AI purple, with moods: **Sunset** (warm, energetic), **Emerald** (fresh, growth), **Amber** (confident, premium), **Sky** (calm, trustworthy); try stone over gray for warmer neutrals.

Tailwind vocabulary that makes prompts precise: color numbers 100–200 = light-mode backgrounds, 500–600 = primary interactive colors, 800–900 = dark-mode backgrounds; spacing on the 4-point grid (Tailwind unit 1 = 4px, 4 = 16px, 8 = 32px) — mobile padding 12–16px, desktop 32–40px, never arbitrary values like 25px.

## Avoiding AI slop

Aura's named "slop tells" — audit generated pages for these, and pre-empt them in prompts:

- Oversized eyebrow labels that add no meaning; random pills, badges, and status dots
- Purple glow lights and gradients that don't support the product ("generic purple landing pages with rounded corners" is aura's named default-output failure)
- Generic illustrations that could belong to any startup; media that doesn't belong to the product's story
- Weak pricing sections — poor contrast, spacing, and conversion hierarchy
- Default fonts and weak hierarchy; titles too bold with excessive letter spacing
- Repeated card shapes and identical section pacing top to bottom; weak hero hierarchy

Root cause, per aura: slop is what one blank prompt gets when it asks the model to invent the product, layout, taste system, media, *and* polish at once. The counters are already in this skill — tokens (Step 3), reference images, chained passes.

The fix loop: spot the weak pattern → name the design issue → add references and rules → replace generic media → fix specific sections → save the working system as a DESIGN.md.

Critique must be specific, never "make this better": "remove generic illustrations and use product-specific media", "reduce the glow and make the contrast cleaner", "make the pricing cards easier to compare", "improve button hierarchy and padding".

Ordering rules that keep passes from fighting each other:

- Fix global styles (type scale, palette, spacing rhythm, buttons) **before** rebuilding any section — later passes inherit the foundation, and downstream iterations amplify existing flaws rather than fix them.
- Spend disproportionate effort on the hero — aura's guidance is ~50% of total time. It sets the quality bar for everything below it.
- Iterate one section at a time with the rest frozen (guard phrases in `prompt-library.md`).
- Fix spacing and hierarchy before adding effects: animation amplifies the base design.
- Coherence check when done: spacing matches across sections, buttons consistent, shadows and surfaces behave identically, CTA visually connected to the hero, motion supports rather than distracts.

## Touch and accessibility

- Buttons **at least 44px tall** on mobile, with **16px spacing** between interactive elements.
- Real focus states — never `outline: none` without a replacement.
- Semantic elements and `aria-label` on icon-only buttons.
- Target WCAG 2.1 AA contrast. This constrains the "subtle contrast" rule in `SKILL.md`: muted is good, illegible is not. Body text against its background needs 4.5:1; large text (18px+, or 14px bold) needs 3:1.
- Never rely on color alone to convey meaning; test against color-blindness.

## Layout patterns worth naming

Naming a known pattern gets a better result than describing one from scratch: **bento grid** (mixed-size cells via row/col span), **sidebar navigation** with active-state indicators, **modal dialog** with overlay and fade-in, **action bar / toolbar** with dividers, **list layout** with avatar + description + chevron, **masonry gallery** (aspect-ratio-preserving grid, lazy loading, lightbox on click), **inspector panel** (collapsible sections, form controls, search filter at top), **comprehensive footer** (company info / link columns / newsletter signup, stacking to one column on mobile).

The four responsive patterns aura names, which describe *how* a layout should change rather than just that it should:

| Pattern | Behaviour |
|---|---|
| **Column drop** | Multi-column stacks vertically as width decreases; order = importance |
| **Layout shifter** | Elements *reposition*, not merely stack — e.g. gallery moves from left to above |
| **Off canvas** | Secondary content lives off-screen, revealed on demand (drawer nav) |
| **Mostly fluid** | Grid reflows (4 → 2 → 1 per row) and only stacks at the smallest size |

"Make it responsive" is the weakest possible instruction here. Name the pattern and the breakpoints.

When specifying a grid, aura's checklist is: columns per breakpoint, gap sizes, whether items are equal-height or aspect-ratio-locked, which items span multiple rows/columns, and min/max item sizes. Default gaps when the brief doesn't say: 16px horizontal, 24px vertical; 24px between sections, 16px inside cards and between components.

Bento principles from the layout guide: larger cells signal more important content; keep cell spacing consistent; found the layout on a grid system (4×4, 3×3); keep it balanced despite mixed sizes; and plan the single-column mobile collapse *including its stacking order*.

## Layout prompt shape

Every worked example in `/learn/prompt-for-layout` follows one shape — overview, numbered sections, styling specs, responsive behavior, each slot concrete:

```
Create a {page type} layout with:
1. {section — placement and proportions: "fixed sidebar (240px wide)", "gallery on the left (60% width)"}
2. {section — contents and counts: "grid of 4 small metric cards (1x1) in the top row"}
3. {…}
Use {styling specs: radius, padding, border and background hexes}.
{Responsive behavior: what stacks or collapses at which breakpoint, and in what order.}
```

The guide's closing best-practices list: start with a clear overview of the structure; specify dimensions or proportions; include responsive behavior; mention spacing, padding, and margins; define the visual hierarchy; reference style guidelines if available.

## Device framing

For mockups, framing the UI lifts it considerably:

- Browser window with macOS traffic lights (red/yellow/green, top-left)
- iPhone frame with notch / Dynamic Island
- iPad Pro frame, thin bezels, rounded corners
- Laptop/MacBook frame, screen tilted ~15°
- Desktop monitor, thin bezels, power button, visible stand

Name the exact device — "iPhone 15 Pro" beats "a phone frame". Adding environment (angle, shadow, surface) makes it read as a real product shot. Tilt angles in aura's examples range from 10° (phone) to 15° (iPad/laptop) — either reads natural. Aura's fill-in template:

```
Create a {design type} and place it inside a {specific device model} frame.
Add {contextual elements} like a status bar, and {environmental details} such as {surface/background}.
Position the device at a {angle/perspective} with {lighting effects}.
```

Contextual elements are what sell the frame: URL bars in browser chrome, status bars with realistic time and battery on phones. The guide's own example: "iPhone 15 Pro at a slight angle (10°) with a subtle drop shadow, on a gradient background with a soft reflection beneath the device."

## Media: images and video

**Plan media as a per-section system**, not one hero image: hero, features, use cases, social proof, product screenshots, background motion, CTA. Subjects must be contextual, never generic: "this fintech product needs a security dashboard" — not "business person / team / abstract gradient".

**Video restraint taxonomy:** *loop* = subtle ambient motion (hero backgrounds, environments); *once* = first-load reveal, then stop; *hover* = cards and galleries, so "the page stays calm until the user shows intent". Don't animate every section — "if every section moves, nothing feels important." Video earns its place only for atmosphere behind copy, product interactions clearer in motion, or hover/loop moments. Never auto-play content without controls. The broader test for any interactive element: does it clarify the product's core promise? A before/after slider fits an interior-design page because transformation *is* the promise; the same slider on a pricing page is decoration.

**Generation workflow:** generate all image slots in one batch using the surrounding page copy as context; regenerate weak ones individually. Fallback prompt for any slot: the section's own title. When attaching a reference image to steer generation, it controls five levers: subject matter, perspective, color and lighting, product context, and placement. Sources beyond generation: 4K Unsplash for high-res backgrounds; Midjourney or Nano Banana for replacing broken or generic AI images. For image-to-video, pick the one image where motion clarifies the product; keep the clip short, readable, and palette-matched to its still.

**Technical floor:** 2× resolution for retina, WebP with `<picture>` fallback, `loading="lazy"`, explicit width/height. All images share palette and style. Audit for: too-perfect faces, wrong hands, nonsensical product screenshots, and broken image URLs (a known AI failure — check every src resolves).

**Asset recipes** from the compose guide: logos at 120×36px with background removed, instead of generic AI text logos; background textures at 16:9, blended soft-light (or screen) at reduced opacity, alpha-mask faded at the edges, absolutely positioned for scroll effects; video backgrounds likewise soft-light with reduced brightness.

## Writing a DESIGN.md

Style adjectives ("skeuomorphic", "premium") explore a direction but leave surfaces, shadow depth, type scale, and component relationships to guesswork. A DESIGN.md worth passing via `--design` specifies: mood; surfaces and materials; type scale and font direction; color and contrast rules; button and card treatment; image/video behavior; section rhythm and spacing; pricing, CTA, and responsive patterns; motion rules.

The best source is a page that already works: distill a successful generation into those rules and save it — the "save the working system" step of the slop fix-loop, and how a one-off win becomes a repeatable house style. A second on-ramp: distill a live site you admire into the same rules ("design DNA" — structure, layout, visual direction, spacing, section logic) to understand *why* it feels premium, not to copy it. The 12,000-character truncation still applies; front-load what matters.

Split context by kind: reusable product rules (naming, tone, hard constraints) belong in the agent's standing context (CLAUDE.md/AGENTS.md); a DESIGN.md carries visual DNA and travels with `--design` only when the page needs that look.

## Libraries for richer pages

Only when the page genuinely calls for it, and remember each is a network dependency:

| Library | Use |
|---|---|
| **GSAP** | Professional timeline/scroll animation |
| **Three.js** | 3D scenes, models, shader backgrounds |
| **Lenis** | Weighted, smooth scrolling — the "expensive site" scroll feel |
| **Vanta.js** | Animated backgrounds, minimal config |
| **COBE.js** | Interactive 3D globe (tiny) |
| **Particles.js** | Particle backgrounds |
| **Matter.js** | 2D physics interactions |
| **Spline** | Interactive 3D scenes and backgrounds, design-tool workflow |

Inspiration sources, by what you need: Supahero.io (hero sections), Bentogrids.com (bento/feature layouts), CTA.gallery (CTAs), Mobbin.com (real shipped products), Dribbble (general, filter to web design), Unicorn.studio (animated backgrounds).

Component sources aura lifts from: UIVerse, CodePen, 21st.dev, Codrops, React Bits. The transplant trick: copy a component's HTML/CSS into the prompt with "change style" to restyle one element into the page's system.

## Prompting technique

For a human writing the prompt, or an agent composing one for `generate.mjs`:

- **Mood vs. mechanics.** "Premium cinematic landing page" gives the model a mood; naming scrolling behavior, animation timing, 3D depth, and page pacing gives it mechanics. Mechanics win.
- **Explore breadth before refining depth.** Run the same brief through 2–3 different token sets or directions, keep the strongest foundation, then iterate on that one. The named mistake is trying to perfect the first output.
- **Chain, don't one-shot.** Aura's own guidance treats the first output as a draft — then refine copy, motion, missing sections separately. This is what the `iterate` intent is for.
- **Name breakpoints explicitly.** "3 columns above 1024px, 2 from 768–1023px, 1 below" beats "make it responsive".
- **Reference known products** for style ("in the style of Apple's iOS settings"). Note: `SKILL.md` forbids naming these in the *output copy*, not in your prompt.
- **Give real constraints** — hex codes, radii, spacing — rather than adjectives.
- **Persona-based prompting.** "…as if you were an experienced UI designer specializing in SaaS products."
- **Ask for accessibility explicitly.** "WCAG 2.1 AA compliance, proper aria labels, keyboard navigation, focus states" — reinforces the quality floor from the prompt side.
- **Share a snippet you like** and ask for the page to follow its component structure.
- **Write a real `<title>`.** A clear promise for the specific page, plus the brand when it helps recognition — never "Home", "Landing Page", or "Page 1".

Meng To's own template, structurally:

```
Create a landing page in the style of {reference} for {concept}.
Use {primary button} and {secondary button}.
Use this {hero} and {features, testimonials, cta, footer}.
Apply {snippet} to all strokes.
Animate {keyframes, scroll behavior}.
Use these assets for avatars: {…} and larger images: {…}
```

The shape is the lesson: reference, then components, then styling, then motion, then assets — each slot filled with something concrete rather than described.

## Source

- https://www.aura.build/learn/tips-for-prompting
- https://www.aura.build/learn/prompt-for-typography — typography builder, pairing strategies, worked prompts
- https://www.aura.build/learn/prompt-for-styling — style types, color psychology, accessibility checker
- https://www.aura.build/learn/prompt-for-animation — recipes, timing tables, animation builder
- https://www.aura.build/learn/prompt-for-layout — layout builder, worked prompts, device-framing template
- https://www.aura.build/learn — video curriculum (DESIGN.md workflow, avoiding AI slop, model comparisons, Gemini-specific sessions)
- Creator: Meng To — https://aura.build/meng
