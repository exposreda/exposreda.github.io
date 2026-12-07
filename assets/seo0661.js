/* Keep document metadata aligned when the reader navigates within the app. */
(() => {
  const homeDescription = 'ЭКСПОСРЕДА — выставки, люди, идеи, опыт';
  function update() {
    const p = new URLSearchParams(location.hash.slice(1));
    const match = location.pathname.match(/\/articles\/(\d+)\/?$/);
    const raw = p.get('article') || (!location.hash && match ? match[1] : '');
    const item = /^\d+$/.test(raw) && typeof item055 === 'function' ? item055(Number(raw)) : null;
    const url = item ? 'https://exposreda.ru/articles/'+item.id+'/' : 'https://exposreda.ru/';
    const canonical = document.querySelector('link[rel=canonical]');if(canonical)canonical.href = url;
    function meta(key,content,property=false) {
      let e = document.querySelector('meta['+(property?'property':'name')+'="'+key+'"]');
      if(!e){e = document.createElement('meta');e.setAttribute(property?'property':'name',key);document.head.append(e);}
      e.setAttribute('content',content);
    }
    meta('description',item ? item.summary : homeDescription);
    meta('og:url',url,true);meta('og:title',item ? item.title : 'ЭКСПОСРЕДА',true);
    meta('og:description',item ? item.summary : homeDescription,true);
    meta('og:type',item ? 'article' : 'website',true);
    meta('og:image',item ? 'https://exposreda.ru/'+item.cover : 'https://exposreda.ru/assets/og/home.jpg',true);
  }
  if(typeof route === 'function'){const old = route;route = function(...args){const result = old.apply(this,args);update();return result;};}
  window.addEventListener('hashchange',update);window.addEventListener('popstate',update);update();
})();
