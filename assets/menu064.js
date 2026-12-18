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
  document.addEventListener('click', event => {
    if (isOpen() && !panel.contains(event.target) && !toggle.contains(event.target)) close();
  }, { passive: true });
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

/* Classify navigation actions, preserving editorial and card links. */
(()=>{const labels=/^(?:все (?:партнёры|партнеры|материалы(?: раздела.*)?|новости(?: и анонсы)?|выставки|подтверждения сотрудничества)|вся афиша|о проекте|наши партнёры|карточка (?:организатора|выставки)|перейти в афишу|открыть оригинал pdf|оригинал письма · pdf|читать(?: новость| материал)?|подробнее|назад|официальный сайт|регистрация у организатора)$/iu;
function scan(){document.querySelectorAll('main a,footer a').forEach(a=>{if(a.closest('.sections064,.bottom064,.site-bottom064,.partner-track')||a.querySelector('img,svg'))return;const label=a.textContent.trim().replace(/\s*[→›»]\s*$/u,'');if(labels.test(label)||a.matches('.return064,.calendar-return064,.home-read06811,.home-more06811 a,.button064')){if(a.textContent.trim().match(/[→›»]$/u)&&!a.children.length)a.textContent=label;a.classList.add('expo-action-unified')}})}
let pending=false;const queue=()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;scan()})};scan();new MutationObserver(queue).observe(document.body,{childList:true,subtree:true});window.addEventListener('hashchange',queue)})();
