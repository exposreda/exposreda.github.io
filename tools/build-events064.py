import json,html,re
from datetime import date,timedelta,datetime,timezone
from zoneinfo import ZoneInfo
from pathlib import Path
from urllib.parse import urlencode
from xml.sax.saxutils import escape as xml_escape
ROOT=Path(__file__).resolve().parents[1];DEST=ROOT
registry=(ROOT/'assets/events064-data.js').read_text()
DATA=json.loads(registry.removeprefix('window.Expo064 = ').rstrip().removesuffix(';'))
EVENTS=DATA['events'];ORGS={o['id']:o for o in DATA['organizers']}
E=lambda s:html.escape(str(s),quote=True)

def calendar_link(**params):return './#'+urlencode({'section':'Афиша','period':'all',**params})
def link(url,text,external=False,css=''):
 return f'<a href="{E(url)}"'+(' target="_blank" rel="noopener noreferrer"' if external else '')+(f' class="{css}"' if css else '')+f'>{E(text)}</a>'
def paragraph(text):return f'<p>{E(text)}</p>'

def head(title,description,canonical,kind='event',og_image=''):
 return '''<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="index,follow"><base href="../../"><script>document.querySelector('base').href=document.baseURI;const expoBase=new URL(document.baseURI).pathname;const expoKey=key=>expoBase==='/'?key:expoBase+':'+key;</script>'''+f'<title>{E(title)} | ЭКСПОСРЕДА</title><meta name="description" content="{E(description)}"><link rel="canonical" href="https://exposreda.ru/{canonical}"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(description)}"><meta property="og:url" content="https://exposreda.ru/{canonical}">'+(f'<meta property="og:image" content="https://exposreda.ru/{E(og_image)}">' if og_image else '')+'''<link rel="icon" href="favicon.ico?v=0683icons1" sizes="16x16 32x32 48x48" type="image/x-icon"><link rel="icon" href="assets/favicon-32.png?v=0683icons1" sizes="32x32" type="image/png"><link rel="icon" href="assets/favicon.svg?v=0683icons1" sizes="any" type="image/svg+xml"><link rel="apple-touch-icon" href="apple-touch-icon.png?v=0683icons1" sizes="180x180"><link rel="mask-icon" href="assets/safari-pinned-tab.svg?v=0683icons1" color="#1455ed"><link rel="manifest" href="site.webmanifest?v=0683icons1"><meta name="apple-mobile-web-app-title" content="ЭКСПОСРЕДА"><link rel="stylesheet" href="assets/theme.css?v=065content1"><link rel="stylesheet" href="assets/refine061.css?v=065content1"><link rel="stylesheet" href="assets/events064.css?v=065content1"><script src="assets/theme.js?v=065content1"></script><script src="assets/events064-data.js?v=06814calendar1"></script><script src="assets/release052.js?v=065content1"></script><script src="assets/events064-model.js?v=06820archive1"></script><script src="assets/calendar064.js?v=06820archive1"></script></head>'''

def header():
 return '''<header class="detail-header search-header064 unified-header064"><a class="detail-logo logo" href="./" aria-label="ЭКСПОСРЕДА — главная"><span class="detail-logo-full064 logo-full">ЭКСПО<span>СРЕДА</span></span><span class="detail-logo-short064 logo-short" aria-hidden="true">Э<span>С</span></span></a><form class="detail-search search-wrap" role="search" action="./"><button class="search-submit064" aria-label="Найти" type="submit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/></svg></button><input type="search" name="q" placeholder="Поиск" aria-label="Поиск по материалам и выставкам"></form><button class="detail-menu-button menu" id="detail-menu-toggle" aria-label="Меню" aria-controls="detail-menu" aria-expanded="false">☰</button></header><div class="detail-menu064" id="detail-menu" hidden><a href="./">Главная</a><a href="./#section=Афиша">Календарь выставок</a><a href="./#section=Сохранённое">Избранное</a><a href="about/">О проекте</a><label>Оформление <select id="detail-theme"><option value="system">Как на устройстве</option><option value="light">Светлая</option><option value="dark">Тёмная</option></select></label></div><nav class="sections064" aria-label="Разделы сайта"><a href="./#section=Выставки">Выставки.</a><a href="./#section=Люди">Люди.</a><a href="./#section=Идеи">Идеи.</a><a href="./#section=Опыт">Опыт.</a></nav>'''

def footer():
 return '''<footer>ЭКСПОСРЕДА · Выставки. Люди. Идеи. Опыт.<br><span class="small064">Версия 0.6.8.20</span></footer><nav class="bottom064 site-bottom064" aria-label="Основная навигация"><a href="./"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M3 10l9-7 9 7v11h-7v-7h-4v7H3z"/></svg><span>Главная</span></a><button type="button" data-shell-search aria-label="Поиск"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><span>Поиск</span></button><a href="./#section=Афиша" aria-current="page"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 10h18m-14 4h2m4 0h2m-8 3h2"/></svg><span>Афиша</span></a><a href="./#section=Сохранённое"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/></svg><span>Избранное</span></a><a href="./#section=Пропуск"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4zM15 5v3m0 3v2m0 3v3"/></svg><span>Пропуск</span></a></nav>'''

def ics(e):
 def escape(s):return s.replace('\\','\\\\').replace(';','\\;').replace(',','\\,').replace('\n','\\n')
 def fold(s):
  out=[];line=''
  for c in s:
   if len((line+c).encode())>75:out.append(line);line=' '
   line+=c
  return '\r\n'.join(out+[line])
 # Retain identity and revision for unchanged calendar data.
 existing=DEST/e['ics']
 previous=existing.read_text().replace('\\r\\n','\n').replace('\r\n ','') if existing.exists() else ''
 previous=previous.replace('\n ','')
 match=re.search(r'^UID:(.+)$',previous,re.M)
 uid=match[1].strip() if match else e['id']+'@exposreda.ru'
 end=(date.fromisoformat(e['end'])+timedelta(days=1)).strftime('%Y%m%d')
 fields=['UID:'+uid,'DTSTART;VALUE=DATE:'+e['start'].replace('-',''),'DTEND;VALUE=DATE:'+end,'SUMMARY:'+escape(e['title']),'LOCATION:'+escape(e['address'] or e['city']+', '+e['venue']),'DESCRIPTION:'+escape(e['summary']),'URL:https://exposreda.ru/exhibitions/'+e['id']+'/']
 if e.get('override')=='Отменена': fields.append('STATUS:CANCELLED')
 sequence=re.search(r'^SEQUENCE:(\d+)$',previous,re.M)
 revision=int(sequence[1]) if sequence else 0
 changed=any(line not in previous.splitlines() for line in fields)
 if changed and previous: revision+=1
 stamp=re.search(r'^DTSTAMP:(.+)$',previous,re.M)
 timestamp=stamp[1].strip() if stamp and not changed else datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')
 lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//EXPOSREDA//Calendar//RU','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT','DTSTAMP:'+timestamp,'SEQUENCE:'+str(revision),*fields,'END:VEVENT','END:VCALENDAR']
 return ('\r\n'.join(fold(line) for line in lines)+'\r\n').encode()

def timezone_label(e):
 offset=datetime.fromisoformat(e['start']+'T12:00:00').replace(tzinfo=ZoneInfo(e['timezone'])).utcoffset()
 minutes=int(offset.total_seconds() // 60)
 sign='+' if minutes>=0 else '−'
 hours,mins=divmod(abs(minutes),60)
 return 'UTC'+sign+str(hours)+(f':{mins:02d}' if mins else '')

def rec_support(e):
 support=e.get('recSupport') or {}
 if support.get('status') not in ('announced','confirmed') or not support.get('sourceUrl','').startswith('https://'):return None
 try:date.fromisoformat(support.get('checkedAt',''))
 except ValueError:return None
 return support

def event_page(e):
 id=e['id'];name=e['title'];orgs=[ORGS[key] for key in e['organizerIds']]
 date_text=f'{e["start"]} — {e["end"]}'
 orglinks=' · '.join(link('organizers/'+o['id']+'/',o['name']) for o in orgs)
 support=rec_support(e)
 recbadge=link('exhibitions/'+id+'/#rec-support','При поддержке РЭЦ',False,'rec-badge064') if support else ''
 recsection=''
 if support:
  checked=date.fromisoformat(support['checkedAt']).strftime('%d.%m.%Y')
  recsection='<section class="event-section064 rec-support064" id="rec-support"><h2>При поддержке РЭЦ</h2>'+paragraph(support['description'])
  recsection+=paragraph('Российская экспозиция · '+support['exposition'])
  recsection+='<div class="links064">'+link(support['sourceUrl'],'Источник подтверждения',True)
  if support.get('participationUrl','').startswith('https://'):recsection+=link(support['participationUrl'],'Информация об участии на «Мой экспорт»',True)
  recsection+='</div>'+paragraph('Условия участия и сроки приёма заявок уточняйте по ссылке на мероприятие.')+'<p class="small064">Поддержка относится к российской экспозиции. Проверено '+E(checked)+'</p></section>'
 reg_label=e.get('registrationLabel','Регистрация')
 primary=link(e['registration'],reg_label,True,'button064 primary064') if e['registration'] else link(e['url'],'Официальный сайт',True,'button064 primary064')
 primary=primary.replace('<a ', '<a data-registration064 ', 1)
 actions=primary+'''<button class="button064 favorite064" data-favorite="'''+id+'''" aria-label="В избранное" aria-pressed="false"><span>В избранное</span></button><button class="button064 secondary064" data-open-calendar>В календарь</button><button class="button064 secondary064" id="share064">Поделиться</button>'''
 about=''.join(paragraph(p) for p in e['description'])
 if e['themes']:about+='<h3>Основные направления</h3>'+''.join(paragraph(p) for p in e['themes'])
 if e['audience']:about+='<h3>Кому пригодится</h3>'+paragraph(e['audience'])
 focus='<section class="focus064"><h2>В фокусе ЭКСПОСРЕДЫ</h2>'+paragraph(e['focus'])+'</section>' if e['focus'] else ''
 hours='<div class="hours064">'+''.join(f'<span>{E(x["label"])}</span><span>{E(x["open"])}–{E(x["close"])}</span>' for x in e['hours'])+'</div>' if e['hours'] else ''
 visit='<h2>Посещение</h2>'+paragraph(e['registrationNote']) if e['registrationNote'] else '<h2>Посещение</h2>'
 if e['age']:visit+=paragraph('Возрастное ограничение · '+e['age'])
 if hours:visit+='<p class="small064">Часы работы · местное время</p>'+hours
 visit+='<p class="small064">Местное время · '+E(timezone_label(e))+'</p>'+primary
 visit+='<p class="small064">Условия посещения и актуальные сведения доступны у организатора.</p>'
 orghtml=''.join('<div class="organizer-entry064"><h3>'+link('organizers/'+o['id']+'/',o['name'])+'</h3><div class="links064">'+link('organizers/'+o['id']+'/','Профиль организатора')+link(calendar_link(organizer=o['id']),'Выставки организатора')+link(o['website'],'Официальный сайт',True)+'</div></div>' for o in orgs)
 if e.get('organizerContact'):orgh=orghtml+link(e['organizerContact'],'Контакты проекта на официальном сайте',True)
 else:orgh=orghtml
 venue='<h2>Место проведения</h2><h3>'+link(calendar_link(venue=e['venueId']),e['venue'])+'</h3>'
 if e['address']:venue+=paragraph(e['address'])
 if e['venueUrl']:venue+=link(e['venueUrl'],'Адрес и информация о проезде',True)
 files=link(e['ics'],'Скачать .ics',False,'button064')
 files=files.replace('<a ',f'<a download="EXPOSREDA_{id}.ics" ',1)
 if e['poster']:
  poster=link(e['poster'],'Скачать афишу',False,'button064').replace('<a ',f'<a download="EXPOSREDA_{id}_1080.jpg" ',1)
  files=poster+files
 sources='<ul>'+ (('<li>'+link(support['sourceUrl'],support['sourceName'],True)+'</li>') if support else '') +''.join('<li>'+link(s['url'],s['name'],True)+'</li>' for s in e['sources'])+'</ul>'
 if e.get('sourcePresentation')=='text':
  sources='<ul class="small064">'+''.join('<li>'+E(x['name'])+' · '+E(__import__('urllib.parse',fromlist=['urlparse']).urlparse(x['url']).netloc)+'</li>' for x in e['sources'])+'</ul>'
 checked='Проверено '+date.fromisoformat(e['checkedAt']).strftime('%d.%m.%Y') if e['checkedAt'] else 'Дата редакционной проверки пока не указана.'
 # JSON-LD uses factual edition data and optional identities only.
 ld={'@context':'https://schema.org','@type':'Event','name':name,'startDate':e['start'],'endDate':e['end'],'description':e['summary'],'url':f'https://exposreda.ru/exhibitions/{id}/','image':'https://exposreda.ru/'+e['cover'],'eventStatus':'https://schema.org/'+{'Отменена':'EventCancelled','Перенесена':'EventPostponed'}.get(e.get('override'),'EventScheduled'),'location':{'@type':'Place','name':e['venue'],'address':{'@type':'PostalAddress','streetAddress':e['address'],'addressLocality':e['city'],'addressCountry':e['country']}},'organizer':[{'@type':'Organization','name':o['name'],'url':o['website']} for o in orgs]}
 page=head(name,e['summary'],f'exhibitions/{id}/',og_image=e['cover'])+f'<body class="event064" data-event-id="{id}">'+header()+f'''<main><a class="return064 calendar-return064" href="{E(calendar_link(month=e['start'][:7],period=''))}">К календарю выставок</a><section class="event-heading064"><div class="eyebrow064"><span class="status052" data-event-status>Запланировано</span><span>{E(e['topic'])}</span>{recbadge}</div><h1>{E(name)}</h1><div class="event-facts064"><strong data-event-dates>{E(date_text)}</strong> · {link(calendar_link(city=e['city'],country=e['country']),e['city'])}, {link(calendar_link(country=e['country']),e['country'])}<br>{link(calendar_link(venue=e['venueId']),e['venue'])}</div><div class="event-org064">Организатор{'ы' if len(orgs)>1 else ''} · {orglinks}</div><p class="lead064">{E(e['summary'])}</p><div class="actions064">{actions}</div><p id="action-status064" class="action-status064" role="status" aria-live="polite"></p></section><figure class="event-cover064"><img src="{E(e['cover'])}" width="1920" height="1080" alt="Редакционная афиша {E(name)}"><figcaption>{E(e['coverCaption'])}</figcaption></figure><div class="content064"><div class="about064"><section class="event-section064"><h2>О выставке</h2>{about}</section>{focus}</div><aside class="visit064">{visit}</aside><div class="extras064">{recsection}<section class="event-section064"><h2>Организатор{'ы' if len(orgs)>1 else ''}</h2>{orgh}</section><section class="event-section064">{venue}</section><section class="event-section064" id="materials064" hidden><h2>Материалы ЭКСПОСРЕДЫ</h2><div id="material-links064"></div></section><section class="event-section064"><h2>Сохранить для поездки</h2><div class="actions064">{files}</div></section></div></div><section class="more064" id="related-section064"><h2>Другие выставки</h2><div class="related064" id="related064"></div><p>{link(calendar_link(),'Все выставки')}</p></section><section class="sources064"><p>Редакция ЭКСПОСРЕДЫ · {E(checked)}</p><details><summary>Источники информации</summary>{sources}</details></section></main>'''+footer()+f'''<dialog id="calendar-dialog064"><button class="close064" data-close-dialog aria-label="Закрыть">×</button><h2>В личный календарь</h2><p>{E(name)}</p><p data-event-dates>{E(date_text)}</p><p class="small064">Скачайте файл и откройте его в приложении календаря.</p><a class="button064 primary064" href="{E(e['ics'])}" download="EXPOSREDA_{id}.ics">Скачать .ics</a></dialog><div class="share-status064" id="share-status064" role="status" aria-live="polite"></div><script type="application/ld+json">{json.dumps(ld,ensure_ascii=False).replace('</','<\\/')}</script><script src="assets/detail064.js?v=06820archive1"></script><link rel="stylesheet" href="assets/search064.css?v=065content1"><script src="assets/search064.js?v=065content1"></script><link rel="stylesheet" href="assets/layout064.css?v=065content1"><link rel="stylesheet" href="assets/shell064.css?v=065content1"><script src="assets/menu064.js?v=0661seo1"></script><script src="assets/metrika0661-config.js?v=0661seo1"></script><script src="assets/metrika0661.js?v=0661seo1"></script><link rel="stylesheet" href="assets/project06815.css?v=06818expik1"><script src="assets/about06815.js?v=06815project1"></script><script src="assets/expik06819-tips.js?v=06820tips1"></script><script src="assets/project06815.js?v=06819expik1"></script><link rel="stylesheet" href="assets/controls06818.css?v=06820controls1"></body></html>'''
 return page

def archived_now(e):
 zone=ZoneInfo(e.get('timezone') or 'Europe/Moscow');now=datetime.now(zone)
 today=now.date().isoformat()
 return e['end']<today or (e['end']==today and bool(re.fullmatch(r'([01]\d|2[0-3]):[0-5]\d',e.get('closingTime',''))) and now.strftime('%H:%M')>=e['closingTime'])

def static_profile_events(org,archived=False):
 rows=[]
 for e in EVENTS:
  if org['id'] not in e['organizerIds'] or archived_now(e)!=archived:continue
  rows.append('<p>'+link('exhibitions/'+e['id']+'/',e['title'])+' · '+E(e['start']+' — '+e['end'])+' · '+E(e['city'])+'</p>')
 return ''.join(rows)

def organizer_page(org):
 id=org['id'];checked=date.fromisoformat(org['checkedAt']).strftime('%d.%m.%Y') if org.get('checkedAt') else ''
 website=link(org['website'],'Официальный сайт',True,'button064') if org.get('website') else ''
 checked_label='Редакция ЭКСПОСРЕДЫ · Проверено '+checked if checked else 'Дата редакционной проверки пока не указана.'
 upcoming=static_profile_events(org);past=static_profile_events(org,True)
 tip=org.get('tip') or 'Перед участием уточните актуальные даты, программу и условия регистрации у организатора.'
 return head(org['name'],org['description'],f'organizers/{id}/')+f'<body class="organizer064" data-organizer-id="{id}">'+header()+f'''<main><div class="organizer-heading064"><h1>{E(org['name'])}</h1></div><section class="profile-events064"><h2>Об организаторе</h2><p class="lead064">{E(org['description'])}</p><div class="event-section064"><h2>Совет Экспика</h2><p>{E(tip)}</p></div></section><div class="actions064">{website}</div><section class="profile-events064" id="profile-upcoming064"><h2>Выставки в афише</h2><div id="upcoming-events064">{upcoming or paragraph('В текущей афише пока нет мероприятий организатора.')}</div></section><details id="profile-archive064" {"open" if past else "hidden"}><summary>Архив выставок</summary><div id="past-events064">{past}</div></details><section class="sources064"><p>{E(checked_label)}</p><details><summary>Источники информации и контакты</summary><ul>{''.join('<li>'+link(u,'Официальный источник и контакты',True)+'</li>' for u in org.get('sources',[]))}</ul></details></section></main>'''+footer()+'''<script src="assets/detail064.js?v=06820archive1"></script><link rel="stylesheet" href="assets/search064.css?v=065content1"><script src="assets/search064.js?v=065content1"></script><link rel="stylesheet" href="assets/layout064.css?v=065content1"><link rel="stylesheet" href="assets/shell064.css?v=065content1"><script src="assets/menu064.js?v=0661seo1"></script><script src="assets/metrika0661-config.js?v=0661seo1"></script><script src="assets/metrika0661.js?v=0661seo1"></script><link rel="stylesheet" href="assets/project06815.css?v=06818expik1"><script src="assets/about06815.js?v=06815project1"></script><script src="assets/expik06819-tips.js?v=06820tips1"></script><script src="assets/project06815.js?v=06819expik1"></script><link rel="stylesheet" href="assets/controls06818.css?v=06820controls1"></body></html>'''

for e in EVENTS:
 folder=DEST/'exhibitions'/e['id'];folder.mkdir(parents=True,exist_ok=True)
 # Existing event pages may contain manually curated editorial content.
 if not (folder/'index.html').exists():
  (folder/'index.html').write_text(event_page(e),encoding='utf-8')
 (folder/'event.ics').write_bytes(ics(e))
for o in DATA['organizers']:
 folder=DEST/'organizers'/o['id'];folder.mkdir(parents=True,exist_ok=True)
 # Existing profiles are editorial records; never regenerate over them.
 if not (folder/'index.html').exists():
  (folder/'index.html').write_text(organizer_page(o),encoding='utf-8')
# Preserve old article and other sitemap entries; append the edition/profile paths.
p=DEST/'sitemap.xml';s=p.read_text()
known=set(re.findall(r'<loc>(.*?)</loc>',s))
new=[]
for section,rows in [('exhibitions',EVENTS),('organizers',DATA['organizers'])]:
 for x in rows:
  url=f'https://exposreda.ru/{section}/{x["id"]}/'
  if url not in known:new.append('<url><loc>'+xml_escape(url)+'</loc></url>')
p.write_text(s.replace('</urlset>',''.join(new)+'</urlset>'))
print('Created missing pages only; preserved existing editorial HTML, updated calendar downloads and sitemap.')
