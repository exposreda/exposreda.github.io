/* Shared behavior for static event pages and organizer profiles. */
(() => {
  const app = window.Expo064;
  const event = app.events.find(item => item.id === document.body.dataset.eventId);
  const organizerId = document.body.dataset.organizerId;
  const toggle = document.getElementById('detail-menu-toggle');
  const menu = document.getElementById('detail-menu');
  const theme = document.getElementById('detail-theme');
  toggle.addEventListener('click', () => {
    menu.hidden = !menu.hidden;
    toggle.setAttribute('aria-expanded', String(!menu.hidden));
  });
  theme.value = pref51('expoTheme', 'system');
  theme.addEventListener('change', () => {
    put51('expoTheme', theme.value);
    theme51();
  });
  document.querySelector('.detail-search').addEventListener('submit', action => {
    action.preventDefault();
    const input = action.currentTarget.elements.q;
    const query = input.value.trim();
    if (!query) { input.focus(); return; }
    location.href = app.homeURL({ q: query });
  });

  document.querySelector('[data-shell-search]')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    document.querySelector('.detail-search input[name=q]').focus();
  });

  app.refreshFavorites = function() {
    const ids = app.savedEvents();
    document.querySelectorAll('[data-favorite]').forEach(button => {
      const selected = ids.includes(button.dataset.favorite);
      if (button.classList.contains('favorite064')) {
        button.innerHTML = expoHeart(selected) + '<span>' + (selected ? 'В избранном' : 'В избранное') + '</span>';
        button.setAttribute('aria-pressed', String(selected));
        button.setAttribute('aria-label', selected ? 'Убрать из избранного' : 'Добавить в избранное');
      } else {
        app.heart(button, selected);
      }
    });
  };

  // Initialize favorite icons before optional event sections can interrupt rendering.
  app.refreshFavorites();
  window.addEventListener('pageshow', () => app.refreshFavorites());

  function updateStatus() {
    if (!event) return;
    const status = app.status(event);
    const badge = document.querySelector('[data-event-status]');
    if (badge) { badge.textContent = status; badge.dataset.status = status; }
    if (['Завершена', 'Отменена', 'Перенесена'].includes(status)) {
      document.querySelectorAll('[data-registration064]').forEach(anchor => {
        anchor.href = event.url;
        anchor.textContent = 'Официальный сайт';
      });
    }
  }

  async function share() {
    const feedback = document.getElementById('share-status064');
    feedback.replaceChildren();
    if (location.protocol === 'file:') {
      feedback.textContent = 'После установки обновления здесь можно будет поделиться адресом страницы сайта.';
      return;
    }
    if (navigator.share && window.isSecureContext) {
      try {
        await navigator.share({ title: document.title, url: location.href });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(location.href);
      feedback.textContent = 'Ссылка скопирована';
      return;
    } catch (error) {}
    const field = document.createElement('input');
    field.value = location.href;
    field.readOnly = true;
    field.setAttribute('aria-label', 'Ссылка на выставку для копирования');
    const hint = document.createElement('p');
    hint.textContent = 'Скопируйте ссылку с помощью меню браузера.';
    feedback.append(hint, field);
    field.focus();
    field.select();
  }

  function openCalendar() {
    const dialog = document.getElementById('calendar-dialog064');
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else location.href = new URL(event.ics, document.baseURI).href;
  }

  function fixOrganizerLinks(event) {
    const orgs=(event.organizerIds||[]).map(id=>app.organizers.find(o=>o.id===id)).filter(Boolean);
    if(!orgs.length)return;
    const link=o=>{const a=document.createElement('a');a.href=new URL('organizers/'+encodeURIComponent(o.id)+'/',document.baseURI).href;a.textContent=o.name;return a;};
    const top=document.querySelector('.event-org064');
    if(top){top.replaceChildren(document.createTextNode('Организатор · '));orgs.forEach((o,i)=>{if(i)top.append(document.createTextNode(' · '));top.append(link(o));});}
    const entries=[...document.querySelectorAll('.organizer-entry064')];
    if(entries.length){const parent=entries[0].parentNode;entries.forEach(n=>n.remove());orgs.forEach(o=>{const entry=document.createElement('div');entry.className='organizer-entry064';const h=document.createElement('h3');h.append(link(o));const links=document.createElement('div');links.className='links064';const profile=link(o);profile.textContent='Профиль организатора';links.append(profile);const calendar=document.createElement('a');calendar.href=app.homeURL({section:'Афиша',period:'all',organizer:o.id});calendar.textContent='Выставки организатора';links.append(calendar);try{const u=new URL(o.website||o.url||'');if(u.protocol==='https:'||u.protocol==='http:'){const a=document.createElement('a');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Официальный сайт';links.append(a);}}catch(_){}entry.append(h,links);parent.insertBefore(entry,parent.querySelector('h2')?.nextSibling||null);});}
  }

  if (event) {
    fixOrganizerLinks(event);
    const about = document.querySelector('.about064');
    const lead = document.querySelector('.lead064');
    const normalizeText = value => String(value || '').replace(/\s+/g, ' ').trim();
    if (lead && about && Array.from(about.querySelectorAll('p')).some(p => normalizeText(p.textContent) === normalizeText(lead.textContent))) lead.remove();
    if (about && !about.querySelector('.event-statistics064')) {
      const stats = event.previousEditionStats || {};
      const section = document.createElement('section');
      section.className = 'event-section064 event-statistics064';
      const heading = document.createElement('h2');
      heading.textContent = 'Выставка в цифрах';
      const period = document.createElement('p');
      period.className = 'small064';
      period.textContent = stats.year ? 'Итоги выставки за ' + stats.year + ' год' : 'Последняя состоявшаяся выставка · год не уточнён';
      const grid = document.createElement('div');
      grid.style.cssText = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px';
      for (const [label,value] of [['Экспоненты',stats.exhibitors],[stats.visitorType==='visits'?'Посещения':'Посетители',stats.visitors],['Площадь экспозиции, м²',stats.exhibitionArea],['Площадь павильонов, м²',stats.pavilionArea],['Страны-участницы',stats.countries]]) {
        const cell=document.createElement('div');cell.style.cssText='padding:14px;border:1px solid rgba(128,128,128,.3);border-radius:12px;min-width:0';
        const number=document.createElement('strong');number.style.cssText='display:block;font-size:1.5em;color:#1464ed';
        number.textContent=stats.year && Number.isFinite(value) && value>=0 ? (stats.lowerBounds?.includes(label === 'Экспоненты' ? 'exhibitors' : label === 'Посетители' || label === 'Посещения' ? 'visitors' : '') ? 'Более ' : '') + (label === 'Площадь экспозиции, м²' && stats.areaQualifier === 'almost' ? 'Почти ' : '') + new Intl.NumberFormat('ru-RU').format(value):'—';
        const caption=document.createElement('span');caption.textContent=label;cell.append(number,caption);grid.append(cell);
      }
      const admission=document.createElement('div');admission.style.cssText='padding:14px;border:1px solid rgba(128,128,128,.3);border-radius:12px;min-width:0';
      const admissionValue=document.createElement('strong');admissionValue.style.cssText='display:block;font-size:1.5em;color:#1464ed';admissionValue.textContent='—';
      const admissionLabel=document.createElement('span');admissionLabel.textContent='Стоимость входа';admission.append(admissionValue,admissionLabel);grid.append(admission);
      const note=document.createElement('p');note.className='small064';note.textContent='— нет подтверждённых официальных данных в базе.';
      section.append(heading,period,grid,note);
      if(stats.scope){const p=document.createElement('p');p.className='small064';p.textContent='Совместная статистика: '+stats.scope;period.after(p);}
      if(stats.areaType){const p=document.createElement('p');p.className='small064';p.textContent='Тип площади экспозиции: '+stats.areaType;section.append(p);}
      if(stats.sourceUrl){try{const url=new URL(stats.sourceUrl);if(url.protocol==='https:'){const a=document.createElement('a');a.href=url.href;a.textContent='Официальный источник статистики';a.target='_blank';a.rel='noopener noreferrer';section.append(a);}}catch(error){}}
      about.append(section);
    }
    app.setReturnLink(document.querySelector('.calendar-return064'), event);
    document.querySelectorAll('[data-event-dates]').forEach(node => {
      node.textContent = app.dateRange(event.start, event.end);
    });
    const favorite = document.querySelector('.favorite064');
    favorite.addEventListener('click', () => {
      const ids = app.savedEvents();
      const next = ids.includes(event.id) ? ids.filter(id => id !== event.id) : [...ids, event.id];
      const persisted = app.storeFavorites(next);
      app.refreshFavorites();
      document.getElementById('action-status064').textContent = persisted ? '' : 'Браузер ограничил сохранение. Выбор доступен в текущем просмотре.';
    });
    document.getElementById('share064').addEventListener('click', share);
    document.querySelectorAll('[data-open-calendar]').forEach(button => button.addEventListener('click', openCalendar));
    document.querySelector('[data-close-dialog]').addEventListener('click', action => action.currentTarget.closest('dialog').close());

    const related = app.events.filter(item => item.id !== event.id &&
      !['Завершена', 'Отменена', 'Перенесена'].includes(app.status(item)));
    function relevance(item) {
      return Number(item.topic === event.topic || item.topic.toLowerCase().includes('металлообработка') && event.topic.toLowerCase().includes('металлообработка')) * 4 +
        Number(item.organizerIds.some(id => event.organizerIds.includes(id))) * 2 +
        Number(item.venueId === event.venueId);
    }
    const recommendations = related.filter(item => relevance(item) > 0)
      .sort((a, b) => relevance(b) - relevance(a) || a.start.localeCompare(b.start))
      .slice(0, 3);
    const root = document.getElementById('related064');
    if (root) recommendations.forEach(item => root.append(app.eventCard(item)));
    const relatedSection = document.getElementById('related-section064');
    if (relatedSection) relatedSection.hidden = !root || recommendations.length === 0;

    const materials = (event.materials || []).filter(item => item.status === 'published' && item.eventId === event.id);
    const materialRoot = document.getElementById('material-links064');
    if (materialRoot) materials.forEach(item => {
      const url = new URL(item.url, document.baseURI);
      if (url.origin !== location.origin) return;
      const anchor = document.createElement('a');
      anchor.href = url.href;
      anchor.textContent = item.title;
      const paragraph = document.createElement('p');
      paragraph.append(anchor);
      materialRoot.append(paragraph);
    });
    const materialsSection = document.getElementById('materials064');
    if (materialsSection) materialsSection.hidden = !materialRoot || !materialRoot.children.length;
    updateStatus();
    window.setInterval(updateStatus, 60000);
  }

  // Organizer profiles already list every linked event; remove redundant calendar links.
  if (organizerId) {
    document.querySelectorAll('main > a.return064, main .actions064 > a').forEach(anchor => {
      const label = anchor.textContent.trim();
      if (/^(К выставкам организатора|К мероприятиям организатора|Все мероприятия в календаре|Все выставки в календаре|Конференции в календаре)$/i.test(label)) {
        const parent = anchor.parentElement;
        anchor.remove();
        if (parent?.classList.contains('actions064') && !parent.children.length) parent.remove();
      }
    });
  }

  // Consolidate editorial sources and contact details on organizer profiles only.
  if (organizerId) {
    const main = document.querySelector('main');
    const sections = [...main.querySelectorAll(':scope > section.sources064')];
    if (sections.length && !main.querySelector('#organizer-sources-unified064')) {
      const make = (tag, text) => {const node=document.createElement(tag);if(text)node.textContent=text;return node;};
      const merged=make('section');merged.className='sources064 organizer-sources-unified064';merged.id='organizer-sources-unified064';
      const details=make('details');details.append(make('summary','Источники информации и контакты'));
      const dates=new Set(), links=new Map(), notes=new Set(), contacts=new Map();
      for(const section of sections){
        for(const m of section.textContent.matchAll(/\b\d{2}\.\d{2}\.\d{4}\b/g)) dates.add(m[0]);
        for(const a of section.querySelectorAll('a[href]')){
          const raw=a.getAttribute('href');if(!raw)continue;
          let url;try{url=new URL(raw,document.baseURI)}catch(_){continue}
          if(!['http:','https:','mailto:','tel:'].includes(url.protocol))continue;
          const key=url.href.replace(/\/$/,'');
          const clone=a.cloneNode(true);const label=clone.textContent.trim();
          if(url.protocol==='mailto:'||url.protocol==='tel:'){if(!contacts.has(key))contacts.set(key,clone);continue;}
          const generic=/^https?:\/\/|^[\w.-]+\.[a-z]+\s*(?:— источник)?$|^Источник информации$/i.test(label);
          if(generic)clone.textContent=url.hostname+(url.pathname==='/'?'':url.pathname);
          if(!links.has(key)||(!generic&&links.get(key).generic))links.set(key,{node:clone,generic});
        }
        for(const p of section.querySelectorAll('p')){
          if(p.querySelector('a'))continue;
          const t=p.textContent.trim();if(t&&!/^(Редакция ЭКСПОСРЕДЫ|Сведения проверены|Источники редакционного дополнения|Источник:)/i.test(t))notes.add(t);
        }
      }
      if(contacts.size||notes.size){details.append(make('h3','Контакты и дополнительные сведения'));for(const n of notes)details.append(make('p',n));const list=make('ul');for(const a of contacts.values()){const li=make('li');li.append(a);list.append(li);}if(list.children.length)details.append(list);}
      if(links.size){details.append(make('h3','Источники'));const list=make('ul');for(const {node} of links.values()){const li=make('li');li.append(node);list.append(li);}details.append(list);}
      // Keep original dates without claiming that every source was verified together.
      if(dates.size){const ordered=[...dates].sort((a,b)=>a.split('.').reverse().join('').localeCompare(b.split('.').reverse().join('')));details.append(make('p','Даты проверки и обновления сведений: '+ordered.join(', ')));}
      if(links.size||contacts.size||notes.size){
        merged.append(details);
        sections[sections.length-1].before(merged);
        // Preserve existing fragment targets for contact links.
        for(const section of sections){if(section.id){const target=make('span');target.id=section.id;merged.before(target);}section.remove();}
      }
    }
  }

  let organizerRenderKey = null;
  function refreshOrganizer() {
    if(!organizerId)return;
    const rows = app.events.filter(item => item.organizerIds.includes(organizerId))
      .sort((a, b) => a.start.localeCompare(b.start));
    const past = rows.filter(item => app.isArchived(item));
    const upcoming = rows.filter(item => !app.isArchived(item));
    const upcomingRoot = document.getElementById('upcoming-events064');
    const pastRoot = document.getElementById('past-events064');
    if (!upcomingRoot || !pastRoot) return;
    const renderKey = JSON.stringify(rows.map(item=>[item.id,app.isArchived(item),app.status(item)]));
    if (organizerRenderKey === renderKey) return;
    organizerRenderKey = renderKey;
    upcomingRoot.replaceChildren();
    pastRoot.replaceChildren();
    if (!upcoming.length) {
      const empty = document.createElement('p');
      empty.textContent = 'В текущей афише пока нет выставок организатора.';
      upcomingRoot.append(empty);
    }
    upcoming.forEach(item => upcomingRoot.append(app.eventCard(item)));
    past.reverse().forEach(item => document.getElementById('past-events064').append(app.eventCard(item)));
    const archive = document.getElementById('profile-archive064');
    if (archive) { const wasHidden=archive.hidden; archive.hidden = past.length === 0; if (past.length && (wasHidden || !archive.dataset.ready)) archive.open = true; archive.dataset.ready='1'; }
    app.refreshFavorites();
  }

  refreshOrganizer();
  if(organizerId)window.setInterval(refreshOrganizer,60000);
  app.refreshFavorites();
  window.addEventListener('storage', action => {
    if (action.key === expoKey('expoEventsSaved')) app.refreshFavorites();
    if (action.key === expoKey('expoTheme')) {
      theme.value = pref51('expoTheme', 'system');
      theme51();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      app.refreshFavorites();
      updateStatus();
      refreshOrganizer();
    }
  });
})();


/* Editorial cooperation: shared registry, event-specific scope. */
(() => {
  const main = document.querySelector('main');
  if (!main || document.getElementById('editorial-cooperation064')) return;
  const route = location.pathname.replace(/\/index\.html$/, '/').replace(/\/$/, '');
  fetch(new URL('assets/editorial-cooperation.json', document.baseURI))
    .then(response => { if (!response.ok) throw Error('Registry unavailable'); return response.json(); })
    .then(records => {
      const matches = records.filter(record => record.exhibitions.includes(route) || record.organizerPath === route);
      if (!matches.length) return;
      const section = document.createElement('section');
      section.className = 'profile-events064';
      section.setAttribute('aria-label', 'Редакционное сотрудничество');
      const title = document.createElement('h2');
      title.textContent = 'Сотрудничество с ЭКСПОСРЕДОЙ';
      section.append(title);
      const status = document.createElement('p');
      status.textContent = '✓ Редакционное сотрудничество подтверждено';
      status.style.fontWeight = '700';
      section.append(status);
      matches.forEach(record => {
        const p = document.createElement('p');
        p.textContent = record.title + ' · ' + record.date;
        if (record.pdf) {
          const link = document.createElement('a');
          link.href = new URL(record.pdf, document.baseURI).href;
          link.classList.add('button064');
          link.textContent = 'Открыть оригинал PDF';
          p.append(document.createElement('br'), link);
        }
        section.append(p);
      });
      const all = document.createElement('a');
      all.href = new URL('partners/', document.baseURI).href;
      all.classList.add('button064');
      all.textContent = 'Все подтверждения сотрудничества';
      section.append(all);
      const anchor = main.querySelector('#profile-upcoming064, .sources064');
      if (anchor) anchor.before(section); else main.append(section);
    }).catch(() => {});
})();
