import {ease5} from './lens.js';
// Camera coordinates belong only to the tabletop set. Y is up.
export const shots=[
 {id:'desk',t:0,label:'Behind the curtain',desc:'The editor types while the reviewer lifts a sheet behind the linen.',p:[-3.86,1.33,-1.07],a:[-3.89,.95,1.0],f:52},
 {id:'binding',t:5,label:'The report',desc:'Pull back to the binding. The room stands on a printed spread.',p:[2.4,9,15.9],a:[0,.3,0],f:38},
 {id:'orchard',t:11,label:'Through the orchard',desc:'Pomegranate branches, layered sandstone and earthen towers.',p:[-1.79,1.47,1.32],a:[2.57,1.48,-2.57],f:48},
 {id:'programs',t:17,label:'Three programs',desc:'Three paper sculptures unfold from the report.',p:[2.96,1.99,6.39],a:[2.93,1.01,1.08],f:36},
 {id:'return',t:24,label:'Within hours',desc:'We return to the same desk. The reader waits for the editor to respond.',p:[-4.15,1.43,5.05],a:[-3.9,.96,2.13],f:39},
 {id:'archive',t:30,label:'Offline toolkit',desc:'The account notice folds away. The offline folder stays on the page.',p:[2.32,4.5,6.5],a:[2.72,.52,2.66],f:42},
 {id:'end',t:36,label:'Back to the book',desc:'Anthropic reported no evidence of a deployed working weapon.',p:[-1,8.5,17.5],a:[0,.4,0],f:38}
];
export const duration=40;
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const ease=x=>(x=clamp(x),x*x*(3-2*x));
export function at(t){let i=0;for(let j=1;j<shots.length;j++)if(t>=shots[j].t)i=j;return i}
const mix=(a,b,t)=>a+(b-a)*t, vec=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
export function viewAt(t){
 const i=at(t),s=shots[i],next=shots[i+1],elapsed=t-s.t;
 const S={p:s.p,a:s.a,f:s.f};
 // Enter the workspace on a dolly before the book reveal.
 if(i===0&&elapsed<1.65){let k=ease5(elapsed/1.65);return {p:vec([-3.70,1.43,-1.44],s.p,k),a:vec([-3.85,.99,1.0],s.a,k),f:mix(48,s.f,k)}}
 if(!next)return S;
 const travel=[2.4,5.2,3.8,1.85,3.4,3.8][i],k=ease5((t-next.t+travel)/travel);
 let p=vec(s.p,next.p,k),a=vec(s.a,next.a,k),f=mix(s.f,next.f,k);
 // A gentle crane arc keeps the lens above props on the longer traverses.
 p[1]+=[1.64,.85,.55,.73,.59,.40][i]*Math.sin(k*Math.PI);
 return {p,a,f}
}
export function actionAt(t){
 const hand=ease((t-.5)/1.65);return {hand,page:hand,cards:[0,1,2].map(i=>ease((t-17.1-i*1.05)/.85)),notice:1-ease((t-30)/1.3),folder:ease((t-29.7)/1.4),late:ease((t-22)/2)}
}
