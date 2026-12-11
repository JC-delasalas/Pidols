import os, re, subprocess, json, glob
PV='/home/claude/ds/pv'; OUT='/home/claude/ds/out/project/components'
ESB='/home/claude/ds/build/node_modules/.bin/esbuild'
CSS="""body{margin:0;padding:20px;background:var(--bg)}
body.is-screen{padding:0}
.pv{display:grid;gap:20px;align-content:start;align-items:start}
.pv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:20px;align-items:start}
.pv-row{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.pv-demo{display:grid;gap:8px;align-content:start}
.pv-label{margin:0;font-size:11px;line-height:16px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-subtle)}
.pv-line{display:grid;grid-template-columns:160px 1fr;gap:12px;align-items:center}
.pv-note{color:var(--ink-muted);font-size:13px;margin:0;font-weight:400}
.pv-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px}
.pv-kpis--5{grid-template-columns:repeat(5,minmax(0,1fr))}.pv-kpis--4{grid-template-columns:repeat(4,minmax(0,1fr))}
.pv-cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px;align-items:start}.pv-cols--2-1{grid-template-columns:minmax(0,2fr) minmax(0,1fr)}.pv-cols--3{grid-template-columns:repeat(3,minmax(0,1fr))}
.pv-split{display:grid;grid-template-columns:1.2fr 1fr;gap:20px;align-items:start}
.pv-icons{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:2px}
.pv-icon{display:grid;justify-items:center;gap:6px;padding:12px 4px;border-radius:8px;font-size:11px;color:var(--ink-muted);text-align:center}.pv-icon svg{color:var(--ink)}.pv-icon:hover{background:var(--state-hover)}
.pv-density{display:grid;gap:12px;padding:16px;border:1px dashed var(--border-strong);border-radius:12px;background:var(--surface);align-content:start}
.pv-sumline b{white-space:nowrap}.pv-sumline{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--border)}.pv-sumline.is-strong{font-weight:700;font-size:15px;border-bottom:2px solid var(--ink)}
.pv-shelf{display:grid}.pv-shelfrow{display:grid;grid-template-columns:1fr 220px;gap:16px;align-items:center;padding:10px 0;border-bottom:1px solid var(--border)}.pv-shelfrow:last-child{border:0}
.pv-shelfrow b{font-size:16px}
.pv-phone-stage{display:flex;justify-content:center;gap:40px;padding:24px;background:var(--surface-sunken);min-height:900px}
.pv-phonefig{margin:0;display:grid;gap:12px;justify-items:center}
.pv-letterhead{align-items:center;gap:12px;padding-bottom:12px;border-bottom:2px solid var(--ink)}
@media print{.pv-letterhead{display:flex!important}}
.pv-phone{width:390px;height:844px;overflow:auto;border-radius:44px;border:10px solid var(--surface-inverse);background:var(--bg);box-shadow:var(--shadow-3)}
.pv-phone .ph-shell--mobile{min-height:100%}
.pv-q{margin:0 0 12px;line-height:22px}
.pv-sticky{position:sticky;bottom:0;background:var(--bg);padding:8px 0;flex-wrap:nowrap}
.pv-auditprog{display:grid;gap:8px}
.pv-qcard .ph-card__body{padding-top:var(--ph-card-pad)}
"""
PRE="const P = window.Pidols; const S = P.sample; const { useState, useEffect, useMemo, useRef } = React;\nconst Demo = ({ label, children }) => <div className=\"pv-demo\"><p className=\"pv-label\">{label}</p>{children}</div>;\n"
POST="\nReactDOM.createRoot(document.getElementById('root')).render(<App />);\n"
def build():
    out={}
    for f in sorted(glob.glob(PV+'/*.jsx')):
        name=os.path.basename(f)[:-4]; src=open(f).read()
        meta=re.match(r'// @meta (.*)\n',src).group(1)
        code=PRE+src.split('\n',1)[1]+POST
        js=subprocess.run([ESB,'--loader=jsx','--jsx-factory=React.createElement','--jsx-fragment=React.Fragment','--target=es2019','--format=iife','--log-level=error'],input=code,capture_output=True,text=True)
        if js.returncode: raise SystemExit(name+': '+js.stderr)
        body=js.stdout
        assert '</script' not in body
        screen=name.startswith('Screen')
        title=re.search(r'subtitle="([^"]*)"',meta).group(1).split(' · ')[0] if screen else name
        bodycls=' class="is-screen"' if screen else ''
        html=f'<!-- @dsCard {meta} -->\n<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>{name} — preview</title>\n<style>\n{CSS}</style>\n</head>\n<body{bodycls}>\n<div id="root"></div>\n<script>\n{body}</script>\n</body>\n</html>\n'
        os.makedirs(f'{OUT}/{name}',exist_ok=True)
        open(f'{OUT}/{name}/preview.html','w').write(html); out[name]=meta
    return out
if __name__=='__main__':
    o=build(); print(len(o),'previews')
