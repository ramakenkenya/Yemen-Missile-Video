// Original cloth cut for the seated poses. Positions are in the actor's bind space.
import * as T from '../vendor/three.module.min.js';
const tau=Math.PI*2, sin=Math.sin,cos=Math.cos, V=(x,y,z)=>new T.Vector3(x,y,z);
const swatches=new Map();
function linen(base,border=false){
 const key=base+border;if(swatches.has(key))return swatches.get(key);
 const N=128,data=new Uint8Array(4*N*N),c=new T.Color(base).convertLinearToSRGB();
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  let k=1+.049*sin(x*Math.PI/2)+.05*cos(y*Math.PI/2)+.014*sin((y+x)*tau/8);
  if(!border&&(x===0||x===1||x===4))k*=.78;
  if(border&&(x<17||x>110)){let edge=Math.min(x,127-x);if([2,3,7,13,14].includes(edge)||edge>7&&edge<13&&Math.abs((y%12)-6)===edge-7)k*=.58}
  let i=4*(y*N+x);for(const [j,ch] of [c.r,c.g,c.b].entries())data[i+j]=Math.min(255,Math.round(255*ch*k));data[i+3]=255;
 }
 const tex=new T.DataTexture(data,N,N,T.RGBAFormat);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
 const mat=new T.MeshStandardMaterial({map:tex,roughness:.96,side:T.DoubleSide});swatches.set(key,mat);return mat
}
function panel(parent,name,mat,n,m,point,offset){
 let pos=[],uv=[],ix=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){let u=i/n,v=j/m,p=point(u,v);pos.push(p.x-offset.x,p.y-offset.y,p.z-offset.z);uv.push(u,v)}
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){let k=j*(n+1)+i;ix.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 const o=new T.Mesh(g,mat);o.name=name;o.castShadow=true;o.receiveShadow=true;parent.add(o);return o
}
const curve=(pts)=>new T.CatmullRomCurve3(pts.map(a=>V(...a)),false,'centripetal');
export function dressCrew({id,base,head,chest,neck,porter}){
 const zero=V(0,0,0),pivot=new T.Vector3(...neck),spine=V(0,.4,0),cloth=linen(id?'#cdbdaa':'#d9cdb8');
 // One continuous surface over both knees. Front panels fall to the shins;
 // the rear hem gathers at seat height, clear of the chair back and legs.
 const levels=[[.012,.226,.424,.158],[.17,.222,.432,.167],[.291,.221,.446,.16],[.31,.213,.447,-.082],[.345,.219,.446,-.098],[.396,.219,.443,-.100],[.444,.209,.405,-.036],[.469,.196,.300,-.083],[.49,.173,.16,-.098],[.53,.161,.126,-.105]];
 const round=x=>Math.sign(x)*Math.pow(Math.abs(x),.61);
 if(!porter)panel(base,'Seated thobe · lap and hem',cloth,80,levels.length-1,(u,v)=>{
  let j=Math.round(v*(levels.length-1)),[y,w,front,back]=levels[j],a=tau*u,cs=cos(a),ss=sin(a),drape=.006*sin(11*a+.4*j)+.003*cos(17*a-.2*j);
  let lift=(.004*sin(3*a)+.002*cos(7*a))*(1-v)**3;
  return V((w+drape)*round(ss),y+lift+.004*sin(6*a)*(1-v),(front+back)/2+((front-back)/2+drape)*round(cs))
 },zero);
 if(porter?id===1:id===0){
  // Sumada with an asymmetric overlap, loose folded crown and free end at the nape.
  const warp=linen(porter?'#778686':'#c0a78c',true),cap=linen(porter?'#7b8987':'#c4ab91');
  panel(head,'Sumada · soft crown',cap,64,16,(u,v)=>{
   let a=u*tau,b=v*Math.PI/2,r=cos(b)*(1+.021*cos(5*a));return V(.097*r*sin(a),1.136+.079*sin(b)+.008*r*cos(a),.043+.118*r*cos(a))
  },pivot);
  for(let j=0;j<3;j++)panel(head,'Sumada · folded turn '+(j+1),warp,72,8,(u,v)=>{
   let a=v*tau,b=u-.5,rel=.0023*cos(u*tau*1.7)+.002*sin(a*3+.9*j);
   return V((.092+.005*j+rel)*sin(a),1.111+.018*j+.037*b+.017*cos(a)+.019*sin(a+1.6*j),.043+(.110+.003*j+rel)*cos(a))
  },pivot);
  const path=curve([[-.058,1.15,-.048],[-.076,1.092,-.044],[-.066,1.028,-.061],[-.076,.994,-.077]]);
  panel(head,'Sumada · tucked end',warp,12,24,(u,v)=>{let p=path.getPoint(v);p.x+=(u-.5)*(.047+.018*v);p.z+=.005*sin(u*tau*1.8+v);return p},pivot);
 }else{
  // A shawl passes over one shoulder. Each end hangs under gravity, with a woven selvedge.
  const shawl=linen(porter?'#544435':'#795e4e',true);
  const path=curve([[.105,.548,.157],[.108,.678,.163],[.131,.804,.146],[.147,.903,.090],[.147,.947,.021],[.147,.926,-.065],[.131,.840,-.120],[.108,.720,-.133],[.107,.589,-.143]]);
  const surface=(u,v)=>{const p=path.getPoint(v),t=path.getTangent(v),w=(u-.5)*(.116+.02*sin(Math.PI*v)),fold=.008*cos(u*tau*2+.7*sin(v*tau));p.x+=w;p.y+=-t.z*fold-Math.abs(w)*.19;p.z+=t.y*fold;return p};
  panel(chest,'Shoulder shawl · two hanging ends',shawl,18,48,surface,spine);
  for(const end of [0,1])for(let i=0;i<12;i++){const f=surface((i+.5)/12,end),h=.013+.008*(i%3)/2;panel(chest,'Shawl fringe',shawl,1,2,(u,v)=>V(f.x+(u-.5)*.0035+.002*sin(i)*v,f.y-h*v,f.z+.0015*v),spine)}
 }
}
