import { validate } from './vp.mjs';
const L = {asul:'#347ad3',orange:'#d36a0f',pandan:'#1a924d',ube:'#8e61be',gold:'#c48a12',rose:'#d1528b',teal:'#049298',brown:'#a35a2c'};
const D = {asul:'#4f93ec',orange:'#d8732b',pandan:'#36ac62',ube:'#a878db',gold:'#be8614',rose:'#d76797',teal:'#0da6ad',brown:'#ce7951'};
const names=Object.keys(L);
function* perms(a){ if(a.length<=1){yield a;return;} for(let i=0;i<a.length;i++){ for(const p of perms([...a.slice(0,i),...a.slice(i+1)])) yield [a[i],...p]; } }
const cvd=r=>{const x=r.report.find(x=>x[0]==='CVD separation'); const m=/ΔE ([\d.]+)/.exec(x[2]); return [x[1], +m[1]];};
const ok=r=>!r.report.some(x=>x[1]===false||x[1]==='fail');
let res=[];
for (const p of perms(names)) {
  const a=validate(p.map(n=>L[n]),{mode:'light',surface:'#fffdfb'}), b=validate(p.map(n=>D[n]),{mode:'dark',surface:'#1d1914'});
  if(!ok(a)||!ok(b)) continue;
  const s=Math.min(cvd(a)[1],cvd(b)[1]); res.push([s,p.join(',')]);
}
res.sort((x,y)=>y[0]-x[0]); console.log(res.slice(0,10)); console.log(res.filter(r=>r[1].startsWith('orange')).slice(0,3));
