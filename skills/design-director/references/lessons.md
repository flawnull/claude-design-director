# Lessons from real builds

Failure patterns found in real projects. Check new work against each.

## Before building

- **Phantom fonts.** A dashboard declared `font-family: "Inter"` but never loaded it, so every OS drew its own system font. Check that each family in the CSS has a loaded `@font-face` or framework font import.
- **Dark because the category is dark.** A compliance site for small hardware sellers was dark navy because "dev tool". The audience reads it at a desk in daylight, like a leaflet. Pick light or dark from the use scene.
- **The category look in new clothes.** Dark SaaS split hero with a floating result card is what every checker site ships. The direction that worked came from an object the audience handles every day: the quick-start leaflet in their own product's box.

## While building

- **Put the working action in the first viewport.** The leaflet's panel 1 is the checker's real first question; each answer is a link that opens the checker with that answer filled in (`#a=<encoded answers>`). That beats a "Start" button pointing elsewhere.
- **Measure the first viewport per width.** A six-line headline plus a drawing pushed the primary button below the fold at 1440x900. Fix the content order (actions before illustration) before shrinking type.
- **Phones: don't stack a multi-panel hero into one long column.** Four panels stacked to about 2,400 px. A horizontal scroll-snap strip with the next panel peeking in (86% width) keeps the concept and fits the first screen.
- **No bar down one side of a box.** Result verdicts drawn as a 6 px left border read as template. Use a full tint of the world's spot colour or a full border.
- **Headlines must stay true.** "The rules change on 11 December 2027" implied nothing applied yet, while part of the law already applied. Check every headline claim against the product brief's facts.
- **No fake shortcuts.** A/B/C keycaps (`<kbd>`) on options promised keyboard shortcuts nothing handled. Wire them, or print the letters as plain text.
- **No step eyebrow over a stepper.** "Step 1 of 5" above a panel repeats what the stepper already shows.
- **Dates as one ruler.** Three milestone cards in a separate timeline section became one ruler inside the hero, with a "today" marker placed by date.

## Verifying

- **Capture the rest state.** Playwright's full-page capture resizes the viewport and can restart CSS animations, so a frame shows panels mid-tilt. Wait about 2 s, then inject `*{animation:none!important}` before a full-page shot. A real resize does not replay them; check with `setViewportSize` and `getComputedStyle(el).transform` if unsure.
- **Capture horizontal strips panel by panel.** A full-page phone shot cannot show content inside an `overflow-x` strip. Scroll the strip to each panel and take one viewport shot each.
- **Hide dev overlays** (Next.js dev indicator, Vite error overlay) before judging a capture.
- **Hand the review to a fresh context.** An independent reviewer with only the screenshots, the direction contract and the product brief catches what the builder has stopped seeing.
