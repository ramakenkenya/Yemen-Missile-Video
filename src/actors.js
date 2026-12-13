import {gust} from './desert-wind.js';
import {readerHands,grip,pitch} from './paper.js';
import {dressCrew} from './wardrobe.js';
import {deskBeat} from './desk-action.js';
// Both film cameras and the walk renderer use this cast. All assets are local.
import * as T from '../vendor/three.module.min.js';
const url=file=>new URL('../assets/cast/'+file,import.meta.url);
const node=typeof process!=='undefined'&&!!process.versions?.node;
async function bytes(file){
 if(node){let b=await (await import('node:fs/promises')).readFile(url(file));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}
 const r=await fetch(url(file));if(!r.ok)throw new Error('Cannot load cast asset '+file);return r.arrayBuffer()
}
const catalog=JSON.parse(new TextDecoder().decode(await bytes('catalog.json')));
const loader=new T.TextureLoader(),atlas=new Map();
function texture(name){
 if(!atlas.has(name))atlas.set(name,node?Promise.resolve(null):loader.loadAsync(url(name+'.webp').href).then(t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}));
 return atlas.get(name)
}
function geometry(s,b,limbs){
 let off=0;const read=(type,count)=>{let n=type.BYTES_PER_ELEMENT*count,r=new type(b.slice(off,off+n));off+=n;return r},n=s.n,p=read(Uint16Array,n*3),normal=read(Int8Array,n*3),uv=read(Uint16Array,n*2),w=read(Uint8Array,n*3),idx=read(Uint16Array,s.indices),motion=read(Int8Array,n*3);
 if(off!==b.byteLength)throw Error('Invalid mesh size for '+s.file);
 let pos=new Float32Array(n*3),bi=new Uint8Array(n*4),bw=new Float32Array(n*4);
 for(let i=0;i<n;i++){for(let k=0;k<3;k++)pos[i*3+k]=s.low[k]+p[i*3+k]*s.span[k]/65535;
 let h=w[3*i]/255,y=pos[3*i+1];let entries=[[1,h]],sum=h;
 if(limbs)for(let j=0;j<6;j++){let weight=limbs[6*i+j]/255;entries.push([2+j,weight]);sum+=weight}
 const chest=Math.min(1,Math.max(0,(y-.39)/.37));entries.push([8,Math.max(0,1-sum)*chest],[0,Math.max(0,1-sum)*(1-chest)]);
 entries.sort((a,b)=>b[1]-a[1]);let keep=entries.slice(0,4),total=keep.reduce((v,a)=>v+a[1],0);
 keep.forEach(([id,w],j)=>{bi[4*i+j]=id;bw[4*i+j]=w/(total||1)})}

 let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(normal,3,true));g.setAttribute('uv',new T.BufferAttribute(uv,2,true));g.setAttribute('skinIndex',new T.BufferAttribute(bi,4));g.setAttribute('skinWeight',new T.BufferAttribute(bw,4));// The new continuous robe covers the old trouser panels and the lower shins.
 // Trim those concealed faces so two fabrics cannot flicker through each other.
 let visible=idx;if(s.name==='clothes'||s.name==='skin'){
  const cut=s.name==='skin'?.43:.497,tri=[];for(let k=0;k<idx.length;k+=3){
   if(Math.max(...[idx[k],idx[k+1],idx[k+2]].map(i=>pos[3*i+1]))>=cut)tri.push(idx[k],idx[k+1],idx[k+2]);
  }visible=new Uint16Array(tri)
 }
 g.setIndex(new T.BufferAttribute(visible,1));if(s.name==='skin'){g.morphTargetsRelative=true;g.morphAttributes.position=[0,1,2].map(k=>{const a=new Float32Array(n*3);for(let i=0;i<n;i++){a[3*i+1]=motion[3*i+k]/6000;if(k===0)a[3*i+2]=Math.abs(a[3*i+1])*.23}return new T.BufferAttribute(a,3)})}
 g.computeBoundingSphere();return g
}
const joints=JSON.parse(new TextDecoder().decode(await bytes('joints.json')));
const models=await Promise.all(catalog.map(async s=>({...s,parts:await Promise.all(s.parts.map(async p=>{
 const [data,map,limbs]=await Promise.all([bytes(p.file),texture(p.name==='clothes'?'desk-cloth'+s.id:p.map),['skin','clothes'].includes(p.name)?bytes(p.file.replace('.bin','-limbs.bin')).then(b=>new Uint8Array(b)):null]);const cards=p.name==='hair'||p.name==='brows';
 return {name:p.name,geo:geometry(p,data,limbs),mat:new T.MeshStandardMaterial({map,roughness:p.name==='eyes'?.38:p.name==='skin'?.82:.91,side:cards||p.name==='clothes'?T.DoubleSide:T.FrontSide,alphaTest:cards?.30:0})}
}))})));
export function seatedActor(parent,x,z,dir,porter=false){
 const model=models[dir>0?0:1],root=new T.Group();root.name=dir>0?'Desk performer · editor':'Desk performer · reader';
 const id=dir>0?0:1,V=a=>new T.Vector3(...a),base=new T.Bone(),head=new T.Bone(),chest=new T.Bone();root.add(base);base.add(chest);chest.position.y=.40;chest.add(head);
 head.position.fromArray(model.neck).sub(chest.position);
 const arms=joints[id].arms.map((points,i)=>{const [s,e,w]=points.map(V),upper=new T.Bone(),lower=new T.Bone(),palm=new T.Bone();
 chest.add(upper);upper.add(lower);lower.add(palm);upper.position.copy(s).sub(chest.position);lower.position.copy(e).sub(s);palm.position.copy(w).sub(e);
 return {side:i?-1:1,s,e,w,upper,lower,palm}});
 const skeleton=new T.Skeleton([base,head,...arms.flatMap(a=>[a.upper,a.lower,a.palm]),chest]);root.updateMatrixWorld(true);skeleton.calculateInverses();
 let skin,eyes;
 for(let p of model.parts){
 if(porter&&p.name==='feet')continue;
 const g=(porter||p.name==='eyes'||(id&&p.name==='skin'))?p.geo.clone():p.geo;
 if(!porter&&id&&p.name==='skin')readerHands(g);
 if(porter&&p.name==='clothes'){
   const tri=[],indices=g.index.array;
   for(let i=0;i<indices.length;i+=3){
    const ids=indices.slice(i,i+3);
    if(ids.every(j=>g.attributes.position.getY(j)>.535||g.attributes.skinIndex.getX(j)>=2&&g.attributes.skinIndex.getX(j)<8))tri.push(...ids);
   }
   g.setIndex(tri);
 }
 let m=new T.SkinnedMesh(g,p.mat);
 if(p.name==='hair'&&(porter?id===1:id===0))m.visible=false;
 if(porter&&p.name==='clothes'){m.material=m.material.clone();m.material.color.set(id?'#73919a':'#cb9762')}
 if(p.name==='eyes'){eyes=m;eyes.frustumCulled=false}m.name=p.name;if(p.name==='skin')skin=m;m.castShadow=p.name!=='brows'&&p.name!=='eyes';m.receiveShadow=!['skin','eyes','brows'].includes(p.name);root.add(m);m.bind(skeleton,new T.Matrix4());m.normalizeSkinWeights()}
 dressCrew({id,base,head,chest,neck:model.neck,porter});
 const loose=[];
 root.traverse(o=>{
   if(!/tucked end|Shoulder shawl|Shawl fringe|Seated thobe/.test(o.name))return;
   loose.push([o,o.geometry.attributes.position.clone()]);
 });
 skin.material=skin.material.clone();
 skin.material.emissive.set('#572617');skin.material.emissiveIntensity=.085;

 root.position.set(x,.125,z);root.rotation.y=dir*Math.PI/2;parent.add(root);
 const unit=(a,b)=>b.clone().sub(a).normalize(),quat=(a,b)=>new T.Quaternion().setFromUnitVectors(a,b);
 function solve(a,target,orient){
   // Express the world-space desk contact in the leaning chest's rest coordinates.
   const inv=chest.quaternion.clone().invert();target.sub(chest.position).applyQuaternion(inv).add(chest.position);
   const axis=unit(a.s,target),l1=a.s.distanceTo(a.e),l2=a.e.distanceTo(a.w),d=T.MathUtils.clamp(a.s.distanceTo(target),Math.abs(l1-l2)+.0001,l1+l2-.0001);
   const pole=V([a.side*.80,-1,-.30]);pole.addScaledVector(axis,-pole.dot(axis)).normalize();
   const along=(l1*l1-l2*l2+d*d)/(2*d),elbow=a.s.clone().addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,l1*l1-along*along)));
   const end=a.s.clone().addScaledVector(axis,d),q1=quat(unit(a.s,a.e),unit(a.s,elbow)),q2=quat(unit(a.e,a.w),unit(elbow,end));
   a.upper.quaternion.copy(q1);a.lower.quaternion.copy(q1).invert().multiply(q2);a.palm.quaternion.copy(q2).invert().multiply(inv).multiply(orient);
 }
 const neutral=eyes.geometry.attributes.position.clone(),glance=new T.Vector3();
 const eyeCentres=[-1,1].map(sign=>{
  const bounds=new T.Box3();
  for(let i=0;i<neutral.count;i++) if(neutral.getX(i)*sign>0)bounds.expandByPoint(glance.fromBufferAttribute(neutral,i));
  return bounds.getCenter(new T.Vector3())
 });
 function look(pan,tilt){
  const pos=eyes.geometry.attributes.position,rot=new T.Euler(tilt,pan,0);
  for(let i=0;i<pos.count;i++){
    const ctr=eyeCentres[neutral.getX(i)>0?1:0];
    glance.fromBufferAttribute(neutral,i).sub(ctr).applyEuler(rot).add(ctr);
    pos.setXYZ(i,glance.x,glance.y,glance.z)
  }
  pos.needsUpdate=true;
 }
 function tick(t,b=deskBeat(t),weather=t){
 const breeze=gust(weather-.37);
 for(const [o,base] of loose){
   const {position:p,uv}=o.geometry.attributes;
   for(let j=0;j<p.count;j++){
     let v=uv.getY(j);
     const hem=o.name.startsWith('Seated'),tail=o.name.startsWith('Sumada');
     if(o.name==='Shawl fringe')v=base.getZ(j)>.01?0:1;
     const free=hem?(1-v)**4:tail?v**2:(2*v-1)**4;
     const a=breeze*free*(.68+.32*Math.sin(weather*5+base.getX(j)*22));
     p.setX(j,base.getX(j)+a*(hem?.006:.013));
     p.setZ(j,base.getZ(j)+a*(hem?.003:tail?-.011:v<.5?.012:-.012));
   }
   p.needsUpdate=true;o.geometry.computeVertexNormals();
 }
 const phase=id?1.65:0, breath=Math.sin(t*1.64+phase), weight=Math.sin(t*.81+phase);
 const follow=deskBeat(t-.19),gaze=id?b.reply:b.attend;
 const blink=[.36,3.18,6.59,10.82,11.13,14.74].reduce((k,at)=>{
  const d=(t+phase+17)%17-at;return Math.max(k,d<0||d>.185?0:Math.sin(Math.PI*(d<.06?d/.12:.5+(d-.06)/.25))**1.25);
 },0);
 skin.morphTargetInfluences[0]=blink;
 if(porter)return;
 for(let i=1;i<=2;i++)skin.morphTargetInfluences[i]=id?0:b.typing*.94*(.5+.5*Math.sin(t*15+i*2.3+Math.sin(t*3)));
 const lean=id? .08+.038*b.point-.052*follow.reply:.076+.059*b.enter-.055*follow.attend;
 chest.rotation.set(lean+.012*breath,id?.042*b.point:-.04*b.checked,dir*(.022*weight+.015*b.lift));
 const nod=.094*b.nod-.018*deskBeat(t-.27).nod;
 head.rotation.set(id?.37-.26*b.lift-.115*follow.reply+.006*weight:.24-.252*follow.attend+nod,
 id?-.05*follow.point:.045*follow.attend,dir*(.023*Math.cos(t*.8)+.045*follow.point));
 look(.014*Math.sin(t*7+phase)+.04*(b.attend-follow.attend),.088-.17*gaze+.10*(id?follow.reply:follow.attend));
  for(let i=0;i<2;i++){let a=arms[i],k=a.side,w=a.w.clone(),orient=new T.Quaternion(),tilt=.17;
 w.y+=id===0?.057:.047;
 if(id===0){w.x+=.021*Math.sin(t*3+k)*b.typing;w.z+=.008*Math.cos(t*5+i)*b.typing;
 w.y+=.007*(1+Math.sin(t*10+i*2))*b.typing;
 if(i===0){w.x+=.043*b.enter;w.y+=.012*Math.sin(Math.PI*b.enter)-.003*b.enter;tilt+=.025*b.enter}}
 else{
   w.y=grip.wrist-.125+.185*b.lift+.017*b.point;
   w.z=.352+.047*b.lift+.024*b.point;
   tilt=pitch(b)
 }
  orient.setFromEuler(new T.Euler(tilt,0,id===0?-k*.23:0));solve(a,w,orient)}
 }
 function carry(t,cycle,turn,weather=t){
   tick(t,deskBeat(t),weather);
   chest.rotation.set(.057+.012*Math.cos(cycle*2),.029*Math.sin(cycle),.022*Math.cos(cycle));
   head.rotation.set(.083+.028*Math.cos(cycle*2-.6),turn+.032*Math.sin(t*2),-.018*Math.cos(cycle-.4));
   look(.12*turn,.03);
   // Both wrists and the case are in chest space so their sway stays in phase.
   for(const a of arms){
     const w=V([.193*a.side,.625,.247]).sub(chest.position).applyQuaternion(chest.quaternion).add(chest.position);
     const q=chest.quaternion.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(-.20,-.16*a.side,-1.42*a.side)));
     solve(a,w,q);
   }
 }
 tick.rig={root,head,chest,arms,carry};tick(0);return {root,tick}
}
