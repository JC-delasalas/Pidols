import glob, os, shutil, sys
ROOT='/home/claude/ds/out'; T=ROOT+'/_test'
os.makedirs(T,exist_ok=True)
for f in ['frame-tokens.css','react.production.min.js','react-dom.production.min.js']: shutil.copy('/home/claude/ds/test/'+f,T+'/'+f)
shutil.copy('/home/claude/ds/gen/frame-tokens.css',T+'/frame-tokens.css')
INJ='<link rel="stylesheet" href="/_test/frame-tokens.css"><link rel="stylesheet" href="/project/components/bundle.css"><script src="/_test/react.production.min.js"></script><script src="/_test/react-dom.production.min.js"></script><script src="/project/components/bundle.js"></script>'
for p in glob.glob(ROOT+'/project/components/*/preview.html'):
    name=p.split('/')[-2]; h=open(p).read()
    h=h.replace('<html lang="en">','<html lang="en" data-theme="THEME">').replace('<head>','<head>'+INJ,1)
    for th in ['light','dark','bright']:
        open(f'{T}/{name}.{th}.html','w').write(h.replace('THEME',th))
print('ok')
