import * as T from '../vendor/three.module.min.js';
import { seeded } from './location.js';
import { contact } from '../src/porters.js';

// The life-size desk deliberately uses a much coarser scale than the desk on the page.
export function readingTable(scene){
  const root=new T.Group();
  root.name='Walnut reading table';
  scene.add(root);
  const rand=seeded(1425);
  function object(parent,geo,m,x,y,z){
    const o=new T.Mesh(geo,m);
    o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;
    parent.add(o);
    return o;
  }
  const pixels=new Uint8Array(1024*1024*4);
  for(let j=0;j<1024;j++){
    const fibre=rand();
    for(let i=0;i<1024;i++){
      const y=j+.8*Math.sin(.024*i+.02*j)+2.9*Math.sin(.011*i+.033*j);
      const growth=Math.sin(.18*y+.009*i+Math.sin(y*.05))*.095+.043*Math.sin(.074*y+i*.008);
      let n=.8+growth+.11*Math.sin(y*2.1)+.15*rand()+fibre*.11;
      if(j%128===0)n*=.55;
      pixels.set([103*n,66*n,43*n,255],4*(i+1024*j));
    }
  }
  const map=new T.DataTexture(pixels,1024,1024);
  map.colorSpace=T.SRGBColorSpace;
  map.generateMipmaps=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.anisotropy=4;map.needsUpdate=true;
  const wood=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.017,roughness:.64});
  const desk=object(root,new T.PlaneGeometry(45,36),wood,0,-.317,-4);
  desk.rotation.x=-Math.PI/2;
  desk.castShadow=false;
  const ink=new T.MeshStandardMaterial({color:'#192526',roughness:.27,metalness:.32});
  const gold=new T.MeshStandardMaterial({color:'#c49955',metalness:.82,roughness:.28});
  const pen=new T.Group();
  root.add(pen);pen.position.set(8.24,-.127,.45);pen.rotation.y=-.19;
  for(const [z,r1,r2,l,m] of [[.24,.14,.174,2.89,ink],[-1.86,.19,.182,1.4,ink],
    [-1.16,.193,.193,.11,gold],[-2.55,.17,.18,.074,gold],[1.72,.051,.141,.19,gold],
    [-1.03,.175,.175,.041,gold]]){
    object(pen,new T.CylinderGeometry(r1,r2,l,32),m,0,0,z).rotation.x=Math.PI/2;
  }
  object(pen,new T.BoxGeometry(.079,.033,.99),gold,0,.195,-2.05);
  contact(pen,0,-.188,0,1.12,6.9,.78);
  const pair=new T.Group();
  pair.rotation.y=-.36;pair.position.set(-8.79,-.189,-1.65);
  root.add(pair);
  const glass=new T.MeshPhysicalMaterial({color:'#c5ebfa',roughness:.15,metalness:.2,
    transparent:true,depthWrite:false,opacity:.135,clearcoat:.8});
  for(const side of [-1,1]){
    const z=side*1.17;
    object(pair,new T.TorusGeometry(.998,.037,10,60),gold,0,0,z).rotation.x=Math.PI/2;
    object(pair,new T.CircleGeometry(.99,60),glass,0,0,z).rotation.x=-Math.PI/2;
    object(pair,new T.CylinderGeometry(.027,.027,3.28,10),ink,.43,-.057,z-.42*side).rotation.x=1.48*side;
    contact(pair,0,-.126,z,3.18,3.12,.37);
  }
  object(pair,new T.TorusGeometry(.175,.037,10,20,Math.PI),gold,0,0,0).rotation.y=Math.PI/2;
  // A pool of window light falls across the report, leaving the room in soft shadow.
  const pool=new T.SpotLight('#ffdfb2',114,26,.74,.91,2);
  pool.position.set(-3,10.3,1.85);pool.target.position.set(1,0,-1.3);
  scene.add(pool,pool.target);
  return t=>{
    const crane=T.MathUtils.smoothstep(t,6.37,8.54);
    root.visible=true;
    pool.intensity=114*crane;
    wood.color.setScalar(.47+.34*crane);
  };
}
