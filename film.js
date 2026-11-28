const elements = Object.fromEntries(
  Array.from(document.querySelectorAll('[id]'), (element) => [element.id, element]),
);
const query = new URLSearchParams(window.location.search);
const english = query.get('lang') === 'en';
const language = english ? 'en' : 'el';
const slug = query.get('title');
const film = Object.hasOwn(filmCatalogue, slug) ? filmCatalogue[slug] : null;
const cinemaUrl = english ? 'cinema-en.html' : 'cinema.html';
const labels = english ? {
  person: 'Makis Papadimitriou',
  appearsIn: 'Makis Papadimitriou in',
  cover: 'Main image for',
  viewImdb: 'View on IMDb',
  source: 'Source',
  navigation: 'Main navigation',
  language: 'Home and language',
  skip: 'Skip to content',
  categoryHome: 'Home',
  menu: 'Main menu',
  cinema: 'Cinema',
  theatre: 'Theatre',
  television: 'Television',
  bio: 'Biography',
  contact: 'Contact',
  pagination: 'Film navigation',
  previous: 'Previous',
  next: 'Next',
  director: 'Director',
  role: 'Role',
  cast: 'Cast',
  duration: 'Running time',
  minutes: 'min',
  country: 'Production',
  selection: 'Screenings and awards',
  synopsis: 'About the film',
  error: 'Film not found.',
} : {
  person: 'Μάκης Παπαδημητρίου',
  appearsIn: 'Ο Μάκης Παπαδημητρίου στην ταινία',
  cover: 'Κεντρική εικόνα της ταινίας',
  viewImdb: 'Προβολή στο IMDb',
  source: 'Πηγή',
  navigation: 'Κύρια πλοήγηση',
  language: 'Αρχική και γλώσσα',
  skip: 'Μετάβαση στο περιεχόμενο',
  categoryHome: 'Αρχική',
  menu: 'Αρχικό μενού',
  cinema: 'Σινεμά',
  theatre: 'Θέατρο',
  television: 'Τηλεόραση',
  bio: 'Βιογραφικό',
  contact: 'Επικοινωνία',
  pagination: 'Πλοήγηση ταινιών',
  previous: 'Προηγούμενη',
  next: 'Επόμενη',
  director: 'Σκηνοθεσία',
  role: 'Ρόλος',
  cast: 'Ηθοποιοί',
  duration: 'Διάρκεια',
  minutes: 'λεπτά',
  country: 'Παραγωγή',
  selection: 'Προβολές και διακρίσεις',
  synopsis: 'Σχετικά με την ταινία',
  error: 'Η ταινία δεν βρέθηκε.',
};

function setText(id, value) {
  elements[id].textContent = value;
}

function filmUrl(title, lang) {
  return 'film.html?' + new URLSearchParams({ title, lang });
}

function showFilmLink(direction, target) {
  if (!target) return;
  const id = `film-${direction}`;
  const link = elements[id];
  const label = labels[direction];
  link.href = filmUrl(target, language);
  link.setAttribute('aria-label', `${label}: ${filmCatalogue[target][language].title}`);
  setText(`${id}-label`, label);
  link.hidden = false;
}

function addFact(label, value) {
  if (!value) return;
  const term = document.createElement('dt');
  const definition = document.createElement('dd');
  term.textContent = label;
  definition.textContent = value;
  elements['film-facts'].append(term, definition);
}

function showFilmImage(type, { src, width, height }, alt) {
  const image = elements[`film-${type}-image`];
  image.alt = alt;
  image.width = width;
  image.height = height;
  image.loading = type === 'still' && film.cover ? 'lazy' : 'eager';
  image.decoding = 'async';
  image.src = src;
  elements[`film-${type}`].hidden = false;
  elements['film-media'].hidden = false;
}

document.documentElement.lang = language;
setText('skip-link', labels.skip);
setText('film-cinema', labels.cinema);
setText('footer-home', labels.menu);
elements['footer-home'].href = english ? 'index.html' : 'index-el.html';
setText('header-home', labels.categoryHome);
elements['header-home'].href = elements['footer-home'].href;
setText('film-category-home', labels.categoryHome);
elements['film-category-home'].href = cinemaUrl;
elements['film-category-home'].setAttribute('aria-label', `${labels.cinema} · ${labels.categoryHome}`);
elements['film-cinema'].href = `${cinemaUrl}${film ? '#' + slug : ''}`;
for (const page of ['theatre', 'television', 'bio', 'contact']) {
  setText(`film-${page}`, labels[page]);
  elements[`film-${page}`].href = `${page}${english ? '-en' : ''}.html`;
}
elements['film-navigation'].setAttribute('aria-label', labels.navigation);
elements['film-language'].setAttribute('aria-label', labels.language);

for (const [code, name] of [['el', 'Ελληνικά'], ['en', 'English']]) {
  const active = code === language;
  const option = document.createElement(active ? 'span' : 'a');
  option.lang = code;
  option.textContent = name;
  if (active) {
    option.setAttribute('aria-current', 'true');
  } else {
    option.hreflang = code;
    option.href = film
      ? filmUrl(slug, code)
      : code === 'en' ? 'cinema-en.html' : 'cinema.html';
  }
  elements['film-language'].append(option);
}

if (film) {
  const copy = film[language];
  document.title = `${copy.title} — ${labels.person}`;
  const description = copy.synopsis || [copy.title, copy.format, film.year, copy.director].filter(Boolean).join(' · ');
  elements['work-description'].setAttribute('content', description);
  elements['work-social-title'].setAttribute('content', `${copy.title} — ${labels.person}`);
  elements['work-social-description'].setAttribute('content', description);
  const image = film.still ?? film.cover;
  if (image) elements['work-social-image'].setAttribute('content', image.src);
  setText('film-format', copy.format);
  setText('film-title', copy.title);
  if (film.year) {
    setText('film-title-year', '(' + film.year + ')');
    elements['film-title-year'].hidden = false;
  }

  const filmOrder = ['Feature film', 'Short film'].flatMap((format) =>
    Object.keys(filmCatalogue).filter((title) => filmCatalogue[title].en.format === format),
  );
  const position = filmOrder.indexOf(slug);
  elements['film-pagination'].setAttribute('aria-label', labels.pagination);
  showFilmLink('previous', filmOrder[position - 1]);
  showFilmLink('next', filmOrder[position + 1]);
  enableDetailNavigation(elements['film-previous'], elements['film-next']);

  if (film.imdbId) {
    const link = elements[film.cover ? 'film-cover-link' : 'film-imdb-link'];
    link.href = `https://www.imdb.com/title/${film.imdbId}/`;
    link.setAttribute('aria-label', `${labels.viewImdb} · ${copy.title}`);
    setText(film.cover ? 'film-cover-action' : 'film-imdb-action', labels.viewImdb);
    elements['film-imdb'].hidden = Boolean(film.cover);
  }
  if (film.cover) {
    showFilmImage('cover', film.cover, `${labels.cover} ${copy.title}`);
    setText('film-cover-source', `${labels.source}: IMDb`);
  }
  if (film.still) showFilmImage('still', film.still, `${labels.appearsIn} ${copy.title}`);

  for (const photo of film.gallery ?? []) {
    const figure = document.createElement('figure');
    figure.className = 'film-still';
    const image = document.createElement('img');
    image.alt = photo.alt?.[language] ?? copy.title;
    image.width = photo.width;
    image.height = photo.height;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.src = photo.src;
    figure.append(image);
    elements['film-media'].append(figure);
    elements['film-media'].hidden = false;
  }

  addFact(labels.director, copy.director);
  addFact(labels.duration, film.minutes ? `${film.minutes} ${labels.minutes}` : '');
  addFact(labels.country, copy.country);
  addFact(labels.selection, copy.selection);
  addFact(labels.role, copy.role);

  if (copy.synopsis) {
    setText('film-synopsis-title', labels.synopsis);
    setText('film-summary', copy.synopsis);
    elements['film-synopsis'].hidden = false;
  }

  if (film.cast?.length) {
    const cast = film.cast.map((name) => name === 'Makis Papadimitriou' ? labels.person : name);
    setText('film-cast-title', labels.cast);
    setText('film-cast-names', cast.join(', '));
    elements['film-cast'].hidden = false;
  }

  elements['film-content'].hidden = false;
} else {
  document.title = `${labels.cinema} — ${labels.person}`;
  setText('film-error', labels.error);
  elements['film-error'].hidden = false;
}
