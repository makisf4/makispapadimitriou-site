import { readFileSync } from 'node:fs';
import { catalogues, categories, coverImage, route } from './catalogues.mjs';
import { absolute, copy, escapeHtml as esc, icon } from './layout.mjs';

const originals = JSON.parse(readFileSync(new URL('./content/pages.json', import.meta.url), 'utf8'));
const imdb = 'https://www.imdb.com/name/nm2810482/';
const pressPhoto = '/assets/portfolio-previews/headshot-portrait-726.webp';
const highlights = [['cinema', 'suntan'], ['cinema', 'utopolis'], ['theatre', 'endgame'], ['theatre', 'baby-reindeer'], ['television', 'paralia']];
const rootAssets = html => html.replaceAll(/(?<=["\s])assets\//g, '/assets/');

function person(lang) {
  const other = lang === 'el' ? 'en' : 'el';
  return {
    '@context': 'https://schema.org', '@type': 'Person', '@id': absolute('/en/#person'),
    name: copy[lang].person, alternateName: copy[other].person, jobTitle: copy[lang].job,
    birthDate: '1975-10-29', url: absolute(route(lang, 'bio')), sameAs: [imdb],
  };
}

function home(lang) {
  const l = copy[lang];
  const works = highlights.map(([category, slug]) => {
    const work = catalogues[category][slug];
    const { title, year = work.year } = work[lang];
    const photo = coverImage(work);
    const image = photo ? `<div class="portfolio-image"><img src="/${esc(photo.thumbnail ?? photo.src)}" width="640" height="400" alt="" loading="lazy" decoding="async"></div>` : '';
    return `<a class="portfolio-card" href="${route(lang, category, slug)}">${image}<div class="portfolio-caption"><span class="portfolio-label">${esc(title)}</span>${icon('arrow-up-right')}<span class="portfolio-production">${l[category]} · ${esc(year)}</span></div></a>`;
  });
  const sections = categories.map(category => `<a href="${route(lang, category)}">${l[category]} ${icon('arrow-up-right')}</a>`).join('');
  return {
    lang, page: 'home', title: `${l.person} — ${l.job.join(' / ')}`, description: l.homeDescription,
    structured: person(lang), bodyClass: 'editorial-home',
    body: `<main id="main">
${rootAssets(originals[lang].hero)}
<section class="home-intro shell">
  <p>${l.intro}</p>
  <p class="portfolio-production"><strong>${l.awards}</strong> · ${l.awardsShort}</p>
  <a class="home-contact" href="${route(lang, 'contact')}">${l.contactLink} ${icon('arrow-up-right')}</a>
</section>
<section class="portfolio-work shell" id="work" aria-labelledby="work-heading">
  <h2 id="work-heading">${l.selected}</h2>
  <div class="portfolio-grid">${works.join('\n')}</div>
  <h2 id="categories-heading">${l.categories}</h2>
  <nav class="category-links" aria-labelledby="categories-heading">${sections}</nav>
</section>
</main>`,
  };
}

function biography(lang) {
  const l = copy[lang];
  const p = originals[lang];
  const portrait = rootAssets(p.portrait).replace('href="/assets/makis-papadimitriou-10thita.jpg" download', `href="${pressPhoto}" download`);
  const tail = p.dialog.replace('class="lightbox-download" download', `class="lightbox-download" href="${pressPhoto}" download`);
  return {
    lang, page: 'bio', title: `${l.bio} — ${l.person}`, description: l.bioDescription,
    scripts: ['portrait-viewer.js'], structured: person(lang), tail,
    body: `<main id="main" class="shell full-bio biography">
  <div class="full-bio-intro">
    <p class="eyebrow"><span></span> ${l.person}</p><h1>${l.bio}</h1>
    <p>${p.birth}</p>
    ${['training', 'career', 'awards'].map(section => `<section class="bio-subsection"><h2>${l[section]}</h2><p>${p[section]}</p></section>`).join('\n    ')}
    <p><a href="${imdb}" rel="me noopener">${l.imdb}</a></p>
  </div>
  ${portrait}
</main>`,
  };
}

function contact(lang) {
  const l = copy[lang];
  return {
    lang, page: 'contact', title: `${l.contact} — ${l.person}`, description: l.contactDescription,
    bodyClass: 'contact-page', scripts: ['contact.js'],
    body: `<main id="main" class="shell contact-content">
  <h1>${l.contact}</h1>
  ${originals[lang].form.replace('</form>', '<p class="contact-status" role="status" aria-live="polite"></p>\n    </form>')}
</main>`,
  };
}

export function basicPage(lang, page) {
  return { home, bio: biography, contact }[page](lang);
}

export function notFound() {
  return `<!doctype html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><meta name="description" content="Find the official portfolio of Makis Papadimitriou in Greek or English."><title>Page not found · Η σελίδα δεν βρέθηκε — Makis Papadimitriou</title></head>
<body>
<a class="skip" href="#main">Skip to content</a>
<main id="main" class="shell contact-content">
  <p class="eyebrow">Makis Papadimitriou · Μάκης Παπαδημητρίου</p>
  <h1>Page not found</h1>
  <h2 lang="el">Η σελίδα δεν βρέθηκε</h2>
  <p class="category-links"><a href="/en/" lang="en">English homepage</a><a href="/el/" lang="el">Ελληνική αρχική σελίδα</a></p>
</main>
</body>
</html>\n`;
}
