import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { runInNewContext } from 'node:vm';
import { catalogues, categories, languages, legacyPages, pageTypes, route, siteUrl } from './catalogues.mjs';

const expectedUrls = languages.flatMap(lang => pageTypes.flatMap(page => [
  route(lang, page), ...(categories.includes(page) ? Object.keys(catalogues[page]).map(slug => route(lang, page, slug)) : []),
]));
const decode = value => value.replaceAll('&amp;', '&').replaceAll('&#39;', "'");

function htmlFiles(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap(entry => {
    const path = join(folder, entry.name);
    return entry.isDirectory() ? htmlFiles(path) : (entry.name.endsWith('.html') ? [path] : []);
  });
}

export function verifySite(output) {
  const errors = [];
  const all = new Map(htmlFiles(output).map(file => ['/' + relative(output, file), readFileSync(file, 'utf8')]));
  const local = new URL(siteUrl);
  const fileName = path => path.endsWith('/') ? path + 'index.html' : path;
  const checkedFiles = new Set();
  const anchors = new Map();

  function target(raw, page) {
    const url = new URL(decode(raw), new URL(page, local));
    if (url.origin !== local.origin) return;
    const file = fileName(decodeURIComponent(url.pathname));
    if (!checkedFiles.has(file)) {
      if (!existsSync(join(output, file))) errors.push(`${page}: missing ${url.pathname}`);
      checkedFiles.add(file);
    }
    if (url.hash && all.has(file)) {
      if (!anchors.has(file)) anchors.set(file, new Set([...all.get(file).matchAll(/\bid="([^"]+)"/g)].map(v => v[1])));
      if (!anchors.get(file).has(decodeURIComponent(url.hash.slice(1)))) {
        // Legacy incoming fragments are carried to the corresponding generated listing.
        errors.push(`${page}: missing fragment ${url.pathname}${url.hash}`);
      }
    }
  }

  for (const [page, html] of all) {
    for (const match of html.matchAll(/\b(?:href|src|action)="([^"]+)"/g)) target(match[1], page);
    for (const match of html.matchAll(/\bsrcset="([^"]+)"/g)) {
      for (const candidate of match[1].split(',')) target(candidate.trim().split(/\s+/)[0], page);
    }
    for (const match of html.matchAll(/content="0; url=([^"]+)"/g)) target(match[1], page);
    for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      try { JSON.parse(match[1]); } catch { errors.push(`${page}: invalid JSON-LD`); }
    }
  }

  for (const file of readdirSync(output).filter(name => name.endsWith('.css'))) {
    for (const match of readFileSync(join(output, file), 'utf8').matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) target(match[1], '/' + file);
  }

  for (const [legacy, destination] of Object.entries(legacyPages)) {
    const html = all.get('/' + (legacy || 'index.html'));
    if (!html?.includes(`content="0; url=${destination}"`) ||
        !html?.includes(`rel="canonical" href="${siteUrl}${destination}"`)) {
      errors.push(`/${legacy}: invalid legacy redirect`);
    }
  }

  for (const category of categories) {
    const filename = category === 'cinema' ? '/film.html' : '/play.html';
    const script = all.get(filename)?.match(/<script>([\s\S]*?)<\/script>/)?.[1];
    if (!script) {
      errors.push(`${filename}: missing redirect script`);
      continue;
    }
    for (const lang of languages) {
      for (const slug of Object.keys(catalogues[category])) {
        const query = new URLSearchParams({title:slug, ...(lang === 'en' ? {lang} : {}),
          ...(category === 'television' ? {category} : {})});
        let result;
        runInNewContext(script, {URLSearchParams, location: {search: '?' + query, hash: '',
          replace(destination) { result = destination; }}});
        if (result !== route(lang, category, slug)) errors.push(`${filename}?${query}: redirect to ${result}`);
        else target(result, filename);
      }
    }
  }

  const sitemap = readFileSync(join(output, 'sitemap.xml'), 'utf8');
  const entries = new Map([...sitemap.matchAll(/<url>\s*<loc>([^<]+)<\/loc>([\s\S]*?)<\/url>/g)].map(match => [match[1], match[2]]));
  if (entries.size !== expectedUrls.length) errors.push('Sitemap URL count differs from generated pages.');
  for (const path of expectedUrls) {
    const url = siteUrl + path;
    const page = all.get(fileName(path)) ?? '';
    const slug = path.slice(4);
    const canonical = [...page.matchAll(/<link rel="canonical" href="([^"]+)">/g)].map(m => m[1]);
    if (canonical.length !== 1 || canonical[0] !== url) errors.push(`${path}: invalid canonical`);
    const alternates = [...page.matchAll(/<link rel="alternate" hreflang="[^"]+" href="[^"]+">/g)];
    if (alternates.length !== 3) errors.push(`${path}: wrong number of alternate links`);
    for (const lang of [...languages, 'x-default']) {
      const alternate = `${siteUrl}/${lang === 'x-default' ? 'en' : lang}/${slug}`;
      const pair = `hreflang="${lang}" href="${alternate}"`;
      if (!page.includes(pair) || !entries.get(url)?.includes(pair)) errors.push(`${path}: missing alternate ${lang}`);
    }
    if (!page.includes(`property="og:url" content="${url}"`) ||
        !/<meta property="og:image" content="https:\/\//.test(page)) errors.push(`${path}: missing Open Graph URLs`);
    const image = page.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
    if (image) target(image, path);
  }
  if (errors.length) throw new Error(errors.join('\n'));
}
