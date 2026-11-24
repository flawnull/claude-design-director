# Sources

Checked by fetching each site on 24 Nov 2026. Prefer sources that read as text (API, CLI, npm): they cost a fraction of the tokens of a screenshot. Open an image-only gallery only for a Persuade surface, once, at the direction step, and only if the direction needs grounding.

## References (real sites to borrow craft level from)

| Source | What it is | Readable as text | Use for |
|---|---|---|---|
| godly.design | Curated web, hero, CTA and footer examples; each entry links to the live site | yes, inner pages too | First choice for landing-page references; filter by Hero, CTA or Footer |
| unsection.com | Sections by type (hero, FAQ, pricing, footer) | yes | Section structure |
| awwwards.com | Award sites and collections | yes | Craft bar; skip WebGL show-pieces for tools |
| curated.design | ~2,900 site screenshots by industry and style | partial (images) | One look for a niche industry |
| supahero.io | Hero sections, thumbnails only | partial | Hero composition only |
| details.so | Tagged micro-interactions | partial, code behind paywall | Naming a detail; don't rely on it |
| deck.gallery | Pitch-deck gallery | no (blocks automated fetches, 403) | Only for slide decks, through a real browser |

Borrow the craft level, never the composition, branding or copy.

## Components

- **React, new app with no UI system:** Meta's Astryx. See `astryx.md`.
- **React/Tailwind/shadcn, existing app:** copy the pattern and restyle it with the project's tokens. Sources: 21st.dev (12,000+ components, server-rendered pages list name, license, dependencies and an install command; installs need an API key and the free tier allows 2 copies a day, so read the behaviour and write it yourself), coss.com/ui (formerly Origin UI), spell.sh.
- Never ship a stock component inside a committed visual world unchanged: rebuild buttons, inputs and links in the world's vocabulary.

## Fonts

- **Fontshare** (free for commercial use, ITF Free Font License). List: `curl -s https://api.fontshare.com/v2/fonts`. Download a family: `curl -sL -o f.zip https://api.fontshare.com/v2/fonts/download/<slug>` (for example `switzer`, `general-sans`, `satoshi`, `cabinet-grotesk`, `sentient`). Use the `*-Variable.woff2` file and ship the licence beside it.
- **Google Fonts** through the framework's font loader (Next: `next/font`) or `@fontsource`.
- **Fonts In Use** (fontsinuse.com) to check a pairing in real-world use.
- Avoid the faces every generated site uses unless the brief demands them: Inter as display, Space Grotesk, DM Sans, Plus Jakarta Sans, Outfit, Fraunces, Playfair Display, Newsreader, IBM Plex, Space Mono.

## Colour

One anchor colour from the chosen world, a scale built from it, then a contrast check (body ≥ 4.5:1, large ≥ 3:1). Coolors' contrast checker or any WCAG calculator will do. Never ship a generated five-colour palette as-is. Colour fills whole regions in a committed world; scattered accents on grey read as a template.

## Sound

`uisfx` on npm (uisfx.com): 936 UI sounds, CC0 audio, MIT code. Use sound only for opt-in cues that carry information (an alert, a completed upload), muted by default, with a visible toggle. Two short Web Audio oscillator notes can replace a file entirely.

## Motion

Name the effect before writing it (reveal, stagger, grow, unfold). One authored moment per page, exponential ease-out, starting from a visible state, off under `prefers-reduced-motion`.

## Skip

- For tools and dashboards: background generators, 3D or scroll show-piece galleries, Pinterest.
- Dead links (Nov 2026): animationdictionary.com (TLS error), kinetics.design (no DNS), bencho.xyz (TLS error).
