"""Read-only static performance inventory; not a browser benchmark."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit,unquote
class Inventory(HTMLParser):
    def __init__(self):
        super().__init__(); self.rows=[]; self.head=False
    def handle_starttag(self,t,attrs):
        a=dict(attrs)
        if t=='head': self.head=True
        if t=='script' and a.get('src'): self.rows.append(('JS',a['src'],'head' if self.head else 'body'))
        if t=='link' and 'stylesheet' in (a.get('rel') or '').split() and a.get('href'): self.rows.append(('CSS',a['href'],'stylesheet'))
        if t=='img' and a.get('src'): self.rows.append(('IMG',a['src'],a.get('loading','default')))
    def handle_endtag(self,t):
        if t=='head': self.head=False
p=Path('index.html'); parser=Inventory(); parser.feed(p.read_text(encoding='utf-8'))
print('Homepage HTML bytes:',p.stat().st_size)
totals={}; seen=set(); rows=[]
for kind,url,mode in parser.rows:
    u=urlsplit(url)
    if u.netloc or u.scheme: continue
    path=Path(unquote(u.path.lstrip('/')))
    if not path.is_file(): print('Missing local resource:',url); continue
    key=(kind,str(path))
    if key in seen: continue
    seen.add(key); size=path.stat().st_size
    totals[kind]=totals.get(kind,0)+size
    rows.append((size,kind,mode,str(path)))
for kind,size in sorted(totals.items()): print(f'{kind} total uncompressed bytes: {size}')
for size,kind,mode,path in sorted(rows,reverse=True): print(f'{size:10d} {kind:4s} {mode:12s} {path}')
print('Static inventory only: excludes dynamic requests, compression, cache and browser timings.')
