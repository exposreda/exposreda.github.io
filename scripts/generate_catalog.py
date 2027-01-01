"""Generate a human-readable directory of canonical sitemap pages."""
import pathlib, xml.etree.ElementTree as ET
from html.parser import HTMLParser
from html import escape
from urllib.parse import urlsplit, unquote
from collections import defaultdict
root=pathlib.Path('.')
base='https://exposreda.ru/'
class Head(HTMLParser):
    def __init__(self):
        super().__init__(); self.head=False; self.title=False; self.parts=[]; self.canonical=None; self.skip=False
    def handle_starttag(self,t,attrs):
        a=dict(attrs)
        if t=='head': self.head=True
        if not self.head: return
        if t=='title': self.title=True
        if t=='link' and 'canonical' in (a.get('rel') or '').lower().split(): self.canonical=a.get('href')
        if t=='meta' and ((a.get('name') or '').lower() in ('robots','googlebot') and 'noindex' in (a.get('content') or '').lower() or (a.get('http-equiv') or '').lower()=='refresh'): self.skip=True
    def handle_endtag(self,t):
        if t=='head': self.head=False
        if t=='title': self.title=False
    def handle_data(self,s):
        if self.head and self.title: self.parts.append(s)
groups=defaultdict(list)
labels={'articles':'Публикации','exhibitions':'Мероприятия','organizers':'Организаторы','venues':'Выставочные площадки'}
ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
for u in sorted(set(x.text for x in ET.parse('sitemap.xml').findall('s:url/s:loc',ns) if x.text)):
    if not u.startswith(base) or u in (base,base+'catalog/'): continue
    path=unquote(urlsplit(u).path).lstrip('/')
    p=root/path
    if p.is_dir(): p=p/'index.html'
    if not p.is_file() or p.suffix.lower()!='.html': continue
    h=Head(); h.feed(p.read_text(encoding='utf-8'))
    if h.skip or h.canonical!=u: continue
    title=''.join(h.parts).strip()
    if not title: continue
    for suffix in (' | ЭКСПОСРЕДА',' — ЭКСПОСРЕДА'):
        if title.endswith(suffix): title=title[:-len(suffix)]
    groups[labels.get(path.split('/')[0],'О проекте')].append((title,u))
# Reuse the existing project page shell, header, navigation and footer.
template=(root/'about/index.html').read_text(encoding='utf-8')
import re
template=re.sub(r'<title>.*?</title>','<title>Каталог материалов и выставок | ЭКСПОСРЕДА</title>',template,count=1,flags=re.S)
template=re.sub(r'<meta name="description"[^>]*>','<meta name="description" content="Каталог публикаций, выставок, организаторов и выставочных площадок ЭКСПОСРЕДЫ. Все разделы в одном списке.">',template,count=1)
template=template.replace('https://exposreda.ru/about/','https://exposreda.ru/catalog/')
template=template.replace('"@type": "AboutPage", "name": "О проекте ЭКСПОСРЕДА"','"@type": "CollectionPage", "name": "Каталог материалов ЭКСПОСРЕДЫ"')
template=re.sub(r'<script src="assets/about06815.js[^>]*></script>','',template)
template=re.sub(r'<meta property="og:(title|description)"[^>]*>','',template)
sections=[]
for i,(label,rows) in enumerate(groups.items()):
    links=''.join('<li><a href="'+escape(u,quote=True)+'">'+escape(t)+'</a></li>' for t,u in sorted(rows,key=lambda x:x[0].casefold()))
    sections.append('<section class="event-section064" id="catalog-'+str(i)+'"><h2>'+escape(label)+' ('+str(len(rows))+')</h2><ul>'+links+'</ul></section>')
nav=' · '.join('<a href="/catalog/#catalog-'+str(i)+'">'+escape(label)+'</a>' for i,label in enumerate(groups))
main='<main><h1>Каталог материалов ЭКСПОСРЕДЫ</h1><p>Все разделы проекта в одном месте.</p><p>'+nav+'</p>'+''.join(sections)+'</main>'
template,n=re.subn(r'<main(?:\s[^>]*)?>[\s\S]*?</main>',lambda _:main,template,count=1)
assert n==1 and groups
p=root/'catalog/index.html'; p.parent.mkdir(exist_ok=True); p.write_text(template,encoding='utf-8')
print('Catalog entries:',sum(map(len,groups.values())))
