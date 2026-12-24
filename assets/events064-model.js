/* Shared event identities, status, filtering, links and browser preferences. */
(() => {
  const app = window.Expo064;
  const organizers = new Map(app.organizers.map(item => [item.id, item]));
  const venues = new Map(app.venues.map(item => [item.id, item]));

  const dateFormatters = new Map();
  const timeFormatters = new Map();
  function formatter(cache, zone, locale, options) {
    if (!cache.has(zone)) cache.set(zone, new Intl.DateTimeFormat(locale, {timeZone:zone,...options}));
    return cache.get(zone);
  }
  const dateResults = new Map();
  function dateInZone(timeZone, now = new Date()) {
    const stamp = Math.floor(now.getTime()/60000);
    const cached = dateResults.get(timeZone);
    if (cached && cached.stamp === stamp) return cached.value;
    const parts = formatter(dateFormatters,timeZone,'en-CA',{year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
    const fields = Object.fromEntries(parts.map(part => [part.type, part.value]));
    const value = `${fields.year}-${fields.month}-${fields.day}`;
    dateResults.set(timeZone,{stamp,value});
    return value;
  }

  function status(event, now = new Date()) {
    if (/^\d{4}-\d{2}$/.test(event.start)) return 'Даты уточняются';
    const override = event.override || event.status;
    if (['Перенесена', 'Отменена'].includes(override)) return override;
    const today = dateInZone(event.timezone || 'Europe/Moscow', now);
    if (today < event.start) return 'Скоро';
    if (today > event.end) return 'Завершена';
    if (today === event.end && event.closingTime) {
      const time = formatter(timeFormatters,event.timezone || 'Europe/Moscow','en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
      if (time >= event.closingTime) return 'Завершена';
    }
    return 'Идёт сейчас';
  }

  // Archive immediately after the known local closing time, or after the last day.
  function isArchived(event, now = new Date()) {
    if (!normalizeDate(event.end)) return false;
    const zone=event.timezone || 'Europe/Moscow';
    const today=dateInZone(zone,now);
    if(event.end<today)return true;
    if(event.end!==today || !/^([01]\d|2[0-3]):[0-5]\d$/.test(event.closingTime||''))return false;
    const time=formatter(timeFormatters,zone,'en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
    return time>=event.closingTime;
  }

  function savedEvents() {
    try {
      const value = JSON.parse(localStorage.getItem(expoKey('expoEventsSaved')) || '[]');
      if (app.favoritesVolatile) return [...app.favoriteMemory];
      app.favoriteMemory = Array.isArray(value) ? value.filter(id => typeof id === 'string') : [];
      return [...app.favoriteMemory];
    } catch (error) {
      return [...(app.favoriteMemory || [])];
    }
  }

  function storeFavorites(ids) {
    app.favoriteMemory = [...ids];
    try {
      localStorage.setItem(expoKey('expoEventsSaved'), JSON.stringify(ids));
      app.favoritesVolatile = false;
      return true;
    } catch (error) {
      app.favoritesVolatile = true;
      return false;
    }
  }

  function homeURL(params = {}) {
    const url = new URL('./', document.baseURI);
    url.hash = new URLSearchParams(params).toString();
    return url.href;
  }

  function calendarURL(filters = {}) {
    return homeURL({ section: 'Афиша', period: 'all', ...filters });
  }

  function normalizeDate(value, fallback = '') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return fallback;
    const parsed = new Date(value + 'T12:00:00Z');
    return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value ? value : fallback;
  }

  function calendarState(params = new URLSearchParams(location.hash.slice(1))) {
    const today = dateInZone('Europe/Moscow');
    const month = params.get('month') || '';
    const state = {
      country: params.get('country') || '', city: params.get('city') || '',
      topic: params.get('topic') || '', venue: params.get('venue') || '',
      organizer: params.get('organizer') || '',
      rec: params.get('rec') === '1' ? '1' : '',
      archive: params.get('archive') === '1' ? '1' : '',
      month: /^\d{4}-(0[1-9]|1[0-2])$/.test(month) && Number(month.slice(0, 4)) >= 1900 && Number(month.slice(0, 4)) <= 2200 ? month : today.slice(0, 7),
      day: normalizeDate(params.get('day')),
      period: ['', 'today', 'week', 'next-week', 'month', 'all'].includes(params.get('period') || '') ? params.get('period') || '' : ''
    };
    if (state.day) state.month = state.day.slice(0, 7);
    return state;
  }

  function range(state, now = new Date()) {
    if (state.period === 'all') return null;
    if (state.day) return [state.day, state.day];
    const today = dateInZone('Europe/Moscow', now);
    const start = new Date(today + 'T12:00:00Z');
    const iso = value => value.toISOString().slice(0, 10);
    if (state.period === 'today') return [today, today];
    if (state.period === 'week' || state.period === 'next-week') {
      start.setUTCDate(start.getUTCDate() - (start.getUTCDay() + 6) % 7);
      if (state.period === 'next-week') start.setUTCDate(start.getUTCDate() + 7);
      const end = new Date(start);
      end.setUTCDate(end.getUTCDate() + 6);
      return [iso(start), iso(end)];
    }
    const [year, month] = state.month.split('-').map(Number);
    return [state.month + '-01', iso(new Date(Date.UTC(year, month, 0, 12)))];
  }

  // A missing value means support has not been verified for this edition.
  function recSupport(event) {
    const support = event.recSupport;
    if (!support || !['announced', 'confirmed'].includes(support.status) ||
        !normalizeDate(support.checkedAt)) return null;
    try {
      if (new URL(support.sourceUrl).protocol !== 'https:') return null;
    } catch (error) { return null; }
    return support;
  }

  function matches(event, state, ignore = '', interval = range(state)) {
    const equals = (key, value) => ignore === key || !state[key] || state[key] === value;
    return equals('country', event.country) && equals('city', event.city) &&
      equals('topic', event.topic) && equals('venue', event.venueId) &&
      (ignore === 'rec' || state.rec !== '1' || !!recSupport(event)) &&
      (ignore === 'organizer' || !state.organizer || (event.organizerIds || []).includes(state.organizer)) &&
      (!interval || (/^\d{4}-\d{2}$/.test(event.start) ? !state.day && !['today','week','next-week'].includes(state.period) && event.start >= interval[0].slice(0,7) && event.start <= interval[1].slice(0,7) : event.start <= interval[1] && event.end >= interval[0]));
  }

  function optionLabel(key, value) {
    if (key === 'organizer') return organizers.get(value)?.name || 'Организатор недоступен';
    if (key === 'venue') return venues.get(value)?.name || 'Площадка недоступна';
    return value;
  }

  function facets(pool, state, key) {
    const scope = { ...state };
    if (key === 'country') Object.assign(scope, { city: '', venue: '' });
    if (key === 'city') scope.venue = '';
    const interval = range(scope);
    const compatible = pool.filter(event => matches(event, scope, key, interval));
    const values = compatible.flatMap(event => key === 'organizer' ? (event.organizerIds || []) : [key === 'venue' ? event.venueId : event[key]]);
    return [...new Set(values.filter(Boolean))].sort((a, b) => optionLabel(key, a).localeCompare(optionLabel(key, b), 'ru'));
  }

  function rememberCalendar(eventId) {
    const params = new URLSearchParams(location.hash.slice(1));
    if (!['Афиша', 'Сохранённое'].includes(params.get('section')) || params.has('q') || params.has('article')) return;
    try {
      sessionStorage.setItem(expoKey('expoCalendarReturn064'), JSON.stringify({
        eventId, hash: location.hash, scroll: window.scrollY, time: Date.now()
      }));
    } catch (error) {
      // Normal links continue working when the browser restricts storage.
    }
  }

  function returnState(eventId) {
    try {
      const item = JSON.parse(sessionStorage.getItem(expoKey('expoCalendarReturn064')) || 'null');
      const params = new URLSearchParams(item?.hash?.slice(1));
      if (item?.eventId === eventId && Date.now() - item.time < 86400000 &&
          ['Афиша', 'Сохранённое'].includes(params.get('section')) &&
          typeof item.scroll === 'number' && item.scroll >= 0) return item;
    } catch (error) {}
    return null;
  }

  function setReturnLink(link, event) {
    const item = returnState(event.id);
    link.href = item ? homeURL(Object.fromEntries(new URLSearchParams(item.hash.slice(1)))) : calendarURL({ month: event.start.slice(0, 7), period: '', archive: isArchived(event) ? '1' : '' });
    link.addEventListener('click', () => {
      if (!item) return;
      try {
        sessionStorage.setItem(expoKey('expoCalendarRestore064'), JSON.stringify(item));
      } catch (error) {}
    });
  }

  function restoreScroll() {
    try {
      const item = JSON.parse(sessionStorage.getItem(expoKey('expoCalendarRestore064')) || 'null');
      if (!item || item.hash !== location.hash) return;
      sessionStorage.removeItem(expoKey('expoCalendarRestore064'));
      requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, item.scroll)));
    } catch (error) {}
  }

  function searchEvents(query, includeArchive = false) {
    const pool = app.events.filter(event => includeArchive || !isArchived(event));
    const normalize = value => String(value || '').toLocaleLowerCase('ru').replace(/ё/g,'е').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
    const translit = value => normalize(value).replace(/[а-я]/g,c=>({а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'shch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'})[c]||c);
    const text=normalize(query);
    if(!text)return [...pool];
    const transliterated=translit(text);
    const words=transliterated.split(/\s+/).filter(Boolean);
    const exactOrganizers=app.organizers.filter(item=>normalize(item.name)===text).map(item=>item.id);
    const distance=(a,b)=>{
      if(Math.abs(a.length-b.length)>1)return 2;
      if(a===b)return 0;
      if(a.length===b.length){
        const diff=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i])diff.push(i);
        return diff.length===1||diff.length===2&&diff[1]===diff[0]+1&&a[diff[0]]===b[diff[1]]&&a[diff[1]]===b[diff[0]]?1:2;
      }
      if(a.length>b.length)[a,b]=[b,a];
      let i=0;while(i<a.length&&a[i]===b[i])i++;
      return a.slice(i)===b.slice(i+1)?1:2;
    };
    const ranked=pool.map(event=>{
      const title=translit(event.title);
      const names=(event.organizerIds||[]).map(id=>organizers.get(id)?.name||'');
      const fields=translit([event.title,event.city,event.country,event.venue,event.topic,...names,recSupport(event)?'РЭЦ Российский экспортный центр Сделано в России':''].join(' '));
      const desc=translit([event.desc,event.summary].join(' '));
      const tokens=fields.split(/\s+/);
      const titleTokens=new Set(title.split(/\s+/));
      let score=0;
      for(const w of words){
        if(titleTokens.has(w))score+=20;
        else if(title.includes(w))score+=12;
        else if(fields.includes(w))score+=6;
        else if(desc.includes(w))score+=2;
        else if(w.length>=5&&tokens.some(t=>distance(w,t)<=1))score+=1;
        else return null;
      }
      if(title===transliterated)score+=100;
      else if(title.includes(transliterated))score+=30;
      if(exactOrganizers.some(id=>(event.organizerIds||[]).includes(id)))score+=80;
      return {event,score};
    }).filter(Boolean);
    return ranked.sort((a,b)=>b.score-a.score||a.event.start.localeCompare(b.event.start)||a.event.title.localeCompare(b.event.title,'ru')).map(x=>x.event);
  }

  function readableDate(value) {
    return new Date(value + 'T12:00:00Z').toLocaleDateString('ru-RU', {
      day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
    });
  }

  function dateRange(start, end) {
    if (/^\d{4}-\d{2}$/.test(start)) return new Date(start+'-01T12:00:00Z').toLocaleDateString('ru-RU',{month:'long',year:'numeric',timeZone:'UTC'})+' · даты уточняются';
    if (start === end) return readableDate(start);
    if (start.slice(0, 7) === end.slice(0, 7)) return Number(start.slice(8)) + '–' + readableDate(end);
    return readableDate(start) + ' — ' + readableDate(end);
  }

  function heart(button, selected) {
    button.innerHTML = expoHeart(selected);
    button.classList.add('heart052');
    button.setAttribute('aria-pressed', String(selected));
    button.setAttribute('aria-label', selected ? 'Убрать из избранного' : 'В избранное');
  }

  Object.assign(app, {
    dateRange, heart, searchEvents, recSupport, isArchived,
    dateInZone, status, savedEvents, storeFavorites, homeURL, calendarURL,
    calendarState, range, matches, facets, optionLabel, rememberCalendar,
    setReturnLink, restoreScroll, readableDate,
    organizer: id => organizers.get(id), venue: id => venues.get(id)
  });
})();
