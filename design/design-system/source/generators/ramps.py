from color import *
STEPS=[50,100,200,300,400,500,600,700,800,900,950]
BASE_L=[.975,.945,.895,.83,.75,.665,.58,.495,.41,.33,.255]
CF=[.10,.22,.42,.66,.88,1,.96,.86,.72,.56,.42]
# name: (hue, peakC, anchor_step, anchor_hex)
HUES={
 'red':   (27.5,.235,500,'#f01818'),
 'orange':(52.5,.165,400,'#ee8233'),
 'gold':  (76.7,.160,300,'#f8b02c'),
 'cocoa': (42,.075,800,'#46281e'),
 'pandan':(152,.150,None,None),
 'ube':   (305,.150,None,None),
 'asul':  (256,.160,None,None),
}
def ramp(name):
    H,C,anchor,hx=HUES[name]
    Ls=list(BASE_L)
    if anchor:
        L0,C0,H0=oklch_from_hex(hx); i=STEPS.index(anchor); off=L0-BASE_L[i]
        for j in range(len(STEPS)):
            w=max(0,1-abs(j-i)/4); Ls[j]=BASE_L[j]+off*w
        H=H0
    out={}
    for j,s in enumerate(STEPS):
        out[s]=oklch(Ls[j],C*CF[j],H)
    if anchor: out[anchor]=hx
    return out
def flour():
    # warm neutral, 0..975
    pts={0:(.995,.006),25:(.985,.008),50:(.972,.011),100:(.948,.013),200:(.905,.015),300:(.84,.016),400:(.725,.017),500:(.615,.018),600:(.53,.018),700:(.445,.018),800:(.36,.017),900:(.285,.015),925:(.245,.014),950:(.215,.012),975:(.18,.010)}
    return {k:oklch(L,C,70) for k,(L,C) in pts.items()}
R={n:ramp(n) for n in HUES}
R['flour']=flour()
if __name__=='__main__':
    for n,r in R.items():
        print(n, ' '.join(f'{k}:{v}' for k,v in r.items()))
        print('   w', ' '.join(f'{k}:{cr(v,"#ffffff"):.1f}' for k,v in r.items()))
