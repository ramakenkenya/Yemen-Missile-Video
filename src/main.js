import {windListen} from './wind-listen.js';
import * as T from '../vendor/three.module.min.js';
import {OrbitControls} from '../vendor/OrbitControls.js';
import {makeSet} from './set.js';
import {shots,duration,at,clamp,viewAt} from './shots.js';
const $=s=>document.querySelector(s), stage=$('#stage'),canvas=$('#world'),status=$('#status');
function fail(e){console.error(e);status.hidden=false;status.textContent='The 3D set needs WebGL 2. Enable graphics acceleration or open this page in a current browser, then reload.';document.querySelectorAll('#controls button,#time').forEach(x=>x.disabled=true)}
try{start()}catch(e){fail(e)}
function start(){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
 const scene=new T.Scene();scene.background=new T.Color('#8d8977');scene.fog=new T.FogExp2('#a09a86',.018);
 const camera=new T.PerspectiveCamera(40,1,.045,120);
 const orbit=new OrbitControls(camera,canvas);orbit.enableDamping=false;orbit.minDistance=.32;orbit.maxDistance=33;orbit.maxPolarAngle=Math.PI/2-.015;
 const update=makeSet(scene);
 let t=0,playing=false,free=false,clean=false,last=performance.now(),dirty=true,idx=-1;
 let exploreTime=0;const syncWind=windListen($('#wind'),()=>free?exploreTime:t,()=>free||playing);
 const buttons=shots.map((s,i)=>{let b=document.createElement('button');b.textContent=String(i+1).padStart(2,'0')+'  '+s.label;b.addEventListener('click',()=>{seek(s.t+(s.id==='archive'?2:0));if(s.id==='programs')play()});$('#shots').append(b);return b});
 const clock=x=>new Date(Math.floor(x)*1000).toISOString().slice(14,19);
 function ui(){syncWind();let i=at(t);if(idx!==i){let s=shots[i];$('#title').textContent=s.label;$('#desc').textContent=s.desc;$('#folio').textContent='FIELD STUDY   /   '+String(i+1).padStart(2,'0')+' OF 07';buttons.forEach((b,j)=>b.setAttribute('aria-current',String(i===j)));idx=i}
 $('#clock').value=clock(t)+' / '+clock(duration);$('#time').value=t;$('#play').textContent=playing?'Ⅱ Pause':t>=duration?'↻ Replay':'▶ Play sequence';$('#explore').setAttribute('aria-pressed',String(free));}
 function pose(){let v=viewAt(t),target=new T.Vector3(...v.a),pos=new T.Vector3(...v.p);
 // Preserve selected subjects and page edges when filming a narrow frame.
 let ar=camera.aspect,factor=clamp((1.65/ar)**.96,1,4.1);
 camera.position.copy(target).add(pos.sub(target).multiplyScalar(factor));camera.near=.045+1.64*factor*(1-T.MathUtils.smoothstep(t,2.60,3.25));camera.fov=v.f;camera.updateProjectionMatrix();orbit.target.copy(target);orbit.update()}
 function draw(){renderer.render(scene,camera);dirty=false}
 function seek(v){playing=false;free=false;t=clamp(v,0,duration);update(t);pose();ui();dirty=true}
 function explore(){if(!free)exploreTime=t;camera.near=.045;camera.updateProjectionMatrix();playing=false;free=true;ui();dirty=true}
 function play(){if(playing){playing=false;ui();return}
 if(t>=duration)t=0;free=false;playing=true;last=performance.now();update(t);pose();ui();dirty=true}
 $('#play').onclick=play;$('#explore').onclick=explore;orbit.addEventListener('start',explore);orbit.addEventListener('change',()=>dirty=true);
 $('#time').max=duration;$('#time').oninput=e=>seek(+e.target.value);
 function chrome(v){clean=v;document.body.classList.toggle('clean',v);$('#restore').hidden=!v;if(v)canvas.focus();else $('#clean').focus();resize()}
 $('#clean').onclick=()=>chrome(true);$('#restore').onclick=()=>chrome(false);
 canvas.ondblclick=()=>chrome(!clean);document.addEventListener('keydown',e=>{if(e.target.matches('input')||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='Escape'&&clean){chrome(false);return}if(e.key===' '&&!e.target.matches('button')){e.preventDefault();play()}else if(e.key.toLowerCase()==='h')chrome(!clean);else if(/^[1-7]$/.test(e.key))buttons[Number(e.key)-1].click()});
 function resize(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setPixelRatio(Math.min(devicePixelRatio||1,w<760?1.4:1.7));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(!free)pose();dirty=true}
 const params=new URLSearchParams(location.search);let s=shots.find(s=>s.id===params.get('shot'));let raw=params.get('t');if(s)t=s.t;if(raw!==null&&Number.isFinite(Number(raw)))t=clamp(+raw,0,duration);
 new ResizeObserver(resize).observe(stage);resize();seek(t);if(params.has('clean'))chrome(true);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();playing=false;fail(new Error('WebGL context lost'))});canvas.addEventListener('webglcontextrestored',()=>location.reload());
 status.hidden=true;draw();document.documentElement.dataset.ready='true';if(params.get('play')==='1')play();
 document.addEventListener('visibilitychange',()=>last=performance.now());
 function frame(now){if(playing&&!document.hidden){t=Math.min(duration,t+(now-last)/1000);update(t);pose();if(t>=duration)playing=false;ui();dirty=true}if(free&&!document.hidden){exploreTime+=(now-last)/1000;update(t,exploreTime,exploreTime);dirty=true}syncWind();last=now;if(dirty)draw();requestAnimationFrame(frame)}requestAnimationFrame(frame)
}
