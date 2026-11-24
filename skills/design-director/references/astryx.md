# Astryx (Meta's design system)

`@astryxdesign/core`: React 19 and StyleX, 150+ accessible components, prebuilt CSS, theme packages and a CLI with offline docs. It was in beta (0.7.x) as of Nov 2026, MIT licence. Site: astryx.atmeta.com.

## Freshness check (run first)

These notes were verified against the version recorded in `deps.json` (0.7.17 on 24 Nov 2026). `scripts/freshness.mjs` flags a newer release; `npm view @astryxdesign/core version` checks by hand.
- Same version: use the notes as they are.
- Newer version: the CLI docs (`npx astryx component <Name>`) win over anything below. Re-check the layer order, the token names and the gotchas against the new version. Update this file and the version line above, then open a PR on the skill repo, so every user gets the fix.

## When to use it

- **New React app with no UI system:** yes. Start from `npx @astryxdesign/cli build "<what you are building>"`, then look up APIs with `npx astryx component <Name>` (offline, cheap; no web search needed). Theme it to the chosen world through its CSS custom properties, never by wrapping components.
- **Existing Tailwind or shadcn app:** usually no. In one test, 4 components (CommandPalette, Toast, Tooltip, Kbd) added about +160 kB gzip JS (+79%) and +51 kB gzip CSS, because `astryx.css` ships the whole library (308 kB raw). Borrow the pattern instead, unless the app will adopt Astryx widely.
- **Not React:** no.

## Adding it to an existing Tailwind v4 app

1. Put the layer order **above** `@import "tailwindcss"`. Below it, the cascade silently inverts and Astryx's reset beats every utility class.
   ```css
   @layer reset, theme, base, astryx-base, astryx-theme, components, utilities;
   @import "tailwindcss";
   @import "@astryxdesign/core/reset.css";
   @import "@astryxdesign/core/astryx.css";
   @import "@astryxdesign/theme-neutral/theme.css";
   ```
   Leave out `tailwind-theme.css` in an existing app: it remaps Tailwind names such as `rounded-lg` and `shadow-md`.
2. Check token collisions before adding it: list the `--*` names in `astryx.css` plus the theme CSS, and compare them with the app's own. Rename any app token that clashes.
3. Map Astryx tokens onto the app's tokens in an **unlayered** rule, so it beats the theme's layered values: `:root, [data-astryx-theme] { --color-background-surface: var(--app-surface); --color-text-primary: var(--app-ink); --color-accent: ...; --color-error: ...; --color-background-error-inverted: ...; --font-family-body: ...; --radius-element: ...; }`. Error toasts use `--color-background-error-inverted`.
4. Wrap the app once: `<Theme theme={neutralTheme} mode={...}>`, with `neutralTheme` from `@astryxdesign/theme-neutral/built`. The root Theme writes `data-theme` on `<html>`: `light` or `dark`, or removes it for `system`. If the app has its own theme switch, pass its choice as `mode` (auto → `system`) so the two never fight.

## Gotchas

- `CommandPalette` does not highlight the first result: Enter needs ↓ first. Selection arrives through `onValueChange(id)`.
- `useToast()` returns the show function itself: `const show = useToast(); show({ body, type: "info" | "error" })`.
- `createStaticSource(items, { keywords })` comes from `@astryxdesign/core/Typeahead`.
