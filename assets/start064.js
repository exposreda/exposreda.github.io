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
  route();
})();
