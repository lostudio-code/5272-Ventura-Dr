// Builds site/ into dist/:
//  - strips location and camera data from every photo
//  - makes small WebP copies so each screen loads the size it needs
//  - fills in the live web address, which share cards need
// Address used: SITE_URL if set, otherwise the production domain Vercel provides.
import { cp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const raw = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || '';
const site = raw && `https://${raw.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;

await rm('dist', { recursive: true, force: true });
await cp('site', 'dist', { recursive: true });

// Slideshow thumbnails always come from the full-size photo of the same name.
for (const name of await readdir('dist/photos/hero/sm')) {
  const small = await sharp(`site/photos/hero/${name}`).rotate().resize(320, 320, { fit: 'inside' }).jpeg({ quality: 80 }).toBuffer();
  await writeFile(`dist/photos/hero/sm/${name}`, small);
}

for (const file of await readdir('dist/photos', { recursive: true })) {
  if (!/\.(jpe?g|png)$/i.test(file)) continue;
  const full = path.join('dist/photos', file);
  const meta = await sharp(full).metadata();
  if (meta.exif || meta.xmp || meta.iptc) {
    const type = meta.format === 'png' ? 'png' : 'jpeg';
    await writeFile(full, await sharp(full).rotate().toFormat(type, { quality: 88 }).toBuffer());
  }
}

const widths = [480, 800, 1200, 1600];
const sets = new Map();
async function srcset(src) {
  if (!sets.has(src)) {
    const { width } = await sharp(`dist/${src}`).metadata();
    const list = [...widths.filter((w) => w < width), Math.min(width, 1600)];
    const items = [];
    for (const w of new Set(list)) {
      const out = src.replace(/\.\w+$/, `-${w}.webp`);
      await sharp(`dist/${src}`).resize(w).webp({ quality: 78 }).toFile(`dist/${out}`);
      items.push(`${out} ${w}w`);
    }
    sets.set(src, items.join(', '));
  }
  return sets.get(src);
}

let html = await readFile('dist/index.html', 'utf8');
for (const tag of new Set(html.match(/<img[^>]*\bsizes="[^>]*>/g))) {
  const [, attr, src] = tag.match(/\s(data-src|src)="([^"]+)"/);
  html = html.replaceAll(tag, tag.replace(`${attr}="`, `${attr}set="${await srcset(src)}" ${attr}="`));
}
await writeFile('dist/index.html', html);

for (const name of ['index.html', 'robots.txt', 'sitemap.xml']) {
  const text = await readFile(`dist/${name}`, 'utf8');
  await writeFile(`dist/${name}`, text.replaceAll('https://__SITE_URL__', site));
}

if (site) console.log(`Built for ${site}`);
else console.warn('No web address found, so share cards may not show an image. Set SITE_URL and redeploy.');
