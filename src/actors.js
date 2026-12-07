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
function geometry(s,b){
 let off=0;const read=(type,count)=>{let n=type.BYTES_PER_ELEMENT*count,r=new type(b.slice(off,off+n));off+=n;return r},n=s.n,p=read(Uint16Array,n*3),normal=read(Int8Array,n*3),uv=read(Uint16Array,n*2),w=read(Uint8Array,n*3),idx=read(Uint16Array,s.indices),motion=read(Int8Array,n*3);
 if(off!==b.byteLength)throw Error('Invalid mesh size for '+s.file);
 let pos=new Float32Array(n*3),bi=new Uint8Array(n*4),bw=new Float32Array(n*4);
 for(let i=0;i<n;i++){for(let k=0;k<3;k++)pos[i*3+k]=s.low[k]+p[i*3+k]*s.span[k]/65535;
 let h=w[3*i]/255,l=w[3*i+1]/255,r=w[3*i+2]/255;bi.set([0,1,2,3],4*i);bw.set([Math.max(0,1-h-l-r),h,l,r],4*i)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(normal,3,true));g.setAttribute('uv',new T.BufferAttribute(uv,2,true));g.setAttribute('skinIndex',new T.BufferAttribute(bi,4));g.setAttribute('skinWeight',new T.BufferAttribute(bw,4));g.setIndex(new T.BufferAttribute(idx,1));if(s.name==='skin'){g.morphTargetsRelative=true;g.morphAttributes.position=[0,1,2].map(k=>{const a=new Float32Array(n*3);for(let i=0;i<n;i++){a[3*i+1]=motion[3*i+k]/6000;if(k===0)a[3*i+2]=Math.abs(a[3*i+1])*.23}return new T.BufferAttribute(a,3)})}
 g.computeBoundingSphere();return g
}
const models=await Promise.all(catalog.map(async s=>({...s,parts:await Promise.all(s.parts.map(async p=>{
 const [data,map]=await Promise.all([bytes(p.file),texture(p.map)]);const cards=p.name==='hair'||p.name==='brows';
 return {name:p.name,geo:geometry(p,data),mat:new T.MeshStandardMaterial({map,roughness:p.name==='eyes'?.38:p.name==='skin'?.68:.91,side:cards||p.name==='clothes'?T.DoubleSide:T.FrontSide,alphaTest:cards?.30:0})}
}))})));
export function seatedActor(parent,x,z,dir){
 const model=models[dir>0?0:1],root=new T.Group();root.name=dir>0?'Desk performer · editor':'Desk performer · reader';
 const base=new T.Bone(),head=new T.Bone(),palms=[new T.Bone(),new T.Bone()];root.add(base);base.add(head,...palms);
 head.position.fromArray(model.neck);palms.forEach((p,i)=>p.position.fromArray(model.wrists[i]));
 const skeleton=new T.Skeleton([base,head,...palms]);root.updateMatrixWorld(true);skeleton.calculateInverses();
 let skin;for(let p of model.parts){let m=new T.SkinnedMesh(p.geo,p.mat);m.name=p.name;if(p.name==='skin')skin=m;m.castShadow=p.name!=='brows'&&p.name!=='eyes';m.receiveShadow=!['skin','eyes','brows'].includes(p.name);root.add(m);m.bind(skeleton,new T.Matrix4());m.normalizeSkinWeights()}
 root.position.set(x,.125,z);root.rotation.y=dir*(dir>0?.42:.34);parent.add(root);
 const arms=palms.map((p,i)=>({side:i?-1:1,palm:p}));function tick(t){const cycle=(t+(dir>0?1.77:.21))%(dir>0?3.93:5.13),blink=cycle<.16?Math.sin(Math.PI*cycle/.16)**1.2:0;
 skin.morphTargetInfluences[0]=blink;
 for(let i=1;i<=2;i++)skin.morphTargetInfluences[i]=(dir>0?.78:.20)*(.5+.5*Math.sin(t*(dir>0?7.8:2.1)+i*2.3));
 const phase=dir>0?.5:2.2;
 head.rotation.set(.09+.045*Math.sin(.87*t+phase),dir*.065+.075*Math.sin(.54*t+phase),.021*Math.sin(.69*t+phase));
 arms.forEach(({side,palm},i)=>{let a=t*(dir>0?4.7:1.15)+i*2.4;palm.position.fromArray(model.wrists[i]);palm.position.y+=(dir>0?.0026:.004)*Math.sin(a);palm.rotation.set(.026*Math.sin(a),side*.025*Math.sin(a*.7),side*.016*Math.cos(a))})}
 tick.rig={head,arms};tick(0);return {root,tick}
}
