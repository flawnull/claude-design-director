# design-director

A Claude Code skill that art-directs website and UI builds, so they stop coming out as the same dark SaaS hero with three feature cards.

You ask for a site, a redesign or a new page. It does what a design director would:

1. **Writes the product brief itself** (PRODUCT.md) from your repo, README and live site. It asks you at most three factual questions and never asks for colours, fonts or "references you like".
2. **Finds a direction in your audience's own world**, not your category's. It lists seven visual systems your users know by heart and picks one. With [impeccable](https://impeccable.style) installed, impeccable's catalog roll and decision page do this step. You click once, or say "just build" and click nothing.
3. **Builds from checked free sources:** fonts from the Fontshare API, components from Meta's Astryx or 21st.dev, sounds from uisfx, and references from godly.design and Unsection. Every source was fetched and checked; dead links are listed, so it doesn't send you to them.
4. **Verifies by looking:** screenshots at 1440 and 390 width, taken at rest (animations settled, dev overlays hidden), plus horizontal-overflow and console-error checks. With impeccable, a fresh reviewer judges the result against the direction before it calls the work done.

## Install

As a plugin (works in local and cloud Claude Code sessions):

```
/plugin marketplace add flawnull/claude-design-director
/plugin install design-director@design-director
```

Or as a plain skill:

```bash
git clone https://github.com/flawnull/claude-design-director
ln -s "$PWD/claude-design-director/skills/design-director" ~/.claude/skills/design-director
```

It works as a conductor: when companion skills are installed, it calls each one at its step (impeccable for direction and review, ui-ux-pro-max as a lookup, context7 for library docs, a browser skill for image-only galleries). Meta's Astryx rules, Emil Kowalski's Apple-style motion rules, Vercel's Web Interface Guidelines, Jakub Krehel's typography and accessibility rules, the source list and the screenshot script are built in.

Recommended alongside it: [impeccable](https://impeccable.style) for the direction roll, the decision page and the finish review. Without impeccable, the skill falls back to its own direction method.

Screenshots need Playwright in the project you are designing: `npm i -D playwright && npx playwright install chromium`.

## Use

Ask Claude Code for UI work in plain words: "redesign the landing page", "build a site for X", "make this dashboard look good". The skill triggers on its own. You can also call it by name: `/design-director`.

## What's inside

| File | What it does |
|---|---|
| `skills/design-director/SKILL.md` | The workflow: size the job, product truth, direction, build, verify, hand over |
| `references/sources.md` | Checked sources for references, components, fonts, colour, sound and motion, with what each is good for |
| `references/astryx.md` | When to use Meta's Astryx, and how to add it to an existing Tailwind v4 app without breaking the cascade |
| `references/apple-design.md` | Emil Kowalski's [apple-design](https://github.com/emilkowalski/skills/tree/main/skills/apple-design) skill (MIT), vendored: springs, interruptible gestures, momentum, materials, type tracking and reduced-motion, used in the build and verify steps |
| `references/web-interface-guidelines.md` | Vercel's [Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines) (MIT), vendored: the code-level review checklist in the verify step |
| `references/better-typography/`, `references/better-accessibility/` | Jakub Krehel's [better-typography and better-accessibility](https://github.com/jakubkrehel/skills) skills (MIT), vendored: type rendering rules and WCAG 2.2 rules for the build and verify steps |
| `references/lessons.md` | Failure patterns from real builds: phantom fonts, buttons pushed below the fold, animation artifacts in screenshots |
| `deps.json`, `scripts/freshness.mjs` | Pinned versions of every companion plugin, package and source site, and the check that flags drift |
| `scripts/shoot.mjs` | Screenshots at rest at desktop and phone width, with overflow and console-error checks |

## Staying current

Every tool and site the skill relies on is pinned in `skills/design-director/deps.json` at the version its notes were checked against. `scripts/freshness.mjs` compares the pins with what is installed and published now:
- **Each session:** the skill runs it at most once a week.
- **Every Monday:** a GitHub Action runs it and opens an issue on drift.

A newer tool always wins over an old note. The note then gets re-checked and the pin bumped.

## Contributing

Found a source that's dead, or a lesson from a real build? Open a PR to `references/`. Keep every claim checked: a source needs a fetch result, and a lesson needs the build it came from.

MIT licence.
