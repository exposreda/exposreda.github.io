import json, pathlib, datetime, email.utils, xml.etree.ElementTree as ET
root=pathlib.Path('.')
s=(root/'assets/editorial055.js').read_text(encoding='utf-8')
data=json.JSONDecoder().raw_decode(s[s.index('{'):])[0]
now=datetime.datetime.now(datetime.timezone.utc)
rows=[]
for x in data['publications']:
    if x.get('status')!='published' or x.get('kind') not in ('news','article') or not all(x.get(k) for k in ('title','summary','body','rubric','publishedAt')): continue
    if not ((x.get('sourceType')=='original' and x.get('author')) or x.get('source','').startswith('https://')): continue
    d=datetime.datetime.fromisoformat(x['publishedAt'].replace('Z','+00:00'))
    if d>now or not (root/'articles'/str(x['id'])/'index.html').is_file(): continue
    rows.append((d,x))
rows.sort(key=lambda t:(t[0],t[1]['id']),reverse=True)
ET.register_namespace('yandex','http://news.yandex.ru')
for name,news in [('rss.xml',True),('rss-all.xml',False)]:
    rss=ET.Element('rss',version='2.0'); c=ET.SubElement(rss,'channel')
    for k,v in [('title','ЭКСПОСРЕДА: '+('Новости EXPO' if news else 'Все материалы')),('link','https://exposreda.ru/'),('description','Новости выставочной индустрии' if news else 'Редакционные публикации ЭКСПОСРЕДЫ'),('language','ru')]: ET.SubElement(c,k).text=v
    for d,x in rows:
        if news and (x['kind']!='news' or x['rubric']!='Новости EXPO'): continue
        i=ET.SubElement(c,'item'); url='https://exposreda.ru/articles/'+str(x['id'])+'/'
        for k,v in [('title',x['title']),('link',url),('guid',url),('pubDate',email.utils.format_datetime(d)),('description',x['summary']),('category',x['rubric'])]: ET.SubElement(i,k).text=v
        if news: ET.SubElement(i,'{http://news.yandex.ru}full-text').text='\n\n'.join([x['summary']]+[str(y) for part in x['body'] for y in part]+[x.get('editorialNote','')])
    ET.indent(rss); ET.ElementTree(rss).write(root/name,encoding='utf-8',xml_declaration=True)
