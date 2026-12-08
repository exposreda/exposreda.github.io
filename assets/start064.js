/* The legacy feed still owns article routing and saved materials. */
(() => {
  const app = window.Expo064;
  eventCard052 = app.eventCard;
  calendarView = app.renderCalendar;
  expoStatus = app.status;
  const previousRender = render;
  render = function() {
    previousRender();
    app.restoreScroll();
  };
  window.addEventListener('storage', action => {
    if (action.key === expoKey('expoEventsSaved') && currentArticle === null) render();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && currentArticle === null) render();
  });
  const archiveSignature = () => [...new Set(app.events.map(event => event.timezone || 'Europe/Moscow'))]
    .map(zone => app.dateInZone(zone)).join('|')+'|'+app.events.filter(event=>app.isArchived(event)).map(event=>event.id).join(',');
  let lastArchiveSignature = archiveSignature();
  window.setInterval(() => {
    const current = archiveSignature();
    if (current === lastArchiveSignature) return;
    lastArchiveSignature = current;
    if (currentArticle === null) render();
  }, 60000);
  route();
})();
