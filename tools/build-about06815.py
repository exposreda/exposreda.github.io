from pathlib import Path
import json,runpy
R=Path(__file__).resolve().parents[1]
content=json.loads((R/'assets/about06815.js').read_text().split(' = ',1)[1].strip().removesuffix(';'))
ctx=runpy.run_path(str(R/'tools/build-events064.py'))
bundle='<link rel="stylesheet" href="assets/project06815.css?v=06818expik1"><script src="assets/about06815.js?v=06815project1"></script><script src="assets/expik06819-tips.js?v=06820tips1"></script><script src="assets/project06815.js?v=06819expik1"></script>'
page=ctx['head']('О проекте','ЭКСПОСРЕДА: для кого мы работаем, зачем развиваем проект и какие редакционные принципы соблюдаем.','about/',kind='website',og_image='assets/og/home.jpg')
page=page.replace('<base href="../../">','<base href="../">')
page+='<body class="project-page06815">'+ctx['header']()+'<main><a class="return064" href="./">На главную</a><article class="about-content06815">'+content+'</article></main>'+ctx['footer']().replace(' aria-current="page"','')
page+='<script type="application/ld+json">'+json.dumps({'@context':'https://schema.org','@type':'AboutPage','name':'О проекте ЭКСПОСРЕДА','url':'https://exposreda.ru/about/','inLanguage':'ru','about':{'@type':'Organization','name':'ЭКСПОСРЕДА','url':'https://exposreda.ru/'}},ensure_ascii=False)+'</script>'
page+='<script src="assets/detail064.js?v=06820archive1"></script><link rel="stylesheet" href="assets/search064.css?v=065content1"><script src="assets/search064.js?v=065content1"></script><link rel="stylesheet" href="assets/layout064.css?v=065content1"><link rel="stylesheet" href="assets/shell064.css?v=065content1"><script src="assets/menu064.js?v=0661seo1"></script><script src="assets/metrika0661-config.js?v=0661seo1"></script><script src="assets/metrika0661.js?v=0661seo1"></script>'+bundle+'<link rel="stylesheet" href="assets/controls06818.css?v=06820controls1"></body></html>'
(R/'about').mkdir(exist_ok=True);(R/'about/index.html').write_text(page)
