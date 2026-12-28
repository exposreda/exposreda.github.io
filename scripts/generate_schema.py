"""Add missing JSON-LD only to canonical, indexable publication and event pages."""
import datetime as dt
import json
import pathlib
import re
from html.parser import HTMLParser
from urllib.parse import urlsplit
BASE = 'https://exposreda.ru/'
ROOT = pathlib.Path('.')
class Meta(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canon = []
        self.schema = False
        self.noindex = False
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'link' and 'canonical' in a.get('rel','').lower().split():
            self.canon.append(a.get('href'))
        if tag == 'script' and a.get('type','').lower() == 'application/ld+json':
            self.schema = True
        if tag == 'meta' and a.get('name','').lower() in ('robots','googlebot') and 'noindex' in a.get('content','').lower():
            self.noindex = True
        if tag == 'meta' and a.get('http-equiv','').lower() == 'refresh':
            self.noindex = True
def rows(path, key):
    s = (ROOT/path).read_text(encoding='utf-8')
    return json.JSONDecoder().raw_decode(s[s.index('{'):])[0][key]
def known(value):
    return isinstance(value,str) and value.strip().casefold() not in ('','уточняется','согласовывается','не подтверждено','онлайн')
def image(row):
    cover = row.get('cover','')
    p = urlsplit(cover)
    if not p.scheme and not p.netloc and '..' not in p.path.split('/') and p.path.lower().endswith('.webp') and (ROOT/p.path.lstrip('/')).is_file():
        return BASE+p.path.lstrip('/')
def schema(row, url, event):
    n = {'@context':'https://schema.org','@type':'Event' if event else ('NewsArticle' if row.get('kind')=='news' else 'Article')}
    n['name' if event else 'headline'] = row['title']
    desc = row.get('summary') or row.get('desc')
    if isinstance(desc,str) and desc: n['description'] = desc
    if image(row): n['image'] = image(row)
    if event:
        n['url'] = url
        if row.get('datePrecision') != 'month':
            for key,field in [('start','startDate'),('end','endDate')]:
                if row.get(key):
                    dt.date.fromisoformat(row[key])
                    n[field] = row[key]
        if known(row.get('venue')):
            address = {}
            for key,field in [('city','addressLocality'),('country','addressCountry'),('address','streetAddress')]:
                if known(row.get(key)): address[field] = row[key]
            n['location'] = {'@type':'Place','name':row['venue']}
            if address: n['location']['address'] = {'@type':'PostalAddress',**address}
        if row.get('organizerSearch'): n['organizer'] = {'@type':'Organization','name':row['organizerSearch']}
    else:
        n.update(datePublished=row['publishedAt'], mainEntityOfPage=url, inLanguage='ru', publisher={'@type':'Organization','name':'ЭКСПОСРЕДА','url':BASE})
        if row.get('author'): n['author'] = {'@type':'Organization' if row['author']=='Редакция ЭКСПОСРЕДЫ' else 'Person','name':row['author']}
    return n
def add(row, event):
    slug = str(row.get('slug') or row['id']) if not event else str(row['id'])
    section = 'exhibitions' if event else 'articles'
    for candidate in dict.fromkeys([slug,str(row['id'])]):
        if not re.fullmatch(r'[A-Za-z0-9_-]+',candidate): continue
        path = ROOT/section/candidate/'index.html'
        if not path.is_file(): continue
        url = BASE+section+'/'+candidate+'/'
        s = path.read_text(encoding='utf-8')
        m = Meta(); m.feed(s)
        if m.noindex or m.canon != [url]: continue
        if m.schema: return
        if not re.search(r'</head\s*>',s,re.I): continue
        n = schema(row,url,event)
        if not event and not n.get('author'):
            print('Skipped: author missing',url); return
        payload = json.dumps(n,ensure_ascii=False).replace('<','\\u003c')
        json.loads(payload)
        block = '<script type="application/ld+json">'+payload+'</script>\n'
        out = re.sub(r'</head\s*>',lambda match:block+match.group(0),s,count=1,flags=re.I)
        path.write_text(out,encoding='utf-8')
        print('Added JSON-LD:',path)
        return
    print('Skipped: no eligible canonical page',section,slug)
def main():
    now = dt.datetime.now(dt.timezone.utc)
    for row in rows('assets/editorial055.js','publications'):
        if row.get('status')=='published' and dt.datetime.fromisoformat(row['publishedAt'])<=now: add(row,False)
    for row in rows('assets/events064-data.js','events'): add(row,True)
if __name__=='__main__': main()
