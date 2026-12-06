/* Keep the brand visible while searching and submit a query exactly once. */
(() => {
  const input = document.getElementById('search') || document.querySelector('.detail-search input[name=q]');
  if (!input) return;
  const header = input.closest('header');
  if (!header) return;
  const main = input.id === 'search';
  const region = main ? input.parentElement : input.closest('form');
  function sync() {
    const active = region.contains(document.activeElement);
    header.classList.toggle('search-active', active);
    if (active) header.classList.remove('scroll-away');
  }
  region.addEventListener('focusin', sync);
  region.addEventListener('focusout', () => queueMicrotask(sync));
  input.setAttribute('aria-label', 'Поиск по материалам и выставкам');
  if (main) {
    header.classList.add('search-header064');
    const oldIcon = region.querySelector(':scope > span');
    const submit = document.createElement('button');
    submit.type = 'button';
    submit.className = 'search-submit064';
    submit.setAttribute('aria-label', 'Найти');
    submit.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/></svg>';
    if (oldIcon) oldIcon.replaceWith(submit);
    else region.prepend(submit);
    function search() {
      const query = input.value.trim();
      if (!query) { input.focus(); return; }
      if (typeof query51 === 'function') query51(query);
      else go({ q: query });
      input.blur();
      sync();
    }
    submit.addEventListener('pointerdown', event => event.preventDefault());
    submit.addEventListener('click', search);
    input.addEventListener('keydown', event => {
      if (event.key !== 'Enter' || event.isComposing) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      search();
    }, true);
  }
  sync();
})();
