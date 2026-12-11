import json, re
from gen_tokens import *  # re-runs generation; fine
tok=json.load(open(OUT+'/tokens.json'))
def cssval(v):
    if isinstance(v,str) and v.startswith('{'): return 'var(--'+v[1:-1]+')'
    return v
def esc(n): return n.replace('.','\\.')
def compile_css(fonts_prefix, extras=True):
    th=[t['id'] for t in tok['color']['themes']]; first=th[0]
    out=[]
    for f in tok['type']['fonts']:
        out.append(f"@font-face {{ font-family: \"{f['family']}\"; src: url(\"{fonts_prefix}{f['file']}\") format(\"woff2\"); font-weight: {f['weight']}; font-style: normal; font-display: swap; unicode-range: {f['unicodeRange']}; }}")
    def block(theme):
        L=[]
        for c in tok['color']['tokens']:
            v=c['value']
            if isinstance(v,dict):
                if theme in v: L.append(f"  --{c['name']}: {cssval(v[theme])};")
            elif theme==first: L.append(f"  --{c['name']}: {cssval(v)};")
        for s in tok['shadow']['tokens']:
            v=s['value']; vv=v.get(theme) if isinstance(v,dict) else (v if theme==first else None)
            if vv: L.append(f"  --{s['name']}: {vv};")
        return L
    out.append(f':root, [data-theme="{first}"] {{'); out+=block(first); out.append('}')
    for t in th[1:]:
        out.append(f'[data-theme="{t}"] {{'); out+=block(t); out.append('}')
    out.append(':root {')
    for fam in ['spacing','radius']+list(OTHER.keys()):
        for t in tok[fam]['tokens']: out.append(f"  --{esc(t['name'])}: {t['value']};")
    for k,v in tok['type']['families'].items(): out.append(f"  --font-{k}: {v};")
    out.append('}')
    for g in tok['type']['groups']:
        for s in g['styles']:
            fam=s.get('family',g['family'])
            out.append(f".{s['name']} {{ font-family: var(--font-{fam}); font-size: {s['fontSize']}; line-height: {s['lineHeight']}; font-weight: {s['fontWeight']}; letter-spacing: {s['letterSpacing']}; }}")
    return '\n'.join(out)+'\n'
# local preview-frame simulation (not published)
open('/home/claude/ds/gen/frame-tokens.css','w').write(compile_css('/project/'))
# developer export css
dev=compile_css('../../')  # assets/Developer -> project root
dev = "/* Pidol's HQ design tokens — CSS custom properties. Generated from tokens.json; do not edit by hand. */\n" + dev + """
/* Follow the OS when no theme is set */
@media (prefers-color-scheme: dark) { :root:not([data-theme]) { color-scheme: dark; } }
/* Density modes: set data-density on <html> or any container */
:root, [data-density="comfortable"] { --ph-control-h: var(--control-h-comfortable); --ph-row-h: var(--row-h-comfortable); --ph-pad-x: var(--space-3); --ph-gap: var(--space-3); --ph-card-pad: var(--space-5); --ph-font: 14px; }
[data-density="compact"] { --ph-control-h: var(--control-h-compact); --ph-row-h: var(--row-h-compact); --ph-pad-x: var(--space-2); --ph-gap: var(--space-2); --ph-card-pad: var(--space-4); --ph-font: 13px; }
[data-density="touch"] { --ph-control-h: var(--control-h-touch); --ph-row-h: var(--row-h-touch); --ph-pad-x: var(--space-4); --ph-gap: var(--space-4); --ph-card-pad: var(--space-6); --ph-font: 16px; }
/* Reduced motion: every duration collapses to 0 */
@media (prefers-reduced-motion: reduce) { :root { --duration-fast: 0ms; --duration-base: 0ms; --duration-slow: 0ms; --duration-deliberate: 0ms; } }
/* shadcn/ui bridge (Tailwind v4 / new-york): shadcn components read these names */
:root, [data-theme] {
  --background: var(--bg); --foreground: var(--ink);
  --card: var(--surface); --card-foreground: var(--ink);
  --popover: var(--surface-raised); --popover-foreground: var(--ink);
  --primary: var(--action-primary); --primary-foreground: var(--on-action-primary);
  --secondary: var(--surface-sunken); --secondary-foreground: var(--ink);
  --muted: var(--surface-sunken); --muted-foreground: var(--ink-muted);
  --accent: var(--state-hover); --accent-foreground: var(--ink);
  --destructive: var(--danger-solid); --destructive-foreground: var(--on-danger-solid);
  --border: var(--border); --input: var(--border-strong); --ring: var(--focus-ring);
  --radius: var(--radius-md);
  --chart-1: var(--viz-1); --chart-2: var(--viz-2); --chart-3: var(--viz-3); --chart-4: var(--viz-4); --chart-5: var(--viz-5);
}
"""
open(OUT+'/assets/Developer/pidols-hq.tokens.css','w').write(dev)
# ---- DTCG (3 tiers)
def dim(v):
    m=re.fullmatch(r'(-?[\d.]+)(px|rem|ms)?',v)
    if not m: return v
    n=float(m.group(1)); n=int(n) if n==int(n) else n
    return {'value':n,'unit':m.group(2) or 'px'}
prim={'color':{},'dimension':{'space':{},'radius':{}},'font':{},'duration':{},'cubicBezier':{},'shadow':{}}
for h in PRIM_ORDER:
    prim['color'][h]={str(s):{'$type':'color','$value':hx} for s,hx in R[h].items()}
    prim['color'][h]['$description']=PRIM_USAGE[h]
def pref(v):
    m=re.fullmatch(r'([a-z]+)-(\d+)',v)
    return '{primitive.color.%s.%s}'%(m.group(1),m.group(2)) if m else v
for n,v,u in SPACING: prim['dimension']['space'][n.replace('space-','').replace('.','_')]={'$type':'dimension','$value':dim(v),'$description':u}
for n,v,u in RADIUS: prim['dimension']['radius'][n.replace('radius-','')]={'$type':'dimension','$value':dim(v),'$description':u}
prim['font']={'family':{k:{'$type':'fontFamily','$value':[x.strip().strip('"') for x in v.split(',')]} for k,v in FAMILIES.items()}}
for n,v,u in OTHER['duration']: prim['duration'][n.replace('duration-','')]={'$type':'duration','$value':dim(v),'$description':u}
for n,v,u in OTHER['easing']:
    if v=='linear': val=[0,0,1,1]
    else: val=[float(x) for x in re.findall(r'[\d.]+',v)]
    prim['cubicBezier'][n.replace('ease-','')]={'$type':'cubicBezier','$value':val,'$description':u}
sem={'color':{}}
for n,l,d,b,u in SEM:
    sem['color'][n]={'$type':'color','$value':pref(l),'$description':u,'$extensions':{'com.pidols.modes':{'light':pref(l),'dark':pref(d),'bright':pref(b)}}}
sem['typography']={}
for g,fam,st in TYPE:
    for n,fs,lh,fw,ls,sm,us in st:
        sem['typography'][n]={'$type':'typography','$value':{'fontFamily':'{primitive.font.family.%s}'%fam,'fontSize':dim(fs),'lineHeight':(float(lh[:-2])/float(fs[:-2]) if lh.endswith('px') else float(lh)),'fontWeight':fw,'letterSpacing':dim(ls) if ls!='0' and not ls.endswith('em') else ({'value':float(ls[:-2]),'unit':'em'} if ls.endswith('em') else {'value':0,'unit':'px'})},'$description':us+(' Use tabular numerals.' if g=='Numerals' else '')}
sem['shadow']={n:{'$type':'shadow','$value':v['light'],'$description':u,'$extensions':{'com.pidols.modes':v}} for n,v,u in SHADOW}
for k in ['zIndex','breakpoint','size','borderWidth','grid','opacity']:
    sem[k]={n:{'$type':'number' if re.fullmatch(r'[\d.]+',v) else 'dimension','$value':(float(v) if '.' in v else int(v)) if re.fullmatch(r'[\d.]+',v) else dim(v),'$description':u} for n,v,u in OTHER[k]}
comp={'color':{n:{'$type':'color','$value':'{semantic.color.%s}'%a[1:-1],'$description':u} for n,a,u in COMP}}
comp['density']={d:{'control-height':{'$type':'dimension','$value':'{semantic.size.control-h-%s}'%d},'row-height':{'$type':'dimension','$value':'{semantic.size.row-h-%s}'%d},'padding-x':{'$type':'dimension','$value':'{primitive.dimension.space.%s}'%p}} for d,p in [('compact','2'),('comfortable','3'),('touch','4')]}
dtcg={'$description':"Pidol's HQ design tokens (W3C DTCG format). Tiers: primitive -> semantic -> component. Modes (light, dark, bright) live in $extensions.com.pidols.modes on semantic tokens.",'primitive':prim,'semantic':sem,'component':comp}
json.dump(dtcg,open(OUT+'/assets/Developer/pidols-hq.tokens.dtcg.json','w'),indent=2,ensure_ascii=False)
# ---- Tailwind preset
colors={c['name']:f"var(--{c['name']})" for c in tok['color']['tokens']}
tw={'darkMode':['selector','[data-theme="dark"]'],
 'theme':{'colors':{'transparent':'transparent','current':'currentColor',**colors},
  'fontFamily':{k:[f"var(--font-{k})"] for k in FAMILIES},
  'fontSize':{s['name']:[s['fontSize'],{'lineHeight':s['lineHeight'],'fontWeight':str(s['fontWeight']),'letterSpacing':s['letterSpacing']}] for g in tok['type']['groups'] for s in g['styles']},
  'spacing':{n.replace('space-',''):f"var(--{n.replace('.','\\.')})" for n,v,u in SPACING},
  'borderRadius':{n.replace('radius-','') if n!='radius-md' else 'DEFAULT':f'var(--{n})' for n,v,u in RADIUS},
  'boxShadow':{n.replace('shadow-',''):f'var(--{n})' for n,v,u in SHADOW},
  'screens':{n.replace('bp-',''):v for n,v,u in OTHER['breakpoint']},
  'zIndex':{n.replace('z-',''):v for n,v,u in OTHER['zIndex']},
  'extend':{'transitionDuration':{n.replace('duration-',''):f'var(--{n})' for n,v,u in OTHER['duration']},
   'transitionTimingFunction':{n.replace('ease-',''):f'var(--{n})' for n,v,u in OTHER['easing']},
   'height':{'control':'var(--ph-control-h)','row':'var(--ph-row-h)'},
   'minHeight':{'touch':'var(--touch-target-min)'},'minWidth':{'touch':'var(--touch-target-min)'},
   'maxWidth':{'content':'var(--content-max)'},
   'fontVariantNumeric':{}}}}
js="""/**
 * Pidol's HQ — Tailwind CSS preset (v3 `presets: [...]`; for v4 import pidols-hq.tokens.css and map with @theme).
 * Generated from tokens.json. Every utility resolves to a CSS variable, so light / dark / bright
 * themes and density modes switch with data-theme / data-density, never with class variants.
 * Usage: bg-surface text-ink border-border-strong rounded shadow-2 text-num-m h-control
 */
module.exports = """+json.dumps(tw,indent=2,ensure_ascii=False)+";\n"
open(OUT+'/assets/Developer/tailwind-preset.js','w').write(js)
print('exports ok')
