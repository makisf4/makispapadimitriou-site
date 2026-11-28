const workCatalogue = typeof filmCatalogue !== 'undefined' ? filmCatalogue
  : typeof theatreCatalogue !== 'undefined' ? theatreCatalogue
  : televisionCatalogue;

for (const row of document.querySelectorAll('.work-row')) {
  const { id } = row.parentElement;
  if (!Object.hasOwn(workCatalogue, id)) continue;

  const work = workCatalogue[id];
  const photo = work.cover ?? work.still ?? work.production ?? work.portrait ?? work.gallery?.[0];
  if (!photo) continue;

  const thumbnail = document.createElement('img');
  thumbnail.className = 'work-thumbnail';
  const ratio = photo.width / photo.height;
  if (ratio < 1.25 || ratio > 2) thumbnail.classList.add('preserve-frame');
  thumbnail.alt = '';
  thumbnail.loading = 'lazy';
  thumbnail.decoding = 'async';
  thumbnail.width = 640;
  thumbnail.height = 400;
  thumbnail.addEventListener('error', () => thumbnail.remove(), { once: true });
  thumbnail.src = photo.thumbnail ? `${photo.thumbnail}?v=grid` : photo.src;
  row.prepend(thumbnail);
}
