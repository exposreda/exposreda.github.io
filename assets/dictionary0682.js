/* Local dictionary search stays inside Pass and never uses the site search field. */
(() => {
  const data = window.ExpoDictionaryData0682;
  const normalize = value => String(value || '').toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[‐‑–—]/g,'-').trim();
  const terms = [...data.terms].sort((a,b)=>a.term.localeCompare(b.term,'ru'));
  const byId = new Map(terms.map(term=>[term.id,term]));
  const state = {query:'',category:'Все',letter:'Все'};
  function matches(term, filters) {
    const haystack = normalize([term.term,...term.aliases,term.definition].join(' '));
    return (filters.category==='Все'||term.category===filters.category) &&
      (filters.letter==='Все'||term.term.charAt(0).toLocaleUpperCase('ru')===filters.letter) &&
      normalize(filters.query).split(/\s+/).every(word=>haystack.includes(word));
  }
  function mount(panel) {
    panel.className = 'dictionary0682';panel.tabIndex=-1;
    const requested = new URLSearchParams(location.hash.slice(1)).get('term');
    const target = byId.get(requested);
    if(target)Object.assign(state,{query:'',category:'Все',letter:'Все'});
    const make=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text)node.textContent=text;return node};
    const heading=make('h2','','EXPO-словарь');
    const subtitle=make('p','dictionary-subtitle0682','Термины выставочной индустрии простыми словами');
    const label=make('label','dictionary-search0682','Найти термин');label.htmlFor='dictionary-query0682';
    const field=make('input');field.type='search';field.id='dictionary-query0682';field.placeholder='Экспонент, бриф, лид…';field.value=state.query;field.autocomplete='off';field.maxLength=160;label.append(field);
    const categories=make('div','dictionary-filters0682');categories.setAttribute('role','group');categories.setAttribute('aria-label','Темы словаря');
    const alphabet=make('div','dictionary-alphabet0682');alphabet.setAttribute('role','group');alphabet.setAttribute('aria-label','Первая буква термина');
    const latin=make('div','dictionary-alphabet0682');latin.setAttribute('role','group');latin.setAttribute('aria-label','Латинский алфавит');
    const count=make('p','dictionary-count0682');count.setAttribute('role','status');count.setAttribute('aria-live','polite');
    const list=make('div','dictionary-grid0682');
    const foot=make('p','dictionary-note0682','Объяснения и примеры подготовлены редакцией ЭКСПОСРЕДЫ. Это справочник: точные условия участия и работ проверяйте у организатора своей выставки.');
    panel.append(heading,subtitle,label,categories,alphabet,latin,count,list,foot);
    const filterButtons=[];
    function filterButton(root,key,value){
      const button=make('button','',value);button.type='button';
      button.onclick=()=>{state[key]=value;draw()};root.append(button);filterButtons.push({button,key,value});
    }
    for(const category of ['Все','Участие','Стенд','Маркетинг','Документы'])filterButton(categories,'category',category);
    const letters=[...new Set(terms.map(term=>term.term.charAt(0).toLocaleUpperCase('ru')))];
    letters.sort((a,b)=>a.localeCompare(b,'ru'));
    for(const letter of ['Все',...letters.filter(x=>/^[А-ЯЁ]$/.test(x))])filterButton(alphabet,'letter',letter);
    for(const letter of letters.filter(x=>/^[A-Z]$/.test(x)))filterButton(latin,'letter',letter);
    function draw(){
      for(const {button,key,value} of filterButtons)button.setAttribute('aria-pressed',String(state[key]===value));
      const rows=terms.filter(term=>matches(term,state));count.textContent='Найдено терминов: '+rows.length;
      list.replaceChildren();
      if(!rows.length){
        const empty=make('div','dictionary-empty0682');empty.append(make('p','','Термин не найден. Попробуйте другое слово или сбросьте фильтры.'));
        const reset=make('button','','Сбросить поиск и фильтры');reset.type='button';reset.onclick=()=>{Object.assign(state,{query:'',category:'Все',letter:'Все'});field.value='';draw();field.focus()};empty.append(reset);list.append(empty);return;
      }
      for(const term of rows){
        const card=make('details','dictionary-card0682');card.id='dictionary-term0682-'+term.id;card.open=term.id===requested;
        const summary=make('summary');const top=make('span','dictionary-card-top0682');top.append(make('strong','',term.term),make('span','dictionary-category0682',term.category));
        summary.append(top,make('span','dictionary-definition0682',term.definition));
        const body=make('div','dictionary-body0682');const example=make('div','dictionary-example0682');example.append(make('strong','','На практике'),make('p','',term.example));body.append(example);
        if(term.aliases.length)body.append(make('p','dictionary-aliases0682','Также ищут: '+term.aliases.join(', ')));
        if(term.related.length){
          const related=make('div','dictionary-related0682');related.append(make('span','','Связанные термины: '));
          for(const id of term.related){const entry=byId.get(id);const link=make('a','',entry.term);link.href='./#'+new URLSearchParams({section:'Пропуск',tool:'dictionary',term:id});link.onclick=event=>{event.preventDefault();go({section:'Пропуск',tool:'dictionary',term:id})};related.append(link)}
          body.append(related);
        }
        card.append(summary,body);list.append(card);
      }
    }
    field.addEventListener('input',()=>{state.query=field.value;draw()});
    draw();
    if(target)queueMicrotask(()=>{const card=document.getElementById('dictionary-term0682-'+target.id);if(card){card.querySelector('summary').focus({preventScroll:true});card.scrollIntoView({block:'nearest'})}});
  }
  window.ExpoDictionary0682 = {mount,normalize,matches};
})();
