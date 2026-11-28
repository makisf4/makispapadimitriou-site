const elements = Object.fromEntries(
  Array.from(document.querySelectorAll('[id]'), (element) => [element.id, element]),
);
const params = new URLSearchParams(window.location.search);
const language = params.get('lang') === 'en' ? 'en' : 'el';
const english = language === 'en';
const slug = params.get('title');
const television = params.get('category') === 'television';
const category = television ? 'television' : 'theatre';
const catalogue = television ? televisionCatalogue : theatreCatalogue;
const play = Object.hasOwn(catalogue, slug) ? catalogue[slug] : null;
const suffix = english ? '-en' : '';
const labels = english ? {
  name: 'Makis Papadimitriou',
  skip: 'Skip to content',
  navigation: 'Main navigation',
  language: 'Home and language',
  categoryHome: 'Home',
  menu: 'Main menu',
  cinema: 'Cinema',
  theatre: 'Theatre',
  television: 'Television',
  bio: 'Biography',
  contact: 'Contact',
  pagination: television ? 'Series navigation' : 'Production navigation',
  prev: 'Previous',
  next: 'Next',
  author: 'Playwright',
  sourceWork: 'Source work',
  director: 'Director',
  venue: 'Venue',
  network: 'Original broadcaster',
  episodes: 'Episodes',
  synopsis: television ? 'About the series' : 'About the production',
  duration: 'Running time',
  dates: 'Performance dates',
  premiere: 'Premiere',
  revival: 'Revival',
  role: 'Role',
  cast: 'Cast',
  crew: 'Creative and production team',
  production: 'Production image for',
  portrait: 'Makis Papadimitriou in',
  error: television ? 'Series not found.' : 'Production not found.',
} : {
  name: 'Μάκης Παπαδημητρίου',
  skip: 'Μετάβαση στο περιεχόμενο',
  navigation: 'Κύρια πλοήγηση',
  language: 'Αρχική και γλώσσα',
  categoryHome: 'Αρχική',
  menu: 'Αρχικό μενού',
  cinema: 'Σινεμά',
  theatre: 'Θέατρο',
  television: 'Τηλεόραση',
  bio: 'Βιογραφικό',
  contact: 'Επικοινωνία',
  pagination: television ? 'Πλοήγηση σειρών' : 'Πλοήγηση παραστάσεων',
  prev: 'Προηγούμενη',
  next: 'Επόμενη',
  author: 'Συγγραφέας',
  sourceWork: 'Πρωτότυπο έργο',
  director: 'Σκηνοθεσία',
  venue: 'Χώρος',
  network: 'Αρχική προβολή',
  episodes: 'Επεισόδια',
  synopsis: television ? 'Σχετικά με τη σειρά' : 'Σχετικά με την παράσταση',
  duration: 'Διάρκεια',
  dates: 'Ημερομηνίες παραστάσεων',
  premiere: 'Πρεμιέρα',
  revival: 'Επαναφορά',
  role: 'Ρόλος',
  cast: 'Ηθοποιοί',
  crew: 'Συντελεστές',
  production: television ? 'Εικόνα της σειράς' : 'Εικόνα της παράστασης',
  portrait: 'Ο Μάκης Παπαδημητρίου στην παράσταση',
  error: television ? 'Η σειρά δεν βρέθηκε.' : 'Η παράσταση δεν βρέθηκε.',
};

function playUrl(title, lang) {
  const query = new URLSearchParams({ title, lang });
  if (television) query.set('category', category);
  return 'play.html?' + query;
}

function addFact(list, label, value) {
  if (!value) return;
  const term = document.createElement('dt');
  const description = document.createElement('dd');
  term.textContent = label;
  description.textContent = value;
  list.append(term, description);
}

function showImage(photo, fallbackAlt, loading) {
  if (!photo) return;
  const figure = document.createElement('figure');
  figure.className = 'film-still';
  const image = document.createElement('img');
  image.alt = photo.alt?.[language] || fallbackAlt;
  image.width = photo.width;
  image.height = photo.height;
  image.loading = loading;
  image.decoding = 'async';
  image.src = photo.src;
  if (photo.frame) {
    const { x, y, width, height } = photo.frame;
    const frame = document.createElement('div');
    frame.className = 'film-still-frame';
    frame.style.setProperty('--frame-ratio', width / height);
    image.style.width = (photo.width / width * 100) + '%';
    image.style.left = (-x / width * 100) + '%';
    image.style.top = (-y / height * 100) + '%';
    frame.append(image);
    figure.append(frame);
  } else {
    figure.append(image);
  }
  if (photo.credit?.[language]) {
    const caption = document.createElement('figcaption');
    caption.textContent = photo.credit[language];
    figure.append(caption);
  }
  elements.media.append(figure);
  elements.media.hidden = false;
}

document.documentElement.lang = language;
elements['skip-link'].textContent = labels.skip;
elements['main-navigation'].setAttribute('aria-label', labels.navigation);
elements.language.setAttribute('aria-label', labels.language);
const categoryUrl = category + suffix + '.html';
for (const id of ['cinema', 'theatre', 'television', 'bio', 'contact']) {
  const link = elements[id];
  link.textContent = labels[id];
  link.href = id + suffix + '.html' + (id === category && play ? '#' + slug : '');
  if (id === category) link.setAttribute('aria-current', 'true');
  else link.removeAttribute('aria-current');
}
elements['category-home'].textContent = labels.categoryHome;
elements['category-home'].href = categoryUrl;
elements['category-home'].setAttribute('aria-label', labels[category] + ' · ' + labels.categoryHome);
elements['footer-home'].textContent = labels.menu;
elements['footer-home'].href = english ? 'index.html' : 'index-el.html';
elements['header-home'].textContent = labels.categoryHome;
elements['header-home'].href = elements['footer-home'].href;
for (const [code, name] of [['el', 'Ελληνικά'], ['en', 'English']]) {
  const active = code === language;
  const option = document.createElement(active ? 'span' : 'a');
  option.lang = code;
  option.textContent = name;
  if (active) {
    option.setAttribute('aria-current', 'true');
  } else {
    option.hreflang = code;
    option.href = play ? playUrl(slug, code) : category + (code === 'en' ? '-en' : '') + '.html';
  }
  elements.language.append(option);
}

if (play) {
  const copy = play[language];
  document.title = copy.title + ' — ' + labels.name;
  const description = copy.synopsis || [copy.title, copy.year, copy.venue, copy.director].filter(Boolean).join(' · ');
  elements['work-description'].setAttribute('content', description);
  elements['work-social-title'].setAttribute('content', copy.title + ' — ' + labels.name);
  elements['work-social-description'].setAttribute('content', description);
  const image = play.production ?? play.portrait ?? play.gallery?.[0];
  if (image) elements['work-social-image'].setAttribute('content', image.src);
  elements.category.textContent = labels[category];
  elements.title.textContent = copy.title;
  if (copy.year) {
    const year = elements['title-year'];
    year.textContent = '(' + copy.year + ')';
    year.hidden = false;
  }
  for (const key of ['author', 'sourceWork', 'director', 'venue', 'network', 'episodes', 'dates', 'premiere', 'duration', 'revival', 'role']) {
    addFact(elements.facts, labels[key], copy[key]);
  }

  if (copy.synopsis) {
    elements['series-synopsis-title'].textContent = labels.synopsis;
    elements['series-summary'].textContent = copy.synopsis;
    elements['series-synopsis'].hidden = false;
  }
  if (copy.cast?.length) {
    elements['cast-title'].textContent = labels.cast;
    elements['cast-names'].textContent = copy.cast.join(', ');
    elements.cast.hidden = false;
  }
  if (copy.crew?.length) {
    elements['crew-title'].textContent = labels.crew;
    for (const [label, names] of copy.crew) addFact(elements['crew-list'], label, names);
    elements.crew.hidden = false;
  }
  const productionAlt = labels.production + ' ' + copy.title;
  showImage(play.production, productionAlt, 'eager');
  showImage(play.portrait, labels.portrait + ' ' + copy.title, 'lazy');
  for (const photo of play.gallery ?? []) showImage(photo, productionAlt, 'lazy');

  const order = Object.keys(catalogue);
  const index = order.indexOf(slug);
  elements.pagination.setAttribute('aria-label', labels.pagination);
  for (const [direction, neighbor] of [['prev', order[index - 1]], ['next', order[index + 1]]]) {
    if (!neighbor) continue;
    const link = elements[direction];
    link.href = playUrl(neighbor, language);
    link.setAttribute('aria-label', labels[direction] + ': ' + catalogue[neighbor][language].title);
    elements[direction + '-label'].textContent = labels[direction];
    link.hidden = false;
  }
  enableDetailNavigation(elements.prev, elements.next);
  elements['play-content'].hidden = false;
} else {
  document.title = labels[category] + ' — ' + labels.name;
  elements.error.textContent = labels.error;
  elements.error.hidden = false;
}
