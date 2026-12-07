// Handmade materials and scale-model props for both cameras.
import * as T from '../vendor/three.module.min.js';
const {sin,cos,PI}=Math, V=(x,y,z)=>new T.Vector3(x,y,z);
const tiles=new Map();
function hash(x,y){let a=Math.imul(x+73,374761393)^Math.imul(y+19,668265263);a=Math.imul(a^(a>>>13),1274126177);return ((a^(a>>>16))>>>0)/4294967296}
function noise(u,v,n){let x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),s=x-i,t=y-j;s=s*s*(3-2*s);t=t*t*(3-2*t);const f=(a,b)=>hash((i+a)%n,(j+b)%n);return (1-t)*((1-s)*f(0,0)+s*f(1,0))+t*((1-s)*f(0,1)+s*f(1,1))}
function tile(kind){
 if(tiles.has(kind))return tiles.get(kind);let N=256,data=new Uint8Array(N*N*4);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){let u=i/N,v=j/N,l=noise(u,v,4),d=noise(u,v,19),grain=hash(i,j),h=.35*l+.23*d+.23*noise(u,v,63)+.19*grain;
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
 g.computeVertexNormals();let o=mesh(scene,g,cloth);o.name='Gathered woven curtain';panels.push({g,rest});
 for(let j=0;j<7;j++){let ring=mesh(scene,new T.TorusGeometry(.041,.009,8,16),brass,x+side*(1.65-.86*j/6),1.81,z);ring.rotation.y=PI/2}
 let yy=1.79-1.49*.53;curve(scene,border,[V(x+side*1.69,yy+.02,z+.09),V(x+side*1.46,yy-.035,z+.20),V(x+side*1.28,yy,z+.15)],.018);
 curve(scene,border,[V(x+side*1.32,yy,z+.15),V(x+side*1.30,yy-.11,z+.20),V(x+side*1.33,yy-.19,z+.19)],.011);ell(scene,border,x+side*1.33,yy-.215,z+.19,.026,.052,.026)}
 return t=>{for(let {g,rest} of panels){let p=g.attributes.position;for(let i=0;i<p.count;i++){let v=1-Math.floor(i/55)/32;p.setZ(i,rest[i]+.012*sin(t*.85+i%55*.04+v*4)*(1-v)**2)}p.needsUpdate=true}}
}
// Sculpted seated miniatures. Local +Z is forward. The upper arm and forearm track
// a wrist target around a bent elbow, keeping segment lengths constant.
export function sitter(parent,x,z,dir){
 const root=new T.Group();parent.add(root);root.position.set(x,.125,z);root.rotation.y=dir*.78;
 const skin=material(dir>0?'#af7f61':'#966e53','earth',{bumpScale:.004}),hair=material('#3c3630','cloth'),shirt=material(dir>0?'#6a796e':'#a19880','cloth'),pants=material('#515650','cloth'),wood=material('#926c49','wood');
 const head=new T.Group();root.add(head);head.position.set(0,1.045,0);
 function profile(p,m,rings,sz){let g=new T.LatheGeometry(rings.map(([h,r])=>new T.Vector2(r,h)),40);let o=mesh(p,g,m);o.scale.z=sz;return o}
 for(let side of [-1,1]){curve(root,shirt,[V(side*.054,.91,.03),V(side*.11,.855,.09),V(side*.058,.818,.13)],.013)}
 profile(root,shirt,[[.37,.13],[.40,.17],[.51,.175],[.67,.16],[.77,.183],[.834,.218],[.865,.203],[.895,.143],[.92,.067]],.70);
 ell(root,skin,0,.94,.012,.067,.102,.061);
 profile(head,skin,[[-.112,.027],[-.098,.067],[-.067,.086],[-.017,.107],[.036,.111],[.092,.103],[.137,.079],[.158,.022]],.96);
 ell(head,hair,0,.098,-.008,.109,.079,.102);ell(head,hair,0,.027,-.07,.091,.096,.04);
 ell(head,skin,0,.008,.099,.022,.045,.034);ell(head,skin,0,-.012,.118,.025,.017,.020);
 for(let side of [-1,1]){ell(head,skin,side*.106,.003,-.002,.019,.036,.023);ell(head,hair,side*.043,.04,.088,.029,.006,.006);ell(head,hair,side*.043,.023,.094,.012,.005,.005)}
 let lips=material('#946c58','earth',{bumpScale:.001});ell(head,lips,0,-.057,.087,.03,.006,.008);
 if(dir>0)ell(head,hair,0,-.090,.043,.061,.025,.043);
 for(let side of [-1,1])ell(head,hair,side*.097,.06,-.018,.013,.048,.041);
 
 for(let side of [-1,1]){
 let hip=V(side*.105,.41,-.032),knee=V(side*.14,.37,.243),ankle=V(side*.15,.07,.24);pipe(root,pants,hip,knee,.09,.078);ell(root,pants,knee.x,knee.y,knee.z,.077,.082,.078);pipe(root,pants,knee,ankle,.075,.048);ell(root,hair,ankle.x,.048,.295,.058,.044,.109)}
 ell(root,wood,0,.355,-.022,.228,.034,.19);for(let side of [-1,1])for(let a of [-1,1])pipe(root,wood,V(.145*side,.012,.13*a-.02),V(.135*side,.34,.12*a-.02),.018,.023);
 let arms=[];for(let side of [-1,1]){
 let A=V(side*.18,.815,.012);let make=(r1,r2,m)=>mesh(root,new T.CylinderGeometry(r2,r1,1,16),m);
 let upper=make(.071,.058,shirt),lower=make(.057,.039,shirt),joint=ell(root,shirt,0,0,0,.059,.062,.06);
 const palm=new T.Group();root.add(palm);ell(palm,skin,0,0,0,.047,.025,.066);for(let n=0;n<4;n++){ell(palm,skin,(n-1.5)*.018,-.005,.059,.009,.012,.034-n*.003)}ell(palm,skin,-side*.042,.002,.032,.017,.017,.037);
 arms.push({side,A,upper,lower,joint,palm})}
 function fit(o,a,b){let d=b.clone().sub(a);o.position.copy(a).lerp(b,.5);o.scale.y=d.length();o.quaternion.setFromUnitVectors(axis,d.normalize())}
 const animate=(t,s)=>{head.rotation.y=.13*dir+.12*sin(t*.72+dir);head.rotation.x=.13+.12*sin(t*.58+dir);head.rotation.z=dir*.035;
 for(let {A,side,upper,lower,joint,palm} of arms){let active=side===dir,wave=sin(s.hand*PI),w=V(side*(active?.12:.16),.585+(active?.024*wave:.008*sin(t*2)),(active?.34+.093*wave:.26));
 let n=w.clone().sub(A),distance=n.length();n.normalize();let bend=V(side*.68,-1,-.32);bend.addScaledVector(n,-bend.dot(n)).normalize();let l=.247,l2=.246,q=(l*l-l2*l2+distance*distance)/(2*distance),e=A.clone().addScaledVector(n,q).addScaledVector(bend,Math.sqrt(Math.max(0,l*l-q*q)));fit(upper,A,e);fit(lower,e,w);joint.position.copy(e);palm.position.copy(w);palm.rotation.y=side*.13}}
 animate.rig={head,arms};return animate;
}
export function escarpment(scene,x,z,w,h,d,i){
 const seg=78,levels=43,v=[],uv=[],indices=[],c=[];
 for(let j=0;j<=levels;j++){let t=j/levels;for(let a=0;a<=seg;a++){let ang=2*PI*a/seg;
 let shoulder=.98-.20*t-.22*t**4+.039*cos(t*PI*10+.7*sin(ang*2))+.017*sin(t*105+ang*2);
 let irregular=1+.099*sin(ang*3+i)+.061*cos(ang*5-t*2+i)+.035*sin(ang*9+t*4);
 let rr=shoulder*irregular;let elev=h*t+.042*sin(ang*3+t*5)*sin(t*PI)+.055*cos(ang*2+i)*t;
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
 for(let k of [-1,0,1]){p.push(k*w,.18*Math.sin(Math.PI*q)+.20*(1-Math.abs(k))*w-.12*q,2*q-1);let v=.63+.25*q+(k===0?.20:0);colors.push(v,v,.92*v);uv.push((k+1)/2,q)}
 if(i<n){let s=i*3;idx.push(s,s+3,s+1,s+1,s+3,s+4,s+1,s+4,s+2,s+2,s+4,s+5)}}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();return g
}
export function atmosphere(scene){
 // Sky and distant highlands surround the table; they hold up in a reverse angle as well.
 let sky=new T.Mesh(new T.SphereGeometry(85,64,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{},vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 ray;float hash(vec2 p){return fract(sin(dot(p,vec2(31.14,77.2)))*4375.1);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}void main(){vec3 p=normalize(ray);float h=clamp(p.y*1.9,0.,1.);vec2 uv=p.xz*4./(.50+max(p.y,0.));float clouds=.55*n(uv)+.30*n(uv*2.)+.15*n(uv*4.);vec3 co=mix(vec3(.91,.81,.65),vec3(.59,.68,.71),h);co=mix(co,vec3(1.,.95,.84),smoothstep(.35,.78,clouds)*(.3+.55*h));gl_FragColor=vec4(co,1.);
#include <colorspace_fragment>
}`}));
 scene.add(sky);for(let k=0;k<3;k++){let pts=[],cs=[],ix=[],rs=200;for(let j=0;j<=5;j++)for(let a=0;a<=rs;a++){
 let f=a/rs*PI*2,r=24+k*8+j*1.4+.82*cos(f*35+j*.5)+.53*sin(f*57+j*.67);let bench=Math.tanh(3.7*(Math.sin(f*5.1+k*.55)+.43*Math.cos(f*9+.4*k)));let top=2.1+k*.98+1.22*bench+.49*sin(f*10+k)+.21*cos(f*35+k)+.11*sin(f*47+k);let yy=-2+(top+3)*(j/5)**.68+.18*sin(f*39+j*.75)+.12*sin(f*82+j*2);pts.push(r*cos(f),yy,r*sin(f));let co=new T.Color(['#b69f82','#c3b198','#d6c7b0'][k]).multiplyScalar(.93+.08*cos(f*31+j*.5));cs.push(co.r,co.g,co.b);if(j<5&&a<rs){let n=j*(rs+1)+a;ix.push(n,n+1,n+rs+1,n+1,n+rs+2,n+rs+1)}}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.setIndex(ix);g.computeVertexNormals();scene.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})))}
}
