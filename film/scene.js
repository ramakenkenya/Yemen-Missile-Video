import {makeIntro} from '../intro/scene.js';
import {cameraFor} from './sculptures.js';
import {buildExhibits} from './exhibits.js';
import {frameAt,duration} from './timeline.js';
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>(x=clamp(x),x*x*(3-2*x)),mix=(a,b,k)=>a+(b-a)*k;
const studio={
 software:[-.95,1.80,4.95,.70,1.52,4.03],field:[-.48,1.43,4.36,.72,1.62,4.10],return:[-.82,1.67,4.48,.61,1.44,4.04],safety:[.73,1.78,4.6,-.41,1.56,4.14],
 response:[-.82,1.62,4.32,.51,1.43,4.21],archive:[1.29,2.23,4.56,.48,1.64,4.13],toolkit:[.59,1.75,4.36,-.50,1.59,4.24],end:[.55,1.53,4.46,1.38,2.62,5.76]
};
export async function makeFilm(canvas,{captions=true}={}){
 let reset=()=>{};let first=true;
 const draw=await makeIntro(canvas,{captions,extend:({set,cam,r,rc,c,W,H,ww,hh,update})=>{
 const exhibits=buildExhibits(set),credit=set.children.find(o=>o.material?.map?.image?.width===1280&&o.geometry?.type==='PlaneGeometry');reset=()=>{set.userData.exhibitStage=false;set.userData.fieldDisplay=false;exhibits('',0,0);let light=set.children.find(x=>x.isDirectionalLight);if(light)light.intensity=2.45;if(credit)credit.visible=true};
 const shade=c.createLinearGradient(0,515,0,720);shade.addColorStop(0,'rgba(21,26,20,0)');shade.addColorStop(.65,'rgba(21,26,20,.66)');shade.addColorStop(1,'rgba(18,23,17,.92)');
 return function render(t){const {s,i,q,caption}=frameAt(t),k=ease(q/(s.end-s.start)),id=s.id;
 if(credit)credit.visible=false;set.userData.exhibitStage=true;set.userData.fieldDisplay=id==='field';const replayCase=id==='end'&&q>=1.48&&q<2.13;exhibits(replayCase?'archive':id,replayCase?6.2:q,t);update(id==='end'&&q>=.81&&q<1.48?22:id==='programs'?17+(q<3.9?Math.min(1.11,q*.81):q<8.2?1.11+Math.min(1.05,(q-3.9)*.78):2.16+Math.min(2.25,(q-8.2)*.85)):2.1+.45*Math.sin(t*.74),id==='return'?Math.max(0,q-4.55):q,t);
 let p,a,f=35;if(id==='programs'){let j=ease(q/2.05);p=[mix(1.05,2.86,j)+k*.18,mix(8.78,1.99,j),mix(13.28,6.39,j)];a=[mix(.1,2.93,j),mix(.30,1.01,j),mix(.18,1.08,j)];f=mix(38,36,j)}
 else{let [x,y,z,b,h,d]=studio[id];p=[2.7+mix(x,b,k),mix(y,h,k),2.75+mix(z,d,k)];a=[2.7+(id==='safety'?-.04:0),.82,2.83];if(id==='end'){a[1]=.92;f=34}}
 // Match-cut on the watch to the same desk we saw in the opening.
 if(id==='return'&&q>=4.55){let j=ease((q-4.55)/4.5);p=[mix(-4.39,-4.04,j),mix(1.36,1.17,j),mix(4.53,3.72,j)];a=[-3.82,.92,2.01];f=39}
 // Shift the afternoon light toward dusk as the group returns to the screen.
 const directed=cameraFor(id,q);if(directed)[p,a,f]=directed;
 const sunlight=set.children.find(x=>x.isDirectionalLight);
 if(sunlight){sunlight.color.set(id==='return'?'#ffd4a5':id==='end'?'#f8ebd7':'#ffebc6');sunlight.intensity=id==='return'&&q>=4.55?1.52:2.45}
 cam.near=.025;cam.position.set(...p);cam.lookAt(...a);cam.fov=f;cam.updateProjectionMatrix();r.render(set,cam);
 c.save();c.scale(W/ww,H/hh);c.drawImage(rc,0,0,ww,hh);if(!(typeof captions==='function'?captions():captions)){c.restore();return}c.fillStyle=shade;c.fillRect(0,515,ww,205);
 c.fillStyle='#f7e7c6';c.font='bold 15px sans-serif';c.fillText('RAMA KEN    /    FIELD EDITION',42,47);c.fillStyle='#9c5139';c.fillRect(42,60,66,3);
 c.font='bold 15px sans-serif';c.fillStyle='#f4c698';c.fillText(String(i+1).padStart(2,'0')+'    /    '+s.title.toUpperCase(),44,620);
 c.font='38px Georgia,serif';c.fillStyle='#fff4dd';c.fillText(caption,42,677,1196);c.restore()
 }}});return t=>{t=Math.max(0,Math.min(duration,t));if(t<10.5&&!first)reset();first=t<10.5;draw(t)}
}
