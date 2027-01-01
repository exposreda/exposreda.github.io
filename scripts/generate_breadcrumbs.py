"""Add missing BreadcrumbList to canonical detail pages."""
import pathlib,json,xml.etree.ElementTree as ET
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import re
base='https://exposreda.ru/'
class Head(HTMLParser):
    def __init__(self):
        super().__init__(); self.head=False; self.title=False; self.parts=[]; self.canonical=[]; self.skip=False
    def handle_starttag(self,t,attrs):
        a=dict(attrs)
        if t=='head': self.head=True
        if not self.head: return
        if t=='title': self.title=True
        if t=='link' and 'canonical' in (a.get('rel') or '').lower().split(): self.canonical.append(a.get('href'))
        if t=='meta' and ((a.get('name') or '').lower() in ('robots','googlebot') and 'noindex' in (a.get('content') or '').lower() or (a.get('http-equiv') or '').lower()=='refresh'): self.skip=True
    def handle_endtag(self,t):
        if t=='head': self.head=False
        if t=='title': self.title=False
    def handle_data(self,s):
        if self.head and self.title: self.parts.append(s)
ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
count=0
for u in sorted(set(x.text for x in ET.parse('sitemap.xml').findall('s:url/s:loc',ns) if x.text)):
    if not u.startswith(base): continue
    path=unquote(urlsplit(u).path).lstrip('/')
    if path.split('/')[0] not in ('articles','exhibitions','organizers','venues'): continue
    p=pathlib.Path(path)
    if p.is_dir(): p=p/'index.html'
    if not p.is_file(): continue
    s=p.read_text(encoding='utf-8')
    if 'BreadcrumbList' in s: continue
    h=Head(); h.feed(s)
    if h.skip or h.canonical!=[u]: continue
    title=''.join(h.parts).strip()
    for suffix in (' | ЭКСПОСРЕДА',' — ЭКСПОСРЕДА'):
        if title.endswith(suffix): title=title[:-len(suffix)]
    if not title: continue
    trail=[('ЭКСПОСРЕДА',base),('Каталог материалов',base+'catalog/'),(title,u)]
    obj={'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':i,'name':name,'item':url} for i,(name,url) in enumerate(trail,1)]}
    markup='<script type="application/ld+json">'+json.dumps(obj,ensure_ascii=False).replace('<','\\u003c')+'</script>'
    out,n=re.subn(r'</head>',lambda m:markup+m.group(0),s,count=1,flags=re.I)
    if n: p.write_text(out,encoding='utf-8'); count+=1
print('Breadcrumb pages updated:',count)
