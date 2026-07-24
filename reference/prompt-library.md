# Prompt library

Reusable prompt fragments adapted from aura.build's published `/learn` guides. Copy into `generate.mjs` prompts as-is or lightly adapted.

**Contents:** [Model notes (Gemini)](#model-notes-gemini) · [Reference-image prompts](#reference-image-prompts) · [Style Thief](#style-thief) · [Scroll & entrance animation](#scroll--entrance-animation) · [Animation fragments](#animation-fragments) · [Guard phrases](#guard-phrases) · [Media prompts](#media-prompts) · [Structured briefs](#structured-briefs)

## Model notes (Gemini)

The generator calls Gemini; aura's own testing ranks it well for exactly this job:

- "Gemini 3 is the best model at creating animations right now. It's not even close." (gemini-3-animations)
- Image-to-HTML with a reference lands "90% perfect on the first try"; complex layouts and animations that trip up other models work. (gemini-3-changes-everything)
- Named default-output failure: "generic purple landing pages with rounded corners." The fix is style anchors and reference images in the prompt — not a different model.
- A screenshot outperforms ~1,000 words of description: it carries fonts, colors, grid-vs-flex, and icon choices, and models are good at detecting fonts from images.
- Aura routes small text/color edits to a faster model (GPT-5.1 — image analysis "basically instant") and keeps Gemini for UI/layout. Everything here goes through Gemini; the equivalent discipline is `iterate` with tightly-scoped requests.
- Known failure to audit for: **broken image URLs**. Checking every `<img src>` resolves is the minimum polish step.

Cross-model context, from aura's head-to-head comparisons (generation here stays on Gemini; this is for judging where the surrounding agent adds value):

- GPT-5.5 Thinking wins on premium visual polish — spacing, depth, shadows, hierarchy, typography "taste".
- Claude (Opus/Claude Code) wins on workflow: direct file editing, replacing assets in place, keeping context across files, iterating from plain-language feedback. That's exactly the role the agent plays around `generate.mjs`.

## Reference-image prompts

Adapt-not-clone, for `--image` with the `create` intent (divergence mode — the opposite contract from `--intent recreate`, which is fidelity):

> Create a landing page for {product} inspired by this design. Use Iconify Solar Duotone icons and SVG logos for company references. Adapt the layout but change all text, names, and company references.

Follow-up sections in the same visual system:

> Adapt a new section inspired by this image. Change text and names. Use Iconify Solar Duotone icons and maintain the existing color scheme and animation style.

Older checklist skeleton (aura-image-to-html), same divergence idea:

> Create a {type of page} based on this screenshot:
> - Change all text and branding to be unique
> - Use {icon library} icons throughout
> - Make it fully responsive
> - Add modern animations and interactions
> - Use contemporary color schemes

## Style Thief

Extract a design system as JSON from any HTML whose look you want to keep, then reuse it:

> Give me the JSON format of the styles of this design. Think design system. I want: the fonts, colors, spacing, shadows, animation, layout, main button styles, animation script, animation keyframe instructions, adaptive layout, icons...

Then on a new generation: "Adapt to this style" + paste the JSON. The JSON also works as `--design` content.

## Scroll & entrance animation

The scroll-reveal instruction, from aura's animation guide:

> Animate when in view: fade in, slide in, blur in, element by element. Use 'both' instead of 'forwards'. Don't use opacity 0. Add a clip animation to the background, column by column using clip-path.

The two technical rules are the point: `animation-fill-mode: both` (not `forwards`), and no persistent `opacity: 0` resting states — content must survive if scripts or animations fail.

## Animation fragments

One-liners that name a specific effect:

- "Add a 1px border beam animation around the pill-shaped button on hover"
- "Add a vertical text clip slide down animation letter by letter"
- "Add a marquee infinite loop slow animation to the logos using alpha mask"
- "Animate the big card to rotate between 3 cards in a loop. Add prev/next arrows"
- "Add a subtle flashlight effect on hover/mouse position to both background and border of the cards"
- "Add noodles to connect with the circle. Animate the noodles with beam animation"

Shaders must name the technology, or the model fakes the effect in CSS and fails:

- "Create a shader background using Three.js with floating particles"
- "Add an iridescent silk effect to the hero section background"
- "Implement a water ripple shader effect behind the content"
- "Add interactive rain to the hero with ripple response and glassy refraction, reacting to cursor/touch; keep the copy readable under the motion"

## Guard phrases

Clamp scope on `iterate` passes:

- "Keep all the style, shadows, layered animations, only take the content from previous iteration."
- "Don't change anything else, keep the hero or keep the nav bar the way it was."

Prescriptive replacement beats vague referencing: "I want this button to replace the blue button here", not "use this button."

## Media prompts

- Ask for image *roles*, not "add images": "I want more images in the layout. I want a beautiful image of the team and … a hero that has more visuals … a gallery or visuals that would fit my website."
- Focused fix with interaction: "In the hero section, I want the title to not be overlapping with the image … I want the image to be interactive. So when I hover, it is going to play the video."
- Fallback image prompt for any slot: the section's own title.

## Structured briefs

Config-style fragment:

> Layout: Bento Grid / Style: Monochromatic Blue / Typography: Inter + Playfair Display / Animation: Subtle hover effects / Components: Cards, Buttons, Navigation / Theme: Professional SaaS

Critique pattern for iterate passes — name the fixes, never "make it more premium":

> Increase the hero image depth, soften the card shadows, tighten the button padding, and make the section spacing match the reference.

Multi-page consistency: "Change this to a features page" — fonts, colors, animations, and components stay; only content adapts.

Repurposing template: "Turn this into 8 sections for instagram slides: each section is full-width with 3/4 aspect ratio card v-center h-center inside like a site section with h-screen pagination: 1 cover, 6 sections explaining the steps, 1 cta."
