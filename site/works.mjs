import { catalogues, cardImage, coverImage, route } from './catalogues.mjs';
import { absolute, copy, escapeHtml as esc, icon } from './layout.mjs';

const filmFormats = ['Feature film', 'Short film'];
const formatIds = ['feature-films', 'short-films'];
const mediaSizes = '(max-width: 43rem) calc(100vw - 2rem), (max-width: 70rem) 41vw, 30rem';

export function listRow(lang, category, slug, work) {
  const l = copy[lang];
  const local = work[lang];
  const translation = local.crew?.some(([label, person]) =>
    label === (lang === 'el' ? 'Μετάφραση' : 'Translation') && person === local.director);
  const directorPrefix = category === 'theatre' && translation ? l.translated : l.directed;
  const director = local.director && `${directorPrefix} ${local.director}`;
  const credit = slug === 'the-author'
    ? `${lang === 'el' ? 'ομαδική σκηνοθεσία' : 'collective direction'}, ${local.venue}`
    : [director, local.venue].filter(Boolean).join(', ');
  const photo = cardImage(work);
  const frame = photo && (photo.width / photo.height < 1.25 || photo.width / photo.height > 2);
  const thumbnail = photo ? `<img src="/${esc(photo.thumbnail ?? photo.src)}" alt="" width="640" height="400" loading="lazy" decoding="async" class="work-thumbnail${frame ? ' preserve-frame' : ''}">` : '';
  return `<li id="${esc(slug)}"><a class="film-link work-row${photo ? '' : ' no-thumbnail'}" href="${route(lang, category, slug)}">${thumbnail}<strong>${esc(local.title)}</strong>${local.author && slug !== 'medea' ? ` <span class="credit-author">${esc(local.author)}</span>` : ''} <span class="credit-year">${esc(local.year ?? work.year)}</span> <span class="credit-details">${esc(credit)}</span> <span class="credit-arrow" aria-hidden="true">${icon('arrow-right')}</span></a></li>`;
}

export function listPage(lang, page) {
  const l = copy[lang];
  const entries = Object.entries(catalogues[page]);
  const list = works => `<ul class="full-bio-credits" role="list">\n${works.map(([slug, work]) => listRow(lang, page, slug, work)).join('\n')}\n</ul>`;
  const formatNav = page === 'cinema' ? `<nav class="format-links" aria-label="${l.formatNav}">${formatIds.map((id, index) => `<a href="#${id}">${l.formats[index]}</a>`).join('')}</nav>` : '';
  const rows = page === 'cinema' ? formatIds.map((id, index) => `<section id="${id}" class="full-bio-section" aria-labelledby="${id}-title">
  <h2 id="${id}-title">${l.formats[index]}</h2>
  ${list(entries.filter(([,work]) => work.en.format === filmFormats[index]))}
</section>`).join('\n') : list(entries);
  return {
    lang, page, title: `${l[page]} — ${l.person}`, description: l.listingDescription[page],
    body: `<main id="main" class="shell full-bio work-page">
  <header class="full-bio-intro"><h1>${l[page]}</h1>${formatNav}</header>
  <div class="full-bio-body">${rows}</div>
</main>`,
  };
}

function descriptionFor(local, work, l) {
  if (local.synopsis) return local.synopsis;
  return [local.title, local.format, local.year ?? work.year,
    local.director ? `${l.director} ${local.director}` : '', local.venue ?? local.network, local.role].filter(Boolean).join(' · ');
}

function schemaFor(page, local, work, lang, slug, description, image) {
  const item = { '@context': 'https://schema.org',
    '@type': { cinema: 'Movie', theatre: 'CreativeWork', television: 'TVSeries' }[page],
    name: local.title, url: absolute(route(lang, page, slug)), description };
  if (image) item.image = absolute(image.src);
  if (/^\d{4}$/.test(String(local.year ?? work.year))) item.datePublished = String(local.year ?? work.year);
  if (local.director) item.director = { '@type': 'Person', name: local.director };
  if (local.author) item.author = { '@type': 'Person', name: local.author };
  const actors = local.cast ?? work.cast?.[lang];
  if (actors?.length) item.actor = actors.map(name => ({ '@type': 'Person', name }));
  if (work.minutes) item.duration = `PT${work.minutes}M`;
  if (/^\d+$/.test(local.episodes)) item.numberOfEpisodes = Number(local.episodes);
  if (work.imdbId) item.sameAs = `https://www.imdb.com/title/${work.imdbId}/`;
  return item;
}

function facts(pairs) {
  return pairs.filter(([, value]) => value).map(([label, value]) => `<dt>${esc(label)}</dt><dd>${esc(value)}</dd>`).join('\n');
}

function figure(photo, lang, fallbackAlt, responsive, loading, link) {
  if (!photo) return '';
  const variants = responsive.get(photo.src);
  const alt = photo.alt?.[lang] ?? fallbackAlt;
  const frame = photo.frame;
  const sizes = frame ? mediaSizes.split(', ').map((part, index) =>
    index === 2 ? `calc(${part} * ${photo.width / frame.width})`
      : part.replace(/(calc\(100vw - 2rem\)|41vw)$/, width => `calc(${width} * ${photo.width / frame.width})`)).join(', ') : mediaSizes;
  const sources = variants?.length > 1
    ? ` srcset="${variants.map(({src, width}) => `/${esc(src)} ${width}w`).join(', ')}" sizes="${sizes}"` : '';
  const frameStyle = frame ? ` style="width:${photo.width / frame.width * 100}%;left:${-frame.x / frame.width * 100}%;top:${-frame.y / frame.height * 100}%"` : '';
  const image = `<img src="/${esc(variants?.at(-1)?.src ?? photo.src)}"${sources} width="${photo.width}" height="${photo.height}" alt="${esc(alt)}" loading="${loading}" decoding="async"${frameStyle}>`;
  const media = frame ? `<div class="film-still-frame" style="--frame-ratio:${frame.width / frame.height}">${image}</div>` : image;
  const heading = link ? `<a href="${link.url}" aria-label="${esc(link.label)}">${media}<span class="film-cover-action">${esc(link.text)} ${icon('arrow-up-right')}</span></a>` : media;
  const credit = photo.credit?.[lang] ?? link?.credit;
  return `<figure class="film-still">${heading}${credit ? `<figcaption>${esc(credit)}</figcaption>` : ''}</figure>`;
}

export function detailPage(lang, page, slug, work, responsive) {
  const l = copy[lang];
  const local = work[lang];
  const entries = Object.keys(catalogues[page]);
  const index = entries.indexOf(slug);
  const destination = (key, direction) => {
    if (!key) return '';
    const title = catalogues[page][key][lang].title;
    return `<a href="${route(lang, page, key)}" rel="${direction}" aria-label="${esc(l[direction] + ' · ' + title)}">${direction === 'prev' ? `<span class="film-arrow" aria-hidden="true">${icon('chevron-left')}</span>` : ''}<span>${lang === 'el' ? (direction === 'prev' ? 'Προηγούμενη' : 'Επόμενη') : (direction === 'prev' ? 'Previous' : 'Next')}</span>${direction === 'next' ? `<span class="film-arrow" aria-hidden="true">${icon('chevron-right')}</span>` : ''}</a>`;
  };
  const imdb = work.imdbId ? `https://www.imdb.com/title/${work.imdbId}/` : '';
  const media = page === 'cinema'
    ? [figure(work.cover, lang, local.title, responsive, 'eager', imdb ? {url: imdb, text: l.imdb, label: l.imdb + ' · ' + local.title, credit: l.source + ' · IMDb'} : undefined),
       figure(work.still, lang, local.title, responsive, work.cover ? 'lazy' : 'eager')]
    : [figure(work.production, lang, local.title, responsive, 'eager'), figure(work.portrait, lang, local.title, responsive, 'lazy')];
  for (const photo of work.gallery ?? []) media.push(figure(photo, lang, local.title, responsive, 'lazy'));
  const details = page === 'cinema' ? [
    [l.director, local.director], [l.duration, work.minutes ? `${work.minutes} ${l.min}` : ''],
    [l.country, local.country], [l.selection, local.selection], [l.role, local.role],
  ] : ['author', 'sourceWork', 'director', 'venue', 'network', 'episodes', 'dates', 'premiere', 'duration', 'revival', 'role'].map(key => [l[key], local[key]]);
  const cast = local.cast ?? work.cast?.map(name => name === copy.en.person ? l.person : name) ?? [];
  const description = descriptionFor(local, work, l);
  const share = coverImage(work);
  const year = local.year ?? work.year;
  return {
    lang, page, slug, title: `${local.title} — ${l.person}`, description, bodyClass: 'film-page',
    image: share && '/' + share.src, imageSize: share && [share.width, share.height],
    structured: schemaFor(page, {...local, cast}, work, lang, slug, description, share),
    scripts: ['detail-navigation.js'],
    body: `<main id="main" class="shell film-detail">
<article>
  <header class="film-heading">
    <div><p class="eyebrow">${esc(local.format ?? l[page])}</p><h1>${esc(local.title)}${year ? ` <span class="production-year">(${esc(year)})</span>` : ''}</h1></div>
    <nav class="film-pagination" aria-label="${l.pagination[page]}" data-detail-navigation>
      ${destination(entries[index - 1], 'prev')}
      <a class="category-home" href="${route(lang, page)}" aria-label="${l[page]} · ${l.home}">${l.home}</a>
      ${destination(entries[index + 1], 'next')}
    </nav>
  </header>
  <div class="film-layout">
    <div class="film-media"${media.some(Boolean) ? '' : ' hidden'}>${media.join('\n')}</div>
    <div class="film-information">
      <dl class="film-facts">${facts(details)}</dl>
      ${imdb && !work.cover ? `<p class="film-imdb"><a href="${imdb}">${l.imdb} ${icon('arrow-up-right')}</a></p>` : ''}
      ${local.synopsis ? `<section class="film-synopsis" aria-labelledby="about-title"><h2 id="about-title">${l.about[page]}</h2><p>${esc(local.synopsis)}</p></section>` : ''}
      ${cast.length ? `<section class="film-cast" aria-labelledby="cast-title"><h2 id="cast-title">${l.cast}</h2><p>${esc(cast.join(', '))}</p></section>` : ''}
      ${local.crew?.length ? `<section class="production-crew" aria-labelledby="crew-title"><h2 id="crew-title">${l.crew}</h2><dl class="film-facts">${facts(local.crew)}</dl></section>` : ''}
    </div>
  </div>
</article>
</main>`,
  };
}
