import { readFileSync } from 'node:fs';
import { categories, languages, route, siteUrl } from './catalogues.mjs';

export const copy = {
  el: {
    person: 'Μάκης Παπαδημητρίου', job: ['Ηθοποιός', 'Σκηνοθέτης'], home: 'Αρχική', cinema: 'Σινεμά',
    theatre: 'Θέατρο', television: 'Τηλεόραση', bio: 'Βιογραφικό', contact: 'Επικοινωνία',
    skip: 'Μετάβαση στο περιεχόμενο', nav: 'Κύρια πλοήγηση', language: 'Αρχική και γλώσσα',
    menu: 'Αρχικό μενού', top: 'Επιστροφή στην κορυφή', finn: 'Η σελίδα δημιουργήθηκε από την Finn Productions',
    selected: 'Επιλεγμένα έργα', categories: 'Κατηγορίες', awards: 'Διακρίσεις',
    training: 'Σπουδές', career: 'Σταδιοδρομία', intro: 'Ο Μάκης Παπαδημητρίου είναι ηθοποιός και σκηνοθέτης. Από το 2002 έχει συμμετάσχει σε θεατρικές παραστάσεις, κινηματογραφικές ταινίες και τηλεοπτικές σειρές.',
    awardsShort: 'Βραβείο Α΄ Ανδρικού Ρόλου της Ελληνικής Ακαδημίας Κινηματογράφου, βραβείο Δημήτρης Χορν και βραβείο της Ένωσης Κριτικών Θεάτρου και Κινηματογράφου.',
    contactLink: 'Επικοινωνήστε με τον Μάκη Παπαδημητρίου',
    homeDescription: 'Ο Μάκης Παπαδημητρίου είναι ηθοποιός και σκηνοθέτης. Επιλεγμένες ταινίες, παραστάσεις, τηλεοπτικές δουλειές και βιογραφικό.',
    bioDescription: 'Βιογραφικό του ηθοποιού και σκηνοθέτη Μάκη Παπαδημητρίου. Σπουδές, σταδιοδρομία και διακρίσεις.',
    contactDescription: 'Φόρμα επικοινωνίας με τον ηθοποιό και σκηνοθέτη Μάκη Παπαδημητρίου.',
    listingDescription: { cinema: 'Ταινίες μεγάλου και μικρού μήκους του Μάκη Παπαδημητρίου.', theatre: 'Παραστάσεις του Μάκη Παπαδημητρίου ως ηθοποιού, σκηνοθέτη και μεταφραστή.', television: 'Τηλεοπτικές συμμετοχές του Μάκη Παπαδημητρίου.' },
    formats: ['Ταινίες μεγάλου μήκους', 'Ταινίες μικρού μήκους'], formatNav: 'Τύποι ταινιών',
    director: 'Σκηνοθεσία', role: 'Ρόλος', cast: 'Ηθοποιοί', author: 'Συγγραφέας', sourceWork: 'Πρωτότυπο έργο',
    duration: 'Διάρκεια', min: 'λεπτά', country: 'Παραγωγή', selection: 'Προβολές και διακρίσεις',
    venue: 'Χώρος', network: 'Αρχική προβολή', episodes: 'Επεισόδια', dates: 'Ημερομηνίες παραστάσεων',
    premiere: 'Πρεμιέρα', revival: 'Επαναφορά', crew: 'Συντελεστές',
    about: { cinema: 'Σχετικά με την ταινία', theatre: 'Σχετικά με την παράσταση', television: 'Σχετικά με τη σειρά' },
    pagination: { cinema: 'Πλοήγηση ταινιών', theatre: 'Πλοήγηση παραστάσεων', television: 'Πλοήγηση σειρών' },
    prev: 'Προηγούμενο έργο', next: 'Επόμενο έργο', imdb: 'Προβολή στο IMDb', source: 'Πηγή',
    directed: 'σκην.', directedFull: 'σκηνοθεσία', collectiveDirection: 'ομαδική σκηνοθεσία', translated: 'μτφρ. και σκην.', missing: 'Η σελίδα δεν βρέθηκε',
  },
  en: {
    person: 'Makis Papadimitriou', job: ['Actor', 'Director'], home: 'Home', cinema: 'Cinema', theatre: 'Theatre',
    television: 'Television', bio: 'Biography', contact: 'Contact', skip: 'Skip to content', nav: 'Main navigation',
    language: 'Home and language', menu: 'Main menu', top: 'Back to top', finn: 'Website created by Finn Productions',
    selected: 'Selected credits', categories: 'Categories', awards: 'Awards',
    training: 'Training', career: 'Career', intro: 'Makis Papadimitriou is an actor and director. Since 2002 he has appeared in theatre productions, feature films, short films and television series.',
    awardsShort: 'Hellenic Film Academy Award for Best Actor, Dimitris Horn Award and Hellenic Association of Theatre and Film Critics Award.',
    contactLink: 'Contact Makis Papadimitriou',
    homeDescription: 'Makis Papadimitriou is a Greek actor and director. Selected films, theatre productions, television work and biography.',
    bioDescription: 'Biography of actor and director Makis Papadimitriou. Training, career and awards.',
    contactDescription: 'Contact form for actor and director Makis Papadimitriou.',
    listingDescription: { cinema: 'Feature films and short films featuring Makis Papadimitriou.', theatre: 'Theatre productions featuring Makis Papadimitriou as actor, director and translator.', television: 'Television work featuring Makis Papadimitriou.' },
    formats: ['Feature films', 'Short films'], formatNav: 'Film formats',
    director: 'Director', role: 'Role', cast: 'Cast', author: 'Playwright', sourceWork: 'Source work',
    duration: 'Running time', min: 'min', country: 'Production', selection: 'Screenings and awards',
    venue: 'Venue', network: 'Original broadcaster', episodes: 'Episodes', dates: 'Performance dates',
    premiere: 'Premiere', revival: 'Revival', crew: 'Creative and production team',
    about: { cinema: 'About the film', theatre: 'About the production', television: 'About the series' },
    pagination: { cinema: 'Film navigation', theatre: 'Production navigation', television: 'Series navigation' },
    prev: 'Previous work', next: 'Next work', imdb: 'View on IMDb', source: 'Source',
    directed: 'dir.', directedFull: 'directed by', collectiveDirection: 'collective direction', translated: 'trans. and dir.', missing: 'Page not found',
  },
};
const icons = JSON.parse(readFileSync(new URL('./content/icons.json', import.meta.url), 'utf8'));
export const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);
export const absolute = path => new URL(path, siteUrl).href;
export const jsonForHtml = value => JSON.stringify(value).replace(/</g, '\\u003c');
export const icon = name => `<svg class="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><use href="#ui-${name}"></use></svg>`;

export function header({lang, page, slug}) {
  const l = copy[lang];
  const styles = page === 'home' ? ['editorial-header', 'editorial-navigation'] : ['masthead', 'main-navigation'];
  return `<a class="skip" href="#main">${l.skip}</a>
<header class="${styles[0]} shell" id="top">
  <nav class="${styles[1]}" aria-label="${l.nav}">
    ${[...categories, 'bio', 'contact'].map(key => `<a href="${route(lang, key)}${key === page && slug ? '#' + slug : ''}"${key === page ? ` aria-current="${slug ? 'true' : 'page'}"` : ''}>${l[key]}</a>`).join('\n    ')}
  </nav>
  <nav class="language-switch" aria-label="${l.language}">
    <a class="header-home" href="${route(lang)}"${page === 'home' ? ' aria-current="page"' : ''}>${l.home}</a>
    ${[['el', 'Ελληνικά'], ['en', 'English']].map(([code, name]) => code === lang
      ? `<span lang="${code}" aria-current="true">${name}</span>`
      : `<a href="${route(code, page, slug)}" lang="${code}" hreflang="${code}">${name}</a>`).join('\n    ')}
  </nav>
</header>`;
}

function footer({lang, page, slug}) {
  const l = copy[lang];
  return `<footer class="shell site-footer">
  ${page === 'home' ? `<p>${l.finn}</p>` : (!slug ? `<p>${l.person}</p>` : '')}
  <div class="footer-links"><a href="${route(lang)}">${l.menu}</a>${!slug && page !== 'home' ? `<a href="#top">${l.top}</a>` : ''}</div>
</footer>`;
}

export function layout(info, styles) {
  const { lang, page, slug, title, description, image = '/assets/share.jpg', imageSize,
    structured, scripts = [], body, tail = '', bodyClass = '' } = info;
  const current = absolute(route(lang, page, slug));
  const other = lang === 'en' ? 'el' : 'en';
  const locale = { en: 'en_US', el: 'el_GR' };
  const alternates = [...languages, 'x-default'].map(code => `<link rel="alternate" hreflang="${code}" href="${absolute(route(code === 'x-default' ? 'en' : code, page, slug))}">`).join('\n');
  const fontPreloads = ['noto-sans', 'noto-serif-display'].map(font => `<link rel="preload" href="/assets/fonts/${font}-${lang === 'el' ? 'greek' : 'latin'}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n');
  const size = imageSize ?? (image === '/assets/share.jpg' ? [1200, 630] : []);
  const contents = header(info) + '\n' + body + '\n' + footer(info) + '\n' + tail;
  const symbols = [...new Set([...contents.matchAll(/<use href="#(ui-[^"]+)"/g)].map(match => match[1]))];
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#eeeee5">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#1c2420">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${current}">
${alternates}
<meta property="og:type" content="${page === 'cinema' && slug ? 'video.movie' : 'website'}">
<meta property="og:url" content="${current}">
<meta property="og:locale" content="${locale[lang]}">
<meta property="og:locale:alternate" content="${locale[other]}">
<meta property="og:site_name" content="${copy[lang].person}">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:image" content="${absolute(image)}">
${size.length ? `<meta property="og:image:width" content="${size[0]}"><meta property="og:image:height" content="${size[1]}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
${fontPreloads}
<link rel="stylesheet" href="${styles.fonts}">
<link rel="stylesheet" href="${styles.main}">
${structured ? `<script type="application/ld+json">${jsonForHtml(structured)}</script>` : ''}
${scripts.map(src => `<script src="/${src}" defer></script>`).join('\n')}
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
${contents}
${symbols.length ? `<svg class="icon-definitions" width="0" height="0" aria-hidden="true" focusable="false">${symbols.map(name => icons[name]).join('')}</svg>` : ''}
</body>
</html>
`;
}
