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
 return {name:p.name,geo:geometry(p,data,limbs),mat:new T.MeshStandardMaterial({map,roughness:p.name==='eyes'?.38:p.name==='skin'?.68:.91,side:cards||p.name==='clothes'?T.DoubleSide:T.FrontSide,alphaTest:cards?.30:0})}
}))})));
export function seatedActor(parent,x,z,dir){
 const model=models[dir>0?0:1],root=new T.Group();root.name=dir>0?'Desk performer · editor':'Desk performer · reader';
 const id=dir>0?0:1,V=a=>new T.Vector3(...a),base=new T.Bone(),head=new T.Bone(),chest=new T.Bone();root.add(base);base.add(chest);chest.position.y=.40;chest.add(head);
 head.position.fromArray(model.neck).sub(chest.position);
 const arms=joints[id].arms.map((points,i)=>{const [s,e,w]=points.map(V),upper=new T.Bone(),lower=new T.Bone(),palm=new T.Bone();
 chest.add(upper);upper.add(lower);lower.add(palm);upper.position.copy(s).sub(chest.position);lower.position.copy(e).sub(s);palm.position.copy(w).sub(e);
 return {side:i?-1:1,s,e,w,upper,lower,palm}});
 const skeleton=new T.Skeleton([base,head,...arms.flatMap(a=>[a.upper,a.lower,a.palm]),chest]);root.updateMatrixWorld(true);skeleton.calculateInverses();
 let skin;for(let p of model.parts){let m=new T.SkinnedMesh(p.geo,p.mat);m.name=p.name;if(p.name==='skin')skin=m;m.castShadow=p.name!=='brows'&&p.name!=='eyes';m.receiveShadow=!['skin','eyes','brows'].includes(p.name);root.add(m);m.bind(skeleton,new T.Matrix4());m.normalizeSkinWeights()}
 dressCrew({id,base,head,chest,neck:model.neck});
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
 function tick(t){const b=deskBeat(t),phase=dir>0?.5:2.2,cycle=(b.t+phase)%3.7;
 skin.morphTargetInfluences[0]=cycle<.16?Math.sin(Math.PI*cycle/.16)**1.2:0;
 for(let i=1;i<=2;i++)skin.morphTargetInfluences[i]=(dir>0?b.typing*.88:.04)*(.5+.5*Math.sin(t*10+i*2.3));
 chest.rotation.set(dir>0?.07+.08*b.enter:.02+.135*b.point,dir>0?-.04*b.checked:.14*b.point,dir*.015*Math.sin(t*.7));
 head.rotation.set(dir>0?.23-.21*b.checked:.25-.19*b.lift,dir>0?.14*b.checked:-.22*b.point,dir*.018*Math.cos(t*.8));
 for(let i=0;i<2;i++){let a=arms[i],k=a.side,w=a.w.clone(),orient=new T.Quaternion(),tilt=.17;
 w.y+=id===0?.057:.047;
 if(id===0){w.x+=.021*Math.sin(t*3+k)*b.typing;w.z+=.008*Math.cos(t*5+i)*b.typing;
 w.y+=.007*(1+Math.sin(t*10+i*2))*b.typing;
 if(i===0){w.x+=.043*b.enter;w.y+=.012*Math.sin(Math.PI*b.enter)-.003*b.enter;tilt+=.025*b.enter}}
 else if(i===0){w.y+=.239*b.lift;w.z-=.047*b.lift;tilt-=.26*b.lift;}
 else{w.y+=.17*b.point;w.z+=.087*b.point;w.x+=.13*b.point;tilt-=.36*b.point}
 orient.setFromEuler(new T.Euler(tilt,0,id===0?-k*.23:0));solve(a,w,orient)}
 }
 tick.rig={root,head,chest,arms};tick(0);return {root,tick}
}
