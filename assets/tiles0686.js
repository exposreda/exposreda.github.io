/* First home view: one feature + nine desktop cards. Later views are a tile archive. */
(() => {
 const previous=render;
 render=function(){
  previous();const q=$('search').value.trim(),home=!cat&&!q,catalog=cat==='Материалы'&&!q,continuation=home&&page052>0;
  document.body.classList.toggle('material-tiles0686',home||catalog);
  document.body.classList.toggle('material-continuation0686',continuation);
  if(continuation){$('hero').classList.add('hidden');document.querySelectorAll('.welcome055,.afisha055').forEach(x=>x.remove());$('heading').textContent='Материалы';}
 };
 const article=showArticle;
 showArticle=function(id){article(id);document.body.classList.remove('material-tiles0686','material-continuation0686')};
 route();
})();
