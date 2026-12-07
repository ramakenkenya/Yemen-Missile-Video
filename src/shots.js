// Camera coordinates belong only to the tabletop set. Y is up.
export const shots=[
 {id:'desk',t:0,label:'At the desk',desc:'Two anonymous figures pass a page. Imagined workspace.',p:[-4.15,1.43,5.05],a:[-3.9,.96,2.13],f:39},
 {id:'binding',t:5,label:'The report',desc:'Pull back to the binding. The room stands on a printed spread.',p:[2.4,9,15.9],a:[0,.3,0],f:38},
 {id:'orchard',t:11,label:'Through the orchard',desc:'Pomegranate branches, layered sandstone and earthen towers.',p:[-1.94,1.25,1.23],a:[2.75,1.55,-2.86],f:59},
 {id:'programs',t:17,label:'Three programs',desc:'The paper cards distinguish the programs and their stated goals.',p:[3.55,2.85,7.6],a:[3.46,.98,1.15],f:42},
 {id:'return',t:24,label:'Within hours',desc:'We return to the same desk. The paper has changed hands.',p:[-4.15,1.43,5.05],a:[-3.9,.96,2.13],f:39},
 {id:'archive',t:30,label:'Offline toolkit',desc:'The account notice folds away. The offline folder stays on the page.',p:[2.32,4.5,6.5],a:[2.72,.52,2.66],f:42},
 {id:'end',t:36,label:'Back to the book',desc:'Anthropic reported no evidence of a deployed working weapon.',p:[-1,8.5,17.5],a:[0,.4,0],f:38}
];
export const duration=40;
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const ease=x=>(x=clamp(x),x*x*(3-2*x));
export function at(t){let i=0;for(let j=1;j<shots.length;j++)if(t>=shots[j].t)i=j;return i}
const mix=(a,b,t)=>a+(b-a)*t, vec=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
export function viewAt(t){
 const i=at(t),s=shots[i],d=t-s.t;
 if(i===0&&d>2){const k=ease((d-2)/3);return {p:vec(s.p,shots[1].p,k),a:vec(s.a,shots[1].a,k),f:mix(s.f,38,k)}}
 const drift=(i===2?.62:i===3?.25:.065)*ease(d/5);
 return {p:s.p.map((v,j)=>v+(j===0?drift:j===2?-drift:0)),a:[...s.a],f:s.f}
}
export function actionAt(t){
 const hand=ease((t-.5)/1.65);return {hand,page:hand,cards:[0,1,2].map(i=>ease((t-17.1-i*1.05)/.85)),notice:1-ease((t-30)/1.3),folder:ease((t-29.7)/1.4),late:ease((t-22)/2)}
}
