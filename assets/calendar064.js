/* Calendar rendering keeps the existing feed and favorite entry points. */
(() => {
  const app = window.Expo064;
  expoStatus = app.status;
  const filterLabels = [
    ['country', 'Страна'], ['city', 'Город'], ['topic', 'Тематика'],
    ['venue', 'Площадка'], ['organizer', 'Организатор']
  ];

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function updateState(state, changes, personal) {
    const next = { ...state, ...changes };
    const params = { section: personal ? 'Сохранённое' : 'Афиша' };
    for (const [key, value] of Object.entries(next)) if (value) params[key] = value;
    go(params);
  }

  app.eventCard = function(event) {
    const row = element('article', '', 'event event-banner');
    row.dataset.eventId = event.id;
    const imageLink = element('a');
    imageLink.href = `exhibitions/${event.id}/`;
    imageLink.addEventListener('click', () => app.rememberCalendar(event.id));
    const image = element('img');
    const original = event.cover;
    const thumbnailPath = String(original || '').replace(/^.*?(assets\/events\/[^?#]+).*$/, '$1');
    const thumbnail = thumbnailPath !== original && !thumbnailPath.startsWith('assets/events/') ? original : thumbnailPath.replace('assets/events/', 'assets/thumbs/events/');
    image.addEventListener('error', () => { if (image.getAttribute('src') !== original) image.src = original; }, {once:true});
    image.decoding = 'async';
    image.alt = 'Редакционная афиша ' + event.title;
    image.width = 96;
    image.height = 96;
    image.loading = 'lazy';
    image.src = thumbnailPath.startsWith('assets/events/') ? new URL(thumbnail, new URL('/', location.href)).href : original;
    imageLink.append(image);
    const copy = element('div');
    const title = element('a', event.title, 'event-title');
    title.href = imageLink.getAttribute('href');
    title.addEventListener('click', () => app.rememberCalendar(event.id));
    const meta = element('p', app.dateRange(event.start, event.end) + ' · ' + event.city);
    const venue = element('a', event.venue, 'venue064');
    venue.href = app.calendarURL({ venue: event.venueId, month: event.start.slice(0, 7), archive: app.isArchived(event) ? '1' : '' });
    const venueLine = element('p');
    venueLine.append(venue);
    const button = element('button');
    button.type = 'button';
    const selected = app.savedEvents().includes(event.id);
    app.heart(button, selected);
    button.dataset.favorite = event.id;
    button.setAttribute('aria-label', (selected ? 'Убрать из избранного — ' : 'В избранное — ') + event.title);
    button.addEventListener('click', () => {
      const ids = app.savedEvents();
      const next = ids.includes(event.id) ? ids.filter(id => id !== event.id) : [...ids, event.id];
      if (typeof eventSaved !== 'undefined') eventSaved = next;
      const persisted = app.storeFavorites(next);
      if (typeof render === 'function') render();
      else app.refreshFavorites?.();
      if (!persisted) {
        const notice = element('p', 'Браузер ограничил сохранение избранного. Выбор доступен в текущем просмотре.', 'muted');
        document.querySelector('.calendar-view')?.append(notice);
      }
    });
    copy.append(expoBadge(event));
    const kind = ({exhibition:'Выставка',forum:'Форум',conference:'Конференция',congress:'Конгресс'})[event.eventType || 'exhibition'];
    if(kind) copy.append(element('p',kind,'muted'));
    if (app.recSupport(event)) {
      const support = element('a', 'При поддержке РЭЦ', 'rec-badge064');
      support.href = imageLink.getAttribute('href') + '#rec-support';
      support.addEventListener('click', () => app.rememberCalendar(event.id));
      copy.append(support);
    }
    copy.append(title, meta, venueLine, button);
    row.append(imageLink, copy);
    return row;
  };

  app.renderCalendar = function(personal = false) {
    const geoOptions = [['','Все'],['ru','Россия'],['europe','Европа'],['asia','Азия'],['america','Америка'],['other','Другие']];
    const geoNames = Object.fromEntries(geoOptions);
    const geoRegion = country => {
      const key = String(country || '').trim().toLowerCase();
      if (!key) return '';
      if (['россия','рф','russia','russian federation'].includes(key)) return 'ru';
      const groups = {
        europe: 'австрия|албания|андорра|беларусь|белоруссия|бельгия|болгария|босния и герцеговина|великобритания|венгрия|германия|греция|дания|ирландия|исландия|испания|италия|косово|латвия|литва|лихтенштейн|люксембург|мальта|молдавия|молдова|монако|нидерланды|норвегия|польша|португалия|румыния|сан-марино|северная македония|сербия|словакия|словения|украина|финляндия|франция|хорватия|черногория|чехия|швейцария|швеция|эстония|ватикан|соединенное королевство|соединённое королевство',
        asia: 'азербайджан|армения|афганистан|бангладеш|бахрейн|бруней|бутан|вьетнам|грузия|израиль|индия|индонезия|иордания|ирак|иран|йемен|казахстан|камбоджа|катар|кипр|киргизия|кыргызстан|китай|кнр|кувейт|лаос|ливан|малайзия|мальдивы|монголия|мьянма|непал|оаэ|объединённые арабские эмираты|объединенные арабские эмираты|оман|пакистан|палестина|саудовская аравия|северная корея|сингапур|сирия|таджикистан|таиланд|тайвань|тимор-лесте|туркменистан|турция|узбекистан|филиппины|шри-ланка|южная корея|республика корея|япония|гонконг|макао',
        america: 'антигуа и барбуда|аргентина|багамы|барбадос|белиз|боливия|бразилия|венесуэла|гаити|гайана|гватемала|гондурас|гренада|доминика|доминиканская республика|канада|колумбия|коста-рика|куба|мексика|никарагуа|панама|парагвай|перу|сальвадор|сент-китс и невис|сент-люсия|сент-винсент и гренадины|суринам|сша|соединенные штаты америки|соединённые штаты америки|тринидад и тобаго|уругвай|чили|эквадор|ямайка|пуэрто-рико'
      };
      return Object.keys(groups).find(region => groups[region].split('|').includes(key)) || 'other';
    };
    let state = app.calendarState();
    const params = new URLSearchParams(location.hash.slice(1));
    state.eventType = ['exhibition','forum','conference','congress'].includes(params.get('eventType')) ? params.get('eventType') : '';
    state.admission = ['free','paid','unknown'].includes(params.get('admission')) ? params.get('admission') : '';
    state.region = ([...geoOptions.map(([value])=>value),'world']).includes(params.get('region')) ? params.get('region') : '';
    state.view = params.get('view') === 'list' ? 'list' : '';
    const stateKey = personal ? 'personal' : 'public';
    const hasExplicitState = ['country', 'city', 'topic', 'venue', 'organizer', 'rec', 'admission', 'month', 'day', 'period', 'archive', 'eventType', 'region', 'view'].some(key => params.has(key));
    // Persist only stable facets, not expired calendar dates.
    const memoryKey = 'expoCalendarFacets1:' + stateKey;
    const facetKeys = ['country','city','topic','venue','organizer','rec','admission','region','view'];
    app.calendarMemory ||= {};
    if (!hasExplicitState && !app.calendarMemory[stateKey]) {
      try {
        const stored = JSON.parse(localStorage.getItem(memoryKey) || '{}');
        for (const key of facetKeys) if (typeof stored?.[key] === 'string') state[key] = stored[key];
      } catch (error) {}
    }
    if (!hasExplicitState && app.calendarMemory[stateKey]) {
      state = { ...app.calendarMemory[stateKey] };
      if (!personal) Object.assign(state, { eventType:'', archive:'', day:'', period:'all', month:app.dateInZone('Europe/Moscow').slice(0,7) });
      const restored = { section: personal ? 'Сохранённое' : 'Афиша' };
      for (const [key, value] of Object.entries(state)) if (value) restored[key] = value;
      try {
        history.replaceState(null, '', app.homeURL(restored));
      } catch (error) {}
    }
    else if (personal && !['period', 'month', 'day'].some(key => params.has(key))) state.period = 'all';
    if (!personal && !hasExplicitState) state.period = 'all';
    if (personal) state.archive = '';
    app.calendarMemory[stateKey] = { ...state };
    try {
      localStorage.setItem(memoryKey, JSON.stringify(Object.fromEntries(facetKeys.map(key => [key, state[key] || '']))));
    } catch (error) {}
    const ids = app.savedEvents();
    // The existing application keeps favorite state in memory as well.
    eventSaved = ids;
    const admissionKind = event => {
      const a=event.visitorAdmission;
      return a && typeof a.text==='string' && a.text.trim() && typeof a.source==='string' && /^https?:\/\//i.test(a.source) && ['free','paid'].includes(a.kind) ? a.kind : 'unknown';
    };
    const regionMatches = event => !state.region || (state.region === 'world' ? !!geoRegion(event.country) && geoRegion(event.country) !== 'ru' : geoRegion(event.country) === state.region);
    const eligible = app.events.filter(event => regionMatches(event) && (!state.admission || admissionKind(event) === state.admission));
    const renderNow = new Date();
    const archived = new Map(eligible.map(event => [event, app.isArchived(event, renderNow)]));
    const savedSet = new Set(ids);
    const pool = eligible.filter(event => (personal ? savedSet.has(event.id) : archived.get(event) === (state.archive === '1')) && (personal || state.archive === '1' || !state.eventType || (event.eventType || 'exhibition') === state.eventType));
    const categoryTotals = new Map();
    const matched = new Set();
    for (const event of eligible) {
      if (!app.matches(event, state)) continue;
      matched.add(event);
      if (personal) continue;
      const archive = archived.get(event) ? '1' : '';
      const type = event.eventType || 'exhibition';
      for (const key of [archive + ':', archive + ':' + type]) categoryTotals.set(key, (categoryTotals.get(key) || 0) + 1);
    }
    const categoryCount = (archive, type='') => categoryTotals.get(archive + ':' + type) || 0;
    const root = element('section', '', 'calendar-view calendar064');
    root.append(element('h2', personal ? 'Мои мероприятия' : state.archive === '1' ? 'Архив мероприятий' : 'Афиша'));
    if (!personal) {
      const tabs = element('div', '', 'archive-switch064');
      tabs.setAttribute('role', 'group');
      tabs.setAttribute('aria-label', 'Афиша и архив');
      for (const [archive, label] of [['', 'Афиша'], ['1', 'Архив мероприятий']]) {
        const button = element('button', label + ' · ' + categoryCount(archive));
        button.type = 'button';
        const active = state.archive === archive && (archive === '1' || !state.eventType);
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
        button.addEventListener('click', () => {
          const today = app.dateInZone('Europe/Moscow');
          updateState(state, { archive, eventType:'' }, false);
        });
        tabs.append(button);
        if (!archive) {
          const types = element('div', '', 'event-types064');
          types.style.display = 'contents';
          for (const [eventType, name] of [['exhibition','Выставки'],['forum','Форумы'],['conference','Конференции'],['congress','Конгрессы']]) {
            const typeButton = element('button', name + ' · ' + categoryCount('',eventType));
            typeButton.type = 'button';
            typeButton.classList.toggle('active', state.archive !== '1' && state.eventType === eventType);
            typeButton.setAttribute('aria-pressed', String(state.archive !== '1' && state.eventType === eventType));
            typeButton.addEventListener('click', () => updateState(state, {eventType, archive:''}, false));
            types.append(typeButton);
          }
          tabs.classList.add('event-navigation064');
          tabs.append(types);
        }
      }
      if (!document.getElementById('event-navigation-style064')) {
        const style = element('style');
        style.id = 'event-navigation-style064';
        style.textContent = '.archive-switch064.event-navigation064{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px!important;width:100%;margin:12px 0!important;box-sizing:border-box}.event-navigation064 button{width:100%!important;min-width:0!important;max-width:none!important;margin:0!important;min-height:44px;white-space:normal;box-sizing:border-box;padding:8px 4px!important;line-height:1.2}@media(max-width:600px){.archive-switch064.event-navigation064{grid-template-columns:repeat(2,minmax(0,1fr))}}';
        document.head.append(style);
      }
      root.append(tabs);
      if (state.archive === '1') root.append(element('p', 'Здесь завершившиеся мероприятия: после указанного времени закрытия, а если оно неизвестно — после последнего дня. Избранное сохраняется.', 'muted'));
    }

    const bar = (label, options, selected, change) => {
      const row=element('div','','calendar-toggle-ux2');
      row.setAttribute('role','group');row.setAttribute('aria-label',label);
      row.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin:8px 0';
      for(const [value,name] of options){
        const b=element('button',name);b.type='button';b.style.cssText='flex:1;min-width:0;min-height:44px;padding:6px 8px';
        b.classList.toggle('active',value===selected);b.setAttribute('aria-pressed',String(value===selected));
        b.addEventListener('click',()=>change(value));row.append(b);
      }return row;
    };
    const geoTotals = new Map(geoOptions.map(([value]) => [value, 0]));
    const geoState = { ...state, region:'', country:'', city:'', venue:'' };
    for (const event of app.events) {
      if (state.admission && admissionKind(event) !== state.admission) continue;
      if (personal ? !savedSet.has(event.id) : app.isArchived(event, renderNow) !== (state.archive === '1')) continue;
      if (!personal && state.archive !== '1' && state.eventType && (event.eventType || 'exhibition') !== state.eventType) continue;
      if (!app.matches(event, geoState)) continue;
      geoTotals.set('', geoTotals.get('') + 1);
      const region = geoRegion(event.country);
      if (region) geoTotals.set(region, (geoTotals.get(region) || 0) + 1);
    }
    const geoOptionsWithCounts = geoOptions.map(([value, name]) => [value, name + ' · ' + geoTotals.get(value)]);
    const geoBar = bar('География',geoOptionsWithCounts,state.region,value=>updateState(state,{region:value,country:'',city:'',venue:''},personal));
    geoBar.classList.add('geo-filter064');
    if (!document.getElementById('geo-filter-style064')) {
      const style = element('style');
      style.id = 'geo-filter-style064';
      style.textContent = '.calendar-toggle-ux2.geo-filter064{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}.geo-filter064 button{width:100%;white-space:normal;overflow-wrap:anywhere;box-sizing:border-box}@media(max-width:600px){.calendar-toggle-ux2.geo-filter064{grid-template-columns:repeat(3,minmax(0,1fr))}}';
      document.head.append(style);
    }
    root.append(geoBar);
    root.append(bar('Режим просмотра',[['list','Список'],['','Календарь']],state.view,value=>updateState(state,{view:value},personal)));
    const chipValues = filterLabels.map(([key,label])=>[key,state[key]?label+': '+app.optionLabel(key,state[key]):'']);
    chipValues.push(['rec',state.rec?'Поддержка РЭЦ':''],['admission',({free:'Бесплатные',paid:'Платные',unknown:'Стоимость не указана'})[state.admission]||''],['region',({...geoNames,world:'Мир'})[state.region]||'']);
    const activeChips=chipValues.filter(([,label])=>label);
    root.dataset.activeFilters=String(activeChips.length);
    if(activeChips.length){
      const chips=element('div','','calendar-chips-ux2');chips.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin:8px 0';
      for(const [key,label] of activeChips){
        const b=element('button',label+' ×');b.type='button';b.setAttribute('aria-label','Убрать фильтр: '+label);b.style.cssText='min-height:44px;max-width:100%;white-space:normal;overflow-wrap:anywhere';
        b.addEventListener('click',()=>{const changes={[key]:''};if(key==='country'||key==='region')Object.assign(changes,{city:'',venue:''});if(key==='city')changes.venue='';updateState(state,changes,personal)});chips.append(b);
      }root.append(chips);
    }
    const tools = element('div', '', 'calendar-tools');
    for (const [key, label] of filterLabels) {
      const field = element('label', label);
      const select = element('select');
      select.name = key;
      select.setAttribute('aria-label', label);
      select.add(new Option('Все', ''));
      const options = app.facets(pool, state, key);
      for (const value of options) select.add(new Option(app.optionLabel(key, value), value));
      if (state[key] && !options.includes(state[key])) {
        select.add(new Option(app.optionLabel(key, state[key]) + ' · нет событий в периоде', state[key]));
      }
      select.value = state[key];
      select.addEventListener('change', () => {
        const changes = { [key]: select.value };
        if (key === 'country') Object.assign(changes, { city: '', venue: '' });
        if (key === 'city') changes.venue = '';
        updateState(state, changes, personal);
      });
      field.append(select);
      tools.append(field);
    }
    const admissionField=element('label','Стоимость посещения');
    const admissionSelect=element('select');
    admissionSelect.name='admission';
    admissionSelect.setAttribute('aria-label','Стоимость посещения');
    for(const [value,label] of [['','Все'],['free','Бесплатные'],['paid','Платные'],['unknown','Стоимость не указана']]) admissionSelect.add(new Option(label,value));
    admissionSelect.value=state.admission||'';
    admissionSelect.addEventListener('change',()=>updateState(state,{admission:admissionSelect.value},personal));
    admissionField.append(admissionSelect);tools.append(admissionField);
    const recField = element('label', '', 'rec-filter064');
    const recCheckbox = element('input');
    recCheckbox.type = 'checkbox';
    recCheckbox.name = 'rec';
    recCheckbox.checked = state.rec === '1';
    recCheckbox.addEventListener('change', () => updateState(state, { rec: recCheckbox.checked ? '1' : '' }, personal));
    recField.append(recCheckbox, element('span', 'При поддержке РЭЦ'));
    tools.append(recField);
    const reset = element('button', 'Сбросить фильтры');
    reset.type = 'button';
    reset.addEventListener('click', () => updateState(state, {
      country: '', city: '', topic: '', venue: '', organizer: '', rec: '', admission: '', region: '',
      month: app.dateInZone('Europe/Moscow').slice(0, 7), day: '', period: state.archive === '1' ? 'all' : ''
    }, personal));
    root.append(tools);

    const periods = element('div', '', 'quick-period');
    const choices = state.archive === '1' ? [['all', 'Все даты']] : [['today', 'Сегодня'], ['week', 'Эта неделя'], ['next-week', 'Следующая неделя'], ['month', 'Этот месяц'], ['all', 'Все даты']];
    const today = app.dateInZone('Europe/Moscow');
    for (const [period, label] of choices) {
      const button = element('button', label);
      button.type = 'button';
      button.classList.toggle('active', state.period === period);
      button.setAttribute('aria-pressed', String(state.period === period));
      button.addEventListener('click', () => {
        const next = { ...state, period, day: '', month: today.slice(0, 7) };
        const interval = app.range(next);
        if (interval && period !== 'month') next.month = interval[0].slice(0, 7);
        updateState(state, next, personal);
      });
      periods.append(button);
    }
    const currentDate = element('button', 'К текущей дате');
    currentDate.type = 'button';
    currentDate.addEventListener('click', () => updateState(state, {
      month: today.slice(0, 7), day: '', period: ''
    }, personal));
    if (state.archive !== '1') periods.append(currentDate);
    periods.append(reset);
    if(state.archive !== '1'){
      tools.classList.add('expo-aligned-filters');
      periods.classList.add('expo-aligned-periods');
      if(!document.getElementById('expo-calendar-alignment')){
        const style=element('style');style.id='expo-calendar-alignment';
        style.textContent=`
        .calendar-tools.expo-aligned-filters,.quick-period.expo-aligned-periods{display:grid!important;grid-template-columns:repeat(7,minmax(0,1fr));gap:10px!important;width:100%;max-width:none;box-sizing:border-box;padding:0!important;margin:12px 0!important;align-items:end}
        .expo-aligned-filters>label,.expo-aligned-periods>button{width:100%!important;min-width:0!important;max-width:none!important;box-sizing:border-box;margin:0!important}
        .expo-aligned-filters>label>select{width:100%!important;min-width:0!important;box-sizing:border-box;height:44px}
        .expo-aligned-filters>.rec-filter064{min-height:44px;align-self:end}
        .expo-aligned-periods>button{min-height:44px;height:100%;white-space:normal;line-height:1.2;padding:8px 4px!important}
        @media(max-width:1050px){.calendar-tools.expo-aligned-filters,.quick-period.expo-aligned-periods{grid-template-columns:repeat(4,minmax(0,1fr))}}
        @media(max-width:600px){.calendar-tools.expo-aligned-filters,.quick-period.expo-aligned-periods{grid-template-columns:repeat(2,minmax(0,1fr))}}
        `;document.head.append(style);
      }
    }
    const periodGroup = element('details', '', 'calendar-period-ux1');
    const periodLabels = {today:'Сегодня',week:'Эта неделя','next-week':'Следующая неделя',month:'Этот месяц',all:'Все даты'};
    const periodSummary = element('summary', 'Период: ' + (state.day ? app.readableDate(state.day) : periodLabels[state.period] || 'Выбранный месяц'));
    periodGroup.append(periodSummary, periods);
    periodGroup.open = !matchMedia('(max-width: 650px)').matches;
    root.append(periodGroup);
    if (!document.getElementById('calendar-period-style-ux1')) {
      const style=element('style');
      style.id='calendar-period-style-ux1';
      style.textContent='.calendar-period-ux1{margin:8px 0}.calendar-period-ux1>summary{cursor:pointer;color:var(--accent);padding:10px 0;min-height:44px;box-sizing:border-box;font-weight:600}.calendar-period-ux1>summary:focus-visible{outline:2px solid var(--accent);outline-offset:2px}@media(max-width:650px){.calendar064 .event-navigation064{gap:6px!important;margin:8px 0!important}.calendar064 .event-navigation064 button{font-size:14px;min-height:44px}.calendar064 .month-nav{margin:8px 0}.calendar064>h2{margin:8px 0 12px}.calendar064 .filters062{margin:6px 0}.calendar064 .filters062>summary{padding:10px 0;min-height:44px;box-sizing:border-box}}';
      document.head.append(style);
    }

    const [year, month] = state.month.split('-').map(Number);
    const navigation = element('div', '', 'month-nav');
    const shiftMonth = delta => {
      const value = new Date(Date.UTC(year, month - 1 + delta, 1, 12)).toISOString().slice(0, 7);
      updateState(state, { month: value, day: '', period: '' }, personal);
    };
    const previous = element('button', '‹');
    previous.type = 'button';
    previous.setAttribute('aria-label', 'Предыдущий месяц');
    previous.addEventListener('click', () => shiftMonth(-1));
    const next = element('button', '›');
    next.type = 'button';
    next.setAttribute('aria-label', 'Следующий месяц');
    next.addEventListener('click', () => shiftMonth(1));
    const monthTitle = new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('ru-RU', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    const picker = element('div');
    picker.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:8px;min-width:0;flex:1';
    const toggle = element('button', monthTitle + ' ▾');
    toggle.type = 'button';
    toggle.setAttribute('aria-expanded','false');
    toggle.setAttribute('aria-label','Выбрать месяц и год: '+monthTitle);
    const panel = element('div');
    panel.hidden = true;
    panel.style.cssText = 'width:100%;max-width:360px';
    const yearSelect = element('select');
    yearSelect.setAttribute('aria-label','Год');
    yearSelect.style.cssText = 'width:100%;padding:8px;margin-bottom:8px;background:var(--panel);color:var(--fg);border:1px solid var(--line);border-radius:8px;font:inherit';
    for(let y=1900;y<=2200;y++) yearSelect.add(new Option(String(y),String(y)));
    yearSelect.value=String(year);
    const monthButtons=element('div');
    monthButtons.style.cssText='display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px';
    for(let m=1;m<=12;m++){
      const label=new Date(Date.UTC(2020,m-1,1)).toLocaleDateString('ru-RU',{month:'short',timeZone:'UTC'});
      const b=element('button',label);
      b.type='button';
      b.style.cssText='min-width:0;width:100%;padding:6px 2px;min-height:44px';
      b.classList.toggle('active',m===month);
      b.addEventListener('click',()=>updateState(state,{month:yearSelect.value+'-'+String(m).padStart(2,'0'),day:'',period:''},personal));
      monthButtons.append(b);
    }
    yearSelect.addEventListener('change',()=>Array.from(monthButtons.children).forEach((b,i)=>b.classList.toggle('active',Number(yearSelect.value)===year&&i+1===month)));
    toggle.addEventListener('click',()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));});
    panel.append(yearSelect,monthButtons);
    picker.append(toggle,panel);
    navigation.style.cssText='display:flex;align-items:flex-start;gap:8px;justify-content:space-between';
    for(const b of [previous,next]) b.style.cssText='flex:0 0 44px;width:44px;min-width:44px;max-width:44px;padding:0;font-size:26px;min-height:44px';
    previous.disabled=year===1900&&month===1;
    next.disabled=year===2200&&month===12;
    navigation.append(previous,picker,next);
    root.append(navigation);

    const grid = element('div', '', 'month-grid');
    for (const label of ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']) grid.append(element('span', label));
    const offset = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
    for (let i = 0; i < offset; i++) grid.append(element('span'));
    const dayState = { ...state, day: '', period: 'all' };
    const dayPool = state.view === 'list' ? [] : pool.filter(event => app.matches(event, dayState));
    const interval = app.range(state);
    for (let day = 1; day <= new Date(Date.UTC(year, month, 0)).getUTCDate(); day++) {
      const value = state.month + '-' + String(day).padStart(2, '0');
      const button = element('button', String(day));
      button.type = 'button';
      button.classList.toggle('has-event', dayPool.some(event => event.start.length === 10 && event.start <= value && event.end >= value));
      button.classList.toggle('today-cell', value === today);
      button.classList.toggle('chosen', value === state.day);
      button.classList.toggle('range54', !!state.period && !!interval && value >= interval[0] && value <= interval[1]);
      button.setAttribute('aria-label', app.readableDate(value));
      button.setAttribute('aria-pressed', String(value === state.day || !!state.period && !!interval && value >= interval[0] && value <= interval[1]));
      button.addEventListener('click', () => updateState(state, { day: state.day === value ? '' : value, period: '' }, personal));
      grid.append(button);
    }
    if(state.view !== 'list') root.append(grid);
    const explanation = state.period === 'all' ? 'Показаны все даты' : interval ? 'Период · ' + app.dateRange(interval[0], interval[1]) : '';
    if(explanation) root.append(element('p', explanation, 'muted'));
    const rows = pool.filter(event => matched.has(event)).sort((a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title, 'ru'));
    if (!rows.length) root.append(element('p', personal && !ids.length ? 'Пока нет сохранённых выставок. Добавляйте их с помощью сердечка.' : state.rec === '1' ? 'Нет выставок с подтверждённой поддержкой РЭЦ для выбранных фильтров и периода. Можно выбрать «Все даты» или сбросить фильтры.' : state.archive === '1' ? 'В архиве нет мероприятий для выбранных фильтров и периода. Можно выбрать «Все даты» или сбросить фильтры.' : 'Нет мероприятий для выбранных фильтров и периода. Можно выбрать «Все даты» или сбросить фильтры.'));
    root.dataset.totalResults = String(rows.length);
    const resultCount = element('p', 'Найдено мероприятий: ' + rows.length, 'calendar-count-ux1');
    resultCount.setAttribute('role','status');
    resultCount.style.cssText='font-weight:700;margin:12px 0';
    root.append(resultCount);
    const pageSize = 10;
    const pages = Math.max(1, Math.ceil(rows.length / pageSize));
    const requested = Number(params.get('eventPage') || 1);
    const page = personal ? 1 : Math.min(pages, Math.max(1, Number.isSafeInteger(requested) ? requested : 1));
    const visible = personal ? rows : rows.slice((page-1)*pageSize,page*pageSize);
    const listStart = element('div');
    listStart.id = 'calendar-results-start';
    root.append(listStart);
    for (const event of visible) root.append(app.eventCard(event));
    if (!personal && pages > 1) {
      const nav = element('nav','','calendar-pagination064');
      nav.setAttribute('aria-label','Страницы афиши');
      if(!document.getElementById('pagination-no-arrows064')){
        const style=element('style');style.id='pagination-no-arrows064';
        style.textContent='.calendar-pagination064 button::before,.calendar-pagination064 button::after{content:none!important;display:none!important}.calendar-pagination064 button{background-image:none!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;text-align:center!important;padding-inline:12px!important;text-indent:0!important}';
        document.head.append(style);
      }
      nav.style.cssText='display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-start;gap:8px;margin:20px 0';
      const jump = target => {
        updateState(state,{eventPage:target>1?String(target):''},false);
        requestAnimationFrame(()=>document.getElementById('calendar-results-start')?.scrollIntoView({block:'start'}));
      };
      const add = (label,target,disabled=false,current=false) => {
        const b=element('button',label);
        b.type='button'; b.disabled=disabled;
        if(current){b.classList.add('active');b.setAttribute('aria-current','page');}
        b.addEventListener('click',()=>jump(target));nav.append(b);
      };
      add('Назад',page-1,page===1);
      for(let i=1;i<=pages;i++){
        if(i===1||i===pages||Math.abs(i-page)<=1)add(String(i),i,i===page,i===page);
        else if(i===page-2||i===page+2)nav.append(element('span','…'));
      }
      add('Далее',page+1,page===pages);
      root.append(element('p','Показано '+((page-1)*pageSize+1)+'–'+Math.min(page*pageSize,rows.length)+' из '+rows.length,'muted'),nav);
    }
    return root;
  };
})();
