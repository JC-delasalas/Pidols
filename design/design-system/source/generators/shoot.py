import sys, re, glob, os, json
from playwright.sync_api import sync_playwright
names=sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1] else sorted(os.path.basename(os.path.dirname(p)) for p in glob.glob('/home/claude/ds/out/project/components/*/preview.html'))
themes=sys.argv[2].split(',') if len(sys.argv)>2 else ['light']
os.makedirs('/home/claude/ds/shots',exist_ok=True)
res={}
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for n in names:
        meta=open(f'/home/claude/ds/out/project/components/{n}/preview.html').readline()
        w=int(re.search(r'width=(\d+)',meta).group(1)) if 'width=' in meta else 960
        h=int(re.search(r'height=(\d+)',meta).group(1))
        for th in themes:
            pg=b.new_page(viewport={'width':w,'height':h}); errs=[]
            pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e: errs.append(str(e)))
            pg.goto(f'http://localhost:8765/_test/{n}.{th}.html'); pg.wait_for_timeout(500)
            sh=pg.evaluate('document.documentElement.scrollHeight')
            pg.screenshot(path=f'/home/claude/ds/shots/{n}.{th}.png',full_page=True)
            res[f'{n}.{th}']={'errors':errs[:3],'scrollH':sh,'cardH':h}
            pg.close()
    b.close()
for k,v in res.items():
    flag='' if not v['errors'] and v['scrollH']<=v['cardH']+40 else ' <<<'
    print(k, v['scrollH'],'/',v['cardH'], v['errors'], flag)
