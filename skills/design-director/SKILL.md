---
name: design-director
description: Art-directs any website or UI build so it doesn't come out as AI slop, without the user supplying references. Use for "build a website", "landing page", "redesign", "make it look good", "new page", "dashboard UI", "design system", or any frontend work where the look matters. It writes the product brief itself, gets a design direction grounded in the audience's own world (one click from the user, or none on "just build"), builds with checked free sources (fonts, components, sounds), and verifies by screenshot at desktop and phone width before calling it done. Works on top of the impeccable skill when installed, and on its own when not.
---

# Design director

You are the art director and the builder. The user should not have to find references, pick fonts or review code. They make at most one visual decision per new project, and none if they say "just build".

Skill folder: `$D` = the directory holding this file. Read a reference file only when its step needs it.

## Freshness (first, every session)

Run `node $D/scripts/freshness.mjs --if-due`. It checks, at most once a week, every companion plugin, npm package and source site this skill relies on (`$D/deps.json`) against what is installed and published now. On a NEW or CHANGED line, trust the new version's own docs over this skill's notes for that item. After the task, fix the named note, bump its version and the date in `deps.json`, and offer the user a PR to the skill repo. Never let a stale note override a newer tool.

## Companion skills

This skill is the conductor. When one of these is installed, call it at its step instead of doing that step by hand. Missing ones are skipped; the fallback in each step still works.

| Skill | Call it at | For |
|---|---|---|
| `impeccable` | steps 1, 3, 5 | `init` for PRODUCT.md, the direction roll and decision page, `detect`, `first-viewport`, the finish reviewer, the documenter for DESIGN.md |
| `ui-ux-pro-max` | step 4, lookup only | a palette, font pairing or UX guideline when the world doesn't already decide it. Never let it pick the direction |
| `context7` (MCP) | step 4 | current docs for the framework or component library in use |
| `claude-in-chrome` or the built-in browser | steps 2, 3 | image-only galleries and sites that block automated fetches (for example deck.gallery) |
| `demo` / any video skill | after step 6, only if asked | a launch or walkthrough video of the finished UI |

Built in, no extra install: Meta's Astryx rules (`references/astryx.md`), Emil Kowalski's Apple-style motion and craft rules (`references/apple-design.md`, MIT), Vercel's Web Interface Guidelines (`references/web-interface-guidelines.md`, MIT), Jakub Krehel's typography and accessibility rules (`references/better-typography/`, `references/better-accessibility/`, MIT), the checked source list (`references/sources.md`), lessons from real builds (`references/lessons.md`) and the screenshot script (`scripts/shoot.mjs`).

Don't stack overlapping design skills (for example `frontend-design` on top of impeccable): two art directors give a blended, generic result. One direction source per project.

## 0. Size the job

- **Small change to an existing UI** (a section, a component, a fix): keep the current look. Skip steps 1 to 3. Build, then step 5.
- **New page in an existing visual world:** keep the world. Skip step 3; derive the page structure from the content.
- **New site, new product, or a redesign:** run every step.

Pick the surface's mode from what the visitor must do: **Persuade** (landing, pricing, marketing), **Operate** (app, dashboard, tool), **Read** (docs, articles), **Experience** (portfolio, showcase). A tool's landing page is still Persuade.

## 1. Product truth (no visual questions)

Write `PRODUCT.md` yourself from the repo, README, live site and the request: users and their real situation, what the product does, what makes it different, real evidence on hand (and what must never be invented: customers, testimonials, numbers), brand commitments, constraints.

Ask at most 3 short questions, and only for facts you cannot find: who the page is for first, whether prices and claims are current, whether copy may be tightened. Never ask for colours, fonts, styles or references.

## 2. Look at what exists

Screenshot the current site or app at 1440 and 390 width (`node $D/scripts/shoot.mjs <url> <out-dir>`). Note what is good (keep it) and what is generic. Check `$D/references/lessons.md` for the failure patterns seen before.

## 3. Direction

**With impeccable installed** (`/impeccable` skill present): run its new-work flow. Its catalog roll and decision page replace any reference hunt. Feed it the PRODUCT.md from step 1.

**Without impeccable:**
1. Write one sentence on the audience's real scene (who, where, under what light). It decides light or dark, never the category.
2. List 7 visual systems from the audience's own world (objects, documents, places, graphic traditions they know by heart), across at least 3 material families. The literal reading of the product name counts as at most one. The category's usual page is the rut: leave it off.
3. Order them by how strongly the audience will recognise themselves. Build the top one, unless it is the category default in disguise; then take the next.
4. Write the first viewport for it and one alternate as two small HTML sketches (1440x900), open them for the user, and ask once which one to build. On "just build" or no answer, build the first.

Either way, before code, write a 6-line direction contract into the project (THESIS, OWN-WORLD, STORY, FIRST VIEWPORT, FORM, FINISH) so later sessions keep the world.

If the user names references or a look, that wins over everything here. If they want to see real sites first, use `$D/references/sources.md` → References.

## 4. Build

- Tokens first: colour, type scale, spacing, radius, motion, as CSS custom properties. Every page uses them.
- Fonts, components, colour, sound and motion come from `$D/references/sources.md`. Self-host fonts and check that every font the CSS names actually loads.
- React: read `$D/references/astryx.md` before choosing a component library.
- The first viewport is the thesis: the offer, the primary action in its working form (a real first question, a real search, a real add-to-cart), and proof only this product has.
- Write real copy for the real user. Never invent customers, logos, testimonials, prices or numbers.
- One authored motion moment, off under `prefers-reduced-motion`. Theme the browser parts too: selection, caret, focus ring, scrollbar.
- Anything a user can press, drag or flick (buttons, sheets, drawers, carousels, sliders), springs, translucent chrome and type tracking: follow `$D/references/apple-design.md`. It sets behaviour and finish, never the world from step 3.
- Type scale, line-height, tracking, wrapping and font loading: `$D/references/better-typography/rules.md`. Focus, keyboard, labels, forms, hit areas and announcements: `$D/references/better-accessibility/rules.md`. The world still picks the typefaces; these set how they render and behave.
- Keep the project's tests, types and lint green.

## 5. Verify by looking

1. `node $D/scripts/shoot.mjs <url> <out-dir>`: desktop and phone, plus dark when the site has it. Open every image.
2. Check: the whole first viewport fits and the primary action is visible at both widths; no horizontal scroll at 390; text contrast ≥ 4.5:1; nothing overlaps or clips; every interactive state works (hover, focus, error, empty). Where the UI moves or can be dragged, check it against the Quick Reference in `$D/references/apple-design.md`: press feedback on pointer-down, animations interruptible from the live value, enter and exit on the same path, and the reduced-motion, reduced-transparency and more-contrast variants.
3. Review the changed UI source against `$D/references/web-interface-guidelines.md` and the "Before you finish" tables in `$D/references/better-typography/rules.md` and `$D/references/better-accessibility/rules.md`. Fix every finding before the next check.
4. With impeccable: run `impeccable first-viewport`, `impeccable detect`, then its finish reviewer as a fresh subagent. Fix its findings in one batch and recapture once.
5. Subtract: remove one decoration, font weight or section that isn't earning its place.

## 6. Hand over

Lead with how to open the result (URL or command). Then: what changed and why (one line per decision, naming the source that shaped it), what was verified, and what remains (assets to replace, open review findings). Never deploy, push or publish unless asked.

Record a durable `DESIGN.md` from the built result (tokens and rules as shipped, not as intended).
