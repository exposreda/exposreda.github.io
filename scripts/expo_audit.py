import json, pathlib, datetime as dt, collections, xml.etree.ElementTree as ET, struct
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
root=pathlib.Path('.')
base='https://exposreda.ru/'
issues=[]
pending=[]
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
class Structured(HTMLParser):
    def __init__(self):
        super().__init__()
        self.blocks=[]; self.active=False; self.buf=[]; self.canonicals=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='link' and 'canonical' in a.get('rel','').lower().split(): self.canonicals.append(a.get('href'))
        if tag=='script' and a.get('type','').lower()=='application/ld+json':
            self.active=True; self.buf=[]
    def handle_data(self,value):
        if self.active: self.buf.append(value)
    def handle_endtag(self,tag):
        if tag=='script' and self.active:
            self.blocks.append(''.join(self.buf)); self.active=False
def nodes(obj):
    if isinstance(obj,list):
        for v in obj: yield from nodes(v)
    elif isinstance(obj,dict):
        yield obj
        if '@graph' in obj: yield from nodes(obj['@graph'])
def schema_check(url,row,event):
    p=root/urlsplit(url).path.lstrip('/')/'index.html'
    if not p.is_file(): return
    parser=Structured(); parser.feed(p.read_text(encoding='utf-8'))
    if parser.canonicals!=[url]: issue('SCHEMA CANONICAL',url)
    entities=[]
    for block in parser.blocks:
        try: entities.extend(nodes(json.loads(block)))
        except ValueError: issue('JSON-LD INVALID',url)
    def types(n):
        t=n.get('@type',[])
        return [t] if isinstance(t,str) else t if isinstance(t,list) else []
    wanted={'Event','BusinessEvent','ExhibitionEvent'} if event else {'Article','NewsArticle','BlogPosting','Report'}
    matches=[n for n in entities if wanted.intersection(types(n))]
    if len(matches)!=1:
        issue('SCHEMA ENTITY COUNT',f'{url}: {len(matches)}'); return
    n=matches[0]
    if n.get('name' if event else 'headline')!=row.get('title'): issue('SCHEMA TITLE',url)
    if event:
        if row.get('datePrecision')!='month':
            for field,key in [('startDate','start'),('endDate','end')]:
                if str(n.get(field,''))[:10]!=row.get(key): issue('SCHEMA DATE',f'{url}: {field}')
        elif n.get('startDate') or n.get('endDate'): issue('SCHEMA UNCONFIRMED DATE',url)
        if not n.get('location'):
            venue=str(row.get('venue') or '').strip().casefold()
            if venue in ('', 'уточняется', 'не подтверждено', 'согласовывается'):
                pending.append(('VENUE UNCONFIRMED',url))
            else: issue('SCHEMA LOCATION',url)
    else:
        if str(n.get('datePublished',''))[:10]!=str(row.get('publishedAt',''))[:10]: issue('SCHEMA PUBLICATION DATE',url)
        if not n.get('author') or not n.get('publisher'): issue('SCHEMA AUTHOR/PUBLISHER',url)
    if sum('BreadcrumbList' in types(v) for v in entities)>1: issue('SCHEMA DUPLICATE BREADCRUMB',url)
for x in events:
    schema_check(base+'exhibitions/'+x['id']+'/',x,True)
for x in pubs:
    for slug in dict.fromkeys([str(x.get('slug') or x['id']),str(x['id'])]):
        u=base+'articles/'+slug+'/'
        if not exists(u): continue
        p=Canonical(); p.feed((root/urlsplit(u).path.lstrip('/')/'index.html').read_text(encoding='utf-8'))
        target=p.url or u
        if target.startswith(base+'articles/') and exists(target):
            schema_check(target,x,False); break
# Metadata audit of sitemap URLs (canonical indexable HTML pages).
class PageMetadata(HTMLParser):
    def __init__(self):
        super().__init__()
        self.titles=[]; self.descriptions=[]; self.canonicals=[]
        self.in_title=False; self.buf=[]; self.noindex=False
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='title':
            self.in_title=True; self.buf=[]
        if tag=='meta':
            name=(a.get('name') or '').lower()
            content=a.get('content') or ''
            if name=='description': self.descriptions.append(content)
            if name in ('robots','googlebot') and 'noindex' in content.lower(): self.noindex=True
            if (a.get('http-equiv') or '').lower()=='refresh': self.noindex=True
        if tag=='link' and 'canonical' in (a.get('rel') or '').lower().split():
            self.canonicals.append(a.get('href'))
    def handle_data(self,value):
        if self.in_title: self.buf.append(value)
    def handle_endtag(self,tag):
        if tag=='title' and self.in_title:
            self.titles.append(''.join(self.buf)); self.in_title=False
def normalize_meta(value):
    return ' '.join(value.split()).casefold()
meta_groups={'TITLE':collections.defaultdict(list),'DESCRIPTION':collections.defaultdict(list)}
meta_advice=[]
meta_checked=0
for u in sorted(set(v for v in urls if v and v.startswith(base))):
    p=root/unquote(urlsplit(u).path.lstrip('/'))
    if p.is_dir(): p=p/'index.html'
    if not p.is_file() or p.suffix.lower() not in ('.html','.htm'): continue
    m=PageMetadata(); m.feed(p.read_text(encoding='utf-8'))
    if m.noindex:
        issue('METADATA NONINDEXABLE SITEMAP',u); continue
    if m.canonicals!=[u]:
        issue('METADATA CANONICAL',f'{u}: {m.canonicals}')
        if m.canonicals and u not in m.canonicals: continue
    meta_checked+=1
    for label,values,low,high in [('TITLE',m.titles,30,65),('DESCRIPTION',m.descriptions,70,160)]:
        if len(values)!=1 or not normalize_meta(values[0]):
            issue('METADATA '+label,f'{u}: missing, empty or multiple tags'); continue
        value=' '.join(values[0].split())
        meta_groups[label][normalize_meta(value)].append(u)
        if not low<=len(value)<=high:
            meta_advice.append((label,f'{u}: {len(value)} characters'))
for label,groups in meta_groups.items():
    for value,group in groups.items():
        if len(group)>1:
            issue('METADATA DUPLICATE '+label,' | '.join(group))
# Static internal link audit. JS-rendered links are outside this check.
from urllib.parse import urljoin
class InternalLinks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.hrefs=[]; self.base_href=None
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='base' and self.base_href is None and a.get('href'):
            self.base_href=a['href']
        if tag in ('a','area') and a.get('href'):
            self.hrefs.append(a['href'])
def local_path(u):
    p=unquote(urlsplit(u).path)
    return p[:-10] if p.endswith('/index.html') else p
indexed={local_path(u):u for u in urls if u and u.startswith(base)}
incoming=collections.defaultdict(set)
broken=collections.defaultdict(set)
link_checked=0
for u in sorted(set(indexed.values())):
    p=root/unquote(urlsplit(u).path.lstrip('/'))
    if p.is_dir(): p=p/'index.html'
    if not p.is_file() or p.suffix.lower() not in ('.html','.htm'): continue
    parser=InternalLinks(); parser.feed(p.read_text(encoding='utf-8'))
    link_checked+=1
    effective=urljoin(u,parser.base_href or u)
    for href in set(parser.hrefs):
        href=href.strip()
        if not href or href.startswith('#'): continue
        try:
            target=urlsplit(urljoin(effective,href))
            if target.scheme not in ('http','https') or target.hostname!='exposreda.ru': continue
            clean=base.rstrip('/')+target.path
            key=local_path(clean)
            if not exists(clean):
                broken[clean].add(u); continue
            if key not in indexed and key+'/' in indexed: key+='/'
            if key in indexed and indexed[key]!=u: incoming[key].add(u)
        except (ValueError,OSError): continue
# Measure shortest static navigation distance from the home page.
outgoing=collections.defaultdict(set)
for key,sources in incoming.items():
    for source in sources: outgoing[local_path(source)].add(key)
depth={'/':0}
queue=collections.deque(['/'])
while queue:
    source=queue.popleft()
    for target in outgoing[source]:
        if target not in depth:
            depth[target]=depth[source]+1
            queue.append(target)
depth_counts=collections.Counter(depth.values())
depth_advice=[('STATIC DEPTH OVER 3',f'{indexed[k]}: {d} clicks') for k,d in sorted(depth.items()) if d>3 and k in indexed]
depth_advice += [('STATIC UNREACHABLE',u) for k,u in sorted(indexed.items()) if k not in depth]
# Advisory only: dynamic navigation and JS-generated links can change reachability.
print(f'Static link coverage: {sum(bool(incoming[k]) for k in indexed if k != chr(47))}/{sum(k != chr(47) for k in indexed)} non-home sitemap pages with inbound links; {len(broken)} missing targets')
link_advice=[('BROKEN STATIC LINK',f'{target}: '+ ' | '.join(sorted(sources))) for target,sources in sorted(broken.items())]
link_advice += [('NO STATIC INBOUND LINK',u) for key,u in sorted(indexed.items()) if key!='/' and not incoming[key]]
lines=['# EXPO technical audit','',f'Events: {len(events)}; publications: {len(pubs)}; sitemap: {len(urls)}; findings: {len(issues)}','','## 2027 calendar (start month)']+[f'- {m:02}: {months[m]}' for m in range(1,13)]+['','## Findings']+[f'- {k}: {v}' for k,v in issues]
lines+=['','## Pending editorial verification']+[f'- {k}: {v}' for k,v in pending]
lines+=['',f'## Metadata length recommendations ({meta_checked} pages checked)']+[f'- {k}: {v}' for k,v in meta_advice]
lines+=['',f'## Static internal links ({link_checked} pages; advisory only)']+[f'- {k}: {v}' for k,v in link_advice]
lines+=['','## Static navigation depth (advisory)']+[f'- {d} clicks: {n} pages' for d,n in sorted(depth_counts.items())]+[f'- {k}: {v}' for k,v in depth_advice]
# Breadcrumb structured data coverage; recommendations, not indexing requirements.
breadcrumb_advice=[]
breadcrumb_checked=0
breadcrumb_present=0
for u in sorted(set(v for v in urls if v and v.startswith(base))):
    if not urlsplit(u).path.startswith(('/articles/','/exhibitions/','/organizers/','/venues/')): continue
    p=root/unquote(urlsplit(u).path.lstrip('/'))
    if p.is_dir(): p=p/'index.html'
    if not p.is_file(): continue
    parser=Structured(); parser.feed(p.read_text(encoding='utf-8'))
    breadcrumb_checked+=1
    matches=[]
    for block in parser.blocks:
        try:
            for n in nodes(json.loads(block)):
                t=n.get('@type',[])
                if t=='BreadcrumbList' or isinstance(t,list) and 'BreadcrumbList' in t: matches.append(n)
        except ValueError: continue
    if not matches:
        breadcrumb_advice.append(('BREADCRUMB MISSING',u)); continue
    breadcrumb_present+=1
    if len(matches)!=1:
        breadcrumb_advice.append(('BREADCRUMB MULTIPLE',u)); continue
    items=matches[0].get('itemListElement')
    if not isinstance(items,list) or len(items)<2 or any(not isinstance(x,dict) or x.get('@type')!='ListItem' or x.get('position')!=i or not x.get('name') or (i<len(items) and not x.get('item')) for i,x in enumerate(items,1)):
        breadcrumb_advice.append(('BREADCRUMB STRUCTURE',u))
lines+=['',f'## Breadcrumb coverage ({breadcrumb_present}/{breadcrumb_checked} pages; advisory)']+[f'- {k}: {v}' for k,v in breadcrumb_advice]
report='\n'.join(lines)+'\n'
pathlib.Path('expo-audit.md').write_text(report,encoding='utf-8')
print(report)
if issues: raise SystemExit(1)
