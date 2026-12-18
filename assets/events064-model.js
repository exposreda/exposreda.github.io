/* Shared event identities, status, filtering, links and browser preferences. */
(() => {
  const app = window.Expo064;
  const organizers = new Map(app.organizers.map(item => [item.id, item]));
  const venues = new Map(app.venues.map(item => [item.id, item]));

  function dateInZone(timeZone, now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(now);
    const fields = Object.fromEntries(parts.map(part => [part.type, part.value]));
    return `${fields.year}-${fields.month}-${fields.day}`;
  }

  function status(event, now = new Date()) {
    if (/^\d{4}-\d{2}$/.test(event.start)) return 'Даты уточняются';
    const override = event.override || event.status;
    if (['Перенесена', 'Отменена'].includes(override)) return override;
    const today = dateInZone(event.timezone || 'Europe/Moscow', now);
    if (today < event.start) return 'Скоро';
    if (today > event.end) return 'Завершена';
    if (today === event.end && event.closingTime) {
      const time = new Intl.DateTimeFormat('en-GB', {
        timeZone: event.timezone || 'Europe/Moscow', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      }).format(now);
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
    const time=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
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

  function matches(event, state, ignore = '') {
    const equals = (key, value) => ignore === key || !state[key] || state[key] === value;
    const interval = range(state);
    return equals('country', event.country) && equals('city', event.city) &&
      equals('topic', event.topic) && equals('venue', event.venueId) &&
      (ignore === 'rec' || state.rec !== '1' || !!recSupport(event)) &&
      (ignore === 'organizer' || !state.organizer || event.organizerIds.includes(state.organizer)) &&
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
    const compatible = pool.filter(event => matches(event, scope, key));
    const values = compatible.flatMap(event => key === 'organizer' ? event.organizerIds : [key === 'venue' ? event.venueId : event[key]]);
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
    const normalize = value => String(value).toLocaleLowerCase('ru').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    const text = normalize(query);
    if (!text) return [...pool];
    const exactOrganizers = app.organizers.filter(item => normalize(item.name) === text).map(item => item.id);
    if (exactOrganizers.length) return pool.filter(event => event.organizerIds.some(id => exactOrganizers.includes(id)));
    const words = text.split(/\s+/);
    return pool.filter(event => {
      const content = normalize([event.title, event.city, event.country, event.venue, event.topic,
        event.desc, recSupport(event) ? 'РЭЦ Российский экспортный центр Сделано в России' : '', ...event.organizerIds.map(id => organizers.get(id)?.name || '')].join(' '));
      return words.every(word => content.includes(word));
    });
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
