const expoHeart=(on)=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="${on?'currentColor':'none'}" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/></svg>`;
const expoDate=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function expoStatus(e){let t=expoDate(new Date());return ['Перенесена','Отменена'].includes(e.status)?e.status:e.end<t?'Завершена':e.start>t?'Скоро':'Идёт сейчас'}
function expoBadge(e){let s=document.createElement('span');s.className='status052';s.dataset.status=expoStatus(e);s.textContent=expoStatus(e);return s}
