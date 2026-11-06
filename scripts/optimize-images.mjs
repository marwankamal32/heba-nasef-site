/*
 * Shrinks every image Heba uploads from the dashboard. It runs before each build, so a 10 MB phone photo
 * reaches visitors as a light WebP. The original stays untouched, and the site uses the ".opt.webp" copy.
 */
import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

// Every folder the dashboard uploads into. fileURLToPath keeps the paths right on Windows too.
const ROOTS = ["../public/content/", "../public/img/toys/", "../public/video/"].map((p) => fileURLToPath(new URL(p, import.meta.url)));
const MAX = 1800;
let done = 0;
async function walk(dir) {
  let entries; try { entries = await readdir(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    const file = join(dir, e.name);
    if (e.isDirectory()) { await walk(file); continue; }
    if (!/\.(jpe?g|png|webp|avif|tiff?)$/i.test(e.name) || e.name.endsWith(".opt.webp")) continue;
    const out = `${file}.opt.webp`, src = await stat(file);
    try { if ((await stat(out)).mtimeMs >= src.mtimeMs) continue; } catch { /* not made yet */ }
    await sharp(file).rotate().resize({ width: MAX, height: MAX, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toFile(out);
    done++;
  }
}
for (const root of ROOTS) await walk(root);
console.log(`optimize-images: ${done} new`);
