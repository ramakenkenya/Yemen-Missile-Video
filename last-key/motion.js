import * as T from '../vendor/three.module.min.js';
import { gust } from '../src/desert-wind.js';
import { deskBeat } from '../src/desk-action.js';

const smooth=T.MathUtils.smoothstep;
// Integrate damped springs in the horizontal wind direction, then interpolate the
// stored displacement. The header is pinned. Seeking never advances a simulation.
export function drape() {
  const rows=17,cols=19,n=rows*cols,frames=[],x=new Float32Array(n),v=x.slice();
  for(let f=-120;f<=720;f++){
    const t=f/60, wind=gust(t-.13);
    for(let j=1;j<rows;j++) for(let k=0;k<cols;k++){
      const i=j*cols+k;
      const bend=x[i-cols]+(j===rows-1?x[i]:x[i+cols])-2*x[i];
      const cross=x[k?i-1:i]+x[k===cols-1?i:i+1]-2*x[i];
      const force=wind*(.68+.5*Math.sin(3*t-j*.21+k*.31)+.23*Math.sin(6*t+k*.81-j*.34));
      v[i]+=(force*j/16+180*bend+230*cross-13*x[i]-3.6*v[i])/60;
    }
    for(let i=0;i<n;i++)x[i]+=v[i]/60;
    if(f>=0)frames.push(x.slice());
  }
  return (t,u,v)=>{
    const a=Math.min(719,Math.floor(t*60)),y=Math.min(15,Math.floor(v*16)),k=Math.min(17,Math.floor(u*18));
    const i=y*cols+k,r=u*18-k,s=v*16-y;
    const at=w=>(w[i]*(1-r)+w[i+1]*r)*(1-s)+(w[i+cols]*(1-r)+w[i+cols+1]*r)*s;
    return T.MathUtils.lerp(at(frames[a]),at(frames[a+1]),t*60-a);
  };
}

function fingertips(editor,keyboard) {
  const skin=editor.root.getObjectByName('skin');
  skin.geometry=skin.geometry.clone();
  const {position:p,skinIndex:b}=skin.geometry.attributes,rest=p.clone();
  const keys=keyboard.children.filter(o=>/^(Key|Return key)$/.test(o.name));
  keyboard.rotation.y=Math.PI/2+.04;
  keyboard.position.x=-.639;
  const groups=Array.from({length:8},()=>({verts:[],tip:0,reach:0}));
  for(let i=0;i<p.count;i++){
    const joint=b.getX(i), x=Math.abs(p.getX(i)),z=p.getZ(i);
    if((joint!==4&&joint!==7)||z<.389||x<.052)continue;
    const finger=(x<.089?0:x<.121?1:x<.155?2:3)+(joint===4?0:4);
    const group=groups[finger];
    group.verts.push(i);
    group.reach=Math.max(group.reach,z);
  }
  for(const group of groups) {
    group.tip=group.verts.filter(i=>rest.getZ(i)>group.reach-.018).sort((i,j)=>rest.getY(i)-rest.getY(j))[0];
  }
  const point=new T.Vector3(),inverse=new T.Matrix4();
  return t=>{
    const beat=deskBeat(t);
    p.copy(rest);
    keyboard.updateWorldMatrix(true,false);
    editor.root.updateWorldMatrix(true,true);
    // Bind inverses must already reflect the set transform on the very first frame.
    skin.updateMatrixWorld(true);
    skin.skeleton.update();
    inverse.copy(keyboard.matrixWorld).invert().multiply(skin.matrixWorld);
    for(const key of keys)key.position.y=.020;
    for(const [j,group] of groups.entries()){
      skin.getVertexPosition(group.tip,point).applyMatrix4(inverse);
      const phase=Math.cos(t*12.7+j*2.4+Math.sin(t*3+j));
      const hit=Math.max(beat.typing*smooth(phase,.52,.98),j===6?beat.enter:0);
      let nearest=keys[0],dist=Infinity;
      for(const key of keys){
        const d=(key.position.x-point.x)**2+(key.position.z-point.z)**2;
        if(d<dist){dist=d;nearest=key}
      }
      if(dist<.0013)nearest.position.y=Math.min(nearest.position.y,.020-.0028*hit);
      const gap=.023-.0028*hit+.009*(1-hit)+.004*(1-beat.typing)*(1-hit);
      const dy=T.MathUtils.clamp(gap-point.y,-.033,.014);
      for(const i of group.verts){
        const bend=smooth(rest.getZ(i),.393,group.reach-.014);
        p.setY(i,rest.getY(i)+dy*bend);
        p.setZ(i,rest.getZ(i)-.14*Math.abs(dy)*bend);
      }
    }
    p.needsUpdate=true;
  };
}

export function animation(scene) {
  const [editor,reader]=scene.userData.hookPerformers;
  const type=fingertips(editor,scene.getObjectByName('Keyboard chassis').parent);
  // Curl the outer three fingers around the paper edge while retaining the
  // existing index and thumb pinch. Keep the wrist and knuckle seams fixed.
  const hand=reader.root.getObjectByName('skin').geometry;
  const {position:pos,skinIndex:bone}=hand.attributes;
  for(let i=0;i<pos.count;i++){
    const j=bone.getX(i);
    if(j!==4&&j!==7)continue;
    const x=pos.getX(i),side=j===4?1:-1;
    const length=pos.getZ(i)-(j===4?.352:.297);
    const free=smooth(length,.074,.148)*smooth(Math.abs(x),.094,.157);
    pos.setY(i,pos.getY(i)-.024*free);
    pos.setZ(i,pos.getZ(i)-.014*free);
    pos.setX(i,x-.008*side*free);
  }
  pos.needsUpdate=true;
  const fold=drape(), panels=[];
  const linen=scene.getObjectByName('Closed backlit linen');
  const rear=linen.geometry.attributes.position.clone();
  scene.traverse(o=>{
    if(/Gathered woven curtain|Shoulder shawl|tucked end/.test(o.name))panels.push(o);
  });
  const page=scene.getObjectByName('Handoff sheet');
  return (t,at)=>{
    type(at);
    for(const [i,rig] of [editor,reader].entries()){
      const u=at+i*2.34;
      rig.head.rotation.y+=.009*Math.sin(u*4)+.003*Math.sin(u*10.2);
      rig.head.rotation.z+=.007*Math.sin(2.4*u);
      const eyes=rig.root.getObjectByName('eyes'),p=eyes.geometry.attributes.position;
      const glance=.00027*Math.tanh(5*Math.sin(4.8*u))+.00016*Math.sin(17*u);
      for(let j=0;j<p.count;j++)p.setX(j,p.getX(j)+glance);
      p.needsUpdate=true;
    }
    for(const o of [...panels,linen]){
      const {position:p,uv}=o.geometry.attributes,back=o===linen;
      if(back)p.copy(rear);
      const red=o.name.startsWith('Gathered');
      for(let j=0;j<p.count;j++){
        const u=uv.getX(j)/(red?2:1),v=red?uv.getY(j)/4:back?1-uv.getY(j):uv.getY(j);
        const d=fold(t,u,v);
        if(back||red){
          p.setZ(j,p.getZ(j)+d*(back?.82:.49));
          p.setY(j,p.getY(j)+d*d*2.3);
        }else{
          const loose=o.name.startsWith('Shoulder')?(2*v-1)**4:v*v;
          p.setZ(j,p.getZ(j)+loose*(.004*Math.sin(21*u+v*5+t*2)+.11*d));
        }
      }
      p.needsUpdate=true;o.geometry.computeVertexNormals();
    }
    const p=page.geometry.attributes.position;
    for(let j=0;j<p.count;j++){
      const edge=smooth(p.getZ(j),.035,.125),x=p.getX(j);
      p.setY(j,p.getY(j)+edge*(.004*Math.sin(x*18+t*4)+.04*fold(t,x/.21+.5,1)));
    }
    p.needsUpdate=true;page.geometry.computeVertexNormals();
  };
}
