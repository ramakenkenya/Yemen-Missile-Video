import {saveWalkFrame} from './capture.js';
import {lightMenu} from './light.js';
import {windListen} from './wind-listen.js';
import * as T from '../vendor/three.module.min.js';
import {makeSet} from './set.js';
import {stops,advance} from './walk-motion.js';
const $=s=>document.querySelector(s),stage=$('#stage'),canvas=$('#world');
try{
const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.04;
const sc=new T.Scene();sc.fog=new T.FogExp2('#a09a86',.018);const tick=makeSet(sc),cam=new T.PerspectiveCamera(52,1,.035,120);
let exhibitTime=17,state={...stops[0]},keys=new Set(),touchKeys=new Map(),look=null,last=performance.now(),t=0,dirty=true,lastAnim=-1;
lightMenu($('#light'),sc,new URLSearchParams(location.search));
$('#light').onchange=()=>{
 sc.userData.light=$('#light').value;
 const url=new URL(location.href);url.searchParams.set('light',sc.userData.light);history.replaceState(null,'',url);
 lastAnim=-1;dirty=true
};
const syncWind=windListen($('#wind'),()=>t,()=>true,()=>{
 const proximity=(x,z,r)=>1-T.MathUtils.smoothstep(Math.hypot(state.x-x,state.z-z),.5,r);
 return {near:proximity(-3.9,2,4),leaf:proximity(-1,-1.5,4),linen:proximity(-3.9,1,3.2),
   pan:T.MathUtils.clamp(((-4.5-state.x)*Math.cos(state.yaw)-(2-state.z)*Math.sin(state.yaw))*.48,-.8,.8)};
});
stops.forEach((s,i)=>$('#stops').add(new Option(s.name,i)));
function reset(){exhibitTime=17;state={...stops[+$('#stops').value]};dirty=true;keys.clear();touchKeys.clear();
 $('#credit').textContent=state.note||'NORTHERN YEMEN  /  ILLUSTRATED SET';
 const url=new URL(location.href);if(state.id)url.searchParams.set('detail',state.id);else url.searchParams.delete('detail');history.replaceState(null,'',url)}
const selected=stops.findIndex(s=>s.id===new URLSearchParams(location.search).get('detail'));if(selected>=0){$('#stops').value=selected;reset()}
 $('#reset').onclick=reset;$('#stops').onchange=reset;
const lens=$('#lens');function zoom(){cam.fov=+lens.value;cam.updateProjectionMatrix();dirty=true}lens.oninput=zoom;
canvas.onwheel=e=>{e.preventDefault();lens.value=+lens.value+Math.sign(e.deltaY)*2;zoom()};
const valid=['w','a','s','d','q','e','arrowup','arrowdown','arrowleft','arrowright'];
onkeydown=e=>{if(e.target.matches?.('select,input')||e.ctrlKey||e.metaKey)return;let k=e.key.toLowerCase();if(valid.includes(k)){e.preventDefault();keys.add(k)}};
onkeyup=e=>keys.delete(e.key.toLowerCase());onblur=()=>{keys.clear();touchKeys.clear();look=null};
document.querySelectorAll('[data-k]').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touchKeys.set(e.pointerId,b.dataset.k)};b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>touchKeys.delete(e.pointerId)});
canvas.onpointerdown=e=>{canvas.focus();if(look)return;canvas.setPointerCapture(e.pointerId);look={id:e.pointerId,x:e.clientX,y:e.clientY}};
canvas.onpointermove=e=>{if(look?.id!==e.pointerId)return;state.yaw-=(e.clientX-look.x)*.005;state.pitch=Math.max(-1.2,Math.min(1.2,state.pitch-(e.clientY-look.y)*.004));look.x=e.clientX;look.y=e.clientY;dirty=true};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(look?.id===e.pointerId)look=null};
function resize(){r.setPixelRatio(Math.min(devicePixelRatio,1.45));r.setSize(stage.clientWidth,stage.clientHeight,false);cam.aspect=stage.clientWidth/stage.clientHeight;cam.updateProjectionMatrix();dirty=true}new ResizeObserver(resize).observe(stage);resize();
const stillButton=$('#still'),captureNote=$('#capture-note');
stillButton.onclick=async()=>{
 stillButton.disabled=true;
 captureNote.textContent='Rendering 4K frame…';
 try {
  await saveWalkFrame(r,sc,cam);
  captureNote.textContent='4K PNG downloaded.';
 } catch (error) {
  captureNote.textContent=error.message;
 } finally {
  stillButton.disabled=false;
 }
};
function frame(now){let seconds=(now-last)/1000,dt=Math.min(seconds,.08);last=now;if(!document.hidden){let active=new Set([...keys,...touchKeys.values()]),v=(...ks)=>+ks.some(k=>active.has(k));if(active.size){state=advance(state,{forward:v('w','arrowup')-v('s','arrowdown'),right:v('d')-v('a'),lift:v('e')-v('q'),turn:v('arrowleft')-v('arrowright')},dt);dirty=true}
 t+=Math.max(0,seconds);if(t-lastAnim>1/24){tick(stops[+$('#stops').value].name==='Program exhibits'?(exhibitTime=Math.min(21.7,exhibitTime+(t-lastAnim))):2.2+.6*Math.sin(t*.72),t);lastAnim=t;syncWind();dirty=true}
 if(dirty){const near=state.id==='curtain'&&Math.abs(state.x+3.85)<.23&&Math.abs(state.z+1.08)<.26&&Math.cos(state.yaw)<-.96?1.58:.035;if(cam.near!==near){cam.near=near;cam.updateProjectionMatrix()}cam.position.set(state.x,state.h,state.z);cam.rotation.order='YXZ';cam.rotation.set(state.pitch,state.yaw,0,'YXZ');r.render(sc,cam);dirty=false;canvas.dataset.pose=[state.x,state.h,state.z,state.yaw,state.pitch].map(v=>v.toFixed(3)).join(',')}} requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',()=>last=performance.now());
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('#status').hidden=false;$('#status').textContent='Graphics interrupted. Reload to re-enter the set.'});
$('#status').hidden=true;document.documentElement.dataset.ready='true';requestAnimationFrame(frame)
}catch(e){console.error(e);$('#status').textContent='This walk needs WebGL 2. Enable hardware acceleration and reload.'}
