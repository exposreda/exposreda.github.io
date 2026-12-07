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
  const months = () => [...new Set(app.events.map(event => event.timezone || 'Europe/Moscow'))]
    .map(zone => app.dateInZone(zone).slice(0, 7)).join('|');
  let lastMonths = months();
  window.setInterval(() => {
    const current = months();
    if (current === lastMonths) return;
    lastMonths = current;
    if (currentArticle === null) render();
  }, 60000);
  route();
})();
