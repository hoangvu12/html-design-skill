/**
 * Design-system token catalogue.
 *
 * These are the options aura.build offers in its DESIGN.md picker, with the
 * descriptions kept verbatim from `designSystemPromptContext` in its client
 * bundle. The descriptions matter more than the labels: picking an option in
 * aura doesn't set a CSS variable, it appends the description sentence to the
 * prompt. So these strings *are* the mechanism, and paraphrasing them loses
 * whatever tuning went into the originals.
 *
 * Consumed by generate.mjs (--palette, --fonts, …) and by the agent, which can
 * present these as choices when a brief doesn't pin down a direction.
 */

/** Single-select groups. Key = CLI flag name, `label` = prompt category. */
export const GROUPS = {
  fonts: {
    label: "Typography",
    flag: "--fonts",
    options: {
      editorial: {
        label: "Editorial serif",
        description:
          "Use Newsreader for primary headings, Instrument Serif for secondary heading moments, and Geist for body and UI copy. Keep headlines elegant, high-contrast, and balanced.",
      },
      interface: {
        label: "Interface",
        description:
          "Use Geist for confident medium-weight headings and Inter for neutral body and UI copy. Keep hierarchy crisp and interface-friendly.",
      },
      technical: {
        label: "Technical",
        description:
          "Use JetBrains Mono for technical headings, labels, metrics, and small UI details with Geist for refined body copy.",
      },
      luxury: {
        label: "Luxury editorial",
        description:
          "Use Cormorant for hero headings, Playfair Display for secondary heading moments, and Plex Serif for premium editorial body rhythm.",
      },
      expressive: {
        label: "Expressive product",
        description:
          "Use Bricolage Grotesque for expressive product headings and Manrope for polished body and UI copy. Keep shapes confident, modern, and slightly playful.",
      },
      classic: {
        label: "Classic contrast",
        description:
          "Use Playfair Display for elegant primary headings, Instrument Serif for refined pull quotes or subheads, and DM Sans for readable body copy.",
      },
      corporate: {
        label: "Structured corporate",
        description:
          "Use IBM Plex Serif for structured editorial headings, IBM Plex Mono for precise secondary labels, and IBM Plex Sans for durable interface copy.",
      },
      impact: {
        label: "High impact",
        description:
          "Use Oswald for compact, high-impact headings and Work Sans for steady body and UI copy. Keep hierarchy bold without making paragraphs feel compressed.",
      },
    },
  },

  palette: {
    label: "Color palette",
    flag: "--palette",
    options: {
      lime: {
        label: "Charcoal & lime",
        description:
          "Use charcoal surfaces, warm off-white text areas, and a sharp lime accent only for important actions and highlights.",
      },
      cobalt: {
        label: "Porcelain & cobalt",
        description:
          "Use porcelain neutrals, deep ink text, restrained cobalt accents, and soft cool-gray borders for a precise product feel.",
      },
      coral: {
        label: "Dark ink & coral",
        description:
          "Use dark ink backgrounds, muted panels, coral accents, and warm light text for a cinematic but usable interface.",
      },
      olive: {
        label: "Paper & olive",
        description:
          "Use paper-like warm neutrals, muted olive accents, and dark botanical text. Keep contrast calm and tactile.",
      },
      sage: {
        label: "Sage & green",
        description:
          "Use pale sage surfaces, graphite text, and grounded green accents for a calm technical interface with organic warmth.",
      },
      amber: {
        label: "Slate & amber",
        description:
          "Use slate surfaces, crisp light typography, and amber highlights for alert states, metrics, and decisive product actions.",
      },
      rose: {
        label: "Quartz & rose",
        description:
          "Use soft quartz backgrounds, muted rose accents, and deep plum text for polished editorial interfaces with warmth.",
      },
      aqua: {
        label: "Carbon & aqua",
        description:
          "Use carbon-black panels, luminous aqua accents, and cool mint highlights for precise futuristic dashboards and tools.",
      },
    },
  },

  spacing: {
    label: "Spacing",
    flag: "--spacing",
    options: {
      dense: {
        label: "Dense 4px",
        description:
          "Use a dense 4px-based spacing rhythm for tools and dashboards. Keep controls close, readable, and aligned.",
      },
      moderate: {
        label: "Moderate 8px",
        description:
          "Use an 8px spacing rhythm with moderate gaps, comfortable cards, and consistent section padding.",
      },
      editorial: {
        label: "Editorial",
        description:
          "Use generous editorial spacing with strong section breaks, large negative space, and deliberate content groupings.",
      },
    },
  },

  radius: {
    label: "Radius",
    flag: "--radius",
    options: {
      crisp: {
        label: "Crisp 2-4px",
        description:
          "Use crisp 2-4px radii for a precise, technical look. Avoid pill shapes except for small status indicators.",
      },
      restrained: {
        label: "Restrained 8-12px",
        description:
          "Use restrained 8-12px radii on cards, inputs, and panels. Keep inner controls slightly tighter than containers.",
      },
      rounded: {
        label: "Rounded 16-24px",
        description:
          "Use rounded 16-24px surfaces for a friendly, app-like feel while preserving tight alignment and clear edges.",
      },
    },
  },

  elevation: {
    label: "Elevation",
    flag: "--elevation",
    options: {
      flat: {
        label: "Flat",
        description:
          "Use mostly flat surfaces with subtle borders and tonal background changes instead of heavy shadows.",
      },
      soft: {
        label: "Soft layered",
        description:
          "Use soft, tinted shadows and light layering for depth. Keep shadow direction consistent and avoid generic black haze.",
      },
      glass: {
        label: "Translucent",
        description:
          "Use translucent layered panels with subtle inner borders, restrained blur, and readable contrast.",
      },
    },
  },

  motion: {
    label: "Motion",
    flag: "--motion",
    options: {
      none: {
        label: "Static",
        description:
          "Use no decorative motion beyond essential state transitions. Prioritize a calm static layout.",
      },
      subtle: {
        label: "Subtle",
        description:
          "Use subtle hover, focus, and reveal transitions with transform and opacity. Keep timing quick and restrained.",
      },
      tasteful: {
        label: "Scroll reveals",
        description:
          "Use tasteful scroll reveals, staggered entrances, and tactile hover motion while preserving readability and performance.",
      },
    },
  },

  style: {
    label: "Component style",
    flag: "--style",
    options: {
      tool: {
        label: "Production tool",
        description:
          "Design like a focused production tool: dense but organized information, quiet controls, and predictable scan paths.",
      },
      studio: {
        label: "Premium studio",
        description:
          "Design like a premium studio page: confident typography, considered asymmetry, polished imagery, and high visual contrast.",
      },
      framed: {
        label: "Framed grid",
        description:
          "Use a minimal framed grid layout with thin visible boundary lines outlining each section. Add L-shaped corner brackets on container edges to emphasize the frame. Use subtle diagonal background lines at 1px and very low opacity for light texture. Each section sits inside a precise framed box with thin guide borders, strict vertical and horizontal alignment, and consistent spacing between frames.",
      },
    },
  },
};

/**
 * Multi-select add-ons. Unlike GROUPS these stack, so several can apply at once.
 */
export const POLISH = {
  label: "Polish",
  flag: "--polish",
  options: {
    shadows: {
      label: "Beautiful shadows",
      description:
        "Use layered elevation shadows rather than default Tailwind shadow scales, and keep them neutral rather than tinted.",
    },
    micro: {
      label: "Micro-interactions",
      description:
        "Add rich micro-interactions on every interactive element, including buttons, cards, links, controls, inputs, and media hovers.",
    },
    reveal: {
      label: "Animate in view",
      description:
        "Animate when in view using observers: fade in, slide in, blur in, and reveal element by element with staggered timing.",
    },
    buttons: {
      label: "Dynamic buttons",
      description:
        "Add detailed dynamic buttons with layered hover states, pressed states, loading states, focus-visible states, icon motion, text transitions, tactile shadows, and polished micro-interactions.",
    },
    svglogo: {
      label: "SVG logo branding",
      description:
        "Use SVG logo branding for the site logo and brand marks. Create crisp inline SVG symbols, wordmarks, or monograms with responsive sizing, monochrome and dark-mode variants, and consistent brand lockups.",
    },
    agency: {
      label: "Agency studio",
      description:
        "Make it upscale, agency studio style with big headings, confident typography, premium spacing, polished imagery, and editorial composition.",
    },
    responsive: {
      label: "Strict responsive",
      description:
        "Make the page fully responsive across mobile, tablet, laptop, and desktop with no overlapping text, clipped controls, or broken layout states.",
    },
    images: {
      label: "Rich imagery",
      description:
        "Add rich images and photo avatars throughout the page. Use premium product, lifestyle, editorial, testimonial, team, or customer imagery where it improves credibility and visual depth.",
    },
  },
};

/**
 * Page sections. Aura sends these as content requirements while explicitly
 * telling the model *not* to treat the list order as the page order — worth
 * preserving, since a list of sections otherwise reads as an outline.
 */
export const SECTIONS = {
  hero: "Use a strong above-the-fold hero that establishes the offer, visual direction, primary action, and brand tone.",
  features:
    "Include a clear features section that turns capabilities into concrete user benefits with scannable structure.",
  testimonials:
    "Include testimonials or proof points that make the page feel credible without overwhelming the main conversion path.",
  pricing:
    "Add pricing with clear plan comparison, value framing, and confident call-to-action placement.",
  journey:
    "Add a journey section that shows the customer path, transformation, or step-by-step process.",
  contact:
    "Add a contact section with a low-friction inquiry path and concise trust-building details.",
  trustedby:
    "Add a trusted-by section using Iconify Simple Icons for company logos at 64x64 instead of text logos.",
  story:
    "Add a story section that explains the origin, philosophy, or narrative hook behind the offer.",
  about:
    "Add an about section that introduces the team, company, mission, or core expertise.",
  gallery:
    "Add a gallery section for product imagery, project examples, screenshots, or visual proof.",
  list: "Add a structured list section for benefits, inclusions, services, specs, or comparison points.",
  bento:
    "Add a bento-style section with modular feature cards, media blocks, stats, or compact proof points.",
  footer:
    "Include a polished footer with grounded navigation, contact paths, brand details, and any necessary secondary links.",
};

/** Resolves a group's option, throwing a message that lists valid keys. */
export function resolveOption(groupKey, optionKey) {
  const group = GROUPS[groupKey];
  if (!group) throw new Error(`Unknown token group "${groupKey}".`);
  const opt = group.options[optionKey];
  if (!opt) {
    throw new Error(
      `Unknown ${group.flag} value "${optionKey}". Options: ${Object.keys(group.options).join(", ")}`,
    );
  }
  return opt;
}

/** Human-readable catalogue for `--list-tokens`. */
export function formatCatalogue() {
  const lines = [];
  for (const [key, group] of Object.entries(GROUPS)) {
    lines.push(`${group.flag} <value>   (${group.label})`);
    for (const [id, opt] of Object.entries(group.options)) {
      lines.push(`    ${id.padEnd(12)} ${opt.label}`);
    }
    lines.push("");
  }
  lines.push(`${POLISH.flag} <a,b,c>   (${POLISH.label}, repeatable/comma-separated)`);
  for (const [id, opt] of Object.entries(POLISH.options)) {
    lines.push(`    ${id.padEnd(12)} ${opt.label}`);
  }
  lines.push("");
  lines.push("--sections <a,b,c>  (comma-separated)");
  lines.push(`    ${Object.keys(SECTIONS).join(", ")}`);
  return lines.join("\n");
}
