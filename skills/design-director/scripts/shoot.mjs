#!/usr/bin/env node
// Screenshot a page the way the design-director skill verifies it:
// desktop 1440x900 and phone 390x844, first viewport and full page, at rest (animations settled
// and frozen), dev overlays hidden, plus a horizontal-overflow check and console errors.
//
//   node shoot.mjs <url> <out-dir> [--dark]
//
// Needs Playwright: it is resolved from the current project first, then from a global install.
// Missing? Run `npm i -D playwright && npx playwright install chromium` in the project.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

const [url, outArg, ...flags] = process.argv.slice(2);
if (!url || !outArg) {
  console.error("usage: node shoot.mjs <url> <out-dir> [--dark]");
  process.exit(2);
}
const out = resolve(outArg);
mkdirSync(out, { recursive: true });

function loadPlaywright() {
  for (const base of [join(process.cwd(), "noop.js"), import.meta.url]) {
    try {
      return createRequire(base)("playwright");
    } catch {
      // try the next location
    }
  }
  console.error("Playwright not found. In the project: npm i -D playwright && npx playwright install chromium");
  process.exit(2);
}

const { chromium } = loadPlaywright();
const schemes = flags.includes("--dark") ? ["light", "dark"] : ["light"];
const sizes = [
  ["desktop", { width: 1440, height: 900 }],
  ["phone", { width: 390, height: 844 }],
];
const FREEZE = "nextjs-portal,vite-error-overlay{display:none!important}*,*::before,*::after{animation:none!important;transition:none!important}";

const browser = await chromium.launch();
let problems = 0;
for (const scheme of schemes) {
  for (const [name, viewport] of sizes) {
    const page = await browser.newPage({ viewport, colorScheme: scheme });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(url, { waitUntil: "networkidle" });
    await page.waitForTimeout(2000); // let entrance motion finish
    await page.addStyleTag({ content: FREEZE });
    const tag = `${name}-${scheme}`;
    await page.screenshot({ path: join(out, `${tag}-top.png`) });
    await page.screenshot({ path: join(out, `${tag}-full.png`), fullPage: true });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    console.log(`${tag}: saved ${tag}-top.png, ${tag}-full.png`);
    if (overflow > 0) {
      problems++;
      console.log(`${tag}: FAIL horizontal overflow of ${overflow}px`);
    }
    for (const e of errors) {
      problems++;
      console.log(`${tag}: console error: ${e}`);
    }
    await page.close();
  }
}
await browser.close();
process.exit(problems ? 1 : 0);
