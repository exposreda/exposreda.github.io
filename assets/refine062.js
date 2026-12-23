(()=>{
const detail=document.querySelector('.detail-search');
if(detail){detail.onsubmit=e=>{e.preventDefault();const q=detail.elements.q.value.trim();location.href=new URL('./#'+new URLSearchParams(q?{q}:{search:'1'}),document.baseURI).href};return;}
if(typeof render!=='function')return;
let filtersOpen=false;
const previous=render;
render=function(){previous();
const welcome=document.querySelector('.welcome055 p');if(welcome)welcome.textContent='Твой проводник в мире выставок. Помогу найти события, идеи и материалы.';
const cal=document.querySelector('.calendar-view');if(cal){const tools=cal.querySelector('.calendar-tools');if(tools){const d=document.createElement('details');d.className='filters062';d.open=innerWidth>650||filtersOpen;const s=document.createElement('summary');s.textContent='Фильтры'+(Number(cal.dataset.activeFilters)>0?' ('+cal.dataset.activeFilters+')':'');tools.before(d);d.append(s,tools);d.addEventListener('toggle',()=>{filtersOpen=d.open});if(!cal.hasAttribute('data-total-results')){const count=document.createElement('p');count.className='muted';count.textContent='Мероприятий: '+cal.querySelectorAll('.event-banner').length;cal.append(count)}}}
const pass=document.querySelector('.pass058 button');if(pass){pass.disabled=true;pass.textContent='Скоро будет доступно';}
};
const article=showArticle;showArticle=function(i){article(i);document.querySelectorAll('.article-social').forEach(x=>x.remove());const rel=document.querySelector('.related');if(rel&&rel.querySelector('.welcome055')){rel.querySelector('h2')?.remove();const t=rel.querySelector('.welcome055>strong');if(t)t.textContent='Тебе может пригодиться!';}if([11,16].includes(i)){const img=document.querySelector('.article-cover');if(img){const p=document.createElement('p');p.className='illustration062';p.textContent='Иллюстрация ЭКСПОСРЕДЫ, создана с помощью ИИ.';img.after(p)}}};
const search=document.getElementById('search');search.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();query51(search.value.trim());search.blur()}});const icon=document.querySelector('.search-wrap>span');if(icon){icon.style.pointerEvents='auto';icon.style.cursor='pointer';icon.addEventListener('click',()=>{if(search.value.trim())query51(search.value.trim());else search.focus()})}
route();if(new URLSearchParams(location.hash.slice(1)).has('search'))search.focus();
})();
