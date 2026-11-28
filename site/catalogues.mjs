import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

function catalogue(file, name) {
  return runInNewContext(readFileSync(new URL(`../${file}-data.js`, import.meta.url), 'utf8') + `\n${name};`);
}

export const catalogues = {
  cinema: catalogue('film', 'filmCatalogue'),
  theatre: catalogue('theatre', 'theatreCatalogue'),
  television: catalogue('television', 'televisionCatalogue'),
};

export const categories = Object.keys(catalogues);
export const languages = ['el', 'en'];
export const siteUrl = 'https://makispapadimitriou.com';
export const pageTypes = ['home', ...categories, 'bio', 'contact'];
export const route = (lang, page = 'home', slug) =>
  `/${lang}/${page === 'home' ? '' : page + '/'}${slug ? slug + '/' : ''}`;

export const legacyPages = {
  '': route('en'), 'index.html': route('en'), 'index-en.html': route('en'),
  'index-el.html': route('el'),
  ...Object.fromEntries(pageTypes.filter(page => page !== 'home').flatMap(page => [
    [`${page}.html`, route('el', page)], [`${page}-en.html`, route('en', page)],
  ])),
};

export function cardImage(work) {
  return work.cover ?? work.still ?? work.production ?? work.portrait ?? work.gallery?.[0];
}

export function coverImage(work) {
  return work.still ?? work.cover ?? work.production ?? work.portrait ?? work.gallery?.[0];
}

export function workImages(work) {
  return [work.cover, work.still, work.production, work.portrait, ...(work.gallery ?? [])].filter(Boolean);
}
