/* One contextual Expik per view. Does not change a reader's saved preference. */
(() => {
 const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 const enabled=()=>pref51('expoDog','smart')!=='off';
 const href=params=>'./#'+new URLSearchParams(params);
 const calendar=['Календарь выставок',{section:'Афиша'}], materials=['Все материалы',{section:'Материалы'}], dictionary=['EXPO-словарь',{section:'Пропуск',tool:'dictionary'}];
 function helper(title,copy,links,laptop=false){
  const box=make('aside','expik06815');box.setAttribute('aria-label','Подсказка Экспика');
  const img=make('img');const pose=typeof laptop==='string'?laptop:(laptop?'laptop':'hello');box.dataset.pose=pose;img.src=(['search','build','heart'].includes(pose)?'assets/expik06818/':'assets/expik/')+pose+'.webp?v=06818expik1';img.alt='Экспик';img.width=180;img.height=180;img.loading='lazy';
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
  else if(cat==='Афиша'){title='Выбираем выставку';copy='Сначала выбери месяц, затем город или площадку. Перед поездкой проверь условия посещения у организатора.';links=[];laptop='search';}
  else if(cat==='Пропуск'){title='Готовимся к участию';copy='Словарь уже работает. Калькулятор, чек-листы и шаблоны пока готовим — их статус указан во вкладках.';links=[dictionary];laptop='build';if(new URLSearchParams(location.hash.slice(1)).get('tool')==='dictionary'){title='Термин понятнее с примером';copy='Открой термин и посмотри пример применения. Затем проверь, что он означает в документах твоей выставки.';links=[];laptop='search';}}
  else if(cat==='О проекте'){title='На стороне читателя';copy='Подсказки можно отключить в меню. Поиск и мои рекомендации нельзя купить — это часть принципов ЭКСПОСРЕДЫ.';links=[];laptop='hello';}
  else if(cat==='Сохранённое'){title='Сохраним важное';copy='Сердечком отмечай выставки и материалы. Перед поездкой вернись к карточке и проверь актуальные условия.';links=[calendar];laptop='heart';}
  else if(cat==='Выставки'){title='Выставка начинается с задачи';copy='Выбирай событие по нужной аудитории и цели участия. Даты и организаторы собраны в афише.';links=[calendar];laptop='build';}
  else if(cat==='Люди'){title='За стендом — команда';copy='Обрати внимание, кто принимает решения, кто проводит показ и кто продолжает разговор после выставки.';links=[['Роли команды',{article:27}]];laptop='heart';}
  else if(cat==='Идеи'){title='Примерим идею к задаче';copy='Красивое решение полезно, когда помогает посетителю понять продукт, посмотреть его и начать разговор.';links=[['Проверить стенд с прохода',{article:13}]];laptop='laptop';}
  else if(cat==='Опыт'){title='Одна проверка лучше списка намерений';copy='Выбери рекомендацию из материала, назначь ответственного и проверь её до открытия выставки.';links=[['План первой выставки',{article:47}]];laptop='build';}
  else if(cat==='Материалы'){title='Найдём подходящий разбор';copy='Выбери рубрику по задаче: подготовка, команда, устройство стенда или оценка результата.';links=[dictionary];laptop='laptop';}
  const block=helper(title,copy,links,laptop);
  const page=Number(new URLSearchParams(location.hash.slice(1)).get('page')||1);
  const home=!cat&&!$('search').value.trim()&&(!Number.isFinite(page)||page<=1);
  if(home){block.classList.add('expik-home06817');block.querySelector('img').loading='eager';$('hero').before(block);}else root.append(block);
  metadata();
 }
 function article(){cleanup();if(!enabled())return;const related=document.querySelector('#article .related');if(!related)return;if(!related.querySelector('h2'))related.prepend(make('h2','','Тебе может пригодиться'));
  const item=typeof item055==='function'?item055(currentArticle):null;
  const tips={
   47:['Проверь свой план','У каждой задачи нужны срок и ответственный. Даты заявок возьми из документов конкретной выставки.','build',['Что спросить у организатора',{article:35}]],
   48:['Сверь картинку со сметой','Найди в перечне каждую показанную деталь. Если исполнитель или количество не названы, отметь вопрос для уточнения.','build',['Как сравнить предложения',{article:18}]],
   49:['Попробуй на репетиции','Сыграйте короткий разговор: один коллега спешит, другой ищет решение. Подходит ли им одна презентация?','hello',['Демонстрация за две минуты',{article:8}]],
   50:['Проверь одну тестовую запись','Принимающий менеджер должен увидеть задачу, обещанное действие и срок. Проверь также резерв без интернета.','search',['Передача договорённостей',{article:9}]],
   51:['Не потеряй основание процента','Рядом с долей запиши, что делишь на что и на какую дату. Запрос, отправленный расчёт и продажа — разные результаты.','laptop',['Посетители и посещения',{article:43}]]
  };
  const rubric=item?.rubric||'';
  const defaults=rubric.includes('История')?['Смотри на дату и контекст','Отделяй архивный снимок от реконструкции. Сравни, какую задачу решал выставочный объект в своё время.','search']:
   rubric.includes('цифрах')?['Сравниваем одинаковое','Проверь единицу измерения, период и источник. Разные правила подсчёта могут изменить смысл сравнения.','laptop']:
   rubric.includes('Люди')||rubric.includes('Профессии')?['Кто продолжит работу?','Запиши, за что отвечает специалист и кому он передаёт результат. Так роль становится понятнее.','heart']:
   rubric.includes('будущего')?['Технология должна помогать','Определи задачу, условия работы и способ проверить результат до закупки оборудования.','laptop']:
   rubric.includes('Архитектура')||rubric.includes('Стенд')||rubric.includes('кулисами')?['Проверь путь посетителя','Понятно ли, куда подойти, что посмотреть и где поговорить? Пройди этот маршрут глазами гостя.','build']:
   ['Перенеси совет в свой проект','Выбери одну проверку из материала и назначь ответственного. Условия и сроки сверяй с документами своего мероприятия.','build'];
  const tip=tips[currentArticle]||defaults;related.append(helper(tip[0],tip[1],tip[3]?[tip[3]]:[],tip[2]));
 }
 function staticHelp(){const main=document.querySelector('main');if(!main||!enabled())return;let title='Перед поездкой',copy='Проверь дату, площадку и условия посещения. Регистрация и доступ могут зависеть от правил конкретного мероприятия.',pose='build',links=[['План подготовки',{article:47}]];
  const app=window.Expo064,event=app?.events.find(e=>e.id===document.body.dataset.eventId);
  if(event){const status=app.status(event);title=event.title;copy='Для '+app.dateRange(event.start,event.end)+' проверь условия посещения и регистрации у организатора.';if(['Завершена','Отменена','Перенесена'].includes(status)){title='Проверь актуальный выпуск';copy='Статус этой выставки: '+status.toLowerCase()+'. В афише можно выбрать другое событие и уточнить его даты.';links=[calendar];pose='search';}}
  else if(document.body.dataset.organizerId){title='У одного организатора — разные проекты';copy='Сравни тематику, аудиторию и даты конкретных выставок. Само имя организатора не заменяет проверку нужного выпуска.';links=[calendar];pose='search';}
  else{title='Наш принцип — полезность';copy='Я подсказываю по теме страницы и не перекрываю чтение. Отключить подсказки можно в меню основного сайта.';pose='hello';links=[];}
  main.append(helper(title,copy,links,pose));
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
