/* Stable rubric positions, independent of article volume and device width. */
function selectHome06811(items, now=Date.now()) {
 const rows=items.filter(x=>x&&x.status==='published'&&['article','news'].includes(x.kind)&&Number.isFinite(Date.parse(x.publishedAt))&&Date.parse(x.publishedAt)<=now)
  .slice().sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt)||b.id-a.id);
 return {news:rows.find(x=>x.rubric==='Новости EXPO'&&x.kind==='news')||null,
  slots:window.ExpoHomeConfig06811.map(slot=>({...slot,item:rows.find(x=>slot.aliases.includes(x.rubric))||null}))};
}
window.ExpoHome06811={select:selectHome06811,rubrics:window.ExpoHomeConfig06811};
/* UI */
(() => {
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
 function articleLink(item,cls,text){const a=el('a',cls,text);a.href='articles/'+(item.slug||item.id)+'/';a.addEventListener('click',e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();openArticle(item.id);});return a;}
 function favorite(item){const b=el('button','home-heart06811');b.type='button';heart052(b,saved.includes(item.id));b.setAttribute('aria-label',(saved.includes(item.id)?'Убрать из избранного: ':'В избранное: ')+item.title);b.addEventListener('click',()=>{saved=saved.includes(item.id)?saved.filter(id=>id!==item.id):[...saved,item.id];put51('expoSaved',JSON.stringify(saved));render();});return b;}
 function cover(item,eager=false){const img=el('img','rubric-cover06811');img.src=item.cover;img.alt='Обложка: '+item.title;img.width=1920;img.height=1080;img.loading=eager?'eager':'lazy';if(eager)img.fetchPriority='high';return img;}
 function rubricLink(name){const a=el('a','rubric-name06811',name);a.href='./#'+new URLSearchParams({section:'Материалы',rubric:name});a.addEventListener('click',e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();go({section:'Материалы',rubric:name});window.scrollTo(0,0);});return a;}
 function renderNews(news){const hero=$('hero');hero.replaceChildren();hero.classList.remove('hidden');const box=el('div','news-feature06811');box.dataset.rubric='Новости EXPO';
  if(news){box.dataset.articleId=news.id;const picture=articleLink(news,'news-picture06811');picture.setAttribute('aria-label',news.title);picture.append(cover(news,true));const copy=el('div','news-copy06811');copy.append(rubricLink('Новости EXPO'));const h=el('h1');h.append(articleLink(news,'',news.title));copy.append(h);const d=date055(news);if(d)copy.append(el('p','muted news-date06811',d));copy.append(el('p','news-summary06811',news.summary));const actions=el('div','news-actions06811');actions.append(articleLink(news,'home-read06811','Читать новость'),favorite(news));copy.append(actions);box.append(picture,copy);
  }else{const copy=el('div','news-copy06811');copy.append(el('p','rubric-name06811','Новости EXPO'),el('h1','','Готовим первую новость'),el('p','muted','Публикация этой рубрики появится здесь после редакционной проверки.'));box.append(copy);}
  hero.append(box);
  const recent=published055().filter(x=>x.status==='published'&&x.kind==='news'&&x.rubric==='Новости EXPO'&&x.id!==news?.id).slice(0,8);
  const featured=recent.slice(0,3);
  if(featured.length){const grid=el('section','news-secondary06811');grid.setAttribute('aria-label','Другие свежие новости');for(const item of featured){const a=articleLink(item,'news-secondary-card06811');a.append(cover(item));const copy=el('div','news-secondary-copy06811');copy.append(el('span','news-secondary-date06811',date055(item)),el('h2','news-secondary-title06811',item.title));a.append(copy);grid.append(a);}hero.append(grid);}
  const older=recent.slice(3);
  if(older.length||featured.length){const list=el('section','news-lines06811');list.setAttribute('aria-label','Последние новости');for(const item of older){const a=articleLink(item,'news-line06811');const d=el('time','news-line-date06811',new Date(item.publishedAt).toLocaleDateString('ru-RU',{day:'numeric',month:'short',timeZone:'Europe/Moscow'}));d.dateTime=item.publishedAt;a.append(d,el('span','news-line-title06811',item.title),el('span','news-line-arrow06811','›'));list.append(a);}const all=rubricLink('Новости EXPO');all.textContent='Все новости →';all.classList.add('news-lines-all06811');list.append(all);hero.append(list);}

 }
 function renderSlot(slot){const card=el('article','rubric-card06811');card.dataset.rubric=slot.name;
  if(slot.item){const item=slot.item;card.dataset.articleId=item.id;const picture=articleLink(item,'rubric-picture06811');picture.setAttribute('aria-label',item.title);picture.append(cover(item));const meta=el('div','rubric-meta06811');meta.append(rubricLink(slot.name),favorite(item));const h=el('h3','rubric-title06811');h.append(articleLink(item,'',item.title));card.append(picture,meta,h);
  }else{card.classList.add('rubric-empty06811');const art=el('div','rubric-placeholder06811');art.setAttribute('aria-hidden','true');art.append(el('span'));card.append(art,el('p','rubric-name06811',slot.name),el('h3','rubric-title06811','Готовим первый материал'));}
  return card;
 }
 const previous=render;render=function(){previous();const params=new URLSearchParams(location.hash.slice(1));const page=Number(params.get('page')||1);const home=!cat&&!$('search').value.trim()&&(!Number.isFinite(page)||page<=1);
  document.body.classList.toggle('home-rubrics06811',home);$('cards').classList.toggle('rubric-grid06811',home);document.querySelectorAll('.home-more06811,.expik-holiday-home').forEach(n=>n.remove());
  if(!home){if(cat==='Материалы'&&rubric){const h=$('sectionIntro').querySelector('h1');if(h)h.textContent=rubric;const p=$('sectionIntro').querySelector('p');if(p)p.textContent='Все публикации рубрики «'+rubric+'».';}return;}
  document.body.classList.remove('material-continuation0686');document.querySelectorAll('#feed > .pager51').forEach(n=>n.remove());const chosen=selectHome06811(published055());renderNews(chosen.news);$('heading').textContent='Последнее в рубриках';$('heading').classList.remove('hidden');const cards=$('cards');cards.replaceChildren(...chosen.slots.map(renderSlot));const games=published055().filter(x=>x.rubric==='EXPO-каникулы'&&x.status==='published'&&Date.parse(x.publishedAt)<=Date.now()).slice().sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt)).slice(0,3);if(games.length){const block=el('section','expik-holiday-home');const heading=el('h2','','EXPO-каникулы с Экспиком');const grid=el('div','rubric-grid06811');games.forEach(item=>grid.append(renderSlot({name:'EXPO-каникулы',item})));block.append(heading,grid);$('heading').before(block);}
  const more=el('nav','home-more06811');more.setAttribute('aria-label','Архив материалов');const a=el('a','','Все материалы');a.href='./#'+new URLSearchParams({section:'Материалы'});a.addEventListener('click',e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();filter('Материалы');});more.append(a);cards.after(more);
 };
 const previousArticle=showArticle;showArticle=function(id){document.querySelectorAll('.expik-holiday-home').forEach(n=>n.remove());document.body.classList.remove('home-rubrics06811');$('cards').classList.remove('rubric-grid06811');previousArticle(id);};
 route();
})();
