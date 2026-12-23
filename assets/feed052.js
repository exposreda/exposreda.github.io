let page052=0,key052='',range052=null;
const date54=s=>new Date(s+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'});
const states54={};
saveLabel=i=>expoHeart(saved.includes(i))+(saved.includes(i)?'Сохранено':'Сохранить');
function heart052(b,on){b.innerHTML=expoHeart(on);b.classList.add('heart052');b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?'Убрать из избранного':'В избранное')}
function compact056(a,b){if(a===b)return date54(a);if(a.slice(0,7)===b.slice(0,7))return Number(a.slice(8))+'–'+date54(b);if(a.slice(0,4)===b.slice(0,4))return date54(a).replace(/\s+\d{4}\s*г\.$/,'')+' — '+date54(b);return date54(a)+' — '+date54(b)}
function eventCard052(e){let row=document.createElement('article');row.className='event event-banner';let a=document.createElement('a');a.href='exhibitions/'+e.id+'/';let img=document.createElement('img');img.src='assets/events/'+e.id+'.webp';img.alt='Редакционная афиша '+e.title;img.loading='lazy';a.append(img);let info=document.createElement('div'),h=document.createElement('a');h.href=a.href;h.className='event-title';h.textContent=e.title;let meta=document.createElement('p');meta.textContent=compact056(e.start,e.end)+' · '+e.city+' · '+e.venue;let desc=document.createElement('p');desc.textContent=e.desc;let b=document.createElement('button');heart052(b,eventSaved.includes(e.id));b.onclick=()=>{eventSaved=eventSaved.includes(e.id)?eventSaved.filter(x=>x!==e.id):[...eventSaved,e.id];put51('expoEventsSaved',JSON.stringify(eventSaved));render()};info.append(expoBadge(e),h,meta,desc,b);row.append(a,info);return row}
calendarView=function(personal){return window.Expo064.renderCalendar(personal)};
function paginationContext0686(){return page052>0&&(!cat||cat==='Материалы')&&!$('search').value.trim()?{page:String(page052+1)}:{}}
function paging0686(total,main,catalog,desktop,requested,hasFocus=true){
 const first=main?(desktop?(hasFocus?9:10):5):(catalog&&desktop?12:desktop?10:5);
 const following=main&&desktop?12:first;
 const pages=total<=first?1:1+Math.ceil((total-first)/following);
 const page=Math.min(Math.max(0,requested),pages-1);
 const start=page===0?0:first+(page-1)*following;
 return {page,pages,start,end:start+(page===0?first:following)};
}
const render052=render;render=function(){
 render052();let cards=$('cards'),q=$('search').value.trim().toLowerCase();
 document.querySelectorAll('.pager51,.event-search51,.count052').forEach(x=>x.remove());
 let rows=[...cards.querySelectorAll('.card')];const main=!cat&&!q,catalog=cat==='Материалы'&&!q;
 const desktop=window.matchMedia('(min-width:1000px)').matches;
 let k=cat+'|'+rubric+'|'+q;if(k!==key052){key052=k;page052=0}
 if(main||catalog){const value=new URLSearchParams(location.hash.slice(1)).get('page')||'1';page052=/^[1-9]\d{0,5}$/.test(value)?Number(value)-1:0}
 const paging=paging0686(rows.length,main,catalog,desktop,page052,!!focus055());page052=paging.page;
 rows.forEach((r,i)=>{let id=Number(r.getAttribute('onclick').match(/\d+/)[0]);let wrap=document.createElement('div');wrap.className='cardwrap052';r.before(wrap);wrap.append(r);wrap.hidden=i<paging.start||i>=paging.end;r.hidden=false;let b=document.createElement('button');heart052(b,saved.includes(id));b.onclick=()=>{saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];put51('expoSaved',JSON.stringify(saved));render()};wrap.append(b)});
 if(paging.pages>1){let pager=document.createElement('nav');pager.className='pager51';pager.setAttribute('aria-label','Страницы материалов');for(let i=0;i<paging.pages;i++){let b=document.createElement('button');b.textContent=i+1;b.classList.toggle('active',i===page052);b.setAttribute('aria-current',i===page052?'page':'false');b.onclick=()=>{if(main||catalog){const params=new URLSearchParams(location.hash.slice(1));params.delete('article');if(i)params.set('page',String(i+1));else params.delete('page');go(Object.fromEntries(params))}else{page052=i;render()}cards.scrollIntoView({block:'start'})};pager.append(b)}cards.after(pager)}
 if(main){let pager=cards.nextElementSibling;if(!pager?.classList.contains('pager51')){pager=document.createElement('nav');pager.className='pager51';pager.setAttribute('aria-label','Материалы');cards.after(pager)}const all=document.createElement('a');all.href='./#section='+encodeURIComponent('Материалы');all.textContent='Все материалы →';all.style.alignSelf='center';all.onclick=e=>{e.preventDefault();filter('Материалы')};pager.append(all)}
 if(q){
 const params=new URLSearchParams(location.hash.slice(1)),includeArchive=params.get('searchArchive')==='1';
 const matches=window.Expo064.searchEvents(q,includeArchive);
 const sec=document.createElement('section');sec.className='event-search51';
 const h=document.createElement('h2');h.textContent='Мероприятия · '+matches.length;sec.append(h);
 const label=document.createElement('label');label.style.cssText='display:flex;align-items:center;gap:8px;min-height:44px;margin:6px 0';
 const check=document.createElement('input');check.type='checkbox';check.checked=includeArchive;check.onchange=()=>{if(check.checked)params.set('searchArchive','1');else params.delete('searchArchive');go(Object.fromEntries(params))};
 label.append(check,document.createTextNode('Включить архив мероприятий'));sec.append(label);
 const list=document.createElement('div');sec.append(list);
 let shown=10;const more=document.createElement('button');more.type='button';
 const display=()=>{list.replaceChildren(...matches.slice(0,shown).map(e=>eventCard052(e)));more.hidden=shown>=matches.length;more.textContent='Показать ещё ('+Math.max(0,matches.length-shown)+')'};
 more.onclick=()=>{shown+=10;display()};sec.append(more);display();
 if(!matches.length){const p=document.createElement('p');p.className='muted';p.textContent='Мероприятия не найдены. Попробуйте другое написание, город или название организатора.';list.append(p)}
 cards.before(sec);
 const mh=document.createElement('h2');mh.className='count052';mh.textContent='Материалы · '+rows.length;cards.before(mh);
 if(!rows.length&&matches.length)cards.querySelector('p')?.remove();
 if(rows.length||matches.length)cards.querySelector('.helper-inline')?.remove();
 }if(cat==='Сохранённое'&&!q){let cal=document.querySelector('.calendar-view');if(cal){cal.querySelector('h2').textContent='Мои мероприятия';cards.after(cal)}}};
const article052=showArticle;showArticle=function(i){article052(i);$('save').classList.add('heart052');let links=$('article').querySelectorAll('.article-social');[...links].slice(1).forEach(x=>x.remove())};route();

// Reflow the home previews when crossing the desktop breakpoint.
window.matchMedia('(min-width:1000px)').addEventListener('change',()=>{if(currentArticle===null)render()});
