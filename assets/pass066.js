/* Tools live inside Pass. Stable hash links keep back/forward navigation useful. */
(() => {
  const tabs = [
    ['pass','Пропуск','Билеты и приглашения на выставки.'],
    // Temporarily hidden until exhibitor lists and floor plans are available.
    // ['route','Маршрут','Компании, стенды, встречи и заметки.'],
    ['calculator','Калькуляторы','Расчёт бюджета и эффективности участия.'],
    ['checklists','Чек-листы','Подготовка к выставке.'],
    ['library','Библиотека','Практические материалы ЭКСПОСРЕДЫ.'],
    ['templates','Шаблоны','Бюджеты, отчёты и технические задания.'],
    ['dictionary','Словарь','Термины выставочной индустрии.']
  ];
  const previous = render;
  render = function() {
    previous();
    if (cat !== 'Пропуск' || $('search').value.trim()) return;
    const requested = new URLSearchParams(location.hash.slice(1)).get('tool');
    const selected = tabs.find(row => row[0] === requested) || tabs[0];
    const intro = $('sectionIntro'), cards = $('cards');
    intro.querySelector('h1').textContent = selected[1] + (selected[0] === 'pass' ? '.' : '');
    intro.querySelector('p').textContent = selected[2];
    const list = document.createElement('div');
    list.className = 'pass-tabs066';
    list.setAttribute('role','tablist');
    list.setAttribute('aria-label','Пропуск и инструменты');
    for (const [id,label] of tabs) {
      const button = document.createElement('button');
      button.type = 'button';button.id = 'pass-tab066-' + id;
      button.textContent = label;button.setAttribute('role','tab');
      button.setAttribute('aria-controls','pass-panel066');
      button.setAttribute('aria-selected',String(id === selected[0]));
      button.tabIndex = id === selected[0] ? 0 : -1;
      const select = target => {
        go({section:'Пропуск', ...(target === 'pass' ? {} : {tool:target})});
        const active = document.getElementById('pass-tab066-' + target);
        if (active) {active.focus({preventScroll:true});active.scrollIntoView({block:'nearest',inline:'nearest'});}
      };
      button.onclick = () => select(id);
      button.onkeydown = event => {
        const pos = tabs.findIndex(row => row[0] === id);
        let next;
        if(event.key === 'ArrowRight')next = (pos+1)%tabs.length;
        if(event.key === 'ArrowLeft')next = (pos+tabs.length-1)%tabs.length;
        if(event.key === 'Home')next = 0;
        if(event.key === 'End')next = tabs.length-1;
        if(next !== undefined){event.preventDefault();select(tabs[next][0]);}
      };
      list.append(button);
    }
    intro.prepend(list);
    cards.replaceChildren();
    const panel = document.createElement('section');
    panel.id = 'pass-panel066';panel.className = 'pass058 pass-panel066';
    panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby','pass-tab066-'+selected[0]);
    panel.tabIndex = 0;
    if (selected[0] === 'dictionary') {
      intro.querySelector('h1').textContent='Пропуск';
      intro.querySelector('p').textContent='Билеты и инструменты для работы на выставках.';
      window.ExpoDictionary0682.mount(panel);cards.append(panel);
      const active=list.querySelector('[aria-selected="true"]');
      if(active)list.scrollLeft=Math.max(0,active.offsetLeft-list.offsetLeft-16);
      return;
    }
    if (['route','calculator','checklists','library'].includes(selected[0])) {
      cards.append(panel);
      return;
    }
    const icon = document.createElementNS('http://www.w3.org/2000/svg','svg');
    icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('fill','none');
    icon.setAttribute('stroke','currentColor');icon.setAttribute('stroke-width','1.5');icon.setAttribute('aria-hidden','true');
    const path = document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d',selected[0] === 'pass' ? 'M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4zM15 5v3m0 3v2m0 3v3' : 'M14 3a7 7 0 0 0-8 9L2 16l6 6 4-4a7 7 0 0 0 9-8l-5 5-4-4 5-5z');
    icon.append(path);panel.append(icon);
    const title = document.createElement('h2');title.textContent = selected[0] === 'pass' ? 'Здесь будут твои пропуска' : 'Раздел в разработке';panel.append(title);
    const copy = document.createElement('p');copy.textContent = selected[0] === 'pass' ? 'Билеты и приглашения на выставки — под рукой.' : selected[2];panel.append(copy);
    const note = document.createElement('p');note.className = 'muted';
    note.textContent = selected[0] === 'pass' ? 'Загрузка и хранение билетов пока не подключены.' : 'Готовим инструмент. Здесь пока можно только переключать вкладки.';
    panel.append(note);cards.append(panel);
    const active = list.querySelector('[aria-selected="true"]');
    if(active)list.scrollLeft = Math.max(0,active.offsetLeft-list.offsetLeft-16);
  };
  route();
})();
