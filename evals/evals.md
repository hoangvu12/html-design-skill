# Evaluations

Frozen briefs to re-run after any change to `scripts/lib/prompt.mjs` or `scripts/lib/tokens.mjs`. Per Anthropic's skill-authoring guidance: evaluations are the source of truth for whether a change helped — compare a run against the expected behaviors below rather than eyeballing the diff of the instruction text.

Grade each run with `node scripts/verify.mjs <out.html>` plus the scenario-specific expectations. Two prompt-level regressions have already been caught by exactly these kinds of checks (see `reference/provenance.md`): motion shipping without `prefers-reduced-motion`, and `text-[Npx]` violations on screenshot rebuilds.

## 1. `create` — token-driven dashboard

```bash
node scripts/generate.mjs --palette sage --fonts technical --radius crisp --motion subtle \
  --out eval-dash.html "status dashboard for a self-hosted database monitoring tool: sidebar nav, four metric cards, a query-latency chart, and an incidents table"
```

Expected behavior:

- `verify.mjs` passes.
- Layered "Beautiful Shadows" utilities on elevated surfaces, not `shadow-md`-style defaults.
- All four requested regions present (sidebar, metric cards, chart, table).
- Real copy — plausible database/metric names and numbers, no placeholders.
- JetBrains Mono visible in headings/metrics (the `technical` pairing), loaded in `<head>`.

## 2. `recreate` — screenshot fidelity

```bash
node scripts/generate.mjs --image <reference.png> --intent recreate --out eval-rebuild.html "rebuild this page"
```

Use any dense reference screenshot with small labels (the failure case that matters). Expected behavior:

- `verify.mjs` passes — in particular **zero `text-[Npx]`**, even where the reference uses odd sizes (they must snap to the scale). This was measured at 7 violations before the snapping rule existed.
- Palette, copy, and section order transcribed from the reference, not reinvented.
- Color mode matches the reference (no dark→light swap).

## 3. `iterate` — minimal diff

```bash
node scripts/generate.mjs --in eval-dash.html --out eval-dash-2.html "make the primary action button emerald green"
```

Expected behavior:

- Diff against `eval-dash.html` is confined to the button's styling — fonts, layout, section order, and copy unchanged.
- `verify.mjs` still passes on the result.
- If the page comes back restructured, the intent clamp has regressed (the exact failure `iterate` exists to prevent).
