#!/usr/bin/env node
// Checks everything the skill depends on (deps.json) against what is installed and published now.
// Prints one line per dependency and exits 1 when anything drifted, so the drift is acted on.
//
//   node freshness.mjs            check now
//   node freshness.mjs --if-due   check only if the last check is older than 7 days (cheap to call every session)
//   node freshness.mjs --ci       for the repo's scheduled workflow: plugins are compared published-vs-verified,
//                                 because nothing is installed on the runner
//
// Lines: OK, NEW (newer version published or installed: re-verify the notes named), MISSING (not installed: the
// skill falls back), CHANGED (a URL no longer behaves as the notes say), UNKNOWN (the check itself could not run).
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SKILL = join(dirname(fileURLToPath(import.meta.url)), "..");
const deps = JSON.parse(readFileSync(join(SKILL, "deps.json"), "utf8"));
const STAMP = join(homedir(), ".cache", "design-director", "last-freshness-check");
const WEEK = 7 * 24 * 3600 * 1000;

if (process.argv.includes("--if-due") && existsSync(STAMP) && Date.now() - statSync(STAMP).mtimeMs < WEEK) {
  console.log(`freshness: checked within the last 7 days (${STAMP}); skipping`);
  process.exit(0);
}

const lines = [];
let drift = 0;
const report = (status, name, detail) => {
  if (status !== "OK") drift++;
  lines.push(`${status.padEnd(8)}${name}: ${detail}`);
};

function newer(a, b) {
  const pa = a.split(/[.-]/).map(Number);
  const pb = b.split(/[.-]/).map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const x = pa[i] ?? 0;
    const y = pb[i] ?? 0;
    if (Number.isNaN(x) || Number.isNaN(y)) return a !== b;
    if (x !== y) return x > y;
  }
  return false;
}

async function fetchWithTimeout(url, init = {}) {
  return fetch(url, { redirect: "follow", signal: AbortSignal.timeout(10000), headers: { "user-agent": "design-director-freshness" }, ...init });
}

// Plugins: installed version (Claude Code's registry) and published version (the marketplace's GitHub repo).
const pluginsFile = join(homedir(), ".claude", "plugins", "installed_plugins.json");
const installed = existsSync(pluginsFile) ? JSON.parse(readFileSync(pluginsFile, "utf8")).plugins ?? {} : {};
for (const p of deps.plugins) {
  const entry = installed[`${p.name}@${p.marketplace}`];
  const have = Array.isArray(entry) ? entry[0]?.version : entry?.version;
  const ci = process.argv.includes("--ci");
  if (!have && !ci) {
    report("MISSING", p.name, `not installed; the skill uses its fallback for: ${p.notes}`);
    continue;
  }
  if (p.verified === "any") {
    report("OK", p.name, have ? `installed ${have} (any version works)` : "any version works");
    continue;
  }
  let published = null;
  const mdir = join(homedir(), ".claude", "plugins", "marketplaces", p.marketplace);
  try {
    const slug = ci
      ? p.repo
      : execFileSync("git", ["-C", mdir, "remote", "get-url", "origin"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] })
          .trim()
          .replace(/^.*github\.com[/:]/, "")
          .replace(/\.git$/, "");
    const res = await fetchWithTimeout(`https://raw.githubusercontent.com/${slug}/HEAD/.claude-plugin/marketplace.json`);
    if (res.ok) published = (await res.json()).plugins?.find((x) => x.name === p.name)?.version ?? null;
  } catch (e) {
    report("UNKNOWN", p.name, `could not read the published version (${e.message.split("\n")[0]})`);
    continue;
  }
  if (ci) {
    if (!published) report("UNKNOWN", p.name, `no published version found in ${p.repo}`);
    else if (newer(published, p.verified)) report("NEW", p.name, `${published} published, notes verified against ${p.verified}. Re-verify: ${p.notes}`);
    else report("OK", p.name, published);
  } else if (published && newer(published, have)) {
    report("NEW", p.name, `${published} published, ${have} installed. Run \`claude plugin update ${p.name}@${p.marketplace}\`, then re-verify: ${p.notes}`);
  } else if (newer(have, p.verified)) {
    report("NEW", p.name, `installed ${have}, notes verified against ${p.verified}. Re-verify: ${p.notes}`);
  } else {
    report("OK", p.name, `${have}${published ? ` (latest ${published})` : ""}`);
  }
}

// npm packages: latest published version against the version the notes were checked with.
for (const n of deps.npm) {
  try {
    const res = await fetchWithTimeout(`https://registry.npmjs.org/${n.name.replace("/", "%2F")}/latest`);
    if (!res.ok) throw new Error(`registry answered ${res.status}`);
    const latest = (await res.json()).version;
    if (newer(latest, n.verified)) report("NEW", n.name, `${latest} published, notes verified against ${n.verified}. Re-verify: ${n.notes}`);
    else report("OK", n.name, latest);
  } catch (e) {
    report("UNKNOWN", n.name, `npm check failed (${e.message})`);
  }
}

// Vendored files: latest upstream commit touching the file against the commit the copy was taken from.
for (const v of deps.vendored) {
  try {
    const token = process.env.GH_TOKEN ?? process.env.GITHUB_TOKEN;
    const res = await fetchWithTimeout(`https://api.github.com/repos/${v.repo}/commits?path=${encodeURIComponent(v.path)}&per_page=1`, {
      headers: { "user-agent": "design-director-freshness", accept: "application/vnd.github+json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
    });
    if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
    const latest = (await res.json())[0]?.sha;
    if (!latest) throw new Error(`no commits found for ${v.path}`);
    if (latest !== v.verified) report("NEW", v.name, `${v.repo}/${v.path} changed upstream (${latest.slice(0, 7)}, copy is ${v.verified.slice(0, 7)}). Merge into: ${v.notes}`);
    else report("OK", v.name, latest.slice(0, 7));
  } catch (e) {
    report("UNKNOWN", v.name, `upstream check failed (${e.message})`);
  }
}

// URLs: does each source still behave the way sources.md says?
await Promise.all(
  deps.urls.map(async (u) => {
    let state;
    try {
      const res = await fetchWithTimeout(u.url, { method: "GET" });
      state = res.ok ? "up" : res.status === 401 || res.status === 403 || res.status === 429 ? "blocked" : `http ${res.status}`;
    } catch (e) {
      // Only a missing host or a broken certificate means the site is gone; timeouts and resets are "unreachable".
      const code = e.cause?.code ?? "";
      state = /ENOTFOUND|EAI_AGAIN|CERT|SSL|TLS|ERR_TLS/i.test(code + " " + (e.cause?.message ?? "")) ? "dead" : "unreachable";
    }
    // Datacenter runners get bot-blocked by some sites that real browsers reach fine.
    const ciBlock = process.argv.includes("--ci") && u.expect === "up" && (state === "blocked" || state === "unreachable");
    if (state === u.expect || (u.expect === "dead" && state === "unreachable")) report("OK", u.url, state);
    else if (ciBlock) report("OK", u.url, `${state} from the CI runner (bot-blocked datacenter IP); not counted`);
    else report("CHANGED", u.url, `expected ${u.expect}, now ${state}. Update: ${u.notes}`);
  }),
);

console.log(`freshness (deps verified ${deps.verified}):`);
for (const l of lines) console.log("  " + l);
mkdirSync(dirname(STAMP), { recursive: true });
writeFileSync(STAMP, new Date().toISOString());
if (drift) {
  console.log(`\n${drift} item(s) need attention. For each NEW or CHANGED line: re-check the named notes against the new version or site, fix them, bump the version and date in deps.json, and open a PR on the skill repo so every user gets the fix.`);
  process.exit(1);
}
