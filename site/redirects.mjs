import { catalogues, route } from './catalogues.mjs';
import { absolute, escapeHtml, jsonForHtml } from './layout.mjs';

export function redirect(target, lang, stylesheet) {
  return `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="${stylesheet}">
<title>Makis Papadimitriou</title><link rel="canonical" href="${absolute(target)}">
<meta http-equiv="refresh" content="0; url=${target}">
<script>location.replace(${jsonForHtml(target)} + location.hash);</script></head>
<body><main><a href="${target}">${lang === 'en' ? 'Continue to the site' : 'Συνέχεια στον ιστότοπο'}</a></main></body></html>\n`;
}

export function workRedirect(film, stylesheet) {
  const lookup = Object.fromEntries((film ? ['cinema'] : ['theatre', 'television'])
    .map(category => [category, Object.keys(catalogues[category])]));
  const defaultCategory = film ? 'cinema' : 'theatre';
  return `<!doctype html>
<html lang="el"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="${stylesheet}">
<meta name="robots" content="noindex"><title>Μάκης Παπαδημητρίου | Makis Papadimitriou</title>
<script>
const query = new URLSearchParams(location.search);
const lang = query.get('lang') === 'en' ? 'en' : 'el';
const category = ${film ? '"cinema"' : 'query.get("category") === "television" ? "television" : "theatre"'};
const titles = ${jsonForHtml(lookup)};
const slug = query.get('title');
location.replace('/' + lang + '/' + category + '/' + (titles[category].includes(slug) ? slug + '/' : '') + location.hash);
</script>
</head><body><main>${Object.keys(lookup).map(category => `<p><a href="${route('el', category)}" lang="el">${escapeHtml({ cinema:'Σινεμά', theatre:'Θέατρο', television:'Τηλεόραση' }[category])}</a> · <a href="${route('en', category)}" lang="en">${category[0].toUpperCase() + category.slice(1)}</a></p>`).join('')}</main></body></html>\n`;
}
