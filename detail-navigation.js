function enableDetailNavigation(previousLink, nextLink) {
  function followLink(direction) {
    const link = direction === 'previous' ? previousLink : nextLink;
    if (link.hidden) return false;
    link.click();
    return true;
  }

  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey ||
        event.metaKey || event.shiftKey || event.target.isContentEditable ||
        event.target.closest?.('input, textarea, select')) return;

    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const direction = event.key === 'ArrowLeft' ? 'previous' : 'next';
    if (followLink(direction)) event.preventDefault();
  });

  const page = document.body;
  let touchStart;

  page.addEventListener('touchstart', (event) => {
    touchStart = undefined;
    if (event.touches.length !== 1) return;

    const { clientX, clientY, identifier } = event.touches[0];
    // Leave the edges available for the browser's navigation gestures.
    if (clientX < 24 || clientX > document.documentElement.clientWidth - 24) return;
    touchStart = { clientX, clientY, identifier };
  }, { passive: true });

  page.addEventListener('touchcancel', () => {
    touchStart = undefined;
  }, { passive: true });

  page.addEventListener('touchend', (event) => {
    const start = touchStart;
    touchStart = undefined;
    if (!start || event.touches.length || !window.getSelection()?.isCollapsed) return;

    const end = event.changedTouches[0];
    if (end.identifier !== start.identifier) return;
    const horizontal = end.clientX - start.clientX;
    const vertical = end.clientY - start.clientY;
    if (Math.abs(horizontal) >= Math.max(55, Math.abs(vertical) * 1.5)) {
      if (followLink(horizontal < 0 ? 'next' : 'previous')) event.preventDefault();
    }
  }, { passive: false });
}
