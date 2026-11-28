const navigation = document.querySelector('[data-detail-navigation]');
const previous = navigation.querySelector('[rel="prev"]');
const next = navigation.querySelector('[rel="next"]');
const page = document.body;

function follow(link) {
  if (!link) return;
  link.click();
}

function horizontalScroller(target) {
  for (let node = target; node instanceof Element; node = node.parentElement) {
    if (node.scrollWidth > node.clientWidth && /auto|scroll/.test(getComputedStyle(node).overflowX)) return true;
  }
  return false;
}

function engaged(target) {
  return target.closest?.('a, button, input, textarea, select, [contenteditable], dialog') ||
    !window.getSelection()?.isCollapsed || horizontalScroller(target);
}

document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey ||
      event.metaKey || event.shiftKey || engaged(event.target)) return;
  const link = event.key === 'ArrowLeft' ? previous : event.key === 'ArrowRight' ? next : null;
  if (link) {
    event.preventDefault();
    follow(link);
  }
});

let start;
page.addEventListener('touchstart', event => {
  start = undefined;
  if (event.touches.length !== 1 || engaged(event.target)) return;
  const { clientX, clientY, identifier } = event.touches[0];
  if (clientX < 24 || clientX > document.documentElement.clientWidth - 24) return;
  start = { clientX, clientY, identifier };
}, { passive: true });

page.addEventListener('touchmove', event => {
  if (!start) return;
  const touch = event.touches[0];
  if (event.touches.length !== 1 || Math.abs(touch.clientY - start.clientY) > 30) start = undefined;
}, { passive: true });

page.addEventListener('touchcancel', () => { start = undefined; }, { passive: true });

page.addEventListener('touchend', event => {
  const gesture = start;
  start = undefined;
  if (!gesture || event.touches.length || engaged(event.target)) return;
  const end = event.changedTouches[0];
  if (end.identifier !== gesture.identifier) return;
  const horizontal = end.clientX - gesture.clientX;
  const vertical = end.clientY - gesture.clientY;
  if (Math.abs(horizontal) < Math.max(85, Math.abs(vertical) * 2.5)) return;
  const link = horizontal < 0 ? next : previous;
  if (link) {
    event.preventDefault();
    follow(link);
  }
}, { passive: false });
