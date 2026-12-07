import * as T from '../vendor/three.module.min.js';
import {makeSet} from '../src/set.js';
export const duration=10.5;
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>(x=clamp(x),x*x*(3-2*x)),ramp=(t,a,b)=>ease((t-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t;
function V(a){return new T.Vector3(...a)}
const cart=(lon,lat,r=1)=>{let a=lon*Math.PI/180,b=lat*Math.PI/180;return new T.Vector3(r*Math.cos(b)*Math.cos(a),r*Math.sin(b),-r*Math.cos(b)*Math.sin(a))};
export async function makeIntro(canvas,{extend}={}){
 const W=canvas.width,H=canvas.height,c=canvas.getContext('2d'),ww=1280,hh=720;
 const rc=document.createElement('canvas'),r=new T.WebGLRenderer({canvas:rc,antialias:true,preserveDrawingBuffer:true});r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.08;
 const geo=new T.Scene(),set=new T.Scene();set.fog=new T.FogExp2('#b8ac91',.018);
 const cam=new T.PerspectiveCamera(35,W/H,.025,130),globeCam=new T.PerspectiveCamera(34,W/H,.001,12);
 const update=makeSet(set);const globeTexture=await new T.TextureLoader().loadAsync(new URL('./media/atlas.jpg',import.meta.url).href);globeTexture.colorSpace=T.SRGBColorSpace;globeTexture.anisotropy=8;
 geo.background=new T.Color('#243637');const globe=new T.Mesh(new T.SphereGeometry(1,168,104),new T.MeshStandardMaterial({map:globeTexture,roughness:1}));geo.add(globe,new T.AmbientLight('#ffebc7',1.72));
 const light=new T.DirectionalLight('#fff8e5',2.20);light.position.copy(cart(13,57,4));geo.add(light);
 // A higher-resolution regional plate maintains coastlines at the end of the descent.
 const regional=await new T.TextureLoader().loadAsync(new URL('./media/yemen-atlas.jpg',import.meta.url).href);regional.colorSpace=T.SRGBColorSpace;regional.anisotropy=8;
 const v=[],uv=[],ind=[],nx=64,ny=48;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){let p=cart(33+27*i/nx,6+19*j/ny,1.0005);v.push(p.x,p.y,p.z);uv.push(i/nx,j/ny);if(j<ny&&i<nx){let a=j*(nx+1)+i;ind.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}}
 let patchG=new T.BufferGeometry();patchG.setAttribute('position',new T.Float32BufferAttribute(v,3));patchG.setAttribute('normal',new T.Float32BufferAttribute(v,3));patchG.setAttribute('uv',new T.Float32BufferAttribute(uv,2));patchG.setIndex(ind);let patchM=new T.MeshStandardMaterial({map:regional,roughness:1,transparent:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});geo.add(new T.Mesh(patchG,patchM));
 // Thin atmospheric rim around the globe, independent of the country fill.
 const rim=new T.Mesh(new T.SphereGeometry(1.013,96,64),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,vertexShader:'varying vec3 n;varying vec3 v;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);v=normalize(-mv.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*mv;}',fragmentShader:'varying vec3 n;varying vec3 v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),8.);gl_FragColor=vec4(.85,.85,.70,.38*f);}'}));geo.add(rim);
 function placard(w,h,draw){let can=document.createElement('canvas');can.width=w;can.height=h;draw(can.getContext('2d'));let map=new T.CanvasTexture(can);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false})}
 function rect(mat,w,h,x,y,z,rot){let o=new T.Mesh(new T.PlaneGeometry(w,h),mat);o.position.set(x,y,z);if(rot)o.rotation.x=rot;set.add(o);return o}
 // The source title is physically printed on the facing leaf of the same book.
 const credit=placard(1280,720,p=>{p.fillStyle='#e5d6b6';p.fillRect(0,0,1280,720);p.fillStyle='#914e38';p.fillRect(18,18,9,684);p.font='bold 32px sans-serif';p.fillText('ANTHROPIC   /   THREAT INTELLIGENCE',65,85);p.fillStyle='#343a32';p.font='82px Georgia,serif';p.fillText('Detecting and',64,226);p.fillText('countering misuse of AI',64,321);p.fillRect(65,380,1140,3);p.font='38px Georgia,serif';p.fillText('September 2026',65,458);p.font='bold 25px sans-serif';p.fillText('CASE  GTG-87001',66,580);p.fillText('SOURCE DOCUMENT  /  01',66,659)});
 rect(credit,6.1,3.43,3.65,.052,2.48,-Math.PI/2);
 // A typeset display, a keyboard and two sheets are stage props; no recovered UI or code.
 const screen=placard(640,408,p=>{p.fillStyle='#293e36';p.fillRect(0,0,640,408);p.fillStyle='#e8d9b7';p.font='bold 63px Georgia';p.fillText('Claude',37,99);p.fillStyle='#93a78f';p.fillRect(36,127,565,3);p.font='27px monospace';p.fillText('Session notes',38,187);[353,480,274].forEach((w,i)=>p.fillRect(39,240+i*42,w,8))});
 rect(screen,.449,.292,-3.69,.908,2.025,0);
 let keyMat=new T.MeshStandardMaterial({color:'#455047'}),keyGeo=new T.BoxGeometry(.019,.009,.016);const keys=new T.InstancedMesh(keyGeo,keyMat,36);let mt=new T.Matrix4();for(let i=0;i<36;i++){mt.makeTranslation(-4.41+(i%12)*.028,.681,2.155+Math.floor(i/12)*.028);keys.setMatrixAt(i,mt)}set.add(keys);
 const sheetMat=placard(420,290,p=>{p.fillStyle='#e9dcbb';p.fillRect(0,0,420,290);p.fillStyle='#735846';p.fillRect(18,22,60,10);p.fillStyle='#99917c';for(let i=0;i<6;i++)p.fillRect(18,62+i*28,170+((i*53)%145),4)});
 const page=set.getObjectByName('Handoff sheet');let note=new T.Mesh(new T.PlaneGeometry(.99,.99),sheetMat);note.rotation.x=-Math.PI/2;page.add(note);note.position.y=.54;
 const shadows=c.createLinearGradient(0,490,0,720);shadows.addColorStop(0,'rgba(18,25,22,0)');shadows.addColorStop(1,'rgba(18,25,22,.85)');
 function direction(t){
 const keys=[
 [2.10,[-3.23,3.48,4.6],[-3.82,.82,2.04],42],
 [3.40,[-4.32,1.40,4.70],[-3.86,.97,2.01],37],
 [4.60,[-4.40,1.34,4.47],[-3.83,.90,2.01],35],
 [5.92,[-4.03,1.13,3.65],[-3.8,.88,2.01],41],
 [6.38,[-4.00,1.16,3.71],[-3.85,.89,2.02],41],
 [9.08,[1.00,8.68,13.1],[.06,.30,.20],38],
 [10.50,[1.05,8.78,13.28],[.1,.30,.18],38]];
 let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;let [a,b]=keys.slice(i,i+2),k=ramp(t,a[0],b[0]);return [V(a[1]).lerp(V(b[1]),k),V(a[2]).lerp(V(b[2]),k),mix(a[3],b[3],k)]}
 function desk(t){
 // The first operator types and a second checks a page, then reaches for the handoff.
 const q=Math.max(0,t-2.42);update(Math.max(0,q*.86-.48));
 if(t<6.6){let f=1-ramp(t,6.14,6.6),figures=set.userData.hookPerformers??[];for(let i=0;i<figures.length;i++){
 let rig=figures[i];rig.head.rotation.x+=f*(i===0?.15+.022*Math.sin(q*11):.24*(1-ramp(q,1.6,2.6)));rig.head.rotation.y+=f*(i===0?-.23:.29);
 for(let arm of rig.arms){let tap=i===0?Math.sin(q*13+arm.side*1.8)*.016:Math.sin(q*2)*.004;arm.palm.position.y+=tap*f;arm.palm.rotation.x=tap*2*f}
 }}
 let [p,a,f]=direction(t);cam.position.copy(p);cam.lookAt(a);cam.fov=f;cam.updateProjectionMatrix();r.render(set,cam);c.drawImage(rc,0,0,ww,hh)
 }
 function atlas(t){
 let k=ramp(t,0,2.83);patchM.opacity=ramp(t,1.48,1.92);globeCam.position.copy(cart(mix(31,46.4,k),mix(21.9,16.0,k),1+Math.exp(mix(Math.log(2.73),Math.log(.172),k))));globeCam.lookAt(0,0,0);globeCam.updateProjectionMatrix();r.render(geo,globeCam);c.drawImage(rc,0,0,ww,hh);
 let p=cart(47.2,15.7,1.003).project(globeCam),x=(p.x+1)*ww/2,y=(-p.y+1)*hh/2;
 c.save();c.globalAlpha=ramp(t,.54,1.52);c.textAlign='center';c.font='bold 28px sans-serif';c.lineWidth=4;c.strokeStyle='rgba(45,48,36,.6)';c.strokeText('Y E M E N',x,y);c.fillStyle='#fff1d1';c.fillText('Y E M E N',x,y);c.restore();
 }
 const continuation=extend?.({set,cam,r,rc,c,W,H,ww,hh,update});
 function frame(t){if(continuation && t>=duration){continuation(t);return}t=Math.max(0,Math.min(duration,t));c.save();c.scale(W/ww,H/hh);c.clearRect(0,0,ww,hh);
 if(t<2.86)atlas(t);if(t>=2.12){c.save();c.globalAlpha=ramp(t,2.12,2.86);desk(t);c.restore()}
 c.fillStyle=shadows;c.fillRect(0,490,ww,230);
 const phase=t<2.5?0:t<6.46?1:2;
 c.fillStyle='#f9ebca';c.font='bold 15px sans-serif';c.fillText('RAMA KEN    /    FIELD EDITION',42,47);
 c.fillStyle='#a85d40';c.fillRect(42,60,65,3);
 let caption=['A weapons team in Yemen','made Claude their software engineer,','according to an investigation by Anthropic.'][t<2.62?0:t<6.05?1:2];
 c.font='bold 15px sans-serif';c.fillStyle='#f1c897';c.fillText(['01    /    ARABIAN PENINSULA','02    /    ILLUSTRATED WORKSPACE','03    /    SOURCE DOCUMENT'][phase],44,616);
 c.fillStyle='#fff5dc';c.font='44px Georgia,serif';c.fillText(caption,42,674);
 if(phase===2){c.save();c.globalAlpha=ramp(t,7.48,8.68);c.textAlign='right';c.font='bold 15px sans-serif';c.fillText('ANTHROPIC    /    SEPTEMBER 2026',1236,47);c.restore()}
 c.restore()}
 frame(0);return frame
}
