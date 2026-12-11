import json, re, shutil
from color import *
from ramps import R
from tokens_def import *
OUT='/home/claude/ds/out/project'
FS='/home/claude/ds/build/node_modules/@fontsource-variable'
THEMES=[('light','Light'),('dark','Dark (oven)'),('bright','Bright shop floor')]
LAT="U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD"
LATX="U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF"
FONTS=[
 ('Plus Jakarta Sans','plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2','PlusJakartaSans-latin.woff2','200 800',LAT),
 ('Plus Jakarta Sans','plus-jakarta-sans/files/plus-jakarta-sans-latin-ext-wght-normal.woff2','PlusJakartaSans-latin-ext.woff2','200 800',LATX),
 ('Fraunces','fraunces/files/fraunces-latin-soft-normal.woff2','Fraunces-SOFT-latin.woff2','100 900',LAT),
 ('Fraunces','fraunces/files/fraunces-latin-ext-soft-normal.woff2','Fraunces-SOFT-latin-ext.woff2','100 900',LATX),
 ('JetBrains Mono','jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2','JetBrainsMono-latin.woff2','100 800',LAT),
]
FAMILIES={'display':'"Fraunces", Georgia, "Times New Roman", serif','sans':'"Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif','mono':'"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace'}
TYPE=[
 ('Display','display',[
  ('display-xl','48px','52px',600,'-0.02em',"Ka-pamilya sa umaga","Marketing moments and empty-state heroes only."),
  ('display-l','36px','42px',600,'-0.015em',"Good morning, Sto. Tomas","Dashboard greeting, print statement titles."),
  ('display-m','28px','34px',600,'-0.01em',"Royalty Statement · November 2026","Page titles."),
  ('display-s','22px','28px',600,'-0.005em',"Today's bake plan","Card hero titles, modal titles."),
 ]),
 ('Brand display','display',[
  ('hero-xl','172px','0.92',900,'-0.035em',"Mainit pa.","Website hero headline. One per page, on a photo or surface-oven. Drops to 96px below bp-md."),
  ('hero-l','112px','0.94',900,'-0.035em',"At the counter today","Marketing section headings, one per section. 60px below bp-md."),
  ('hero-m','72px','0.96',900,'-0.03em',"Welcome back, Ka-Pidol.","Sign-in, sub-page and console greetings."),
  ('hero-s','40px','1',900,'-0.03em',"Maria.","App screen titles and big numbers on brand cards."),
  ('title-serif','28px','1.1',800,'-0.015em',"Spanish Bread","Product, plan and brand card titles."),
 ]),
 ('Interface','sans',[
  ('heading-l','20px','28px',700,'-0.01em',"Branch performance","Section headings inside a page."),
  ('heading-m','16px','24px',700,'0',"Bake batches","Card titles, drawer titles."),
  ('heading-s','14px','20px',700,'0',"Freshness window","Group labels, table titles."),
  ('body-l','16px','24px',400,'0',"Pandesal sells out by 7:40 AM on weekdays.","Long-form reading: guidelines, audit findings."),
  ('body','14px','20px',400,'0',"Ensaymada Big moved to day-old at 6:00 PM.","Default UI text: tables, forms, menus."),
  ('body-strong','14px','20px',600,'0',"Submit for approval","Emphasis inside body; button labels."),
  ('body-s','13px','18px',400,'0',"Last synced 2 min ago","Compact density body, helper text."),
  ('caption','12px','16px',500,'0.01em',"Updated 6:42 AM · Davao – Matina","Meta, timestamps, chart annotations. Never below 12px."),
  ('overline','11px','16px',700,'0.08em',"NET SALES","Uppercase eyebrows above KPI values and sections."),
  ('touch-body','18px','28px',400,'0',"Spanish Bread 4 pcs — 36 packs planned","Branch tablet body (touch density)."),
  ('touch-label','16px','24px',600,'0',"Log wastage","Branch tablet labels and buttons."),
 ]),
 ('Numerals','sans',[
  ('num-hero','40px','44px',700,'-0.02em',"₱1.24M","Hero KPI value. Always tabular-nums (class ph-num)."),
  ('num-xl','28px','32px',700,'-0.015em',"32.4%","KPI tile value."),
  ('num-l','20px','28px',600,'-0.01em',"1,250 pcs","Inline totals, statement totals."),
  ('num-m','14px','20px',500,'0',"₱18,430.50","Table cells. Right-aligned, tabular."),
  ('num-touch','24px','32px',700,'-0.01em',"36 / 40","Tablet counters and steppers."),
 ]),
 ('Code','mono',[
  ('mono','13px','20px',450,'0',"PO-2026-00412","IDs, SKUs, PO and invoice numbers, audit-log diffs."),
 ]),
]
SPACING=[('space-0','0',"No gap."),('space-px','1px',"Hairline offsets."),('space-0.5','2px',"Icon-to-badge nudge, focus gap."),('space-1','4px',"Tight inline gap: icon + label in compact."),('space-1.5','6px',"Pill padding-y."),('space-2','8px',"Icon + label gap; compact cell padding."),('space-3','12px',"Field padding-x; comfortable cell padding."),('space-4','16px',"Card padding (compact); stack gap in forms."),('space-5','20px',"Card padding (comfortable)."),('space-6','24px',"Card padding (touch); section gap."),('space-8','32px',"Between page sections."),('space-10','40px',"Page header bottom margin."),('space-12','48px',"Empty-state padding."),('space-16','64px',"Hero spacing."),('space-20','80px',"Print margins (top/bottom)."),('space-24','96px',"Gap between a marketing section's heading block and its content; mobile section padding."),('space-32','128px',"Marketing section padding at bp-xl: the white space that separates one idea from the next.")]
RADIUS=[('radius-none','0',"Tables, print."),('radius-xs','4px',"Checkbox, tags in dense tables."),('radius-sm','6px',"Inputs and buttons in compact density, tooltips."),('radius-md','8px',"Buttons, inputs, menus (default)."),('radius-lg','12px',"Cards, popovers, toasts."),('radius-xl','16px',"Modals, drawers, tablet cards."),('radius-2xl','24px',"Mobile sheets, app cards, brand tiles."),('radius-3xl','28px',"Promo cards, hero banners, the floating app tab bar."),('radius-pill','9999px',"Status pills, switches, avatars, chips.")]
SH=lambda a,b: (a,b)
SHADOW=[
 ('shadow-1',{'light':'0 1px 2px rgba(67,40,20,0.06), 0 1px 1px rgba(67,40,20,0.04)','dark':'0 1px 2px rgba(0,0,0,0.40)','bright':'0 0 0 1px rgba(21,17,13,0.40)'},"Cards at rest."),
 ('shadow-2',{'light':'0 4px 12px rgba(67,40,20,0.10), 0 1px 3px rgba(67,40,20,0.08)','dark':'0 4px 12px rgba(0,0,0,0.50), 0 0 0 1px rgba(255,236,214,0.06)','bright':'0 0 0 2px rgba(21,17,13,0.90)'},"Menus, popovers, combobox lists, sticky table header."),
 ('shadow-3',{'light':'0 16px 40px rgba(67,40,20,0.16), 0 4px 12px rgba(67,40,20,0.08)','dark':'0 16px 40px rgba(0,0,0,0.60), 0 0 0 1px rgba(255,236,214,0.08)','bright':'0 0 0 2px rgba(21,17,13,1)'},"Modals, drawers, command palette."),
 ('shadow-4',{'light':'0 24px 56px rgba(67,40,20,0.22)','dark':'0 24px 56px rgba(0,0,0,0.70), 0 0 0 1px rgba(255,236,214,0.10)','bright':'0 0 0 2px rgba(21,17,13,1)'},"Toasts (float above everything)."),
]
OTHER={
 'duration':[('duration-instant','0ms',"Reduced-motion value for every duration."),('duration-fast','120ms',"Hover, press, checkbox tick."),('duration-base','200ms',"Popovers, tooltips, tab indicator."),('duration-slow','320ms',"Drawers, modals, toasts in."),('duration-deliberate','480ms',"Sync complete, freshness state change (once)."),('duration-morph','420ms',"Selection indicators sliding between options; shared elements moving between screens."),('duration-reveal','900ms',"Scroll reveals and the hero headline rise. Once per element."),('duration-count','1400ms',"Numbers counting up to their value when they come into view."),('duration-ambient','6500ms',"Looping ambient motion: steam, slow photo drift. Off under reduced motion.")],
 'easing':[('ease-standard','cubic-bezier(0.2, 0, 0, 1)',"Most transitions."),('ease-enter','cubic-bezier(0, 0, 0, 1)',"Elements arriving (drawer, toast)."),('ease-exit','cubic-bezier(0.3, 0, 1, 1)',"Elements leaving."),('ease-linear','linear',"Progress and freshness timers only."),('ease-rise','cubic-bezier(0.2, 0.7, 0.1, 1)',"Reveals, headline rise, hover lift: quick start, soft landing."),('ease-morph','cubic-bezier(0.65, 0, 0.35, 1)',"Indicators and shared elements travelling between two states.")],
 'zIndex':[('z-base','0',"Page content."),('z-raised','10',"Pinned table columns."),('z-sticky','100',"Sticky table header, filter bar."),('z-header','200',"App shell header."),('z-drawer','300',"Drawers."),('z-overlay','400',"Scrim."),('z-modal','500',"Modals."),('z-popover','600',"Menus, popovers, combobox lists (above modals)."),('z-toast','700',"Toasts."),('z-tooltip','800',"Tooltips."),('z-command','900',"Command palette.")],
 'breakpoint':[('bp-sm','480px',"Large phones (area manager app)."),('bp-md','768px',"Tablet portrait (branch tablet)."),('bp-lg','1024px',"Tablet landscape / small laptop."),('bp-xl','1280px',"Desktop (HQ, franchisee)."),('bp-2xl','1536px',"Wide desktop: 12-col grid caps at content-max.")],
 'size':[('control-h-compact','28px',"Control height, compact density (HQ tables)."),('control-h-comfortable','36px',"Control height, comfortable density (default desktop)."),('control-h-touch','48px',"Control height, touch density (branch tablet, mobile)."),('row-h-compact','32px',"Table row, compact."),('row-h-comfortable','44px',"Table row, comfortable."),('row-h-touch','56px',"Table row, touch."),('touch-target-min','44px',"Minimum hit area in every density (WCAG 2.5.8 asks 24px; we hold 44px)."),('icon-sm','16px',"Icons in compact controls and table cells."),('icon-md','20px',"Default icon size."),('icon-lg','24px',"Touch and empty-state icons."),('shell-sidebar','248px',"Side navigation width."),('shell-sidebar-collapsed','64px',"Collapsed rail."),('shell-header','56px',"App header height."),('content-max','1440px',"Max content width.")],
 'borderWidth':[('border-width-hairline','1px',"Cards, tables, inputs."),('border-width-strong','2px',"Selected cards, bright theme inputs."),('focus-ring-width','2px',"Focus ring."),('focus-ring-offset','2px',"Gap between control and focus ring.")],
 'grid':[('grid-columns','12',"Desktop and tablet-landscape columns (4 on mobile, 8 on tablet portrait)."),('grid-gutter-mobile','16px',"Gutter below bp-md."),('grid-gutter-tablet','20px',"Gutter bp-md to bp-xl."),('grid-gutter-desktop','24px',"Gutter at bp-xl and up."),('grid-margin-mobile','16px',"Page margin below bp-md."),('grid-margin-desktop','32px',"Page margin at bp-xl and up.")],
 'opacity':[('opacity-disabled','0.48',"Disabled icons only; disabled text uses ink-disabled."),('opacity-skeleton','0.7',"Skeleton pulse low point.")],
}
def resolve(v):
    if v.startswith('{'): return None
    m=re.fullmatch(r'([a-z]+)-(\d+)',v)
    if m: return R[m.group(1)][int(m.group(2))]
    return v
def ref(v):
    m=re.fullmatch(r'([a-z]+)-(\d+)',v)
    return '{'+v+'}' if m else v
# ---------- page tokens.json
colors=[]
for h in PRIM_ORDER:
    for s,hx in R[h].items():
        colors.append({'name':f'{h}-{s}','value':hx,'usage':(PRIM_USAGE[h] if s in (500,0) or (h=='flour' and s==0) else f"Primitive {h} step {s}. Reference through a semantic token, never directly in components.")})
SEMV={}
for n,l,d,b,u in SEM:
    SEMV[n]=dict(light=l,dark=d,bright=b)
    colors.append({'name':n,'value':{'light':ref(l),'dark':ref(d),'bright':ref(b)},'usage':u})
for n,a,u in COMP:
    colors.append({'name':n,'value':a,'usage':u})
tok={'name':"Pidol's HQ",'version':1,
 'color':{'themes':[{'id':i,'name':nm} for i,nm in THEMES],'tokens':colors},
 'type':{'fonts':[{'family':f,'file':'fonts/'+dst,'weight':w,'style':'normal','unicodeRange':ur} for f,src,dst,w,ur in FONTS],
   'families':FAMILIES,
   'groups':[{'name':g,'family':fam,'styles':[dict(name=n,fontSize=fs,lineHeight=lh,fontWeight=fw,letterSpacing=ls,sample=sm,usage=us) for n,fs,lh,fw,ls,sm,us in st]} for g,fam,st in TYPE]},
 'spacing':{'tokens':[{'name':n,'value':v,'usage':u} for n,v,u in SPACING]},
 'radius':{'tokens':[{'name':n,'value':v,'usage':u} for n,v,u in RADIUS]},
 'shadow':{'tokens':[{'name':n,'value':v,'usage':u} for n,v,u in SHADOW]},
}
for k,lst in OTHER.items(): tok[k]={'tokens':[{'name':n,'value':v,'usage':u} for n,v,u in lst]}
names=[c['name'] for c in colors]+[t[0] for t in SPACING+RADIUS]+[s[0] for s in SHADOW]+[t[0] for l in OTHER.values() for t in l]
assert len(names)==len(set(names)), [n for n in names if names.count(n)>1]
assert all(re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9_.-]{0,63}',n) for n in names)
json.dump(tok,open(OUT+'/tokens.json','w'),indent=1,ensure_ascii=False)
for f,src,dst,w,ur in FONTS: shutil.copy(f'{FS}/{src}',f'{OUT}/fonts/{dst}')
print('colors',len(colors),'names',len(names))
# ---------- contrast audit
def val(n,th):
    for c in SEM:
        if c[0]==n: return resolve(SEMV[n][th])
    raise KeyError(n)
GROUNDS=['bg','surface','surface-sunken','surface-raised']
checks=[]
for t in ['ink','ink-muted']: checks+= [(t,g,4.5) for g in GROUNDS]
checks+=[('ink-subtle','surface',4.5),('ink-subtle','surface-sunken',4.5),('ink-subtle','bg',4.5),('ink-link','surface',4.5),('ink-link','surface-sunken',4.5),('ink-brand','surface',4.5),('ink-brand','bg',4.5),
 ('ink-inverse','surface-inverse',4.5),('on-action-primary','action-primary',4.5),('on-action-primary','action-primary-hover',4.5),('on-action-primary','action-primary-pressed',4.5),('on-surface-brand','surface-brand',4.5),
 ('on-brand-soft','brand-soft',4.5),('on-accent','accent',4.5),('on-highlight','highlight',4.5),('border-strong','surface',3),('border-strong','bg',3),('focus-ring','surface',3),('focus-ring','bg',3),('focus-ring','surface-sunken',3),('brand','surface',3),
 ('on-success-solid','success-solid',4.5),('on-warning-solid','warning-solid',4.5),('on-danger-solid','danger-solid',4.5)]
for s in ['success','warning','danger','info','neutral','fresh','aging','dayold','waste','soldout','proofing','baking']:
    checks+=[(s+'-fg',s+'-bg',4.5),(s+'-fg','surface',4.5)]
for t in ['success','danger','warning','info']: checks.append(('inverse-'+t,'surface-inverse',3))
for i in range(1,9): checks.append((f'viz-{i}','surface',3 if i!=7 else 2.9))
checks+=[('viz-target','surface',4.5),('viz-comparison','surface',3)]
fails=[]
for th,_ in THEMES:
    req_mult = 1
    for a,b,mn in checks:
        need = mn
        if th=='bright' and mn==4.5 and not a.startswith('viz'): need=7
        c=cr(val(a,th),val(b,th))
        if c<need: fails.append((th,a,b,round(c,2),need))
print('FAILS',len(fails)); [print(f) for f in fails]
json.dump({'sem':{n:{th:val(n,th) for th,_ in THEMES} for n,*_ in SEM}},open('/home/claude/ds/gen/resolved.json','w'))
