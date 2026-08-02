/**
 * Repair the vinext Google Fonts cache after the project moves directories.
 *
 * `.vinext/fonts/<family>/style.css` stores each `@font-face { src: url(...) }`
 * as an absolute filesystem path pointing at the cache directory of whatever
 * machine downloaded the font. vinext turns those into served URLs by replacing
 * the current cache directory prefix, so a cache produced under a different root
 * (a zipped checkout, a CI runner, another developer's machine) is left with the
 * foreign path and every .woff2 request 404s — the page silently falls back to
 * Arial instead of Geist.
 *
 * Rewriting the stale prefix in place keeps the fonts self-hosted and avoids a
 * network round-trip on machines that build offline.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const cacheDir = join(projectRoot, ".vinext", "fonts");

// Matches the cache path baked into `url(...)`, whatever root produced it.
const cachedUrl = /url\((?<path>[^)"']*[/\\]\.vinext[/\\]fonts[/\\][^)"']+)\)/g;

let families;
try {
  families = readdirSync(cacheDir, { withFileTypes: true });
} catch (error) {
  if (error.code === "ENOENT") {
    // No cache yet: vinext downloads and writes it with the correct root.
    process.exit(0);
  }
  throw error;
}

let repaired = 0;

for (const family of families) {
  if (!family.isDirectory()) continue;

  const stylesheet = join(cacheDir, family.name, "style.css");
  let css;
  try {
    css = readFileSync(stylesheet, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") continue;
    throw error;
  }

  const fixed = css.replace(cachedUrl, (match, path) => {
    const suffix = path.split(/[/\\]\.vinext[/\\]fonts[/\\]/).at(-1);
    return `url(${join(cacheDir, suffix)})`;
  });

  if (fixed !== css) {
    writeFileSync(stylesheet, fixed);
    repaired += 1;
  }
}

if (repaired > 0) {
  console.log(
    `[fonts] repaired ${repaired} cached stylesheet${repaired === 1 ? "" : "s"} for ${cacheDir}`,
  );
}
