from pathlib import Path
import json,re,html
from datetime import datetime
from zoneinfo import ZoneInfo
R=Path(__file__).resolve().parents[1]
E=lambda x:html.escape(str(x),quote=True)
s=(R/'assets/editorial055.js').read_text();cfg=json.loads(re.search(r'const editorial055 = (.*);\nconst published055',s,re.S).group(1))
import runpy
runpy.run_path(str(R/'tools/build-home06811.py'))
base=(R/'index.html').read_text()
# Publish pre-rendered full text at the existing stable /articles/<id>/ URLs.
for x in cfg['publications']:
 url=f'https://exposreda.ru/articles/{x["id"]}/';cover='https://exposreda.ru/'+x['cover'];page=base
 page=page.replace('<base href="./">','<base href="../../">',1).replace('<body>','<body class="article-mode">',1)
 page=page.replace('<title>ЭКСПОСРЕДА — Выставки. Люди. Идеи. Опыт.</title>',f'<title>{E(x["title"])} — ЭКСПОСРЕДА</title>',1)
 page=page.replace('<link rel="canonical" href="https://exposreda.ru/">',f'<link rel="canonical" href="{url}">',1)
 page=page.replace('content="ЭКСПОСРЕДА — выставки, люди, идеи, опыт"',f'content="{E(x["summary"])}"',1)
 page=re.sub(r'<meta property="og:image"[^>]+>',f'<meta property="og:image" content="{E(cover)}">',page,1)
 page=page.replace('property="og:image:width" content="1200"','property="og:image:width" content="1920"',1).replace('property="og:image:height" content="630"','property="og:image:height" content="1080"',1)
 meta=f'<meta property="og:type" content="article"><meta property="og:title" content="{E(x["title"])}"><meta property="og:description" content="{E(x["summary"])}"><meta property="og:url" content="{url}">'
 page=page.replace('</head>',meta+'</head>',1)
 stamp=datetime.fromisoformat(x['publishedAt']).astimezone(ZoneInfo('Europe/Moscow'))
 months=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря']
 byline='Редакция ЭКСПОСРЕДЫ'+(f' · {stamp.day} {months[stamp.month-1]} {stamp.year} г.' if x['kind']=='news' else '')
 body=f'<a class="back" href="./">К материалам</a><p class="tag">{E(x["rubric"])}</p><h1>{E(x["title"])}</h1><p class="muted">{E(byline)}</p><img class="article-cover" width="1920" height="1080" src="{E(x["cover"])}" alt="{E(x["title"])}"><p class="cover-credit065">{E(x["coverCaption"])}'
 body+='</p><div class="article-body"><p><strong>'+E(x['summary'])+'</strong></p>'
 for h,t in x['body']:body+='<h2>'+E(h)+'</h2>'+''.join('<p>'+E(v)+'</p>' for v in re.split(r'\n\s*\n',t))
 for y in x.get('archiveImages',[]):body+=f'<figure class="archive0687"><img src="{E(y["image"])}" alt="{E(y["caption"])}" loading="lazy"><figcaption>{E(y["caption"])}</figcaption></figure>'
 if x.get('editorialNote'):body+='<p class="muted">'+E(x['editorialNote'])+'</p>'
 if x.get('sources'):
  body+='<section class="article-sources065" aria-label="Источники публикации"><h2>Источники</h2><ul>'+''.join(f'<li>{E(y["title"])}</li>' for y in x['sources'])+'</ul>'
  if x.get('checkedAt'):body+='<p>Проверено редакцией: '+E('.'.join(reversed(x['checkedAt'].split('-'))))+'.</p>'
  body+='</section>'
 body+='</div>'
 page=page.replace('<section id="hero" class="hero">','<section id="hero" class="hero hidden">',1).replace('<section id="feed">','<section id="feed" class="hidden">',1)
 page=page.replace('<article id="article" class="hidden"></article>','<article id="article">'+body+'</article>',1)
 assert '<article id="article">' in page
 ld={'@context':'https://schema.org','@type':'Article','headline':x['title'],'description':x['summary'],'image':cover,'datePublished':x['publishedAt'],'author':{'@type':'Organization','name':'Редакция ЭКСПОСРЕДЫ'},'publisher':{'@type':'Organization','name':'ЭКСПОСРЕДА','url':'https://exposreda.ru/'},'mainEntityOfPage':url,'inLanguage':'ru'}
 page=page.replace('</head>','<script type="application/ld+json">'+json.dumps(ld,ensure_ascii=False).replace('</','<\\/')+'</script></head>',1)
 folder=R/'articles'/str(x['id']);folder.mkdir(exist_ok=True);(folder/'index.html').write_text(page)
# Index only real public documents, not legacy article redirects or private tools/search states.
reg=json.loads((R/'assets/events064-data.js').read_text().removeprefix('window.Expo064 = ').rstrip().removesuffix(';'))
urls=['https://exposreda.ru/','https://exposreda.ru/about/']+[f'https://exposreda.ru/articles/{x["id"]}/' for x in cfg['publications']]+[f'https://exposreda.ru/{section}/{x["id"]}/' for section,rows in [('exhibitions',reg['events']),('organizers',reg['organizers'])] for x in rows]
(R/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('<url><loc>'+E(u)+'</loc></url>\n' for u in urls)+'</urlset>\n')
print('Prepared:',len(urls),'public URLs,',len(cfg['publications']),'pre-rendered articles')
