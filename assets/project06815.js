/* One contextual Expik per view. Does not change a reader's saved preference. */
(() => {
 const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 const enabled=()=>pref51('expoDog','smart')!=='off';
 const href=params=>'./#'+new URLSearchParams(params);
 const calendar=['Календарь выставок',{section:'Афиша'}], materials=['Все материалы',{section:'Материалы'}], dictionary=['EXPO-словарь',{section:'Пропуск',tool:'dictionary'}];
 function helper(title,copy,links,laptop=false){
  const box=make('aside','expik06815');box.setAttribute('aria-label','Подсказка Экспика');
  const img=make('img');const pose=typeof laptop==='string'?laptop:(laptop?'laptop':'hello');box.dataset.pose=pose;const originalPose=(['checklist','calculator','book','map','archive','talk','idea'].includes(pose)?'assets/expik06819/':['search','build','heart'].includes(pose)?'assets/expik06818/':'assets/expik/')+pose+'.webp?v=06819expik1';img.onerror=()=>{img.onerror=null;img.src=originalPose;};img.decoding='async';img.alt='Экспик';img.width=180;img.height=180;img.loading='lazy';img.src=originalPose.replace(/^assets\//,'assets/thumbs/');
  const text=make('div','expik-copy06815');text.append(make('strong','',title),make('p','',copy));const actions=make('div','expik-links06815');
  for(const [label,params] of links){const a=make('a','',label);a.href=href(params);if(typeof go==='function')a.addEventListener('click',e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();go(params);window.scrollTo(0,0);});actions.append(a);}
  if(links.length)text.append(actions);box.append(img,text);return box;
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
  let title='Привет! Я Экспик',copy='Нужна выставка или полезная идея? Выбери, с чего начнём.',links=[calendar,materials],laptop='hello';
  if($('search').value.trim()){title='Уточним запрос';copy='Попробуй добавить город или название продукта. Для дат и площадок удобнее фильтры афиши.';links=[calendar];laptop='search';}
  else if(cat==='Афиша'){title='Выбираем выставку';copy='Выбери даты, город и тематику. Сохрани подходящие выставки и сравни их условия. Перед поездкой проверь регистрацию и стоимость входа у организатора.';links=[];laptop='map';}
  else if(cat==='Пропуск'){
 const tool=new URLSearchParams(location.hash.slice(1)).get('tool')||'pass';
 const tips={
 pass:['Подготовься к поездке','Проверь регистрацию у организатора. Подготовку контролируй по чек-листу.','hello',[['Чек-листы',{section:'Пропуск',tool:'checklists'}]]],
 route:['Оставь время между встречами','Запиши компанию, номер стенда и цель встречи. После разговора сохрани договорённость и отметь посещение.','map',[['Как спланировать день',{article:17}]]],
 calculator:['Считай не только аренду','Включи логистику, персонал и резерв. Стоимость контакта считай по уникальным контактам, а ROI — по маржинальной прибыли за выбранный период.','calculator',[['Как читать смету',{article:48}],['Как оценить результат',{article:51}]]],
 checklists:['Сделай список своим','Выбери роль посетителя или участника. Добавь собственные задачи в нужный этап и отмечай только реально выполненные действия.','checklist',[['План подготовки',{article:47}]]],
 library:['Начни с рабочей задачи','Введи в поиск слово «смета», «переговоры» или «стенд». Сохрани полезную статью в избранное, чтобы вернуться к ней позже.','book',[]],
 templates:['Подготовь основу документа','Пока шаблоны готовятся, используй практические статьи: составь список расходов, сроков и ответственных.','archive',[['Библиотека',{section:'Пропуск',tool:'library'}]]],
 dictionary:['Проверь термин на практике','Сравни определение с условиями договора и документами организатора. Незнакомый термин лучше уточнить до подписания.','book',[]]
 };
 [title,copy,laptop,links]=tips[tool]||tips.pass;
 }
  else if(cat==='О проекте'){title='На стороне читателя';copy='Подсказки можно отключить в меню. Поиск и мои рекомендации нельзя купить — это часть принципов ЭКСПОСРЕДЫ.';links=[];laptop='hello';}
  else if(cat==='Сохранённое'){title='Сохраним важное';copy='Сохраняй выставки и полезные статьи сердечком. Перед поездкой проверь даты и условия входа, и воспользуйся чек-листом.';links=[calendar];laptop='heart';}
  else if(cat==='Выставки'){title='Выставка начинается с задачи';copy='Выбирай событие по нужной аудитории и цели участия. Даты и организаторы собраны в афише.';links=[calendar];laptop='build';}
  else if(cat==='Люди'){title='За стендом — команда';copy='Обрати внимание, кто принимает решения, кто проводит показ и кто продолжает разговор после выставки.';links=[['Роли команды',{article:27}]];laptop='talk';}
  else if(cat==='Идеи'){title='Примерим идею к задаче';copy='Красивое решение полезно, когда помогает посетителю понять продукт, посмотреть его и начать разговор.';links=[['Проверить стенд с прохода',{article:13}]];laptop='idea';}
  else if(cat==='Опыт'){title='Одна проверка лучше списка намерений';copy='Выбери рекомендацию из материала, назначь ответственного и проверь её до открытия выставки.';links=[['План первой выставки',{article:47}]];laptop='build';}
  else if(cat==='Материалы'){title='Найдём подходящий разбор';copy='Выбери рубрику по задаче: подготовка, команда, устройство стенда или оценка результата.';links=[dictionary];laptop='book';}
  const block=helper(title,copy,links,laptop);
  const page=Number(new URLSearchParams(location.hash.slice(1)).get('page')||1);
  const home=!cat&&!$('search').value.trim()&&(!Number.isFinite(page)||page<=1);
  if(home){block.classList.add('expik-home06817');block.querySelector('img').loading='eager';$('hero').before(block);}else root.append(block);
  metadata();
 }
 function article(){cleanup();if(!enabled())return;const related=document.querySelector('#article .related');if(!related)return;if(!related.querySelector('h2'))related.prepend(make('h2','','Тебе может пригодиться'));
  const item=typeof item055==='function'?item055(currentArticle):null;
  const rubric=item?.rubric||'';
  const defaults=rubric.includes('История')?['Смотри на дату и контекст','Отделяй архивный снимок от реконструкции. Сравни, какую задачу решал выставочный объект в своё время.','search']:
   rubric.includes('цифрах')?['Сравниваем одинаковое','Проверь единицу измерения, период и источник. Разные правила подсчёта могут изменить смысл сравнения.','laptop']:
   rubric.includes('Люди')||rubric.includes('Профессии')?['Кто продолжит работу?','Запиши, за что отвечает специалист и кому он передаёт результат. Так роль становится понятнее.','heart']:
   rubric.includes('будущего')?['Технология должна помогать','Определи задачу, условия работы и способ проверить результат до закупки оборудования.','laptop']:
   rubric.includes('Архитектура')||rubric.includes('Стенд')||rubric.includes('кулисами')?['Проверь путь посетителя','Понятно ли, куда подойти, что посмотреть и где поговорить? Пройди этот маршрут глазами гостя.','build']:
   ['Перенеси совет в свой проект','Выбери одну проверку из материала и назначь ответственного. Условия и сроки сверяй с документами своего мероприятия.','build'];
  const custom=window.ExpoExpikTips06819?.[currentArticle];const tip=custom?[custom.title,custom.text,custom.pose]:defaults;related.prepend(helper(tip[0],tip[1],[],tip[2]));
 }
 function staticHelp(){const main=document.querySelector('main');if(!main)return;
  // Organizer profiles use the existing editorial advice, not a second generic hint.
  const orgId=document.body.dataset.organizerId;
  if(orgId){
    const original=[...main.querySelectorAll('.event-section064')].find(n=>n.querySelector('h2')?.textContent.trim()==='Совет Экспика');
    if(original){
      original.classList.add('organizer-tip-source064');
      original.hidden=true;
      if(!enabled())return;
      const copy=original.querySelector('p')?.textContent.trim();
      if(!copy)return;
      const poses={
        'expo-fusion':'build','dentalexpo':'checklist','cta':'laptop','isg':'book','ind':'map',
        'ite':'map','pro-expo':'talk','expocentr':'search','messe-frankfurt':'checklist','deutsche-messe':'laptop',
        'ifp':'talk','konzept':'search','messe-duesseldorf':'book','mdts':'idea','art-basel':'heart',
        'uar':'idea','nkhp':'book','agros-expo':'calculator','expovisionrus':'search','crocus-expo':'map',
        'informa-artdom':'idea','expoforum-international':'map','restec':'checklist','farexpo':'calculator','vk-neva':'talk',
        'buildexpo':'build','mir-expo':'book','mokka-expo':'checklist','mayer-jco':'calculator','mvk':'map',
        'okto':'laptop','world-trade-developers':'search','informa-markets':'map','uvk':'talk','trade-and-fairs':'checklist',
        'china-foreign-trade-centre':'map','koelnmesse':'checklist','dwtc':'search','jec':'book','bolognafiere-cosmoprof':'map',
        'veas':'talk','yt-international-enterprise':'search','global-forum':'laptop','euroexpo':'calculator','apik':'book',
        'sfera-congress':'checklist','interforum':'talk','r-conf':'book','bsf':'search','avtometkhim':'laptop',
        'nasledie-tradicii':'heart','tshdpi':'idea','fond-hudprom':'archive','gemworld':'search','bayrak':'talk',
        'donexpocentre':'map','shanghai-dattor-exhibition':'checklist','aspol':'book','soud':'map','business-global-expo':'calculator',
        'poolmarket':'build','sport-casual-moscow':'checklist','bank-rossii':'laptop','shoesstar':'calculator'
      };
      const box=helper('Совет Экспика',copy,[],poses[orgId]||'search');
      box.classList.add('expik-organizer064');
      const img=box.querySelector('img');
      img.addEventListener('error',()=>{if(!img.dataset.fallback){img.dataset.fallback='1';img.src='assets/expik/hello.webp';}});
      const sources=main.querySelector('#organizer-sources-unified064')||main.querySelector(':scope > section.sources064');
      const archive=main.querySelector('#profile-archive064');
      const upcoming=main.querySelector('#profile-upcoming064');
      if(sources)sources.before(box);else if(archive)archive.after(box);else if(upcoming)upcoming.after(box);else original.after(box);
      return;
    }
  }
  if(!enabled())return;let title='Перед поездкой',copy='Проверь дату, площадку и условия посещения. Регистрация и доступ могут зависеть от правил конкретного мероприятия.',pose='map',links=[['План подготовки',{article:47}]];
  const app=window.Expo064,event=app?.events.find(e=>e.id===document.body.dataset.eventId);
  if(event){const status=app.status(event);title=event.title;copy='Для '+app.dateRange(event.start,event.end)+' проверь условия посещения и регистрации у организатора.';if(['Завершена','Отменена','Перенесена'].includes(status)){title='Проверь актуальный выпуск';copy='Статус этой выставки: '+status.toLowerCase()+'. В афише можно выбрать другое событие и уточнить его даты.';links=[calendar];pose='search';}}
  else if(document.body.dataset.organizerId){title='У одного организатора — разные проекты';copy='Сравни тематику, аудиторию и даты конкретных выставок. Само имя организатора не заменяет проверку нужного выпуска.';links=[calendar];pose='search';}
  else{title='Наш принцип — полезность';copy='Я подсказываю по теме страницы и не перекрываю чтение. Отключить подсказки можно в меню основного сайта.';pose='hello';links=[];}
  const box=helper(title,copy,links,pose);
  const sources=orgId&&main.querySelector('#organizer-sources-unified064');
  if(sources)sources.before(box);else main.append(box);
 }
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
  staticHelp();window.addEventListener('storage',e=>{if(e.key!==expoKey('expoDog'))return;document.querySelectorAll('.expik06815').forEach(n=>n.remove());staticHelp();});
 }
})();


/* Explicit editorial event links; legacy recommendations remain separate. */
(() => {
 const app=window.Expo064;
 if(!app)return;
 const rootURL=new URL('./',document.baseURI);
 const make=(tag,txt)=>{const n=document.createElement(tag);if(txt)n.textContent=txt;return n;};
 const publications=()=>typeof published055==='function'?published055().filter(p=>p.status==='published'):[];
 const ids=p=>Array.isArray(p.eventIds)?p.eventIds:[];
 const link=(url,title)=>{const a=make('a',title);a.href=new URL(url,rootURL).href;return a;};
 const section=(title)=>{const n=make('section');n.className='expo-linked-editorial';n.style.cssText='margin:24px 0;padding:16px;border:1px solid currentColor;border-radius:12px;';n.append(make('h2',title));return n;};
 function list(parent,rows,url,title){const ul=make('ul');for(const row of rows){const li=make('li');li.style.margin='10px 0';li.append(link(url(row),title(row)));ul.append(li);}parent.append(ul);}
 function groups(parent,rows){for(const [title,filter] of [['Анонсы выставки',p=>/анонс/i.test(p.rubric)],['Новости выставки',p=>p.kind==='news'&&!/анонс/i.test(p.rubric)],['Материалы и опыт',p=>p.kind!=='news'&&!/анонс/i.test(p.rubric)]]){const items=rows.filter(filter);if(!items.length)continue;const block=section(title);list(block,items.slice(0,3),p=>'articles/'+p.id+'/',p=>p.title);if(items.length>3){const d=make('details');d.append(make('summary','Все материалы ('+items.length+')'));list(d,items.slice(3),p=>'articles/'+p.id+'/',p=>p.title);block.append(d);}parent.append(block);}}
 function article(){document.querySelectorAll('#article .expo-linked-editorial').forEach(n=>n.remove());const host=document.querySelector('#article');const p=publications().find(x=>x.id===Number(currentArticle));if(!host||!p)return;const events=app.events.filter(e=>ids(p).includes(e.id));if(!events.length)return;const holder=make('div');for(const e of events){const b=section('Выставка из нашей афиши');const card=link('exhibitions/'+e.id+'/','');card.style.cssText='display:flex;align-items:center;gap:14px;color:inherit;text-decoration:none;flex-wrap:wrap';const img=make('img');img.src=new URL('assets/events/'+e.id+'.webp',rootURL).href;img.alt=e.title;img.loading='lazy';img.width=192;img.height=108;img.style.cssText='width:192px;max-width:100%;height:auto;aspect-ratio:16/9;object-fit:contain;border-radius:10px;flex-shrink:0';const copy=make('div');copy.style.cssText='flex:1;min-width:140px';copy.append(make('strong',e.title),make('p',app.dateRange(e.start,e.end)+' · '+e.city+' · '+app.status(e)),make('span','Подробнее о выставке →'));card.append(img,copy);b.append(card);holder.append(b);}groups(holder,publications().filter(x=>x.id!==p.id&&events.some(e=>ids(x).includes(e.id))));const related=host.querySelector('.related');if(related)related.before(...holder.children);else host.append(...holder.children);}
 function eventPage(){const e=app.events.find(x=>x.id===document.body.dataset.eventId);if(!e)return;const host=document.querySelector('main');if(!host)return;const holder=make('div');groups(holder,publications().filter(p=>ids(p).includes(e.id)));const series=app.events.filter(x=>x.id!==e.id&&e.seriesId&&x.seriesId===e.seriesId);if(series.length){const b=section('Другие выпуски выставки');list(b,series,x=>'exhibitions/'+x.id+'/',x=>x.title);holder.append(b);}const anchor=document.getElementById('related-section064');if(anchor)anchor.before(...holder.children);else host.append(...holder.children);}
 if(typeof showArticle==='function'){const old=showArticle;showArticle=function(...args){const result=old.apply(this,args);article();return result;};if(typeof currentArticle!=='undefined'&&currentArticle!==null)article();}
 else if(document.body.dataset.eventId){if(typeof published055==='function')eventPage();else{const script=make('script');script.src=new URL('assets/editorial055.js?v=20261212links1',rootURL).href;script.onload=eventPage;document.head.append(script);}}
})();


/* Reading time: editorial body only, 200 words/minute. */
(() => {
 if(typeof showArticle!=='function')return;
 function readingTime(){
  const article=document.getElementById('article');
  const body=article?.querySelector('.article-body');
  if(!body)return;
  article.querySelectorAll('.expo-reading-time').forEach(n=>n.remove());
  const words=(body.textContent.match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu)||[]).length;
  if(!words)return;
  const label=document.createElement('span');
  label.className='expo-reading-time';
  label.textContent=' · '+Math.max(1,Math.ceil(words/200))+' мин чтения';
  const meta=article.querySelector('h1 + .muted');
  if(meta)meta.append(label);
  else {const p=document.createElement('p');p.className='muted expo-reading-time';p.textContent=label.textContent.slice(3);body.before(p);}
 }
 const previous=showArticle;
 showArticle=function(...args){const result=previous.apply(this,args);readingTime();return result;};
 if(typeof currentArticle!=='undefined'&&currentArticle!==null)readingTime();
})();


/* Accessible automatic article contents. */
(() => {
 if(typeof showArticle!=='function')return;
 function contents(){
  const article=document.getElementById('article'),body=article?.querySelector('.article-body');
  if(!body)return;
  article.querySelectorAll('.expo-toc').forEach(n=>n.remove());
  const headings=[...body.querySelectorAll('h2,h3')].filter(h=>h.textContent.trim());
  if(headings.length<4||body.textContent.trim().split(/\s+/).length<350)return;
  const nav=document.createElement('nav');nav.className='expo-toc';nav.setAttribute('aria-label','Оглавление статьи');
  nav.style.cssText='display:block;width:100%;max-width:none;box-sizing:border-box;margin:16px 0;padding:14px;border:1px solid rgba(128,128,128,.3);border-radius:12px;overflow-wrap:anywhere';
  const details=document.createElement('details');details.open=false;details.style.cssText='display:block;width:100%;max-width:none';
  const summary=document.createElement('summary');summary.textContent='Содержание статьи';summary.style.cursor='pointer';details.append(summary);
  const list=document.createElement('ol');list.style.cssText='display:block;width:100%;max-width:none;box-sizing:border-box;padding-inline-start:24px;margin:12px 0 0';
  headings.forEach((h,i)=>{
   const li=document.createElement('li'),a=document.createElement('a');
   if(!h.id)h.id='expo-heading-'+currentArticle+'-'+i;
   a.href='#'+encodeURIComponent(h.id);a.textContent=h.textContent.trim();
   a.style.cssText='display:block;width:100%;max-width:none;color:inherit;text-decoration:none;line-height:1.45;font-size:inherit';
   li.style.cssText='display:list-item;width:auto;max-width:none;margin:8px 0;padding:0';if(h.tagName==='H3')li.style.marginInlineStart='16px';
   a.addEventListener('click',e=>{e.preventDefault();h.setAttribute('tabindex','-1');h.style.scrollMarginTop='100px';h.focus({preventScroll:true});h.scrollIntoView({block:'start'});});
   li.append(a);list.append(li);
  });details.append(list);nav.append(details);body.before(nav);
 }
 const old=showArticle;showArticle=function(...args){const result=old.apply(this,args);contents();return result;};
 if(typeof currentArticle!=='undefined'&&currentArticle!==null)contents();
})();


/* Reader-controlled article font size, stored locally. */
(() => {
 if(typeof showArticle!=='function')return;
 const key='expoArticleFontSize';
 function controls(){
  const article=document.getElementById('article'),body=article?.querySelector('.article-body');
  if(!body)return;
  article.querySelectorAll('.expo-font-controls,.reading-tools').forEach(n=>n.remove());article.classList.remove('large-reading');
  let level=0;try{level=Number(localStorage.getItem(key))||0;}catch(e){}
  if(![-1,0,1,2].includes(level))level=0;
  const base=[...body.querySelectorAll('p,li,h2,h3,blockquote')].map(n=>({n,size:parseFloat(getComputedStyle(n).fontSize),original:n.style.fontSize}));
  const row=document.createElement('label');row.className='expo-font-controls';row.style.cssText='display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin:12px 0;padding:10px 12px;border:1px solid rgba(128,128,128,.25);border-radius:12px;box-sizing:border-box';
  const label=document.createElement('span');label.textContent='Размер текста';label.style.fontSize='14px';row.append(label);
  const select=document.createElement('select');select.setAttribute('aria-label','Размер текста статьи');select.style.cssText='width:auto;max-width:100%;min-height:44px;padding:8px 12px;border:1px solid rgba(128,128,128,.3);border-radius:9px;background:transparent;color:inherit;font-size:16px';
  for(const [v,t] of [[-1,'Мелкий'],[0,'Обычный'],[1,'Крупный'],[2,'Очень крупный']]){const o=document.createElement('option');o.value=String(v);o.textContent=t;select.append(o);}select.value=String(level);row.append(select);
  function apply(){for(const {n,size,original} of base)n.style.fontSize=level===0?original:(size*[0.9,1,1.15,1.3][level+1])+'px';try{localStorage.setItem(key,String(level));}catch(e){}}
  select.onchange=()=>{level=Number(select.value);apply();};
  const toc=article.querySelector('.expo-toc');(toc||body).before(row);apply();
 }
 const old=showArticle;showArticle=function(...args){const result=old.apply(this,args);controls();return result;};
 if(typeof currentArticle!=='undefined'&&currentArticle!==null)controls();
})();


/* Recently viewed exhibitions, local device only. */
(() => {
 const app=window.Expo064;if(!app||!Array.isArray(app.events))return;
 const key='expoRecentEvents1',base=new URL('./',document.baseURI);
 function read(){try{const a=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(a)?a.filter(x=>typeof x==='string'):[];}catch(e){return [];}}
 function write(a){try{localStorage.setItem(key,JSON.stringify(a));}catch(e){}}
 const id=document.body.dataset.eventId;
 if(id&&app.events.some(e=>e.id===id))write([id,...read().filter(x=>x!==id)].slice(0,10));
 function display(){
  document.querySelectorAll('.expo-recent-events').forEach(n=>n.remove());
  const rows=read().filter(x=>x!==id).map(x=>app.events.find(e=>e.id===x)).filter(Boolean).slice(0,5);
  if(!rows.length)return;
  const host=id?document.querySelector('main'):document.getElementById('cards');
  if(!host||(!id&&(typeof cat==='undefined'||cat!=='Афиша')))return;
  const section=document.createElement('section');section.className='expo-recent-events';section.style.cssText='grid-column:1/-1;margin:20px 0;padding:16px;border:1px solid currentColor;border-radius:12px';
  const h=document.createElement('h2');h.textContent='Недавно просмотренные выставки';section.append(h);
  const ul=document.createElement('ul');
  for(const e of rows){const li=document.createElement('li'),a=document.createElement('a');a.href=new URL('exhibitions/'+e.id+'/',base).href;a.textContent=e.title;li.style.margin='8px 0';li.append(a);ul.append(li);}
  section.append(ul);
  const clear=document.createElement('button');clear.type='button';clear.textContent='Очистить историю';clear.addEventListener('click',()=>{write([]);section.remove();});section.append(clear);
  if(id)host.append(section);else host.prepend(section);
 }
 if(typeof render==='function'){const old=render;render=function(...args){const result=old.apply(this,args);display();return result;};}
 display();
})();


/* Editorial error reporting via user-initiated email. */
(() => {
 function report(){
  const article=document.querySelector('#article:not(.hidden)');
  const event=document.body.dataset.eventId;
  const host=article|| (event?document.querySelector('main'):null);
  if(!host)return;
  host.querySelectorAll('.expo-report-error').forEach(n=>n.remove());
  const p=document.createElement('p');p.className='expo-report-error muted';p.style.margin='20px 0';
  const a=document.createElement('a');a.textContent='Сообщить об ошибке';a.style.color='inherit';
  const title=host.querySelector('h1')?.textContent||document.title;
  a.href='mailto:Vv.navozov@gmail.com?subject='+encodeURIComponent('ЭКСПОСРЕДА: сообщение об ошибке')+'&body='+encodeURIComponent('Материал: '+title+'\nСтраница: '+location.href+'\n\nОписание ошибки:\n');
  p.append(a);const anchor=article?.querySelector('.related');if(anchor)anchor.before(p);else host.append(p);
 }
 if(typeof showArticle==='function'){const old=showArticle;showArticle=function(...args){const result=old.apply(this,args);report();return result;};}
 report();
})();


/* Exhibition passport: only recorded event facts, no inferred statistics. */
(() => {
 const app=window.Expo064,id=document.body.dataset.eventId;
 const e=app?.events?.find(x=>x.id===id),anchor=document.querySelector('.event-cover064');
 if(!e||!anchor||document.querySelector('.expo-passport'))return;
 const section=document.createElement('section');section.className='event-section064 expo-passport';section.style.cssText='margin:20px 0;padding:16px;border:1px solid currentColor;border-radius:12px';
 const h=document.createElement('h2');h.textContent='Паспорт выставки';section.append(h);
 const dl=document.createElement('dl');dl.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px;margin:0';
 function field(label,value){if(!value)return;const box=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dt.style.cssText='font-size:.85em;opacity:.8';dd.textContent=value;dd.style.cssText='margin:4px 0 0;font-weight:600;overflow-wrap:anywhere';box.append(dt,dd);dl.append(box);}
 const existing=document.querySelector('main')?.innerText||'';
 for(const [label,value] of [['Аудитория',e.audience],['Возрастное ограничение',e.age]])if(value&&!existing.includes(String(value)))field(label,value);
 const admission=e.visitorAdmission;
 if(admission&&typeof admission.text==='string'&&admission.text.trim()&&typeof admission.source==='string'&&/^https?:\/\//i.test(admission.source)){
 field('Стоимость посещения',admission.text.trim());
 const dd=dl.lastElementChild?.querySelector('dd');
 if(dd){const link=document.createElement('a');link.href=admission.source;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Условия и цены организатора';link.style.cssText='display:block;font-size:.85em;font-weight:400;margin-top:4px';dd.append(link);}
 }
 const stats=e.exhibitionStats;
 if(Array.isArray(stats)){
 const labels={exhibitors:'Экспоненты',visitors:'Посетители',countries:'Страны-участницы',areaM2:'Выставочная площадь'};
 for(const record of stats){
 if(!record||!Number.isInteger(record.year)||record.year<1800||record.year>Number(e.start?.slice(0,4))||typeof record.source!=='string'||!/^https?:\/\//i.test(record.source))continue;
 for(const [k,label] of Object.entries(labels)){
 const v=record[k];if(!Number.isFinite(v)||v<=0)continue;
 field(label+' · '+record.year,new Intl.NumberFormat('ru-RU').format(v)+(k==='areaM2'?' м²':''));
 const dd=dl.lastElementChild.querySelector('dd'),a=document.createElement('a');a.href=record.source;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Источник';a.style.cssText='display:block;font-size:.85em;font-weight:400';dd.append(a);
 }
 }
 }
 const profile=e.exhibitionProfile;
 if(profile&&typeof profile.source==='string'&&/^https?:\/\//i.test(profile.source)){
 for(const [label,value] of [['Периодичность',profile.frequency],['Год основания',Number.isInteger(profile.foundedYear)&&profile.foundedYear>=1800&&profile.foundedYear<=Number(e.start?.slice(0,4))?String(profile.foundedYear):'']]){
 if(typeof value!=='string'||!value.trim()||existing.includes(value))continue;
 field(label,value);const a=document.createElement('a');a.href=profile.source;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Источник';a.style.cssText='display:block;font-size:.85em;font-weight:400';dl.lastElementChild.querySelector('dd').append(a);
 }
 }
 if(!dl.children.length)return;
 section.append(dl);
 anchor.after(section);
})();


/* Display recorded editorial verification date. */
(() => {
 const e=window.Expo064?.events?.find(x=>x.id===document.body.dataset.eventId);
 const host=document.querySelector('.sources064')||document.querySelector('.event-heading064');
 if(!e||!host||host.querySelector('.expo-checked-date')||/Проверено\s+\d{2}\.\d{2}\.\d{4}/i.test(host.textContent))return;
 const p=document.createElement('p');p.className='small064 expo-checked-date';
 const date=e.checkedAt;
 if(typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date){
  p.append('Последняя проверка информации редакцией: ');
  const t=document.createElement('time');t.dateTime=date;t.textContent=date.split('-').reverse().join('.');p.append(t);
 }else p.textContent='Дата последней проверки редакцией не указана.';
 p.append(' · Перед поездкой уточните актуальные сведения у организатора.');
 host.append(p);
})();


/* Local exhibition comparison, up to three events. */
(() => {
 const app=window.Expo064;if(!app?.events)return;
 const key='expoCompareEvents1',base=new URL('./',document.baseURI);
 let ids=[];try{const a=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(a))ids=[...new Set(a)].filter(id=>app.events.some(e=>e.id===id)).slice(0,3);}catch(e){}
 const el=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n;};
 function persist(){try{localStorage.setItem(key,JSON.stringify(ids));}catch(e){}}
 function mount(){
  document.querySelectorAll('.expo-compare').forEach(n=>n.remove());
  const id=document.body.dataset.eventId;
  const host=id?document.querySelector('main'):((typeof cat!=='undefined'&&cat==='Афиша')?document.querySelector('#feed'):null);
  if(!host)return;
  const section=el('section');section.className='expo-compare';section.style.cssText='margin:20px 0;padding:16px;border:1px solid rgba(20,100,237,.3);border-radius:14px;text-align:left;min-width:0;box-sizing:border-box';
  const heading=el('h2','Сравнение выставок');heading.style.cssText='margin:0 0 8px;font-size:1.25em';section.append(heading,el('p','Сопоставьте до трёх мероприятий по датам, площадке, тематике и условиям посещения.'));
  const select=el('select');select.setAttribute('aria-label','Выставка для сравнения');const placeholder=el('option','Выберите выставку');placeholder.value='';select.append(placeholder);
  for(const e of app.events.filter(e=>!ids.includes(e.id))){const o=el('option',e.title);o.value=e.id;select.append(o);}
  const add=el('button','Добавить');add.type='button';add.disabled=ids.length>=3;add.onclick=()=>{if(select.value&&ids.length<3){ids.push(select.value);persist();mount();}};
  if(id&&!ids.includes(id))select.value=id;
  const controls=el('div');controls.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin:12px 0';select.style.cssText='flex:1 1 200px;min-width:0;max-width:100%;padding:10px';add.style.cssText='background:#1464ed;color:white;border:0;border-radius:8px;padding:10px 16px;min-height:44px';controls.append(select,add);section.append(controls);
  const count=el('p','Выбрано '+ids.length+' из 3');count.className='muted';section.append(count);const rows=ids.map(id=>app.events.find(e=>e.id===id)).filter(Boolean);
  if(rows.length){const scroll=el('div');scroll.style.cssText='overflow-x:auto;border:1px solid rgba(20,100,237,.2);border-radius:10px';scroll.tabIndex=0;scroll.setAttribute('aria-label','Таблица сравнения выставок');const table=el('table');table.style.cssText='border-collapse:collapse;width:100%;min-width:280px';
   function row(label,values,header=false){const tr=el('tr');const th=el('th',label);th.scope='row';th.style.cssText='text-align:left;padding:10px;vertical-align:top;background:rgba(20,100,237,.07);min-width:95px;border-bottom:1px solid rgba(128,128,128,.2)';tr.append(th);values.forEach(v=>{const td=el(header?'th':'td');if(header)td.scope='col';if(typeof v==='string')td.textContent=v||'Нет данных';else td.append(v);td.style.cssText='padding:12px;border-bottom:1px solid rgba(128,128,128,.2);vertical-align:top;min-width:150px;overflow-wrap:anywhere;'+(header?'background:rgba(20,100,237,.09);text-align:left':'text-align:left');tr.append(td);});table.append(tr);}
   row('Выставка',rows.map(e=>{const a=el('a',e.title);a.href=new URL('exhibitions/'+e.id+'/',base).href;return a;}),true);
   for(const [label,get] of [['Даты',e=>app.dateRange(e.start,e.end)],['Страна',e=>e.country],['Город',e=>e.city],['Площадка',e=>e.venue],['Тематика',e=>e.topic],['Организатор',e=>e.organizerSearch||''],['Аудитория',e=>e.audience],['Вход',e=>e.visitorAdmission?.source?e.visitorAdmission.text:''],['Проверено',e=>e.checkedAt]])row(label,rows.map(get));
   row('Управление',rows.map(e=>{const b=el('button','Убрать');b.type='button';b.setAttribute('aria-label','Убрать '+e.title);b.onclick=()=>{ids=ids.filter(x=>x!==e.id);persist();mount();};return b;}));scroll.append(table);section.append(scroll);
   const clear=el('button','Очистить сравнение');clear.type='button';clear.onclick=()=>{ids=[];persist();mount();};section.append(clear);
  }
  section.append(el('p','До трёх выставок. Выбор сохраняется на этом устройстве.'));
  const tip=host.querySelector('.expik06815');if(tip)tip.after(section);else host.append(section);
 }
 if(typeof render==='function'){const old=render;render=function(...args){const result=old.apply(this,args);mount();return result;};}
 mount();
})();


/* Free exhibition budget calculator, local-only inputs. */
(() => {
 const key='expoBudget1';
 const fields=['Аренда площади','Застройка стенда','Оборудование','Логистика','Командировки и проживание','Персонал','Рекламные материалы','Дополнительные услуги'];
 let state={currency:'RUB',reserve:10,costs:fields.map(()=>0)};
 try{const x=JSON.parse(localStorage.getItem(key)||'null');if(x&&Array.isArray(x.costs)&&x.costs.length===fields.length)state={currency:['RUB','EUR','USD','CNY'].includes(x.currency)?x.currency:'RUB',reserve:Math.min(100,Math.max(0,Number(x.reserve)||0)),costs:x.costs.map(v=>Math.max(0,Number(v)||0))};}catch(e){}
 function mount(){
 if(document.body.dataset.eventId)return;
  const event=document.body.dataset.eventId;
  const host=event?(document.querySelector('.expo-passport')||document.querySelector('.event-cover064')):document.querySelector('#cards');
  if(!host||(!event&&(typeof cat==='undefined'||cat!=='Пропуск')))return;
  if(document.querySelector('.expo-budget'))return;
  const root=document.createElement('details');root.className='expo-budget';root.style.cssText='padding:16px;margin:16px 0;border:1px solid rgba(20,100,237,.35);border-radius:12px';
  const make=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n;};
  root.open=true;root.append(make('summary','Калькулятор выставочного бюджета'),make('p','Заполните планируемые расходы. Итог и резерв рассчитываются автоматически.'));root.querySelector('summary').style.cssText='font-size:1.15em;font-weight:700;cursor:pointer';
  const form=make('div');form.style.cssText='display:grid;gap:12px;margin-top:12px';
  const currency=make('select');currency.setAttribute('aria-label','Валюта расчёта');for(const c of ['RUB','EUR','USD','CNY']){const o=make('option',c);o.value=c;currency.append(o);}currency.value=state.currency;form.append(currency);
  const inputs=[];
  function field(label,value,max,change){const l=make('label',label);l.style.cssText='display:grid;gap:4px';const n=make('input');n.type='number';n.min='0';n.max=String(max);n.step='any';n.value=String(value);n.addEventListener('input',()=>{change(Math.min(max,Math.max(0,Number(n.value)||0)));refresh();});l.append(n);form.append(l);inputs.push(n);}
  fields.forEach((f,i)=>field(f,state.costs[i],1e12,v=>state.costs[i]=v));
  field('Резерв, %',state.reserve,100,v=>state.reserve=v);
  const out=make('output');out.setAttribute('aria-live','polite');out.style.cssText='display:block;white-space:pre-line;background:rgba(20,100,237,.09);border-left:3px solid #1464ed;border-radius:8px;padding:16px;font-size:1.15em;font-weight:650;line-height:1.7';form.append(out);
  function refresh(){const subtotal=state.costs.reduce((a,b)=>a+b,0),reserve=subtotal*state.reserve/100;const fmt=v=>new Intl.NumberFormat('ru-RU',{style:'currency',currency:state.currency}).format(v);out.textContent='Основные расходы: '+fmt(subtotal)+'\nРезерв: '+fmt(reserve)+'\nИтого: '+fmt(subtotal+reserve);try{localStorage.setItem(key,JSON.stringify(state));}catch(e){}window.ExpoBudgetShared={budget:Math.round((subtotal+reserve)*100)/100,currency:state.currency};window.dispatchEvent(new Event('expo-budget-change'));}
  currency.onchange=()=>{state.currency=currency.value;refresh();};
  const reset=make('button','Очистить расчёт');reset.type='button';reset.onclick=()=>{state.costs=fields.map(()=>0);state.reserve=10;inputs.forEach((n,i)=>n.value=i===fields.length?'10':'0');refresh();};form.append(reset,make('p','Введите расходы в одной валюте. Конвертация не выполняется. Налоги учитывайте в соответствующих статьях. Расчёт ориентировочный; данные остаются в браузере.'));
  root.append(form);if(event)host.after(root);else host.prepend(root);refresh();
 }
 if(typeof render==='function'){const old=render;render=function(...args){const result=old.apply(this,args);mount();return result;};}
 mount();
})();


/* Local cost per lead calculator. */
(() => {
 const key='expoLeadCost1';let s={budget:0,leads:0,qualified:0,currency:'RUB'};
 try{const x=JSON.parse(localStorage.getItem(key)||'null');if(x){for(const k of ['budget','leads','qualified'])if(Number.isFinite(x[k])&&x[k]>=0)s[k]=x[k];if(['RUB','EUR','USD','CNY'].includes(x.currency))s.currency=x.currency;}}catch(e){}
 let linked=true;try{linked=localStorage.getItem(key+':linked')!=='false';}catch(e){}
 function mount(){
 if(document.body.dataset.eventId)return;
 const event=document.body.dataset.eventId,host=event?document.querySelector('.expo-budget'):document.querySelector('#cards');
 if(!host||(!event&&(typeof cat==='undefined'||cat!=='Пропуск'))||document.querySelector('.expo-lead-cost'))return;
 const el=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n;};
 const root=el('details');root.className='expo-lead-cost';root.style.cssText='padding:16px;margin:16px 0;border:1px solid rgba(20,100,237,.35);border-radius:12px';
 root.open=true;root.append(el('summary','Калькулятор стоимости контакта'),el('p','Введите бюджет и количество контактов, чтобы оценить эффективность работы на выставке.'));root.querySelector('summary').style.cssText='font-size:1.15em;font-weight:700;cursor:pointer';
 const form=el('div');form.style.cssText='display:grid;gap:12px;margin-top:12px';
 const cur=el('select');cur.setAttribute('aria-label','Валюта');for(const c of ['RUB','EUR','USD','CNY']){const o=el('option',c);o.value=c;cur.append(o);}cur.value=s.currency;form.append(cur);
 const inputs={};
 for(const [k,label] of [['budget','Полная стоимость участия'],['leads','Полученные контакты'],['qualified','Квалифицированные контакты']]){
 const l=el('label',label),n=el('input');l.style.cssText='display:grid;gap:4px';n.type='number';n.min='0';n.step=k==='budget'?'any':'1';n.value=String(s[k]);inputs[k]=n;l.append(n);form.append(l);n.oninput=()=>{s[k]=Math.max(0,Number(n.value)||0);refresh();};}
 const syncLabel=el('label'),sync=el('input');sync.type='checkbox';sync.checked=linked;sync.style.cssText='width:18px;height:18px;flex:0 0 18px;accent-color:#1464ed';syncLabel.style.cssText='display:flex;align-items:center;gap:8px;font-size:.9em';syncLabel.append(sync,el('span','Использовать бюджет из первого калькулятора'));form.prepend(syncLabel);
 function applyBudget(){inputs.budget.readOnly=linked;cur.disabled=linked;if(linked&&window.ExpoBudgetShared){s.budget=window.ExpoBudgetShared.budget;s.currency=window.ExpoBudgetShared.currency;inputs.budget.value=String(s.budget);cur.value=s.currency;}refresh();}
 sync.onchange=()=>{linked=sync.checked;try{localStorage.setItem(key+':linked',String(linked));}catch(e){}applyBudget();};
 root.addEventListener('expo-sync-budget',applyBudget);
 const out=el('output');out.style.cssText='display:block;white-space:pre-line;background:rgba(20,100,237,.09);border-left:3px solid #1464ed;border-radius:8px;padding:16px;font-size:1.15em;font-weight:650;line-height:1.7';out.setAttribute('aria-live','polite');form.append(out);
 function refresh(){const fmt=v=>new Intl.NumberFormat('ru-RU',{style:'currency',currency:s.currency}).format(v);const valid=Number.isInteger(s.leads)&&Number.isInteger(s.qualified)&&s.qualified<=s.leads;out.textContent=valid?'Стоимость контакта (CPL): '+(s.leads?fmt(s.budget/s.leads):'—')+'\nСтоимость квалифицированного контакта (CPQL): '+(s.qualified?fmt(s.budget/s.qualified):'—')+'\nДоля квалифицированных: '+(s.leads?(100*s.qualified/s.leads).toFixed(1)+'%':'—'):'Укажите целое количество контактов. Квалифицированных не может быть больше общего числа.';try{localStorage.setItem(key,JSON.stringify(s));}catch(e){}}
 cur.onchange=()=>{s.currency=cur.value;refresh();};
 const reset=el('button','Очистить расчёт');reset.type='button';reset.onclick=()=>{for(const k of Object.keys(inputs)){s[k]=0;inputs[k].value='0';}applyBudget();};form.append(reset,el('p','Используйте уникальные контакты и единый критерий квалификации. Валюта не конвертируется. Данные остаются в браузере.'));
 root.append(form);if(event)host.after(root);else host.prepend(root);applyBudget();
 }
 if(typeof render==='function'){const old=render;render=function(...args){const result=old.apply(this,args);mount();return result;};}mount();
})();


/* Local exhibition ROI calculator, based on contribution profit. */
(() => {
 const key='expoROI1';let s={budget:0,revenue:0,margin:30,currency:'RUB'};
 try{const x=JSON.parse(localStorage.getItem(key)||'null');if(x){for(const k of ['budget','revenue','margin'])if(Number.isFinite(x[k])&&x[k]>=0)s[k]=Math.min(k==='margin'?100:1e12,x[k]);if(['RUB','EUR','USD','CNY'].includes(x.currency))s.currency=x.currency;}}catch(e){}
 function mount(){
 if(document.body.dataset.eventId)return;
 const event=document.body.dataset.eventId,host=event?document.querySelector('.expo-lead-cost'):document.querySelector('#cards');
 if(!host||(!event&&(typeof cat==='undefined'||cat!=='Пропуск'))||document.querySelector('.expo-roi'))return;
 const el=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n;};
 const root=el('details');root.className='expo-roi';root.style.cssText='padding:16px;margin:16px 0;border:1px solid rgba(20,100,237,.35);border-radius:12px';
 root.open=true;root.append(el('summary','Калькулятор окупаемости выставки (ROI)'),el('p','Укажите бюджет, выручку и маржинальность, чтобы оценить окупаемость.'));root.querySelector('summary').style.cssText='font-size:1.15em;font-weight:700;cursor:pointer';
 const form=el('div');form.style.cssText='display:grid;gap:12px;margin-top:12px';
 const cur=el('select');cur.setAttribute('aria-label','Валюта расчёта');for(const c of ['RUB','EUR','USD','CNY']){const o=el('option',c);o.value=c;cur.append(o);}cur.value=s.currency;form.append(cur);
 const inputs={};
 for(const [k,label] of [['budget','Полная стоимость участия'],['revenue','Выручка от заказов, связанных с выставкой'],['margin','Маржинальность заказов до выставочных расходов, %']]){
 const l=el('label',label),n=el('input');l.style.cssText='display:grid;gap:4px';n.type='number';n.min='0';n.max=k==='margin'?'100':'1000000000000';n.step='any';n.value=String(s[k]);inputs[k]=n;l.append(n);form.append(l);n.oninput=()=>{s[k]=Math.min(Number(n.max),Math.max(0,Number(n.value)||0));refresh();};}
 const out=el('output');out.style.cssText='display:block;white-space:pre-line;background:rgba(20,100,237,.09);border-left:3px solid #1464ed;border-radius:8px;padding:16px;font-size:1.15em;font-weight:650;line-height:1.7';out.setAttribute('aria-live','polite');form.append(out);
 function refresh(){const fmt=v=>new Intl.NumberFormat('ru-RU',{style:'currency',currency:s.currency}).format(v);const profit=s.revenue*s.margin/100,net=profit-s.budget;out.textContent='Маржинальная прибыль: '+fmt(profit)+'\nРезультат после расходов на выставку: '+fmt(net)+'\nROI: '+(s.budget>0?(100*net/s.budget).toFixed(1)+'%':'—')+'\nВыручка для безубыточности: '+(s.margin>0?fmt(s.budget/(s.margin/100)):'—');try{localStorage.setItem(key,JSON.stringify(s));}catch(e){}}
 cur.onchange=()=>{s.currency=cur.value;refresh();};
 const reset=el('button','Очистить расчёт');reset.type='button';reset.onclick=()=>{s.budget=0;s.revenue=0;s.margin=30;for(const k of Object.keys(inputs))inputs[k].value=String(s[k]);refresh();};form.append(reset,el('p','Учитывайте только выручку, относимую к выставке, за выбранный период. Маржинальность учитывает переменные затраты, но не выставочный бюджет. Прогнозные и фактические заказы оценивайте отдельно. Валюта не конвертируется. Данные остаются в браузере.'));
 root.append(form);if(event)host.after(root);else host.prepend(root);refresh();
 }
 if(typeof render==='function'){const old=render;render=function(...args){const result=old.apply(this,args);mount();return result;};}mount();
})();




/* Local cost per lead calculator. */
(() => {
 const key='expoLeadCost1';let s={budget:0,leads:0,qualified:0,currency:'RUB'};
 try{const x=JSON.parse(localStorage.getItem(key)||'null');if(x){for(const k of ['budget','leads','qualified'])if(Number.isFinite(x[k])&&x[k]>=0)s[k]=x[k];if(['RUB','EUR','USD','CNY'].includes(x.currency))s.currency=x.currency;}}catch(e){}
 let linked=true;try{linked=localStorage.getItem(key+':linked')!=='false';}catch(e){}
 function mount(){
 if(document.body.dataset.eventId)return;
 const event=document.body.dataset.eventId,host=event?document.querySelector('.expo-budget'):document.querySelector('#cards');
 if(!host||(!event&&(typeof cat==='undefined'||cat!=='Пропуск'))||document.querySelector('.expo-lead-cost'))return;
 const el=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n;};
 const root=el('details');root.className='expo-lead-cost';root.style.cssText='padding:16px;margin:16px 0;border:1px solid rgba(20,100,237,.35);border-radius:12px';
 root.open=true;root.append(el('summary','Калькулятор стоимости контакта'),el('p','Введите бюджет и количество контактов, чтобы оценить эффективность работы на выставке.'));root.querySelector('summary').style.cssText='font-size:1.15em;font-weight:700;cursor:pointer';
 const form=el('div');form.style.cssText='display:grid;gap:12px;margin-top:12px';
 const cur=el('select');cur.setAttribute('aria-label','Валюта');for(const c of ['RUB','EUR','USD','CNY']){const o=el('option',c);o.value=c;cur.append(o);}cur.value=s.currency;form.append(cur);
 const inputs={};
 for(const [k,label] of [['budget','Полная стоимость участия'],['leads','Полученные контакты'],['qualified','Квалифицированные контакты']]){
 const l=el('label',label),n=el('input');l.style.cssText='display:grid;gap:4px';n.type='number';n.min='0';n.step=k==='budget'?'any':'1';n.value=String(s[k]);inputs[k]=n;l.append(n);form.append(l);n.oninput=()=>{s[k]=Math.max(0,Number(n.value)||0);refresh();};}
 const syncLabel=el('label'),sync=el('input');sync.type='checkbox';sync.checked=linked;sync.style.cssText='width:18px;height:18px;flex:0 0 18px;accent-color:#1464ed';syncLabel.style.cssText='display:flex;align-items:center;gap:8px;font-size:.9em';syncLabel.append(sync,el('span','Использовать бюджет из первого калькулятора'));form.prepend(syncLabel);
 function applyBudget(){inputs.budget.readOnly=linked;cur.disabled=linked;if(linked&&window.ExpoBudgetShared){s.budget=window.ExpoBudgetShared.budget;s.currency=window.ExpoBudgetShared.currency;inputs.budget.value=String(s.budget);cur.value=s.currency;}refresh();}
 sync.onchange=()=>{linked=sync.checked;try{localStorage.setItem(key+':linked',String(linked));}catch(e){}applyBudget();};
 root.addEventListener('expo-sync-budget',applyBudget);
 const out=el('output');out.style.cssText='display:block;white-space:pre-line;background:rgba(20,100,237,.09);border-left:3px solid #1464ed;border-radius:8px;padding:16px;font-size:1.15em;font-weight:650;line-height:1.7';out.setAttribute('aria-live','polite');form.append(out);
 function refresh(){const fmt=v=>new Intl.NumberFormat('ru-RU',{style:'currency',currency:s.currency}).format(v);const valid=Number.isInteger(s.leads)&&Number.isInteger(s.qualified)&&s.qualified<=s.leads;out.textContent=valid?'Стоимость контакта (CPL): '+(s.leads?fmt(s.budget/s.leads):'—')+'\nСтоимость квалифицированного контакта (CPQL): '+(s.qualified?fmt(s.budget/s.qualified):'—')+'\nДоля квалифицированных: '+(s.leads?(100*s.qualified/s.leads).toFixed(1)+'%':'—'):'Укажите целое количество контактов. Квалифицированных не может быть больше общего числа.';try{localStorage.setItem(key,JSON.stringify(s));}catch(e){}}
 cur.onchange=()=>{s.currency=cur.value;refresh();};
 const reset=el('button','Очистить расчёт');reset.type='button';reset.onclick=()=>{for(const k of Object.keys(inputs)){s[k]=0;inputs[k].value='0';}applyBudget();};form.append(reset,el('p','Используйте уникальные контакты и единый критерий квалификации. Валюта не конвертируется. Данные остаются в браузере.'));
 root.append(form);if(event)host.after(root);else host.prepend(root);applyBudget();
 }
 if(typeof render==='function'){const old=render;render=function(...args){const result=old.apply(this,args);mount();return result;};}mount();
})();


/* Local exhibition ROI calculator, based on contribution profit. */
(() => {
 const key='expoROI1';let s={budget:0,revenue:0,margin:30,currency:'RUB'};
 try{const x=JSON.parse(localStorage.getItem(key)||'null');if(x){for(const k of ['budget','revenue','margin'])if(Number.isFinite(x[k])&&x[k]>=0)s[k]=Math.min(k==='margin'?100:1e12,x[k]);if(['RUB','EUR','USD','CNY'].includes(x.currency))s.currency=x.currency;}}catch(e){}
 function mount(){
 if(document.body.dataset.eventId)return;
 const event=document.body.dataset.eventId,host=event?document.querySelector('.expo-lead-cost'):document.querySelector('#cards');
 if(!host||(!event&&(typeof cat==='undefined'||cat!=='Пропуск'))||document.querySelector('.expo-roi'))return;
 const el=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n;};
 const root=el('details');root.className='expo-roi';root.style.cssText='padding:16px;margin:16px 0;border:1px solid rgba(20,100,237,.35);border-radius:12px';
 root.open=true;root.append(el('summary','Калькулятор окупаемости выставки (ROI)'),el('p','Укажите бюджет, выручку и маржинальность, чтобы оценить окупаемость.'));root.querySelector('summary').style.cssText='font-size:1.15em;font-weight:700;cursor:pointer';
 const form=el('div');form.style.cssText='display:grid;gap:12px;margin-top:12px';
 const cur=el('select');cur.setAttribute('aria-label','Валюта расчёта');for(const c of ['RUB','EUR','USD','CNY']){const o=el('option',c);o.value=c;cur.append(o);}cur.value=s.currency;form.append(cur);
 const inputs={};
 for(const [k,label] of [['budget','Полная стоимость участия'],['revenue','Выручка от заказов, связанных с выставкой'],['margin','Маржинальность заказов до выставочных расходов, %']]){
 const l=el('label',label),n=el('input');l.style.cssText='display:grid;gap:4px';n.type='number';n.min='0';n.max=k==='margin'?'100':'1000000000000';n.step='any';n.value=String(s[k]);inputs[k]=n;l.append(n);form.append(l);n.oninput=()=>{s[k]=Math.min(Number(n.max),Math.max(0,Number(n.value)||0));refresh();};}
 const out=el('output');out.style.cssText='display:block;white-space:pre-line;background:rgba(20,100,237,.09);border-left:3px solid #1464ed;border-radius:8px;padding:16px;font-size:1.15em;font-weight:650;line-height:1.7';out.setAttribute('aria-live','polite');form.append(out);
 function refresh(){const fmt=v=>new Intl.NumberFormat('ru-RU',{style:'currency',currency:s.currency}).format(v);const profit=s.revenue*s.margin/100,net=profit-s.budget;out.textContent='Маржинальная прибыль: '+fmt(profit)+'\nРезультат после расходов на выставку: '+fmt(net)+'\nROI: '+(s.budget>0?(100*net/s.budget).toFixed(1)+'%':'—')+'\nВыручка для безубыточности: '+(s.margin>0?fmt(s.budget/(s.margin/100)):'—');try{localStorage.setItem(key,JSON.stringify(s));}catch(e){}}
 cur.onchange=()=>{s.currency=cur.value;refresh();};
 const reset=el('button','Очистить расчёт');reset.type='button';reset.onclick=()=>{s.budget=0;s.revenue=0;s.margin=30;for(const k of Object.keys(inputs))inputs[k].value=String(s[k]);refresh();};form.append(reset,el('p','Учитывайте только выручку, относимую к выставке, за выбранный период. Маржинальность учитывает переменные затраты, но не выставочный бюджет. Прогнозные и фактические заказы оценивайте отдельно. Валюта не конвертируется. Данные остаются в браузере.'));
 root.append(form);if(event)host.after(root);else host.prepend(root);refresh();
 }
 if(typeof render==='function'){const old=render;render=function(...args){const result=old.apply(this,args);mount();return result;};}mount();
})();


window.addEventListener('expo-budget-change',()=>{document.querySelectorAll('.expo-lead-cost,.expo-roi').forEach(node=>node.dispatchEvent(new Event('expo-sync-budget')));});

/* EXPO knowledge library: curated topics and searchable editorial cards. */
(() => {
 const groups=[['Подготовка к выставке','calendar',[11,12,17,26,27,29,30,33,35,39,45,47]],['Работа на стенде','stand',[8,10,13,20,28,31,32,36,37,49,50]],['Переговоры и итоги','chart',[7,9,15,18,19,21,22,43,46,48,51]],['Архитектура и история','building',[14,23,24,25,38,40,41,42,44,52,53,54,55]]];
 const paths={calendar:'M3 5h18v16H3z M7 2v6 M17 2v6 M3 10h18',stand:'M3 21V5h18v16 M3 9h18 M8 21v-7h8v7',chart:'M3 3v18h18 M7 16l5-5 4 3 5-7',building:'M3 9l9-6 9 6 M5 10v9 M10 10v9 M14 10v9 M19 10v9 M3 21h18'};
 function mount(){
 const host=document.querySelector('#cards');if(!host||typeof cat==='undefined'||cat!=='Пропуск'||typeof published055!=='function'||document.querySelector('.expo-library'))return;
 const el=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n;};
 const root=el('section');root.className='expo-library';root.style.cssText='width:100%;min-width:0;text-align:left;box-sizing:border-box';
 const pubs=published055().filter(p=>p.status==='published'&&p.kind==='article'),base=new URL('./',document.baseURI);
 const search=el('input');search.type='search';search.placeholder='Поиск по библиотеке';search.setAttribute('aria-label','Поиск по библиотеке');search.style.cssText='width:100%;box-sizing:border-box;margin:12px 0;padding:12px';
 const count=el('p');count.setAttribute('aria-live','polite');count.className='muted';const grid=el('div');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:12px;align-items:start';
 root.append(el('h2','Библиотека EXPO'),el('p','Практические знания для посетителей и участников выставок. Все материалы бесплатны.'),search,count,grid);
 function draw(){grid.replaceChildren();let total=0;const q=search.value.trim().toLocaleLowerCase('ru');for(const [name,icon,ids] of groups){const items=ids.map(id=>pubs.find(p=>Number(p.id)===id)).filter(p=>p&&(!q||[name,p.title,p.summary].join(' ').toLocaleLowerCase('ru').includes(q)));if(!items.length)continue;total+=items.length;
 const card=el('section');card.style.cssText='border:1px solid rgba(20,100,237,.25);border-radius:14px;padding:14px;min-width:0';
 const head=el('div');head.style.cssText='display:flex;align-items:center;gap:12px;margin-bottom:12px';const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','26');svg.setAttribute('height','26');svg.setAttribute('aria-hidden','true');svg.style.cssText='color:#1464ed;flex:0 0 26px';path.setAttribute('d',paths[icon]);path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','1.6');path.setAttribute('stroke-linejoin','round');svg.append(path);const heading=el('div'),h=el('h3',name);h.style.cssText='margin:0;font-size:1.05em';heading.append(h,el('small',items.length+' материалов'));head.append(svg,heading);card.append(head);
 function link(p){const a=el('a',p.title);a.href=new URL('articles/'+p.id+'/',base).href;a.style.cssText='display:block;padding:10px 0;border-top:1px solid rgba(128,128,128,.2);line-height:1.45;text-align:left;overflow-wrap:anywhere;color:inherit;text-decoration:none';return a;}
 const limit=q?items.length:3;items.slice(0,limit).forEach(p=>card.append(link(p)));if(items.length>limit){const more=el('details');const summary=el('summary','Все материалы ('+items.length+')');summary.style.cssText='cursor:pointer;color:#1464ed;padding:10px 0';more.append(summary);items.slice(limit).forEach(p=>more.append(link(p)));card.append(more);}grid.append(card);}
 count.textContent=q?'Найдено: '+total:'В библиотеке: '+total+' материалов';if(!total)grid.append(el('p','Ничего не найдено. Попробуйте другое слово.'));}
 search.addEventListener('input',draw);host.prepend(root);draw();
 }
 if(typeof render==='function'){const old=render;render=function(...args){const result=old.apply(this,args);mount();return result;};}mount();
})();

/* Personal pass: local checklists for visitors and exhibitors. */
(() => {
 const key='expoPassChecklist1';
 const lists={
 visitor:[['До выставки',['Определить цели посещения','Проверить даты и условия входа','Зарегистрироваться','Изучить каталог участников','Назначить встречи','Спланировать маршрут']],['На выставке',['Посетить приоритетные стенды','Записать контакты и договорённости','Собрать необходимые материалы']],['После выставки',['Отправить письма контактам','Сравнить предложения','Подвести итоги']]],
 exhibitor:[['До выставки',['Определить цели и KPI','Утвердить бюджет','Забронировать площадь','Согласовать проект стенда','Организовать логистику','Подготовить команду и материалы','Проверить готовность оборудования']],['На выставке',['Провести брифинг команды','Проверить работу стенда','Фиксировать уникальные контакты','Квалифицировать контакты','Передавать договорённости ответственным']],['После выставки',['Организовать демонтаж','Передать контакты в продажи','Отправить письма','Рассчитать стоимость контакта','Оценить окупаемость']]]
 };
 const roles=[['visitor','Посетитель'],['exhibitor','Экспонент'],['marketing','Маркетолог'],['manager','Руководитель проекта'],['sales','Менеджер по продажам'],['technical','Технический специалист'],['builder','Застройщик стенда']];
 const extra={
 marketing:[['Определить аудиторию и цели','Подготовить медиаплан','Согласовать материалы и приглашения'],['Снимать контент','Контролировать коммуникации','Собирать обратную связь'],['Подготовить отчёт','Оценить эффективность каналов','Обновить медиаплан']],
 manager:[['Утвердить бюджет и сроки','Назначить ответственных','Проверить договоры и риски'],['Контролировать график','Проводить ежедневный брифинг','Решать открытые вопросы'],['Закрыть договоры','Сверить расходы','Провести разбор проекта']],
 sales:[['Определить целевые компании','Назначить встречи','Подготовить предложения'],['Квалифицировать контакты','Фиксировать договорённости','Назначать следующий шаг'],['Внести контакты в CRM','Отправить предложения','Контролировать сроки ответа']],
 technical:[['Проверить требования площадки','Подготовить оборудование и резерв','Согласовать подключение'],['Проверять работу техники','Фиксировать неисправности','Обеспечивать резервный сценарий'],['Отключить оборудование','Проверить комплектность','Зафиксировать доработки']],
 builder:[['Согласовать проект и смету','Проверить регламент монтажа','Подготовить материалы и пропуска'],['Проверить безопасность конструкции','Сдать стенд заказчику','Устранять замечания'],['Организовать демонтаж','Проверить возврат имущества','Закрыть акты']]
 };for(const [role,steps] of Object.entries(extra))lists[role]=steps.map((items,i)=>[['До выставки','На выставке','После выставки'][i],items]);
 let state={role:'visitor',done:{}};try{const x=JSON.parse(localStorage.getItem(key)||'null');if(x&&Object.hasOwn(lists,x.role)&&x.done&&typeof x.done==='object')state=x;}catch(e){}
 function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch(e){}}
 function mount(){
 const host=document.querySelector('#cards');if(!host||typeof cat==='undefined'||cat!=='Пропуск'||document.querySelector('.expo-pass-checklist'))return;
 const el=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n;};
 const root=el('section');root.className='expo-pass-checklist';root.style.cssText='padding:12px;margin:16px auto;max-width:1040px;width:100%;box-sizing:border-box;text-align:left';
 root.append(el('h2','Мои чек-листы'));
 const select=el('select');select.setAttribute('aria-label','Роль на выставке');for(const [v,t] of roles){const o=el('option',t);o.value=v;select.append(o);}select.value=state.role;root.append(select);
 const layout=el('div');layout.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:20px;align-items:start;max-width:1000px;margin:16px auto;text-align:left';
 const body=el('div'),side=el('aside');body.style.minWidth='0';side.style.cssText='min-width:0;border:1px solid rgba(20,100,237,.25);border-radius:12px;padding:14px';layout.append(body,side);root.append(layout);
 const app=window.Expo064;const saved=app?.savedEvents?.()||[];const events=(app?.events||[]).filter(e=>saved.includes(e.id));if(!events.some(e=>e.id===state.eventId)){state.eventId='';save();}const eventSelect=el('select');eventSelect.setAttribute('aria-label','Выставка для чек-листа');eventSelect.style.cssText='width:100%;max-width:100%;margin:8px 0';const none=el('option','Выберите выставку из избранного');none.value='';eventSelect.append(none);for(const e of events){const o=el('option',e.title);o.value=e.id;eventSelect.append(o);}eventSelect.value=state.eventId||'';
 const info=el('div');side.append(el('h3','Моя выставка'),eventSelect,info);
 function showEvent(){info.replaceChildren();const e=events.find(x=>x.id===eventSelect.value);if(!e){info.append(el('p','Добавь выставку в избранное, затем выбери её здесь.'),el('p','Совет Экспика: добавь свои задачи и проверяй готовность по этапам.'));return;}if(e.cover){const img=el('img');img.src=new URL(e.cover,document.baseURI).href;img.alt=e.title;img.loading='lazy';img.style.cssText='width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:8px';info.append(img);if(e.coverCaption)info.append(el('small',e.coverCaption));}info.append(el('h3',e.title),el('p',window.Expo064.dateRange(e.start,e.end)),el('p',[e.city,e.venue].filter(Boolean).join(' · ')));if(e.address)info.append(el('p',e.address));const link=el('a','Карточка выставки');link.href=new URL('exhibitions/'+encodeURIComponent(e.id)+'/',document.baseURI).href;info.append(link,el('p','Совет Экспика: проверь условия входа и сроки подготовки у организатора.'));if(e.registration&&/^https?:/.test(e.registration)){const reg=el('a','Регистрация у организатора');reg.href=e.registration;reg.target='_blank';reg.rel='noopener noreferrer';info.append(reg);}}
 eventSelect.onchange=()=>{state.eventId=eventSelect.value;save();showEvent();draw();};showEvent();
 function draw(){
 body.replaceChildren();select.disabled=!eventSelect.value;if(!eventSelect.value){const empty=el('section');empty.style.cssText='padding:20px;border:1px solid rgba(20,100,237,.25);border-radius:12px';empty.append(el('h3','Сначала выбери выставку'),el('p',events.length?'Выбери сохранённую выставку справа, чтобы открыть персональный чек-лист.':'Открой афишу и отметь нужную выставку сердечком.'));const link=el('a','Перейти в афишу');link.href='./#section='+encodeURIComponent('Афиша');empty.append(link);body.append(empty);return;}state.custom ||= {};const groups=lists[state.role];const role=(state.eventId?'event:'+state.eventId+':':'')+state.role;
 const status=el('p');status.setAttribute('aria-live','polite');const bar=el('progress');bar.style.cssText='width:100%;accent-color:#1464ed';bar.setAttribute('aria-label','Прогресс подготовки');body.append(status,bar);
 const all=()=>groups.flatMap((g,i)=>[...g[1].map((t,j)=>({text:t,key:role+':'+i+':'+j})),...(state.custom[role+':'+i]||[]).map(x=>({text:x.text,key:role+':custom:'+x.id}))]);
 function refresh(){const tasks=all(),count=tasks.filter(x=>state.done[x.key]===true).length;bar.max=tasks.length||1;bar.value=count;status.textContent='Выполнено '+count+' из '+tasks.length+' · '+Math.round(count/(tasks.length||1)*100)+'%';}
 groups.forEach(([title,items],i)=>{
 const group=el('section');group.style.cssText='margin:20px 0;padding:12px;border:1px solid rgba(20,100,237,.25);border-radius:12px;text-align:left;min-width:0';
 const h=el('h3',title);h.style.cssText='margin:0 0 10px;color:inherit;font-size:1.15em';group.append(h);
 const groupKey=role+':'+i;const custom=state.custom[groupKey] ||= [];
 function row(t,k,own){
 const line=el('div');line.style.cssText='display:flex;align-items:flex-start;gap:8px;padding:8px 0;border-bottom:1px solid rgba(128,128,128,.2)';
 const l=el('label'),c=el('input'),span=el('span',t);c.type='checkbox';c.checked=state.done[k]===true;c.style.cssText='appearance:auto;width:20px;height:20px;min-width:20px;flex:0 0 20px;margin:2px 0 0;accent-color:#1464ed';l.style.cssText='display:flex;align-items:flex-start;gap:10px;flex:1;min-width:0;text-align:left;line-height:1.5;min-height:28px';span.style.cssText='flex:1;overflow-wrap:anywhere;white-space:normal;'+(c.checked?'text-decoration:line-through;opacity:.65':'');l.append(c,span);line.append(l);
 c.onchange=()=>{state.done[k]=c.checked;span.style.textDecoration=c.checked?'line-through':'none';span.style.opacity=c.checked?'.65':'1';save();refresh();};
 if(own){const edit=el('button','Изменить'),del=el('button','Удалить');for(const btn of [edit,del]){btn.type='button';btn.style.cssText='font-size:.8em;padding:6px;min-height:36px;flex-shrink:0';}edit.onclick=()=>{const v=prompt('Изменить задачу',own.text);if(v?.trim()){own.text=v.trim().slice(0,300);save();draw();}};del.onclick=()=>{if(confirm('Удалить свою задачу?')){state.custom[groupKey]=custom.filter(x=>x.id!==own.id);delete state.done[k];save();draw();}};line.append(edit,del);}
 group.append(line);}
 items.forEach((t,j)=>row(t,role+':'+i+':'+j));custom.forEach(x=>row(x.text,role+':custom:'+x.id,x));
 const form=el('form');form.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin-top:12px';const input=el('input');input.type='text';input.placeholder='Своя задача';input.setAttribute('aria-label','Своя задача: '+title);input.maxLength=300;input.required=true;input.style.cssText='flex:1 1 160px;min-width:0';const add=el('button','+ Добавить');add.type='submit';form.append(input,add);form.onsubmit=ev=>{ev.preventDefault();if(!input.value.trim())return;custom.push({id:globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2),text:input.value.trim()});save();draw();};group.append(form);body.append(group);
 });
 const reset=el('button','Сбросить отметки');reset.type='button';reset.onclick=()=>{if(!confirm('Сбросить отметки? Свои задачи сохранятся.'))return;for(const k of Object.keys(state.done))if(k.startsWith(role+':'))delete state.done[k];save();draw();};body.append(reset);refresh();}
 select.onchange=()=>{state.role=select.value;save();draw();};host.prepend(root);draw();
 }
 if(typeof render==='function'){const old=render;render=function(...args){const result=old.apply(this,args);mount();return result;};}mount();
})();


/* Exhibition series: previous editions, without duplicate current event. */
(() => {
 const app=window.Expo064,id=document.body.dataset.eventId;
 const current=app?.events?.find(e=>e.id===id),anchor=document.querySelector('#related-section064');
 if(!current?.seriesId||!anchor||document.querySelector('.expo-series-history'))return;
 const editions=app.events.filter(e=>e.id!==id&&e.seriesId===current.seriesId&&e.end<current.start).sort((a,b)=>b.start.localeCompare(a.start));
 if(!editions.length)return;
 const el=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n;};
 const root=el('section');root.className='event-section064 expo-series-history';
 root.append(el('h2','Предыдущие выставки'));
 const base=new URL('./',document.baseURI);
 function entry(e){const row=el('p'),a=el('a',e.title);a.href=new URL('exhibitions/'+encodeURIComponent(e.id)+'/',base).href;row.append(a,el('span',' · '+app.dateRange(e.start,e.end)+' · '+e.city));return row;}
 editions.slice(0,3).forEach(e=>root.append(entry(e)));
 if(editions.length>3){const more=el('details');more.append(el('summary','Все предыдущие выставки'));editions.slice(3).forEach(e=>more.append(entry(e)));root.append(more);}
 anchor.before(root);
})();


/* Local change notices for saved exhibitions. */
(() => {
 const app=window.Expo064,key='expoSavedEventChanges1';if(!app?.events||!app.savedEvents)return;
 function mount(){
 const ids=app.savedEvents();let old={};try{old=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch(e){}
 const next={},changes=[];
 for(const e of app.events.filter(e=>ids.includes(e.id))){
 const fields={'Даты':e.start+' — '+e.end,'Место':[e.city,e.venue].filter(Boolean).join(', '),'Стоимость':e.visitorAdmission?.text||'','Регистрация':typeof e.registration==='string'?e.registration:''};
 next[e.id]={fields,pending:Array.isArray(old[e.id]?.pending)?old[e.id].pending:[]};
 if(old[e.id]?.fields)for(const [k,v] of Object.entries(fields)){const prev=old[e.id].fields[k];if(prev!==undefined&&prev!==v){next[e.id].pending=next[e.id].pending.filter(x=>x.label!==k);next[e.id].pending.push({label:k,before:prev,after:v});}}
 if(next[e.id].pending.length)changes.push(e);
 }
 function save(){try{localStorage.setItem(key,JSON.stringify(next));}catch(e){}}save();
 const host=document.querySelector('#cards');if(!host||typeof cat==='undefined'||!['Пропуск','Сохранённое'].includes(cat))return;
 host.querySelector('.expo-event-changes')?.remove();if(!changes.length)return;
 const el=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n;};
 const root=el('section');root.className='expo-event-changes';root.append(el('h2','Изменения сохранённых выставок'));
 for(const e of changes){const a=el('a',e.title);a.href=new URL('exhibitions/'+encodeURIComponent(e.id)+'/',document.baseURI).href;root.append(a);for(const c of next[e.id].pending)root.append(el('p',c.label+': '+(c.before||'не указано')+' → '+(c.after||'не указано')));}
 const button=el('button','Отметить прочитанным');button.type='button';button.onclick=()=>{for(const e of changes)next[e.id].pending=[];save();root.remove();};root.append(button);host.prepend(root);
 }
 if(typeof render==='function'){const old=render;render=function(...args){const result=old.apply(this,args);mount();return result;};}mount();
})();


/* Personal exhibition visit planner, local only. Temporarily disabled globally. */
(() => {
 return; // Enable only when exhibitor floor plans are available.
 const app=window.Expo064,key='expoVisitPlan1';if(!app?.events)return;
 const el=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n;};
 function mount(){
 const cards=document.querySelector('#cards'),eventId=document.body.dataset.eventId;
 const host=eventId?document.querySelector('#related-section064'):cards;
 if(!host||(!eventId&&!(typeof cat!=='undefined'&&cat==='Пропуск')))return;
 if(document.querySelector('.expo-visit-plan'))return;
 let data={};try{data=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch(e){}
 const root=el('section');root.className='expo-visit-plan event-section064';root.append(el('h2','Мой маршрут'));
 const select=el('select');select.setAttribute('aria-label','Выставка');
 select.add(new Option('Выберите выставку',''));
 for(const e of app.events)select.add(new Option(e.title,e.id));
 select.value=eventId||'';root.append(select);
 const body=el('div');root.append(body);
 function save(){try{localStorage.setItem(key,JSON.stringify(data));return true;}catch(e){return false;}}
 function draw(){
 body.replaceChildren();const id=select.value;if(!id)return;
 const rows=Array.isArray(data[id])?data[id]:(data[id]=[]);
 const status=el('p');status.setAttribute('role','status');
 const persist=()=>{status.textContent=save()?'Сохранено на устройстве':'Не удалось сохранить в браузере';};
 const fields=[['company','Компания'],['stand','Номер стенда'],['time','Время встречи'],['notes','Заметки']];
 const form=el('form');const inputs={};
 for(const [k,label] of fields){const l=el('label',label+' '),i=el(k==='notes'?'textarea':'input');if(k==='time')i.type='datetime-local';if(k==='company')i.required=true;i.maxLength=k==='notes'?2000:200;l.append(i);form.append(l);inputs[k]=i;}
 const add=el('button','Добавить в маршрут');add.type='submit';form.append(add);
 form.onsubmit=ev=>{ev.preventDefault();if(!inputs.company.value.trim())return;rows.push({...Object.fromEntries(fields.map(([k])=>[k,inputs[k].value.trim()])),done:false});const ok=save();draw();body.querySelector('[role=status]').textContent=ok?'Сохранено на устройстве':'Не удалось сохранить в браузере';};
 body.append(form,el('p','Посещено: '+rows.filter(x=>x.done).length+' из '+rows.length));
 rows.forEach((row,index)=>{const item=el('div');item.style.cssText='padding:12px 0;border-bottom:1px solid currentColor';const check=el('input');check.type='checkbox';check.checked=!!row.done;const label=el('label');label.append(check,document.createTextNode(' '+row.company));item.append(label);for(const [k,title] of fields.slice(1))if(row[k])item.append(el('p',title+': '+row[k]));check.onchange=()=>{row.done=check.checked;save();draw();};const remove=el('button','Удалить');remove.type='button';remove.onclick=()=>{if(confirm('Удалить запись маршрута?')){rows.splice(index,1);save();draw();}};item.append(remove);body.append(item);});
 const exportBtn=el('button','Скачать маршрут (.txt)');exportBtn.type='button';exportBtn.disabled=!rows.length;exportBtn.onclick=()=>{const title=app.events.find(e=>e.id===id)?.title||id;const content=[title,...rows.map(x=>[x.done?'[x]':'[ ]',x.company,x.stand&&'Стенд: '+x.stand,x.time,x.notes].filter(Boolean).join(' · '))].join('\n\n');const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));const a=el('a');a.href=url;a.download='EXPOSREDA-route-'+id+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};body.append(exportBtn,status);
 }
 select.onchange=draw;draw();if(eventId)host.before(root);else host.append(root);
 }
 if(typeof render==='function'){const old=render;render=function(...args){const result=old.apply(this,args);mount();return result;};}mount();
})();

/* Keep each Pass tool in its own existing navigation tab. */
(() => {
 function organize(){
 if(typeof cat==='undefined'||cat!=='Пропуск'||document.body.dataset.eventId)return;
 const cards=document.querySelector('#cards'),panel=document.querySelector('#pass-panel066');if(!cards||!panel)return;
 const tab=new URLSearchParams(location.hash.slice(1)).get('tool')||'pass';
 if(['calculator','checklists','library'].includes(tab)){panel.style.cssText='width:100%;max-width:none;text-align:left;display:block';}
 for(const [selector,tool] of [[".expo-budget","calculator"],[".expo-lead-cost","calculator"],[".expo-roi","calculator"],[".expo-library","library"],[".expo-pass-checklist","checklists"],[".expo-visit-plan","route"],[".expo-event-changes","pass"]]){
 for(const node of cards.querySelectorAll(selector)){if(tab!==tool)node.remove();else panel.append(node);}
 }
 if(tab==='calculator'){
 const grid=document.createElement('div');grid.className='expo-calculator-grid';grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:16px;align-items:start;width:100%;max-width:1180px;margin:0 auto;box-sizing:border-box';
 for(const node of panel.querySelectorAll('.expo-budget,.expo-lead-cost,.expo-roi')){
 node.style.margin='0';node.style.minWidth='0';node.style.width='100%';node.style.boxSizing='border-box';
 for(const field of node.querySelectorAll('input,select,output')){field.style.minWidth='0';field.style.maxWidth='100%';field.style.boxSizing='border-box';}
 for(const output of node.querySelectorAll('output')){output.style.overflowWrap='anywhere';output.style.fontSize='1em';}
 grid.append(node);
 }
 panel.append(grid);
 }
 }
 if(typeof render==='function'){const old=render;render=function(...args){const result=old.apply(this,args);organize();return result;};}organize();
})();

/* Unified calculator visual design, scoped to calculator cards. */
(() => {
 const style=document.createElement('style');
 style.textContent=`
 .expo-budget,.expo-lead-cost,.expo-roi{--calc-blue:#1464ed;--calc-line:rgba(128,128,128,.27);--calc-soft:rgba(20,100,237,.08);font-size:15px;text-align:left!important;padding:20px!important;border:1px solid var(--calc-line)!important;border-radius:16px!important;min-width:0;box-shadow:0 3px 14px rgba(0,0,0,.035)}
 .expo-calculator-grid{align-items:start!important}
 :is(.expo-budget,.expo-lead-cost,.expo-roi)>summary{display:flex;align-items:center;gap:10px;list-style:none;line-height:1.35;font-size:17px!important}
 :is(.expo-budget,.expo-lead-cost,.expo-roi)>summary::-webkit-details-marker{display:none}
 :is(.expo-budget,.expo-lead-cost,.expo-roi)>summary:after{content:'⌄';margin-left:auto;color:var(--calc-blue)}
 :is(.expo-budget,.expo-lead-cost,.expo-roi)>summary svg{width:26px!important;height:26px!important;flex:0 0 26px;color:var(--calc-blue)}
 :is(.expo-budget,.expo-lead-cost,.expo-roi) p{font-size:13px;line-height:1.55;text-align:left!important;opacity:.8;margin:10px 0}
 :is(.expo-budget,.expo-lead-cost,.expo-roi) label{font-size:13px;line-height:1.4;text-align:left!important}
 :is(.expo-budget,.expo-lead-cost,.expo-roi) input:not([type=checkbox]),:is(.expo-budget,.expo-lead-cost,.expo-roi) select{width:100%;min-height:44px;padding:10px 12px!important;border:1px solid var(--calc-line)!important;border-radius:9px!important;background:transparent;color:inherit;font:inherit;box-sizing:border-box}
 :is(.expo-budget,.expo-lead-cost,.expo-roi) input:focus,:is(.expo-budget,.expo-lead-cost,.expo-roi) select:focus{outline:2px solid var(--calc-blue);outline-offset:1px}
 :is(.expo-budget,.expo-lead-cost,.expo-roi) input[readonly],:is(.expo-budget,.expo-lead-cost,.expo-roi) select:disabled{background:var(--calc-soft);opacity:.85}
 :is(.expo-budget,.expo-lead-cost,.expo-roi) output{background:var(--calc-soft)!important;border:0!important;border-radius:12px!important;padding:14px!important;font-weight:400!important;font-size:13px!important}
 .expo-calc-result{display:grid;gap:3px;padding:9px 0;border-bottom:1px solid var(--calc-line)}
 .expo-calc-result:last-child{border-bottom:0}
 .expo-calc-result strong{font-size:clamp(18px,2vw,24px);font-variant-numeric:tabular-nums;line-height:1.25;overflow-wrap:anywhere}
 :is(.expo-budget,.expo-lead-cost,.expo-roi) button{min-height:42px;border:1px solid var(--calc-line);border-radius:9px;background:transparent;color:inherit}
 `;document.head.append(style);
 const paths=['M3 6h17v14H3z M3 6V4h14v2 M15 12h5v4h-5z','M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M17 4a4 4 0 0 1 0 8 M22 21v-2a4 4 0 0 0-3-4','M3 3v18h18 M7 16l5-5 4 3 5-8'];
 function decorate(){document.querySelectorAll('.expo-budget,.expo-lead-cost,.expo-roi').forEach(root=>{
 if(root.dataset.calcStyled)return;root.dataset.calcStyled='1';
 const index=root.classList.contains('expo-budget')?0:root.classList.contains('expo-lead-cost')?1:2;
 const summary=root.querySelector('summary'),ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');path.setAttribute('d',paths[index]);path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','1.6');path.setAttribute('stroke-linejoin','round');svg.append(path);summary?.prepend(svg);
 const out=root.querySelector('output');if(!out)return;
 function format(){if(out.querySelector('.expo-calc-result'))return;const lines=out.textContent.split('\n');if(!lines.every(x=>x.includes(': ')))return;const frag=document.createDocumentFragment();for(const line of lines){const i=line.indexOf(': '),row=document.createElement('div'),label=document.createElement('span'),value=document.createElement('strong');row.className='expo-calc-result';label.textContent=line.slice(0,i);value.textContent=line.slice(i+2);row.append(label,value);frag.append(row);}out.replaceChildren(frag);}
 new MutationObserver(format).observe(out,{childList:true,characterData:true,subtree:true});format();
 });}
 if(typeof render==='function'){const old=render;render=function(...args){const result=old.apply(this,args);decorate();return result;};}decorate();
})();

/* Editorial reading layout and single contextual mascot. */
(()=>{if(typeof showArticle!=='function')return;function refine(){const host=document.getElementById('article');if(!host)return;host.style.maxWidth='900px';host.style.marginLeft='auto';host.style.marginRight='auto';const body=host.querySelector('.article-body');if(!body)return;const item=typeof item055==='function'?item055(currentArticle):null;if(!item||!(item.kind==='news'||item.kind==='announcement'||/анонс|новости/i.test(item.rubric||'')))return;Array.from(body.querySelectorAll('h2,h3')).forEach(h=>{if(!/^совет экспика[.!:]?$/i.test(h.textContent.trim()))return;const n=h.nextElementSibling;if(n&&n.tagName==='P')n.remove();h.remove();});}const old=showArticle;showArticle=function(){const result=old.apply(this,arguments);refine();return result;};if(typeof currentArticle!=='undefined'&&currentArticle!==null)refine();})();

/* Accessible original-cover viewer, shared by editorial and exhibition pages. */
(()=>{if(window.__expoCoverViewer||!window.HTMLDialogElement)return;window.__expoCoverViewer=true;
const selector='#article img.article-cover,body.event064 .event-cover064 img';
const style=document.createElement('style');style.textContent=selector.split(',').map(s=>s+'{cursor:zoom-in}').join('')+' .expo-cover-dialog{position:fixed;inset:0;margin:auto;padding:44px 12px 12px;border:0;background:transparent;max-width:96vw;max-height:96vh;overflow:auto;color:white} .expo-cover-dialog::backdrop{background:rgba(0,0,0,.88)} .expo-cover-dialog img{display:block;width:auto;height:auto;max-width:90vw;max-height:calc(90vh - 44px);object-fit:contain;margin:auto} .expo-cover-dialog button{position:absolute;right:12px;top:0;min-width:44px;min-height:44px;border:1px solid #fff;border-radius:8px;background:#222;color:#fff;font-size:24px;cursor:pointer}';document.head.append(style);
const d=document.createElement('dialog');d.className='expo-cover-dialog';d.setAttribute('aria-label','Просмотр обложки');const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','Закрыть обложку');const image=document.createElement('img');d.append(close,image);document.body.append(d);let trigger=null;
function open(img){if(d.open)return;trigger=img;image.src=img.currentSrc||img.src;image.alt=img.alt||'Обложка материала';d.showModal();close.focus();}
function decorate(){document.querySelectorAll(selector).forEach(img=>{if(img.dataset.expoZoom)return;img.dataset.expoZoom='1';img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label','Увеличить обложку: '+(img.alt||'материал'));});}
document.addEventListener('click',e=>{const img=e.target.closest?.(selector);if(img){e.preventDefault();open(img);}});document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.(selector)){e.preventDefault();open(e.target);}});close.addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('close',()=>{image.removeAttribute('src');trigger?.focus();trigger=null});decorate();new MutationObserver(decorate).observe(document.body,{childList:true,subtree:true});
})();

;(()=>{function mount(){const host=document.querySelector('#article:not(.hidden) .article-body');if(!host||host.querySelector('.expik-game-v2'))return;const item=typeof item055==='function'&&typeof currentArticle!=='undefined'?item055(currentArticle):null;if(item?.slug!=='expik-detective-riddles')return;const hs=[...host.querySelectorAll('h2,h3')].filter(h=>/Загадка\s*№\s*[1-5]/i.test(h.textContent));if(hs.length!==5)return;const answers=['Бейдж','Выставочный стенд','Визитка','Стеллаж с сувенирами','Монтажная бригада'];const panel=document.createElement('section');panel.className='expik-game-v2';const score=document.createElement('p');score.setAttribute('aria-live','polite');const states=[];const update=()=>score.textContent='Ваш результат: '+states.filter(s=>s.c.checked).length+' из 5';hs.forEach((h,i)=>{const d=document.createElement('div');d.className='expik-answer-v2';const b=document.createElement('button');b.type='button';b.textContent='Показать ответ';b.setAttribute('aria-expanded','false');const p=document.createElement('div');p.hidden=true;const answer=document.createElement('p');answer.textContent='Ответ: '+answers[i];const l=document.createElement('label');const c=document.createElement('input');c.type='checkbox';c.style.cssText='width:20px;height:20px;vertical-align:middle;margin-right:8px';c.onchange=update;l.append(c,'Я угадал!');p.append(answer,l);b.onclick=()=>{p.hidden=!p.hidden;b.textContent=p.hidden?'Показать ответ':'Скрыть ответ';b.setAttribute('aria-expanded',String(!p.hidden))};d.append(b,p);let target=h;while(target.nextElementSibling?.tagName==='P'&&!target.nextElementSibling.classList.contains('muted'))target=target.nextElementSibling;target.after(d);states.push({c,p,b});});const reset=document.createElement('button');reset.type='button';reset.textContent='Играть снова';reset.onclick=()=>{states.forEach(({c,p,b})=>{c.checked=false;p.hidden=true;b.textContent='Показать ответ';b.setAttribute('aria-expanded','false')});update();hs[0].scrollIntoView({block:'center'})};panel.append(score,reset);host.append(panel);update();}const style=document.createElement('style');style.textContent='.expik-answer-v2,.expik-game-v2{margin:12px 0 24px;padding:14px;border:1px solid var(--line,#aab5c5);border-radius:12px}.expik-answer-v2 button,.expik-game-v2 button{background:#1455ed;color:#fff}.expik-answer-v2 [hidden]{display:none!important}';document.head.append(style);new MutationObserver(mount).observe(document.body,{childList:true,subtree:true});mount();})();

;(()=>{const zones=[[13,19,8,'Надпись на баннере'],[81,36,6,'Глобус или часы'],[81,49,6,'Книги или кубок'],[97,22,5,'Верхушка ёлки'],[29,50,6,'Глаз Экспика'],[4,67,8,'Большое растение'],[14,63,5,'Флажок'],[45,66,5,'Предмет на стойке'],[73,67,6,'Предмет на столике'],[91,85,8,'Подарки']];function mount(){const host=document.querySelector('#article:not(.hidden) .article-body');if(!host||host.querySelector('.expik-diff-game'))return;const item=typeof item055==='function'&&typeof currentArticle!=='undefined'?item055(currentArticle):null;if(item?.slug!=='expik-find-10-differences')return;const root=document.createElement('section');root.className='expik-diff-game';const score=document.createElement('p');score.setAttribute('aria-live','polite');const found=new Set();const hint=document.createElement('p');hint.setAttribute('aria-live','polite');const boards=document.createElement('div');boards.className='expik-diff-boards';const markers=[[],[]];function update(){score.textContent='Найдено: '+found.size+' из 10';markers.forEach(ms=>ms.forEach((m,i)=>m.hidden=!found.has(i)));if(found.size===10)hint.textContent='Отлично! Вы настоящий EXPO-Шерлок!'};['a','b'].forEach((letter,j)=>{const board=document.createElement('div');board.className='expik-diff-board';const img=document.createElement('img');img.src=new URL('assets/events/expik-differences-'+letter+'.webp',location.origin+'/').href;img.alt='Выставочный стенд '+(j+1);img.draggable=false;board.append(img);zones.forEach(([x,y,r,label],i)=>{const m=document.createElement('span');m.className='expik-diff-marker';m.style.cssText='left:'+x+'%;top:'+y+'%;width:'+r*2+'%;aspect-ratio:1';m.hidden=true;board.append(m);markers[j].push(m)});board.addEventListener('click',e=>{const b=img.getBoundingClientRect();const x=(e.clientX-b.left)/b.width*100,y=(e.clientY-b.top)/b.height*100;const i=zones.findIndex(([zx,zy,r])=>Math.hypot(x-zx,y-zy)<=r);if(i<0){hint.textContent='Попробуйте ещё!';return}found.add(i);hint.textContent=zones[i][3];update()});boards.append(board)});const help=document.createElement('button');help.type='button';help.textContent='Подсказка';help.onclick=()=>{const i=zones.findIndex((z,i)=>!found.has(i));if(i>=0)hint.textContent='Посмотрите: '+zones[i][3]};const reset=document.createElement('button');reset.type='button';reset.textContent='Играть снова';reset.onclick=()=>{found.clear();hint.textContent='';update()};root.append(score,boards,hint,help,reset);const h=[...host.querySelectorAll('h2')].find(h=>h.textContent==='Ваш результат');if(h)h.before(root);else host.append(root);update()}const style=document.createElement('style');style.textContent='.expik-diff-boards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.expik-diff-board{position:relative;cursor:crosshair;line-height:0}.expik-diff-board img{width:100%;height:auto;display:block;border-radius:8px}.expik-diff-marker{position:absolute;transform:translate(-50%,-50%);border:3px solid #22c55e;border-radius:50%;pointer-events:none;box-sizing:border-box}.expik-diff-marker[hidden]{display:none!important}.expik-diff-game button{margin:8px 8px 8px 0;background:#1455ed;color:white}@media(max-width:600px){.expik-diff-boards{grid-template-columns:1fr}}';document.head.append(style);new MutationObserver(mount).observe(document.body,{childList:true,subtree:true});mount()})();

;(()=>{const answers=["Архитектор выставочных стендов","Монтажник","Фотограф","Переводчик","Логист","Графический дизайнер","Ведущий мероприятий","Электрик","Организатор выставок","Маркетолог"];function mount(){const host=document.querySelector('#article:not(.hidden) .article-body');if(!host||host.querySelector('.expik-emoji-game'))return;const item=typeof item055==='function'&&typeof currentArticle!=='undefined'?item055(currentArticle):null;if(item?.slug!=='expik-emoji-professions')return;const hs=[...host.querySelectorAll('h2,h3')].filter(h=>/^Задание № \d+$/.test(h.textContent.trim()));if(hs.length!==10)return;const panel=document.createElement('section');panel.className='expik-emoji-game expik-game-v2';const score=document.createElement('p');score.setAttribute('aria-live','polite');const states=[];function update(){score.textContent='Ваш результат: '+states.filter(s=>s.c.checked).length+' из 10'}hs.forEach((h,i)=>{const d=document.createElement('div');d.className='expik-answer-v2';const b=document.createElement('button');b.type='button';b.textContent='Показать ответ';b.setAttribute('aria-expanded','false');const p=document.createElement('div');p.hidden=true;const answer=document.createElement('p');answer.textContent=answers[i];const l=document.createElement('label');const c=document.createElement('input');c.type='checkbox';c.style.cssText='width:20px;height:20px;margin-right:8px';c.onchange=update;l.append(c,'Я угадал!');p.append(answer,l);b.onclick=()=>{p.hidden=!p.hidden;b.textContent=p.hidden?'Показать ответ':'Скрыть ответ';b.setAttribute('aria-expanded',String(!p.hidden))};d.append(b,p);const next=h.nextElementSibling;if(next?.tagName==='P'){next.style.fontSize='2rem';next.after(d)}else h.after(d);states.push({c,p,b})});const reset=document.createElement('button');reset.type='button';reset.textContent='Играть снова';reset.onclick=()=>{states.forEach(({c,p,b})=>{c.checked=false;p.hidden=true;b.textContent='Показать ответ';b.setAttribute('aria-expanded','false')});update();hs[0].scrollIntoView({block:'center'})};panel.append(score,reset);host.append(panel);update()}new MutationObserver(mount).observe(document.body,{childList:true,subtree:true});mount()})();
