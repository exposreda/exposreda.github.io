/* One pageview per SPA route; no session replay, user identifiers or search text. */
(() => {
  const id = Number(window.ExpoMetrika0661?.counterId);
  if (!Number.isSafeInteger(id) || id <= 0 || !['exposreda.ru','www.exposreda.ru'].includes(location.hostname)) return;
  if (window.expoMetrika0661Started) return;
  window.expoMetrika0661Started = true;
  window.ym = window.ym || function(){(window.ym.a = window.ym.a || []).push(arguments);};
  window.ym.l = Date.now();
  const script = document.createElement('script');script.async = true;
  script.src = 'https://mc.yandex.ru/metrika/tag.js';document.head.append(script);
  ym(id,'init',{defer:true,clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:false,trackHash:false});
  const allowed = new Set(['section','article','tool','rubric','archive','period','month','day','country','city','topic','venue','organizer','rec']);
  function urlForView() {
    const u = new URL(location.href), h = new URLSearchParams(u.hash.slice(1));
    const article = h.get('article');
    if (article && /^\d+$/.test(article)) {u.pathname = '/articles/'+article+'/';u.hash = '';}
    else {
      const safe = new URLSearchParams();
      for (const [k,v] of h) if (allowed.has(k)) safe.set(k,v);
      if(h.has('q')) safe.set('search','1');
      u.hash = safe.toString();
    }
    for (const k of [...u.searchParams.keys()]) if (!/^(utm_(source|medium|campaign|content|term)|yclid)$/.test(k)) u.searchParams.delete(k);
    return u.href;
  }
  let last = '', previous = document.referrer;
  function hit() {
    const url = urlForView();
    const key = location.pathname+location.search+location.hash;
    if(key === last)return;
    ym(id,'hit',url,{title:document.title,referer:previous});
    previous = url;last = key;
  }
  const schedule = () => queueMicrotask(hit);
  if(typeof route === 'function') {
    const old = route;
    route = function(...args) {const result = old.apply(this,args);schedule();return result;};
  }
  window.addEventListener('hashchange',schedule);
  window.addEventListener('popstate',schedule);
  document.addEventListener('click',e=>{
    const anchor = e.target.closest?.('a[data-registration064]');
    if(anchor)ym(id,'reachGoal','registration_click');
  });
  schedule();
})();
