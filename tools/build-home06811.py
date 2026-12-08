"""Pre-render the same latest-news and fixed-rubric selection as home06811.js."""
from pathlib import Path
from datetime import datetime
import html,json,re
R=Path(__file__).resolve().parents[1]
E=lambda v:html.escape(str(v),quote=True)
s=(R/'assets/editorial055.js').read_text()
data=json.loads(re.search(r'const editorial055 = (.*);\nconst published055',s,re.S).group(1))
slots=json.loads((R/'assets/home06811-config.js').read_text().split(' = ',1)[1].strip().removesuffix(';'))
now=datetime.now().astimezone()
items=sorted([x for x in data['publications'] if x['status']=='published' and x['kind'] in ('article','news') and datetime.fromisoformat(x['publishedAt'])<=now],key=lambda x:(datetime.fromisoformat(x['publishedAt']),x['id']),reverse=True)
news=next((x for x in items if x['rubric']=='Новости EXPO' and x['kind']=='news'),None)
assert news and all(any(x['rubric'] in slot['aliases'] for x in items) for slot in slots)
def link(x,cls,body):return f'<a class="{cls}" href="articles/{x["id"]}/">{body}</a>'
def cover(x,eager=False):return f'<img class="rubric-cover06811" width="1920" height="1080" src="{E(x["cover"])}" alt="Обложка: {E(x["title"])}" loading="{"eager" if eager else "lazy"}">'
def tag(name):
 from urllib.parse import urlencode
 return '<a class="rubric-name06811" href="./#'+E(urlencode({'section':'Материалы','rubric':name}))+'">'+E(name)+'</a>'
stamp=datetime.fromisoformat(news['publishedAt']).astimezone(__import__('zoneinfo').ZoneInfo('Europe/Moscow'))
months=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря']
date=f'{stamp.day} {months[stamp.month-1]} {stamp.year} г.'
hero=f'<div class="news-feature06811" data-rubric="Новости EXPO" data-article-id="{news["id"]}">'+link(news,'news-picture06811',cover(news,True))+'<div class="news-copy06811">'+tag('Новости EXPO')+'<h1>'+link(news,'',E(news['title']))+'</h1><p class="muted news-date06811">'+E(date)+'</p><p class="news-summary06811">'+E(news['summary'])+'</p>'+link(news,'home-read06811','Читать новость')+'</div></div>'
cards=''
for slot in slots:
 x=next(x for x in items if x['rubric'] in slot['aliases'])
 cards+=f'<article class="rubric-card06811" data-rubric="{E(slot["name"])}" data-article-id="{x["id"]}">'+link(x,'rubric-picture06811',cover(x))+'<div class="rubric-meta06811">'+tag(slot['name'])+'</div><h3 class="rubric-title06811">'+link(x,'',E(x['title']))+'</h3></article>'
p=R/'index.html';page=p.read_text()
def replace_marked(page,part,content,initial):
 start=f'<!-- home06811:{part}:start -->';end=f'<!-- home06811:{part}:end -->'
 if start in page:return re.sub(re.escape(start)+'.*?'+re.escape(end),lambda m:start+content+end,page,count=1,flags=re.S)
 assert initial in page,part
 return page.replace(initial,start+content+end,1)
oldhero=re.search(r'<section id="hero" class="hero">(.*?)</section><section id="feed">',page,re.S).group(1)
page=replace_marked(page,'hero',hero,oldhero)
# Preserve the #cards element for the SPA; replace its contents using markers.
if '<!-- home06811:cards:start -->' not in page:
 page=page.replace('<div class="cards" id="cards"></div>','<div class="cards rubric-grid06811" id="cards"><!-- home06811:cards:start --><!-- home06811:cards:end --></div>',1)
page=replace_marked(page,'cards',cards,'')
more='<nav class="home-more06811" aria-label="Архив материалов"><a href="./#section=Материалы">Все материалы</a></nav>'
if '<!-- home06811:more:start -->' not in page:
 marker='<!-- home06811:cards:end --></div>'
 page=page.replace(marker,marker+'<!-- home06811:more:start --><!-- home06811:more:end -->',1)
page=replace_marked(page,'more',more,'')
page=page.replace('<h2 id="heading">Последние материалы</h2>','<h2 id="heading">Последнее в рубриках</h2>',1)
p.write_text(page)
print('Homepage pre-rendered:',news['id'],[next(x['id'] for x in items if x['rubric'] in slot['aliases']) for slot in slots])
