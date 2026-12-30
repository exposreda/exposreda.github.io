function pref51(k,d){try{return localStorage.getItem(expoKey(k))||d}catch(e){return d}}function put51(k,v){try{localStorage.setItem(expoKey(k),v)}catch(e){}}function theme51(){let t=pref51('expoTheme','system');document.documentElement.dataset.theme=t==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):t}theme51();matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',theme51);

/* Shared compact header theme switch. Preserve the system option in settings. */
(()=> {
 const css=`
 html body header.expo-theme-header404{gap:8px!important;flex-wrap:nowrap!important}
 html body header.expo-theme-header404 .expo-theme-switch{display:inline-flex!important;align-items:center;flex:0 0 auto;gap:2px;padding:3px;border:1px solid var(--line);border-radius:24px;background:var(--panel);margin:0}
 html body header.expo-theme-header404 .expo-theme-switch button{display:grid!important;place-items:center;flex:none;width:36px!important;min-width:36px!important;height:36px!important;min-height:36px!important;padding:0!important;margin:0!important;border:1px solid transparent!important;border-radius:50%!important;background:transparent!important;color:var(--muted)!important;box-shadow:none!important;line-height:1;cursor:pointer;transition:background .15s,color .15s}
 html body header.expo-theme-header404 .expo-theme-switch button[aria-pressed=true]{background:var(--bg)!important;color:var(--accent)!important;border-color:var(--accent)!important}
 .expo-theme-switch svg{display:block;width:19px;height:19px;pointer-events:none}
 .expo-theme-switch button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
 html body header.expo-theme-header404 .search-wrap,html body header.expo-theme-header404 .detail-search{flex:1 1 0!important;min-width:0!important;max-width: min(720px,60%)!important;margin-left:auto!important}
 html body header.expo-theme-header404 .search-wrap input,html body header.expo-theme-header404 .detail-search input{width:100%;min-width:0!important;box-sizing:border-box}
 @media(max-width:650px){
 html body header.expo-theme-header404{gap:6px!important}
 html body header.expo-theme-header404 .expo-theme-switch{padding:2px;gap:1px}
 html body header.expo-theme-header404 .expo-theme-switch button{width:30px!important;min-width:30px!important;height:34px!important;min-height:34px!important}
 html body header.expo-theme-header404 .search-wrap,html body header.expo-theme-header404 .detail-search{max-width:36%!important}
 html body header.expo-theme-header404 .logo,html body header.expo-theme-header404 .detail-logo{font-size:clamp(14px,4vw,20px)!important;flex:0 0 auto!important;min-width:0!important}
 html body header.expo-theme-header404 .menu,html body header.expo-theme-header404 .detail-menu-button{width:36px!important;min-width:36px!important;flex:0 0 36px!important;padding:0!important}
 html body header.expo-theme-header404 .search-wrap input,html body header.expo-theme-header404 .detail-search input{padding-left:30px!important;padding-right:6px!important;font-size:16px!important}
 html body header.expo-theme-header404 .search-submit064,html body header.expo-theme-header404 #search-submit404{position:absolute!important;left:2px!important;top:50%!important;transform:translateY(-50%)!important;width:26px!important;min-width:26px!important;padding:0!important}
 html body header.expo-theme-header404.search-active .search-wrap,html body header.expo-theme-header404.search-active .detail-search{max-width:none!important}
 }
 @media(max-width:360px){html body header.expo-theme-header404 .logo-full,html body header.expo-theme-header404 .detail-logo-full064{display:none!important}html body header.expo-theme-header404 .logo-short,html body header.expo-theme-header404 .detail-logo-short064{display:inline!important;position:static!important;transform:none!important;opacity:1!important;visibility:visible!important}}
 @media(prefers-reduced-motion:reduce){.expo-theme-switch button{transition:none!important}}
 `;
 function mount(){
  const header=document.querySelector('body > header.search-header064, body > header.detail-header, body > header.unified-header064');
  if(!header||header.querySelector('.expo-theme-switch'))return;
  const menu=header.querySelector('button.menu,button.detail-menu-button,[aria-controls="menu"],[aria-controls="detail-menu"]');
  if(!menu)return;
  const style=document.createElement('style');style.textContent=css;document.head.append(style);
  header.classList.add('expo-theme-header404');
  const group=document.createElement('div');group.className='expo-theme-switch';group.setAttribute('role','group');group.setAttribute('aria-label','Цветовая тема');
  const icons={light:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42M6.35 17.65l-1.42 1.42"/>',dark:'<path d="M20.9 13.35A9 9 0 0 1 10.65 3.1 9 9 0 1 0 20.9 13.35Z"/>'};
  for(const mode of ['light','dark']){
   const b=document.createElement('button');b.type='button';b.dataset.mode=mode;b.setAttribute('aria-label',mode==='light'?'Светлая тема':'Тёмная тема');b.title=b.getAttribute('aria-label');b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[mode]+'</svg>';
   b.addEventListener('click',()=>{put51('expoTheme',mode);theme51();for(const id of ['theme51','theme404']){const select=document.getElementById(id);if(select)select.value=mode}sync()});group.append(b);
  }
  function sync(){for(const b of group.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.mode===document.documentElement.dataset.theme))}
  menu.before(group);sync();new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  window.addEventListener('storage',e=>{if(e.key===expoKey('expoTheme')){theme51();sync()}});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
