# html-design

Agent skill that generates standalone single-file HTML pages with Gemini: landing pages, marketing sites, dashboards, pricing pages, UI mockups, or faithful rebuilds from a reference screenshot.

The agent doesn't hand-write the markup. A bundled zero-dependency CLI sends Gemini a detailed design instruction set covering typography, motion timing, layered shadows, an accessibility floor, and guardrails against generic output. The agent's job is to compose the prompt, pick the design tokens, and verify the result.

## Install

```bash
npx skills add hoangvu12/html-design-skill
```

Works with Claude Code, Cursor, Codex, OpenCode, and other agents supported by [skills](https://github.com/vercel-labs/skills). Or clone this repo into your agent's skills directory.

## Setup

One-time setup that opens a browser (Node 18+, no npm dependencies):

```bash
node scripts/auth.mjs      # OAuth against your Antigravity subscription
node scripts/models.mjs    # list what your account can call
```

Credentials are stored in `~/.html-design/config.json`, never in the repo.

## Use

```bash
# from scratch
node scripts/generate.mjs --out pricing.html "pricing page for a time-tracking tool, three tiers"

# with design tokens
node scripts/generate.mjs --palette sage --fonts technical --radius crisp --motion subtle \
  --out app.html "status dashboard for a database monitoring tool"

# rebuild a screenshot faithfully
node scripts/generate.mjs --image ref.png --out rebuild.html "rebuild this dashboard"

# rebuild a screen recording, motion included
node scripts/generate.mjs --video ref.mp4 --out rebuild.html "rebuild this flow with its animations"

# small change, minimal diff
node scripts/generate.mjs --in pricing.html "make the CTA emerald green"

# check the result
node scripts/verify.mjs pricing.html
```

The full workflow, intent selection, and prompt-composition guidance live in [`SKILL.md`](SKILL.md).

## What's inside

- `SKILL.md`: the agent workflow, from picking an intent through composing the prompt, generating, and verifying
- `scripts/generate.mjs`: the generator CLI; `scripts/verify.mjs` is the deterministic quality gate
- `reference/design-system.md`: palettes, font pairings, spacing, radius and motion tokens, exact shadow utilities
- `reference/design-tips.md`: type scales, motion timing tables, layout patterns, media rules, common AI-design tells
- `reference/prompt-library.md`: reusable prompt fragments and Gemini-specific notes
- `evals/evals.md`: frozen briefs for regression-checking prompt changes

## Credits

Design guidance draws on [aura.build](https://www.aura.build) by [Meng To](https://aura.build/meng), who publishes the same material under MIT at [MengTo/Skills](https://github.com/MengTo/Skills). Skill structure follows [Anthropic's skill-authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices).
