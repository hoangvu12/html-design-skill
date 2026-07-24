# Aura's design-token vocabulary

Extracted from `designSystemPromptContext-BnlLfRb1.js` in aura.build's client bundle — the module that turns its DESIGN.md picker into prompt text. These are the exact options aura offers its own users, so they're a vetted vocabulary rather than invented suggestions.

Use this when a brief is vague ("make it look premium") and needs to be turned into concrete constraints, or when composing a DESIGN.md to pass via `--design`.

**Contents:** [Shadows](#shadows) · [Font pairings](#font-pairings) · [Palettes](#palettes) · [Spacing](#spacing) · [Radii](#radii) · [Elevation](#elevation) · [Motion levels](#motion-levels) · [Sections](#page-sections) · [Icons](#icon-sets) · [Product tone](#product-tone)

## Shadows

Aura ships three exact shadow utilities under the label "Beautiful Shadows Skill". Copy them verbatim — the layered stacks are what separate them from Tailwind's defaults, and retyping them approximately defeats the point.

**Beautiful sm** — compact cards, form controls, pills, quieter surfaces:
```
shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.1),0px_1px_0px_0px_rgba(25,28,33,0.02),0px_0px_0px_1px_rgba(25,28,33,0.08)]
```

**Beautiful md** — cards, panels, popovers; the default elevated surface:
```
shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06),0px_1px_1px_-0.5px_rgba(0,0,0,0.06),0px_3px_3px_-1.5px_rgba(0,0,0,0.06),_0px_6px_6px_-3px_rgba(0,0,0,0.06),0px_12px_12px_-6px_rgba(0,0,0,0.06),0px_24px_24px_-12px_rgba(0,0,0,0.06)]
```

**Beautiful lg** — hero media, feature callouts, modal-like containers, strongest lift:
```
shadow-[0_2.8px_2.2px_rgba(0,_0,_0,_0.034),_0_6.7px_5.3px_rgba(0,_0,_0,_0.048),_0_12.5px_10px_rgba(0,_0,_0,_0.06),_0_22.3px_17.9px_rgba(0,_0,_0,_0.072),_0_41.8px_33.4px_rgba(0,_0,_0,_0.086),_0_100px_80px_rgba(0,_0,_0,_0.12)]
```

Rules that ship with them: don't mix these with default Tailwind shadow scales on the same component, and keep them neutral — don't tint them with strong colors.

Aura's separate elevation hierarchy, for deciding *which* level an element gets: L1 cards and panels → L2 buttons and inputs → L3 dropdowns and tooltips → L4 modals and overlays. Keep shadow direction consistent (usually bottom-right) and test in both themes.

## Font pairings

Eight vetted combinations. Each names roles explicitly, which is more useful than a flat font list.

| Pairing | Roles |
|---|---|
| Editorial serif | **Newsreader** headings, **Instrument Serif** secondary, **Geist** body/UI |
| Interface | **Geist** medium-weight headings, **Inter** body/UI |
| Technical | **JetBrains Mono** headings/labels/metrics, **Geist** body |
| Luxury editorial | **Cormorant** hero, **Playfair Display** secondary, **Plex Serif** body |
| Expressive product | **Bricolage Grotesque** headings, **Manrope** body/UI |
| Classic contrast | **Playfair Display** headings, **Instrument Serif** pull quotes, **DM Sans** body |
| Structured corporate | **IBM Plex Serif** headings, **IBM Plex Mono** labels, **IBM Plex Sans** body |
| High-impact | **Oswald** compact headings, **Work Sans** body |

Pairing principle from aura's typography guide: effective combinations create contrast while sharing a subtle connecting quality. Contrast by classification (serif + sans), by weight (Inter 900 + Inter 400), by size, or by shared historical period.

Also worth knowing as categories: condensed faces (IBM Plex Condensed) for data-dense layouts, expanded faces (Encode Sans Expanded) for airy headline impact.

## Palettes

Described as intent rather than hex, which is how they're meant to be prompted.

- Charcoal surfaces, warm off-white text, sharp **lime** accent for important actions only
- Porcelain neutrals, deep ink text, restrained **cobalt** accents, cool-gray borders
- Dark ink backgrounds, muted panels, **coral** accents, warm light text — cinematic but usable
- Paper-like warm neutrals, muted **olive** accents, dark botanical text — calm and tactile
- Pale sage surfaces, graphite text, grounded **green** accents — calm technical with organic warmth
- Slate surfaces, crisp light type, **amber** highlights for alerts, metrics, decisive actions
- Soft quartz backgrounds, muted **rose** accents, deep plum text — polished editorial warmth
- Carbon-black panels, luminous **aqua** accents, cool mint highlights — futuristic dashboards

Distribution rule (60-30-10): roughly 70–80% neutrals for text/backgrounds/borders, 15–20% secondary, 5–10% primary for main actions and brand. Reserve red for errors, green for success, yellow for warnings — and never rely on color alone to carry meaning.

## Spacing

- **Dense 4px rhythm** — tools and dashboards. Controls close, readable, aligned.
- **8px rhythm** — moderate gaps, comfortable cards, consistent section padding.
- **Editorial** — generous, strong section breaks, large negative space, deliberate grouping.

## Radii

- **2–4px** — precise, technical. Avoid pill shapes except small status indicators.
- **8–12px** — restrained, on cards/inputs/panels. Keep inner controls slightly tighter than containers.
- **16–24px** — friendly, app-like, while preserving tight alignment.

## Elevation

- Mostly flat, subtle borders and tonal background shifts instead of heavy shadows
- Soft tinted shadows with light layering; consistent direction, no generic black haze
- Translucent layered panels, subtle inner borders, restrained blur, readable contrast

## Motion levels

- **None** — no decorative motion beyond essential state transitions; calm static layout
- **Subtle** — hover, focus, and reveal transitions on transform/opacity; quick and restrained
- **Tasteful** — scroll reveals, staggered entrances, tactile hover, preserving readability and performance

## Page sections

Available section types: hero, features, testimonials/proof, footer, journey, pricing, contact, trusted-by, story, about, gallery, structured list, bento.

The instruction aura wraps them in matters more than the list:

> Treat these as content requirements, then choose the natural information architecture and page flow for the product instead of following the list order.

Section briefs worth borrowing verbatim:
- **Hero** — establish offer, visual direction, primary action, and brand tone above the fold
- **Features** — turn capabilities into concrete user benefits with scannable structure
- **Testimonials** — credible without overwhelming the main conversion path
- **Trusted-by** — Iconify Simple Icons company logos at 64×64 rather than text logos
- **Bento** — modular feature cards, media blocks, stats, compact proof points

## Icon sets

Solar Linear (clean stroke), Solar Duotone Bold (two-tone emphasis for hero/callouts), Solar Broken (technical, distinctive), Lucide (crisp minimal line), MingCute Line (rounded friendly), MingCute Fill (weightier filled moments), IconaMoon (contemporary balanced), Basil (soft, product-app character).

Note aura's own markup: `<iconify-icon>` elements, **not** full inline SVG. See `icons.md`.

## Product tone

- **Production tool** — dense but organized information, quiet controls, predictable scan paths
- **Premium studio** — confident typography, considered asymmetry, polished imagery, high visual contrast
- **Framed grid** — thin visible boundary lines per section, L-shaped corner brackets on container edges, 1px very-low-opacity diagonal background lines, strict alignment, consistent spacing between frames

## Note on DESIGN.md size

Aura truncates an attached DESIGN.md at **12,000 characters**, appending `<!-- DESIGN.md truncated for prompt size -->`. Anything longer is silently cut, so front-load what matters when writing one for `--design`.
