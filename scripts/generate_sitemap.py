import pathlib, json, datetime, re, xml.etree.ElementTree as ET
from html.parser import HTMLParser
root=pathlib.Path('.')
base='https://exposreda.ru/'
ns='http://www.sitemaps.org/schemas/sitemap/0.9'
ET.register_namespace('',ns)
tag=lambda s:'{'+ns+'}'+s
class Meta(HTMLParser):
    def __init__(self):
        super().__init__(); self.canonical=None; self.noindex=False
    def handle_starttag(self,t,attrs):
        a=dict(attrs)
        if t=='link' and 'canonical' in a.get('rel','').lower().split(): self.canonical=a.get('href')
        if t=='meta' and a.get('name','').lower() in ('robots','googlebot') and 'noindex' in a.get('content','').lower(): self.noindex=True
def read_data(path):
    s=(root/path).read_text(encoding='utf-8')
    return json.JSONDecoder().raw_decode(s[s.index('{'):])[0]
def page(url):
    if not url.startswith(base) or any(c in url for c in ('?','#','..')): return None
    p=root/url[len(base):]
    if p.is_dir(): p=p/'index.html'
    if not p.is_file(): return None
    m=Meta(); m.feed(p.read_text(encoding='utf-8'))
    if m.noindex: return None
    return m
tree=ET.parse('sitemap.xml'); top=tree.getroot()
seen=set()
for node in list(top):
    url=node.findtext(tag('loc'))
    if not url or url in seen: top.remove(node); continue
    seen.add(url)
def add(url):
    m=page(url)
    if m is None: return False
    if m.canonical and m.canonical!=url:
        if page(m.canonical) is None: return False
        url=m.canonical
    if url not in seen:
        ET.SubElement(ET.SubElement(top,tag('url')),tag('loc')).text=url
        seen.add(url)
    return True
now=datetime.datetime.now(datetime.timezone.utc)
missing=[]
for x in read_data('assets/editorial055.js')['publications']:
    if x.get('status')!='published' or datetime.datetime.fromisoformat(x['publishedAt'])>now: continue
    if not any(add(base+'articles/'+v+'/') for v in [x.get('slug') or str(x['id']),str(x['id'])]): missing.append(('article',x['id']))
for x in read_data('assets/events064-data.js')['events']:
    if not add(base+'exhibitions/'+x['id']+'/'): missing.append(('event',x['id']))
add(base+'catalog/')
if missing: print('Pages not eligible:',missing)
assert len(seen)==len(top)
ET.indent(tree,space='  ')
out=ET.tostring(top,encoding='utf-8',xml_declaration=True)+b'\n'
ET.fromstring(out)
pathlib.Path('sitemap.xml').write_bytes(out)
print('Sitemap URLs:',len(seen))
