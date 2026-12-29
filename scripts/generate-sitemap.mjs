// Kører efter "npm run build" og laver sitemap.xml ud fra de færdige sider.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = 'dist/portfolio/browser';
const urls = readdirSync(root, { recursive: true })
  .filter(file => file.endsWith('index.html'))
  .map(file => readFileSync(join(root, file), 'utf8').match(/<link rel="canonical" href="([^"]+)"/)?.[1])
  .filter(Boolean)
  .sort();

const { projects } = JSON.parse(readFileSync('public/data/projects.json', 'utf8'));
const expected = projects.length + 2; // forsiden og projektoversigten
if (new Set(urls).size !== expected) {
  throw new Error(`Forventede ${expected} sider i sitemap.xml, men fandt ${new Set(urls).size}.`);
}

writeFileSync(
  join(root, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`
);
console.log(`sitemap.xml: ${urls.length} sider`);
