/* Keep transient navigation closed after use, including a Safari back/forward restore. */
(() => {
  const panel = document.getElementById('menu') || document.getElementById('detail-menu');
  const toggle = document.querySelector('header .menu') || document.getElementById('detail-menu-toggle');
  if (!panel || !toggle) return;
  const main = panel.id === 'menu';
  const isOpen = () => main ? !panel.classList.contains('hidden') : !panel.hidden;
  function sync() {
    const open = isOpen();
    toggle.setAttribute('aria-controls', panel.id);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Меню');
    toggle.textContent = open ? '×' : '☰';
  }
  function close(restoreFocus = false) {
    const wasOpen = isOpen();
    if (main) panel.classList.add('hidden');
    else panel.hidden = true;
    sync();
    if (restoreFocus && wasOpen) toggle.focus();
  }
  // Existing toggle handler runs first; this listener only updates its accessible state.
  toggle.addEventListener('click', sync);
  panel.addEventListener('click', event => {
    if (event.target.closest('a[href]')) close();
  });
  document.addEventListener('pointerdown', event => {
    if (isOpen() && !panel.contains(event.target) && !toggle.contains(event.target)) close();
  }, { capture: true, passive: true });
  document.addEventListener('focusin', event => {
    if (event.target.matches?.('input[type="search"]')) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      event.preventDefault();
      close(true);
    }
  });
  window.addEventListener('hashchange', () => close());
  window.addEventListener('popstate', () => close());
  window.addEventListener('pageshow', () => close());
  close();
})();
