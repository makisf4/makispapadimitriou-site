const portraitDialog = document.querySelector('.headshot-dialog');
const fullPortrait = portraitDialog.querySelector('.headshot-full');
const portraitDownload = portraitDialog.querySelector('.lightbox-download');
let portraitTrigger;

if (typeof portraitDialog.showModal === 'function') {
  for (const link of document.querySelectorAll('[data-headshot]')) {
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      portraitTrigger = link;
      fullPortrait.src = link.href;
      fullPortrait.alt = link.querySelector('img').alt;
      portraitDownload.href = link.href;
      portraitDialog.showModal();
    });
  }

  portraitDialog.addEventListener('click', (event) => {
    if (event.target === portraitDialog) portraitDialog.close();
  });
  portraitDialog.addEventListener('close', () => portraitTrigger?.focus());
}
