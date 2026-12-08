/* One contextual Expik per view. Does not change a reader's saved preference. */
(() => {
 const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 const enabled=()=>pref51('expoDog','smart')!=='off';
 const href=params=>'./#'+new URLSearchParams(params);
 const calendar=['Календарь выставок',{section:'Афиша'}], materials=['Все материалы',{section:'Материалы'}], dictionary=['EXPO-словарь',{section:'Пропуск',tool:'dictionary'}];
 function helper(title,copy,links,laptop=false){
  const box=make('aside','expik06815');box.setAttribute('aria-label','Подсказка Экспика');
  const img=make('img');img.src='assets/expik/'+(laptop?'laptop':'hello')+'.webp?v=06815expik1';img.alt='Экспик';img.width=180;img.height=180;img.loading='lazy';
  const text=make('div','expik-copy06815');text.append(make('strong','',title),make('p','',copy));const actions=make('div','expik-links06815');
  for(const [label,params] of links){const a=make('a','',label);a.href=href(params);if(typeof go==='function')a.addEventListener('click',e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();go(params);window.scrollTo(0,0);});actions.append(a);}
  text.append(actions);box.append(img,text);return box;
 }
 function cleanup(){document.querySelectorAll('.welcome055,.expik06815').forEach(e=>e.remove());}
 function about(){const view=document.querySelector('.about-view');if(!view)return;view.classList.add('about-content06815');view.innerHTML=window.ExpoAbout06815;
  view.querySelectorAll('.about-toc06815 a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const target=view.querySelector(a.getAttribute('href'));target?.scrollIntoView({block:'start'});}));
 }
 function metadata(){if(typeof cat==='undefined'||cat!=='О проекте'||document.getElementById('search')?.value.trim())return;
  document.title='О проекте — ЭКСПОСРЕДА';document.querySelector('link[rel=canonical]')?.setAttribute('href','https://exposreda.ru/about/');
  for(const [name,value,property] of [['description','ЭКСПОСРЕДА: для кого мы работаем, зачем развиваем проект и какие редакционные принципы соблюдаем.',false],['og:url','https://exposreda.ru/about/',true],['og:title','О проекте — ЭКСПОСРЕДА',true]]){const el=document.querySelector('meta['+(property?'property':'name')+'="'+name+'"]');el?.setAttribute('content',value);}
 }
 function feed(){cleanup();if(typeof cat==='undefined')return;if(cat==='О проекте'&&!$('search').value.trim())about();if(!enabled()){metadata();return;}
  const root=$('feed');if(!root)return;
  let title='Экспик рядом',copy='Найди выставку, полезный материал или объяснение термина.',links=[calendar,materials,dictionary],laptop=false;
  if($('search').value.trim()){title='Не нашлось нужного?';copy='Попробуй другое название, город или тему. Ещё можно перейти в афишу или словарь.';links=[calendar,dictionary];laptop=true;}
  else if(cat==='Афиша'){title='Планируешь поездку?';copy='Выбери месяц, город или организатора в фильтрах. Незнакомые термины можно посмотреть в словаре.';links=[dictionary,materials];laptop=true;}
  else if(cat==='Пропуск'){title='Разберёмся в терминах';copy='Словарь уже доступен. Остальные инструменты готовим — их статус указан во вкладках.';links=[dictionary,calendar];laptop=true;if(new URLSearchParams(location.hash.slice(1)).get('tool')==='dictionary'){title='От термина — к практике';copy='Посмотри, как выставочные решения работают на практике, или выбери событие в афише.';links=[materials,calendar];}}
  else if(cat==='О проекте'){title='Давай знакомиться с ЭКСПОСРЕДОЙ';copy='Начни с афиши, материалов или словаря — все переходы остаются внутри сайта.';}
  else if(cat==='Сохранённое'){title='Всё нужное под рукой';copy='Сохраняй выставки и материалы сердечком, чтобы вернуться к ним позже.';links=[calendar,materials];}
  const block=helper(title,copy,links,laptop);
  const page=Number(new URLSearchParams(location.hash.slice(1)).get('page')||1);
  const home=!cat&&!$('search').value.trim()&&(!Number.isFinite(page)||page<=1);
  if(home){block.classList.add('expik-home06817');block.querySelector('img').loading='eager';$('hero').before(block);}else root.append(block);
  metadata();
 }
 function article(){cleanup();if(!enabled())return;const related=document.querySelector('#article .related');if(related){if(!related.querySelector('h2'))related.prepend(make('h2','','Тебе может пригодиться'));related.append(helper('Продолжим разбираться?','Другие материалы, даты выставок и термины — рядом.',[materials,calendar,dictionary],true));}}
 if(typeof render==='function'){
  helper51=function(){}; // Contextual links below the content replace the old focus hint.

  const previous=render;render=function(...args){const result=previous.apply(this,args);feed();return result;};
  const previousArticle=showArticle;showArticle=function(...args){const result=previousArticle.apply(this,args);article();return result;};
  const previousRoute=route;route=function(...args){const result=previousRoute.apply(this,args);metadata();return result;};
  const select=document.getElementById('dog51');if(select)select.addEventListener('change',()=>{if(currentArticle===null)feed();else article();});
  // The old action was a search shortcut. Give "Помощь Экспика" an explicit way to enable it.
  const help=[...document.querySelectorAll('#menu button')].find(e=>e.textContent==='Помощь Экспика');
  if(help)help.onclick=()=>{put51('expoDog','smart');if(select)select.value='smart';closeMenu();if(currentArticle===null)feed();else article();document.querySelector('.expik06815')?.scrollIntoView({block:'center'});};
  window.addEventListener('hashchange',metadata);window.addEventListener('popstate',metadata);
  window.addEventListener('storage',e=>{if(e.key!==expoKey('expoDog'))return;if(select)select.value=pref51('expoDog','smart');if(currentArticle===null)feed();else article();});
  if(currentArticle===null)feed();else article();
 }else{
  if(enabled())document.querySelector('main')?.append(helper('Экспик рядом','Сохрани нужную выставку сердечком. Афиша и словарь помогут подготовиться к посещению.',[calendar,dictionary],true));
  window.addEventListener('storage',e=>{if(e.key!==expoKey('expoDog'))return;document.querySelectorAll('.expik06815').forEach(n=>n.remove());if(enabled())document.querySelector('main')?.append(helper('Экспик рядом','Афиша и словарь помогут подготовиться к посещению.',[calendar,dictionary],true));});
 }
})();
