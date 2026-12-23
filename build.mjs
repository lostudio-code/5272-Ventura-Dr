// Copies site/ to dist/ and fills in the live web address, which share cards need.
// Address used: SITE_URL if set, otherwise the production domain Vercel provides.
import { cp, readFile, rm, writeFile } from 'node:fs/promises';

const raw = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || '';
const site = raw && `https://${raw.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;

await rm('dist', { recursive: true, force: true });
await cp('site', 'dist', { recursive: true });

for (const name of ['index.html', 'robots.txt', 'sitemap.xml']) {
  const text = await readFile(`dist/${name}`, 'utf8');
  await writeFile(`dist/${name}`, text.replaceAll('https://__SITE_URL__', site));
}

if (site) console.log(`Built for ${site}`);
else console.warn('No web address found, so share cards may not show an image. Set SITE_URL and redeploy.');
