// Run once the game has its public address:  node tools/set-site.mjs https://your-address/
// Writes the full links that search engines and social apps need, plus robots.txt and sitemap.xml.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'); let u; try { u = new URL(process.argv[2]); } catch { console.log('Give the full address, for example: node tools/set-site.mjs https://example.com/'); process.exit(1); }
if (u.protocol !== 'https:') { console.log('The address must start with https://'); process.exit(1); }
const base = u.origin + u.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/'), day = new Date().toISOString().slice(0, 10);
for (const [f, page] of [['index.html', ''], ['about.html', 'about.html']]) {
  const p = join(root, f), s = readFileSync(p, 'utf8'), re = /<!-- site: made by tools\/set-site\.mjs -->[\s\S]*?<!-- \/site -->/; if (!re.test(s)) throw new Error('No site marker in ' + f);
  writeFileSync(p, s.replace(re, () => `<!-- site: made by tools/set-site.mjs --><link rel="canonical" href="${base + page}"><meta property="og:url" content="${base + page}"><meta property="og:image" content="${base}icons/share.jpg"><meta name="twitter:image" content="${base}icons/share.jpg"><!-- /site -->`));
}
writeFileSync(join(root, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${base}sitemap.xml\n`);
writeFileSync(join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'about.html'].map(x => `  <url><loc>${base + x}</loc><lastmod>${day}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log('Done. Address: ' + base);
