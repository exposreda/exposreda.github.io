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

  function updateStatus() {
    if (!event) return;
    const status = app.status(event);
    const badge = document.querySelector('[data-event-status]');
    badge.textContent = status;
    badge.dataset.status = status;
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

  if (event) {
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
    recommendations.forEach(item => root.append(app.eventCard(item)));
    document.getElementById('related-section064').hidden = recommendations.length === 0;

    const materials = (event.materials || []).filter(item => item.status === 'published' && item.eventId === event.id);
    const materialRoot = document.getElementById('material-links064');
    materials.forEach(item => {
      const url = new URL(item.url, document.baseURI);
      if (url.origin !== location.origin) return;
      const anchor = document.createElement('a');
      anchor.href = url.href;
      anchor.textContent = item.title;
      const paragraph = document.createElement('p');
      paragraph.append(anchor);
      materialRoot.append(paragraph);
    });
    document.getElementById('materials064').hidden = !materialRoot.children.length;
    updateStatus();
    window.setInterval(updateStatus, 60000);
  }

  function refreshOrganizer() {
    if(!organizerId)return;
    const rows = app.events.filter(item => item.organizerIds.includes(organizerId))
      .sort((a, b) => a.start.localeCompare(b.start));
    const past = rows.filter(item => app.isArchived(item));
    const upcoming = rows.filter(item => !app.isArchived(item));
    const upcomingRoot = document.getElementById('upcoming-events064');
    upcomingRoot.replaceChildren();
    document.getElementById('past-events064').replaceChildren();
    if (!upcoming.length) {
      const empty = document.createElement('p');
      empty.textContent = 'В текущей афише пока нет выставок организатора.';
      upcomingRoot.append(empty);
    }
    upcoming.forEach(item => upcomingRoot.append(app.eventCard(item)));
    past.reverse().forEach(item => document.getElementById('past-events064').append(app.eventCard(item)));
    document.getElementById('profile-archive064').hidden = past.length === 0;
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
