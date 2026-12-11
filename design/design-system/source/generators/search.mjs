import { validate } from './vp.mjs';
const L = {asul:'#347ad3',orange:'#d36a0f',pandan:'#1a924d',ube:'#8e61be',gold:'#c48a12',rose:'#d1528b',teal:'#049298',brown:'#a35a2c'};
const D = {asul:'#4f93ec',orange:'#d8732b',pandan:'#36ac62',ube:'#a878db',gold:'#be8614',rose:'#d76797',teal:'#0da6ad',brown:'#ce7951'};
const names=Object.keys(L);
function* perms(a){ if(a.length<=1){yield a;return;} for(let i=0;i<a.length;i++){ for(const p of perms([...a.slice(0,i),...a.slice(i+1)])) yield [a[i],...p]; } }
const bad=r=>r.report.filter(x=>x[1]===false||x[1]==='fail').map(x=>x[0]);
let best=[]; let tried=0;
for (const p of perms(names)) { tried++;
  const order=p;
  const a=validate(order.map(n=>L[n]),{mode:'light',surface:'#fffdfb'});
  const b=validate(order.map(n=>D[n]),{mode:'dark',surface:'#1d1914'});
  if(!bad(a).length && !bad(b).length){ best.push(order.join(',')); }
}
console.log(tried, best.length, best.slice(0,8));
for (const [m,P,s] of [['light',L,'#fffdfb'],['dark',D,'#1d1914']]) { const o=(best[0]||Object.keys(L).join(',')).split(','); const r=validate(o.map(n=>P[n]),{mode:m,surface:s}); console.log(m, r.report.map(x=>x.join(' | ')).join('\n')); }
