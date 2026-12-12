import {details,stopFor} from './field-guide.js';
export const stops=[
 {name:'Orchard lane',x:.52,z:1.32,h:1.04,yaw:-.29,pitch:.055},
 {name:'Sandstone',x:-3.27,z:1.24,h:.73,yaw:.92,pitch:.10},
 {name:'Courtyard',x:2.68,z:-.12,h:.90,yaw:-.27,pitch:.21},
 {name:'Program exhibits',x:2.92,z:4.12,h:1.17,yaw:0,pitch:-.035},
 {id:'workspace',name:'The workspace',note:'Desk study · two fictional performers in an illustrated reconstruction.',x:-3.87,z:4.46,h:1.34,yaw:0,pitch:-.18},
 stopFor({id:'lane',name:'Supply lane',eye:[1.19,1.11,3.72],aim:[1.19,.63,.96],note:'Workshop lane · two fictional workers carrying closed cases.'}),
 stopFor({id:'grip',name:'The reader',eye:[-3.79,1.23,3.04],aim:[-3.06,1.01,2.02],note:'The reader · watch the sheet rise and settle between both hands.'})
].concat(details.map(stopFor),[{id:'curtain',name:'Behind the curtain',note:'Rear of the workspace · watch the editor type and the reviewer lift a page through backlit linen.',x:-3.85,z:-1.08,h:1.34,yaw:Math.PI,pitch:-.18}]);
const limit=(v,a,b)=>Math.max(a,Math.min(b,v));
const solids=[[-5.6,-2.18,.90,2.92],[1.38,6.65,-3.97,-1.38],[-6.75,-4.32,-2.55,-.28]];
export function advance(s,{forward=0,right=0,lift=0,turn=0},dt){
 dt=limit(dt,0,.08);const yaw=s.yaw+turn*dt*1.55,n=Math.max(1,Math.hypot(forward,right)),d=dt*1.35/n;
 const dx=(right*Math.cos(yaw)-forward*Math.sin(yaw))*d,dz=(-forward*Math.cos(yaw)-right*Math.sin(yaw))*d;
 const ok=(x,z)=>!solids.some(([l,r,b,f])=>x>l&&x<r&&z>b&&z<f);
 let x=limit(s.x+dx,-7.07,7.07),z=limit(s.z+dz,-3.78,4.34);
 if(!ok(x,s.z))x=s.x;if(!ok(x,z))z=s.z;
 return {...s,x,z,h:limit(s.h+lift*dt*.73,.32,2.55),yaw}
}
