/**
 * Materialize the vinext Google Fonts cache for this machine.
 *
 * `.vinext/fonts/<family>/style.css` stores each `@font-face { src: url(...) }`
 * as an absolute filesystem path pointing at the cache directory of whatever
 * machine downloaded the font. vinext turns those into served URLs by replacing
 * the current cache directory prefix, so a cache produced under a different root
 * (a zipped checkout, a CI runner, another developer's machine) is left with the
 * foreign path and every .woff2 request 404s — the page silently falls back to
 * Arial instead of Geist.
 *
 * So the repository versions the `.woff2` files plus a path-independent
 * `style.css.template`, and this script renders the template into the real
 * `style.css` (which is git-ignored) before dev and build. That keeps the fonts
 * self-hosted, avoids a network round-trip on machines that build offline, and
 * leaves no machine-specific path in a tracked file.
 *
 * A `style.css` carrying a foreign path is also repaired, so a cache from an
 * older checkout still works even without a template.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const TOKEN = "__VINEXT_FONT_CACHE__";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const cacheDir = join(projectRoot, ".vinext", "fonts");

// Matches the cache path baked into `url(...)`, whatever root produced it.
const cachedUrl = /url\((?<path>[^)"']*[/\\]\.vinext[/\\]fonts[/\\][^)"']+)\)/g;

const read = (path) => {
  try {
    return readFileSync(path, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
};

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

let written = 0;

for (const family of families) {
  if (!family.isDirectory()) continue;

  const familyDir = join(cacheDir, family.name);
  const stylesheet = join(familyDir, "style.css");
  const template = read(join(familyDir, "style.css.template"));
  const current = read(stylesheet);

  // The path separator has to stay native: vinext rewrites the served URL by
  // splitting the CSS on its own `cacheDir` string, which is a native path.
  const rendered = template
    ? template.replaceAll(TOKEN, cacheDir)
    : current?.replace(cachedUrl, (_, path) => {
        const suffix = path.split(/[/\\]\.vinext[/\\]fonts[/\\]/).at(-1);
        return `url(${join(cacheDir, suffix)})`;
      });

  if (rendered && rendered !== current) {
    writeFileSync(stylesheet, rendered);
    written += 1;
  }
}

if (written > 0) {
  console.log(
    `[fonts] preparou ${written} folha${written === 1 ? "" : "s"} de estilo em ${cacheDir}`,
  );
}
