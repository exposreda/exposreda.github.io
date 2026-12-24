import json, pathlib, datetime as dt, collections, xml.etree.ElementTree as ET, struct
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
root=pathlib.Path('.')
base='https://exposreda.ru/'
issues=[]
def issue(code,detail): issues.append((code,str(detail)))
def data(path,key):
    s=(root/path).read_text(encoding='utf-8')
    return json.JSONDecoder().raw_decode(s[s.index('{'):])[0][key]
def exists(url):
    p=root/unquote(urlsplit(url).path.lstrip('/'))
    return (p/'index.html').is_file() if p.is_dir() else p.is_file()
def duplicates(rows,key,label):
    for k,n in collections.Counter(str(x.get(key)) for x in rows).items():
        if n>1: issue('DUPLICATE '+label,k)
def webp_size(p):
    b=p.read_bytes()
    if b[:4]!=b'RIFF' or b[8:12]!=b'WEBP': raise ValueError('Not WebP')
    i=12
    while i+8<=len(b):
        kind=b[i:i+4]; n=int.from_bytes(b[i+4:i+8],'little'); c=b[i+8:i+8+n]
        if kind==b'VP8X': return (1+int.from_bytes(c[4:7],'little'),1+int.from_bytes(c[7:10],'little'))
        if kind==b'VP8L': 
            v=int.from_bytes(c[1:5],'little'); return (1+(v&16383),1+((v>>14)&16383))
        if kind==b'VP8 ' and c[3:6]==b'\x9d\x01\x2a': return (int.from_bytes(c[6:8],'little')&16383,int.from_bytes(c[8:10],'little')&16383)
        i+=8+n+(n%2)
    raise ValueError('Unknown WebP dimensions')
events=data('assets/events064-data.js','events')
pubs=[x for x in data('assets/editorial055.js','publications') if x.get('status')=='published' and dt.datetime.fromisoformat(x['publishedAt'])<=dt.datetime.now(dt.timezone.utc)]
duplicates(events,'id','event ID'); duplicates(pubs,'id','article ID')
months=collections.Counter()
for x in events:
    try:
        if x.get('datePrecision')=='month':
            start=dt.date.fromisoformat(x['start']+'-01'); end=dt.date.fromisoformat(x['end']+'-01')
        else:
            start=dt.date.fromisoformat(x['start']); end=dt.date.fromisoformat(x['end'])
        if end<start: issue('DATE ORDER',x['id'])
        if start.year==2027: months[start.month]+=1
    except (ValueError,KeyError): issue('INVALID DATE',x.get('id'))
for m,n in sorted(months.items()):
    if n>31: issue('MONTH LIMIT',f'2027-{m:02}: {n}/31')
for x in events+pubs:
    cover=x.get('cover',''); label=x.get('id')
    if not cover: issue('MISSING COVER',label); continue
    p=root/urlsplit(cover).path.lstrip('/')
    if p.suffix.lower()!='.webp': issue('COVER FORMAT',f'{label}: {cover}'); continue
    try:
        size=webp_size(p)
        if size!=(1920,1080): issue('COVER SIZE',f'{label}: {size}')
    except (OSError,ValueError,IndexError) as e: issue('COVER FILE',f'{label}: {e}')
ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
urls=[x.text for x in ET.parse('sitemap.xml').findall('s:url/s:loc',ns)]
for u,n in collections.Counter(urls).items():
    if n>1: issue('SITEMAP DUPLICATE',u)
    if not u or not u.startswith(base) or not exists(u): issue('SITEMAP PATH',u)
for x in events:
    u=base+'exhibitions/'+x['id']+'/'
    if not exists(u): issue('EVENT PAGE',u)
    elif u not in urls: issue('EVENT SITEMAP',u)
class Canonical(HTMLParser):
    url=None
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='link' and 'canonical' in a.get('rel','').lower().split(): self.url=a.get('href')
for x in pubs:
    candidates=[base+'articles/'+str(x['id'])+'/',base+'articles/'+str(x.get('slug') or x['id'])+'/']
    for u in list(candidates):
        if exists(u):
            parser=Canonical()
            parser.feed((root/urlsplit(u).path.lstrip('/')/'index.html').read_text(encoding='utf-8'))
            if parser.url and parser.url.startswith(base) and exists(parser.url): candidates.append(parser.url)
    if not any(exists(u) for u in candidates): issue('ARTICLE PAGE',x['id'])
    if not any(u in urls for u in candidates): issue('ARTICLE SITEMAP',x['id'])
for name,expected in [('rss.xml',[x for x in pubs if x['kind']=='news']),('rss-all.xml',pubs)]:
    items=ET.parse(name).findall('./channel/item')
    titles=collections.Counter(i.findtext('title') for i in items)
    for x in expected:
        if titles[x['title']]!=1: issue('RSS COVERAGE',f"{name}: {x['id']} count={titles[x['title']]}")
    for i in items:
        u=i.findtext('link','')
        if not u.startswith(base) or not exists(u): issue('RSS PATH',f'{name}: {u}')
    for guid,n in collections.Counter(i.findtext('guid') for i in items).items():
        if n>1: issue('RSS DUPLICATE GUID',f'{name}: {guid}')
lines=['# EXPO technical audit','',f'Events: {len(events)}; publications: {len(pubs)}; sitemap: {len(urls)}; findings: {len(issues)}','','## 2027 calendar (start month)']+[f'- {m:02}: {months[m]}/31' for m in range(1,13)]+['','## Findings']+[f'- {k}: {v}' for k,v in issues]
report='\n'.join(lines)+'\n'
pathlib.Path('expo-audit.md').write_text(report,encoding='utf-8')
print(report)
if issues: raise SystemExit(1)
