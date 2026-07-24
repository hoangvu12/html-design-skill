# Icon libraries

Pick one and use it consistently — mixing libraries in one page is immediately visible.

**Default: Lucide.** Use it unless the user names a different library.

If the user mentions a library by name anywhere in the conversation ("use phosphor icons", "solar linear"), switch to it.

**Taste note** (aura's Gemini masterclass): Lucide has become the most common AI-generated-page look — safe, but part of the "default AI" signature. When a page should feel distinctive, prefer `--icons solar` (Solar Duotone Bold for hero/callout moments). Either way, always name the icon library in the prompt: models cannot draw good custom icons, so the choice must be outsourced to a named set. For company logos, ask for "SVG logo monochrome" (Simple Icons) rather than image files.

---

## Lucide (default)

```html
<script src="https://unpkg.com/lucide@latest/dist/umd/lucide.min.js"></script>
```

Usage: `<i data-lucide="arrow-right"></i>`

Requires an init call at the **end of `<body>`**:

```html
<script>lucide.createIcons();</script>
```

Use **1.5 stroke width**. Set it via class on the element (`class="w-5 h-5"` plus `stroke-width="1.5"`) — the default 2 reads as heavy at small sizes.

> If icons render as blank space, the init call is missing or ran before the elements existed. It must come after the markup.

---

## Iconify

One script, every icon set. No init call needed — it resolves icons at runtime over the network.

```html
<script src="https://code.iconify.design/3/3.1.1/iconify.min.js"></script>
```

Usage: `<iconify-icon icon="PREFIX:icon-name"></iconify-icon>`

Aura's own prompt specifies the `<iconify-icon>` custom element and explicitly says to use it **instead of pasting full inline SVG** — inline SVG bloats the file and loses the single point of control over sizing and stroke. The older `<span class="iconify" data-icon="…">` form still works and Iconify upgrades it in place, but prefer the element.

| Set | Prefix | Example |
|---|---|---|
| Solar (linear) | `solar` | `solar:home-linear` |
| Solar (duotone bold) | `solar` | `solar:home-bold-duotone` |
| Solar (broken) | `solar` | `solar:home-broken` |
| Lucide | `lucide` | `lucide:arrow-right` |
| MingCute (line) | `mingcute` | `mingcute:home-1-line` |
| MingCute (fill) | `mingcute` | `mingcute:home-1-fill` |
| IconaMoon | `iconamoon` | `iconamoon:home` |
| Basil | `basil` | `basil:home-outline` |
| Material Design | `mdi` | `mdi:account` |
| Phosphor | `ph` | `ph:house` |
| Tabler | `tabler` | `tabler:settings` |
| Heroicons | `heroicons` | `heroicons:bell` |
| Simple Icons (brand logos) | `simple-icons` | `simple-icons:stripe` |

Character of each, per aura: Solar Linear for clean stroke-based UI; Solar Duotone Bold for two-tone emphasis in hero/callout moments; Solar Broken for a distinctive technical feel; Lucide for crisp minimal line work; MingCute Line for rounded and friendly; MingCute Fill when a moment needs more weight; IconaMoon for contemporary and balanced; Basil for soft, product-app warmth.

**Brand logos:** for a trusted-by strip, use Simple Icons at 64×64 rather than setting company names as text.

> Iconify fetches icons from its API at runtime, so icons won't render offline. Use Lucide (bundled UMD) if the file must work without network.

---

## Font Awesome

```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/js/all.min.js"></script>
```

Usage: `<i class="fa-solid fa-house"></i>`

---

## Bootstrap Icons

A stylesheet, not a script:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
```

Usage: `<i class="bi bi-house"></i>`

---

## Sizing

Size icons with Tailwind (`w-4 h-4`, `w-5 h-5`) rather than font-size, and match them to adjacent text — an icon noticeably larger than the label beside it is a common tell. For inline-with-text icons, `w-4 h-4` alongside `text-sm` is a safe pairing.
