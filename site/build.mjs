import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { categories, catalogues, languages, legacyPages, pageTypes, route } from './catalogues.mjs';
import { layout, absolute } from './layout.mjs';
import { basicPage, notFound } from './pages.mjs';
import { detailPage, listPage } from './works.mjs';
import { buildImages } from './images.mjs';
import { redirect, workRedirect } from './redirects.mjs';
import { verifySite } from './verify.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist');
rmSync(output, { recursive: true, force: true });
mkdirSync(output);
for (const name of ['assets', 'favicon.ico', '.nojekyll', 'CNAME', 'googleca3e4b55eb309e5b.html']) {
  cpSync(join(root, name), join(output, name), { recursive: true });
}
for (const name of ['portrait-viewer.js', 'detail-navigation.js', 'contact.js']) {
  cpSync(join(root, 'site/client', name), join(output, name));
}
function write(path, text) {
  const file = join(output, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
}
function hashedStyle(name) {
  const contents = readFileSync(join(root, name + '.css'));
  const hash = createHash('sha256').update(contents).digest('hex').slice(0, 12);
  const path = `${name}.${hash}.css`;
  write(path, contents);
  return '/' + path;
}
const styles = { main: hashedStyle('style'), fonts: hashedStyle('fonts') };
const responsive = buildImages(root, output);
const sitemap = [];

function render(info) {
  write(route(info.lang, info.page, info.slug) + 'index.html', layout(info, styles));
  const alternates = [...languages, 'x-default'].map(lang => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${absolute(route(lang === 'x-default' ? 'en' : lang, info.page, info.slug))}"/>`).join('\n');
  sitemap.push(`  <url>\n    <loc>${absolute(route(info.lang, info.page, info.slug))}</loc>\n${alternates}\n  </url>`);
}
for (const lang of languages) {
  for (const page of pageTypes) {
    if (categories.includes(page)) {
      render(listPage(lang, page));
      for (const [slug, work] of Object.entries(catalogues[page])) render(detailPage(lang, page, slug, work, responsive));
    } else {
      render(basicPage(lang, page));
    }
  }
}
for (const [legacy, target] of Object.entries(legacyPages)) {
  write(legacy || 'index.html', redirect(target, target.split('/')[1]));
}
write('film.html', workRedirect(true));
write('play.html', workRedirect(false));
write('404.html', notFound().replace('</head>', `<link rel="stylesheet" href="${styles.fonts}"><link rel="stylesheet" href="${styles.main}"><link rel="icon" href="/favicon.ico"></head>`));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sitemap.join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${absolute('/sitemap.xml')}\n`);
verifySite(output);
console.log(`Built and checked ${sitemap.length} canonical pages in dist/.`);
