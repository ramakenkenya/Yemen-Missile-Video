// Paper exhibit sculptures. Coordinates are theatrical scale and define only the artwork.
import * as T from '../vendor/three.module.min.js';
import {ease} from './shots.js';
const palette=['#fff1ca','#e4c892','#ccab79','#f8dfad','#bd805e','#846149'];
const mats=palette.map(color=>new T.MeshStandardMaterial({color,roughness:.97,side:T.DoubleSide,flatShading:true}));
function group(parent,name){let g=new T.Group();g.name=name;parent.add(g);return g}
function solid(p,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);o.castShadow=o.receiveShadow=true;return o}
function cut(p,outline,m,th=.028){let s=new T.Shape();outline.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return solid(p,new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:false}),m)}
function turned(p,rings,m){return solid(p,new T.LatheGeometry(rings.map(([y,r])=>new T.Vector2(r,y)),10),m)}
function pleat(p,side,pieces,m1,m2){
 const wing=group(p,'Folded paper wing');wing.scale.x=side;
 for(let [j,points] of pieces.entries())cut(wing,points,j%2?m2:m1);
 return wing
}
const plateSpecs=[
 ['01','Guided rocket','Reported program'],
 ['02','Ballistic missile','Stated range goal > 2,000 km'],
 ['03','Advanced variants','Proposed hypersonic glide vehicle']
];
export function programPlates({group:makeGroup,surface,sheet,flat,paper,line}){
 const comps=[];
 for(let i=0;i<3;i++){
 const [n,title,caption]=plateSpecs[i],root=makeGroup('Fold-out '+n.slice(1),1.05+i*1.88,.05,1.08);
 const face=surface(720,756,(p,w,h)=>{
 paper(p,w,h,['#d2b996','#d8c6a1','#ceb294'][i]);p.fillStyle='#8a614c';p.fillRect(24,23,w-48,3);
 line(p,n,32,104,70,'#5e4939',true);line(p,'PAPER STUDY',134,72,24,'#654f40');
 // A blind-stamped medallion keeps the object visible when the camera is head-on.
 p.strokeStyle='#af9876';p.lineWidth=2;p.beginPath();p.arc(365,338,181,0,Math.PI*2);p.stroke();
 p.fillStyle='#f2e2be';p.fillRect(0,558,w,198);p.fillStyle='#967651';p.fillRect(0,557,w,3);
 line(p,title,28,643,64,'#352f28',true);line(p,caption,30,708,32,'#4a4033');
 });
 sheet(face,1.80,1.89,root,0,.945,.013);flat('Card stock','#dfc99d',0,.945,0,1.80,1.89,.021,root);
 const pop=group(root,'Exhibit '+n),model=group(pop,title+' sculpture');
 let wings=[],disk=null;
 if(i<2){
 // A faceted paper body with a glued collar and deliberately simplified fins.
 const scale=i===0?1:1.06;
 turned(model,[[-.46,.065],[-.39,.105],[.21,.105],[.33,.091],[.52,.004]],mats[0]);
 turned(model,[[-.37,.109],[-.338,.109]],mats[4]);turned(model,[[.18,.107],[.196,.107]],mats[2]);
 for(let j=0;j<3;j++){
 const f=group(model,'Cardstock fin');f.rotation.y=j*Math.PI*2/3+.48;
 cut(f,[[.062,-.15],[.22,-.34],[.226,-.447],[.068,-.376]],mats[j===1?2:1],.016)}
 model.scale.setScalar(scale);model.rotation.z=i===0?-.48:-.18;
 if(i===1){disk=solid(pop,new T.CylinderGeometry(.38,.40,.063,36),mats[2],0,-.61,0);solid(pop,new T.CylinderGeometry(.35,.38,.018,36),mats[0],0,-.57,0);solid(pop,new T.CylinderGeometry(.039,.065,.16,9),mats[5],0,-.495,0)}
 }else{
 // Book-art interpretation of the proposed vehicle: central crease and two hinged leaves.
 cut(model,[[-.105,-.48],[.07,-.5],[.112,-.14],[.018,.57],[-.067,.28]],mats[0],.065);
 const pattern=[[[.018,.47],[.76,-.37],[.205,-.26]],[[.018,.47],[.205,-.26],[.06,-.44]],[[.205,-.26],[.76,-.37],[.72,-.46],[.18,-.35]]];
 for(let side of [-1,1])wings.push(pleat(model,side,pattern,mats[side<0?1:0],mats[2]));
 model.scale.setScalar(.80);model.rotation.z=-1.00;
 }
 comps.push({root,pop,model,wings,disk});
 }
 return function animate(t,opening){
 comps.forEach(({root,pop,model,wings,disk},i)=>{
 const k=ease((t-17.25-i*1.05)/1.12),p=opening[i];
 root.visible=t>=16.8&&t<29.7;root.rotation.x=-Math.PI/2+p*Math.PI*.49;
 pop.visible=k>.001;pop.position.set(0,i===1?1.28:i===2?1.26:1.06,.047+.15*k);pop.scale.z=.12+.88*k;
 if(i===0){model.position.set(-.24+.24*k,-.31+.31*k,0);model.rotation.z=-.76+.30*k;model.rotation.y=-.17+.34*k}
 if(i===1){model.rotation.y=-1.1+2.75*k;disk.rotation.y=model.rotation.y}
 if(i===2){model.rotation.x=-.12-.18*k;model.rotation.z=-.72-.28*k;wings.forEach((w,j)=>w.rotation.y=(j===0?1:-1)*(1.43-1.25*k))}
 });
 };
}
