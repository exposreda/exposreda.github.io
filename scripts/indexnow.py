import os, json, pathlib, subprocess, time, urllib.request, urllib.error, xml.etree.ElementTree as ET
base='https://exposreda.ru/'
key='b73e91c84f624ad5a901d6e83c572fb0'
def get(url):
    with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'EXPOSREDA-IndexNow/1.0'}),timeout=25) as r: return r.read()
for attempt in range(12):
    try:
        if get(base+key+'.txt').decode().strip()==key: break
    except (OSError,ValueError): pass
    time.sleep(20)
else: raise RuntimeError('Public verification key unavailable')
ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
def urls(data):
    return {e.text for e in ET.fromstring(data).findall('s:url/s:loc',ns) if e.text and e.text.startswith(base)}
local=urls(pathlib.Path('sitemap.xml').read_bytes())
before=os.environ.get('BEFORE','')
if os.environ.get('FULL')=='true':
    selected=local
else:
    if not before or set(before)=={'0'}: raise RuntimeError('Missing previous commit; use manual full submission')
    previous=urls(subprocess.check_output(['git','show',before+':sitemap.xml']))
    changed=subprocess.check_output(['git','diff','--name-only',before,'HEAD'],text=True).splitlines()
    selected=local-previous
    selected|={base+p[:-len('index.html')] for p in changed if p.endswith('/index.html') and base+p[:-len('index.html')] in local}
if not selected: print('No changed indexable URLs'); raise SystemExit(0)
for attempt in range(12):
    try:
        public=urls(get(base+'sitemap.xml'))
        if selected<=public: break
    except (OSError,ET.ParseError): pass
    time.sleep(20)
else: raise RuntimeError('Public sitemap not yet synchronized; rerun after deployment')
for start in range(0,len(selected),10000):
    batch=sorted(selected)[start:start+10000]
    payload=json.dumps({'host':'exposreda.ru','key':key,'keyLocation':base+key+'.txt','urlList':batch}).encode()
    req=urllib.request.Request('https://api.indexnow.org/indexnow',data=payload,headers={'Content-Type':'application/json; charset=utf-8'},method='POST')
    with urllib.request.urlopen(req,timeout=30) as r:
        if r.status not in (200,202): raise RuntimeError('Unexpected response '+str(r.status))
        print('IndexNow accepted',len(batch),'URLs; HTTP',r.status)
