import {seatedActor} from './actors.js';
// Handmade materials and scale-model props for both cameras.
import * as T from '../vendor/three.module.min.js';
const {sin,cos,PI}=Math, V=(x,y,z)=>new T.Vector3(x,y,z);
const tiles=new Map();
function hash(x,y){let a=Math.imul(x+73,374761393)^Math.imul(y+19,668265263);a=Math.imul(a^(a>>>13),1274126177);return ((a^(a>>>16))>>>0)/4294967296}
function noise(u,v,n){let x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),s=x-i,t=y-j;s=s*s*(3-2*s);t=t*t*(3-2*t);const f=(a,b)=>hash((i+a)%n,(j+b)%n);return (1-t)*((1-s)*f(0,0)+s*f(1,0))+t*((1-s)*f(0,1)+s*f(1,1))}
function tile(kind){
 if(tiles.has(kind))return tiles.get(kind);let N=256,data=new Uint8Array(N*N*4);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){let u=i/N,v=j/N,l=noise(u,v,4),d=noise(u,v,19),grain=hash(i,j),h=.35*l+.23*d+.23*noise(u,v,63)+.19*grain;
 if(kind==='leaf'){
   const vein=Math.abs(u-.5),rib=Math.abs(Math.sin((v*8-vein*1.8)*PI));
   h=.48+.20*h+.28*Math.exp(-vein*44)+.20*Math.exp(-rib*10)-.4*vein;
 }
 if(kind==='plaster')h=.55*h+.46*l+.105*Math.sin(v*75+3*l)+.1*grain;
 if(kind==='earth')h+=.14*(grain-.5)+.046*Math.sin(11*v+22*l);
 if(kind==='cloth')h=.28*h+.36*(.5+.5*cos(PI*i/2))+.29*(.5+.5*sin(PI*j/3+.38*cos(i*PI/2)))+.07*l;
 if(kind==='wood')h=.46*h+.42*(.5+.5*sin((v*31+2*l+.5*d)*2*PI))+.12*l;
 if(kind==='rock')h=.46*h+.35*(.5+.5*sin((v*17+1.2*l+.35*sin(u*2*PI))*2*PI))+.19*d;
 const a=(i+j*N)*4,c=Math.min(255,Math.max(0,(kind==='cloth'?158:143)+(kind==='cloth'?85:108)*h+(grain>.982?30:grain<.035?-36:0)));data[a]=c;data[a+1]=c;data[a+2]=c;data[a+3]=255}
 let tex=new T.DataTexture(data,N,N);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;tiles.set(kind,tex);return tex
}
export function material(color,type='earth',opts={}){let tex=tile(type);return new T.MeshStandardMaterial({color,map:tex,bumpMap:tex,bumpScale:type==='cloth'?.0025:.013,roughness:.84,...opts})}
const ball=new T.SphereGeometry(1,20,14),axis=V(0,1,0);
function mesh(parent,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
function ell(p,m,x,y,z,a,b,c){let o=mesh(p,ball,m,x,y,z);o.scale.set(a,b,c);return o}
function pipe(p,m,a,b,r,s=r){let d=b.clone().sub(a),o=mesh(p,new T.CylinderGeometry(s,r,d.length(),12),m);o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(axis,d.normalize());return o}
function curve(p,m,pts,r){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts),Math.max(10,pts.length*2),r,6,false),m)}
export function curtain(scene,x,z){
 const cloth=material('#a8533e','cloth',{side:T.DoubleSide}),border=material('#d7ad71','cloth'),brass=material('#b39059','metal',{metalness:.34,roughness:.49});
 pipe(scene,brass,V(x-1.83,1.83,z),V(x+1.83,1.83,z),.027);for(let k of [-1,1])ell(scene,brass,x+k*1.84,1.83,z,.062,.058,.058);
 const panels=[];
 for(let side of [-1,1]){const W=54,H=32,g=new T.PlaneGeometry(1,1,W,H),pos=g.attributes.position,uv=g.attributes.uv,rest=[];
 for(let i=0;i<pos.count;i++){let u=uv.getX(i),v=uv.getY(i),t=1-v,pinch=sin(t*PI)**2,spread=.86-.5*pinch+.12*t,wave=cos(u*PI*11+.9*t+.45*sin(PI*t));
 const px=x+side*(1.65-spread*u+.036*wave*t),py=1.79-t*(1.49+.045*wave+.034*sin(u*PI)),pz=z+.086*wave+.18*sin(t*PI)*u+.065*cos(PI*t);
 pos.setXYZ(i,px,py,pz);rest.push(pz);uv.setXY(i,u*2,t*4)}
 g.computeVertexNormals();let o=mesh(scene,g,cloth);o.name='Gathered woven curtain';panels.push({g,rest,side,base:pos.clone()});
 for(let j=0;j<7;j++){let ring=mesh(scene,new T.TorusGeometry(.041,.009,8,16),brass,x+side*(1.65-.86*j/6),1.81,z);ring.rotation.y=PI/2}
 let yy=1.79-1.49*.53;curve(scene,border,[V(x+side*1.69,yy+.02,z+.09),V(x+side*1.46,yy-.035,z+.20),V(x+side*1.28,yy,z+.15)],.018);
 curve(scene,border,[V(x+side*1.32,yy,z+.15),V(x+side*1.30,yy-.11,z+.20),V(x+side*1.33,yy-.19,z+.19)],.011);ell(scene,border,x+side*1.33,yy-.215,z+.19,.026,.052,.026)}
 return (t,gust)=>{for(let {g,rest,side,base} of panels){
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const u=(i%55)/54,drop=Math.floor(i/55)/32,free=drop**2*(.38+.62*u);
    const wave=t*2.15-side*.6-3.3*drop+u*2.1;
    const push=(.018+.085*gust)*free;
    p.setXYZ(i,base.getX(i)+push*(.41+.38*sin(wave)),base.getY(i)+push*.19*(1+sin(wave-.9)),rest[i]+push*(sin(wave)+.23*sin(2.3*wave)));
  }
  p.needsUpdate=true;g.computeVertexNormals()
 }}
}
// Chairs are set dressing. The performers use fitted, skinned anatomical meshes.
export function sitter(parent,x,z,dir){
 const {root,tick}=seatedActor(parent,x,z,dir),wood=material('#835f42','wood');
 ell(root,wood,0,.316,-.037,.226,.025,.181);
 for(let side of [-1,1])for(let k of [-1,1])
   pipe(root,wood,V(.148*side,.021,k*.13-.033),V(.14*side,.31,k*.116-.033),.016,.021);
 for(const side of [-1,1])pipe(root,wood,V(side*.15,.305,-.17),V(side*.15,.71,-.193),.014,.018);
 let back=mesh(root,new T.BoxGeometry(.33,.115,.035),wood,0,.66,-.19);back.rotation.x=-.08;
 return tick
}
export function escarpment(scene,x,z,w,h,d,i){
 const seg=78,levels=43,v=[],uv=[],indices=[],c=[];
 for(let j=0;j<=levels;j++){let t=j/levels;for(let a=0;a<=seg;a++){let ang=2*PI*a/seg;
 let shoulder=.98-.20*t-.22*t**4+.039*cos(t*PI*10+.7*sin(ang*2))+.017*sin(t*105+ang*2);
 let irregular=1+.099*sin(ang*3+i)+.061*cos(ang*5-t*2+i)+.035*sin(ang*9+t*4);
 let rr=shoulder*irregular*(1+.014*(j%3===0?1:-.4));let elev=h*t+.042*sin(ang*3+t*5)*sin(t*PI)+.055*cos(ang*2+i)*t;
 if(j===levels)rr*=.84;
 v.push(x+w*rr*cos(ang)+.12*t,elev,z+d*rr*sin(ang));uv.push(a/seg*3,t*1.5);
 // Oblique laminae truncate against broader horizontal bedding contacts.
 let lamina=cos(t*104+7*cos(ang+i)+Math.floor(t*4)*1.9);let k=.87+.07*sin(t*43+sin(ang))-.16*Math.max(0,lamina)**5+.035*cos(ang*7+t*8);c.push(k,k*.94,k*.84);
 if(j<levels&&a<seg){let n=j*(seg+1)+a;indices.push(n,n+seg+1,n+1,n+1,n+seg+1,n+seg+2)}
 }}
 let top=v.length/3;v.push(x+.12,h+.05,z);uv.push(.5,.5);c.push(.93,.87,.76);for(let a=0;a<seg;a++)indices.push(top,levels*(seg+1)+a+1,levels*(seg+1)+a);
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(indices);g.computeVertexNormals();let o=mesh(scene,g,material('#ddae83','rock',{vertexColors:true,side:T.DoubleSide,bumpScale:.035}));o.name='Eroded sandstone';
}
export function foliage(){
 const p=[],colors=[],uv=[],idx=[],n=12;
 for(let i=0;i<=n;i++){let q=i/n,w=Math.max(.014,Math.sin(Math.PI*q)**.8);
 for(let k of [-1,0,1]){p.push(k*w*(1+.08*k*sin(q*6.28)),.18*Math.sin(Math.PI*q)+.20*(1-Math.abs(k))*w-.12*q,2*q-1);let v=.63+.25*q+(k===0?.20:0);colors.push(v,v,.92*v);uv.push((k+1)/2,q)}
 if(i<n){let s=i*3;idx.push(s,s+3,s+1,s+1,s+3,s+4,s+1,s+4,s+2,s+2,s+4,s+5)}}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();return g
}
export function atmosphere(scene){
 // Sky and distant highlands surround the table; they hold up in a reverse angle as well.
 let sky=new T.Mesh(new T.SphereGeometry(85,64,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{topColor:{value:new T.Color()},lowColor:{value:new T.Color()},air:{value:new T.Vector3()}},vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 topColor,lowColor,air;varying vec3 ray;float hash(vec2 p){return fract(sin(dot(p,vec2(31.14,77.2)))*4375.1);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}void main(){vec3 p=normalize(ray);float h=clamp(p.y*1.9,0.,1.);vec2 uv=p.xz*4./(.50+max(p.y,0.));uv+=vec2(air.x*.031,air.x*.006);float clouds=.55*n(uv)+.30*n(uv*2.)+.15*n(uv*4.);vec3 co=mix(lowColor,topColor,h);co=mix(co,lowColor*1.14,smoothstep(.38,.84,clouds+.09*air.y)*(.30+.53*h));gl_FragColor=vec4(co,1.);
#include <colorspace_fragment>
}`}));
 sky.name='Painted sky';scene.add(sky);for(let k=0;k<3;k++){let pts=[],cs=[],ix=[],rs=200;for(let j=0;j<=5;j++)for(let a=0;a<=rs;a++){
 let f=a/rs*PI*2,r=24+k*8+j*1.4+.82*cos(f*35+j*.5)+.53*sin(f*57+j*.67);let bench=Math.tanh(3.7*(Math.sin(f*5.1+k*.55)+.43*Math.cos(f*9+.4*k)));let top=2.1+k*.98+1.22*bench+.49*sin(f*10+k)+.21*cos(f*35+k)+.11*sin(f*47+k);let yy=-2+(top+3)*(j/5)**.68+.18*sin(f*39+j*.75)+.12*sin(f*82+j*2);pts.push(r*cos(f),yy,r*sin(f));let co=new T.Color(['#b69f82','#c3b198','#d6c7b0'][k]).multiplyScalar(.93+.08*cos(f*31+j*.5));cs.push(co.r,co.g,co.b);if(j<5&&a<rs){let n=j*(rs+1)+a;ix.push(n,n+1,n+rs+1,n+1,n+rs+2,n+rs+1)}}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.setIndex(ix);g.computeVertexNormals();scene.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})))}
}
