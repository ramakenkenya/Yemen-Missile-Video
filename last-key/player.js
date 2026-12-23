import * as T from '../vendor/three.module.min.js';
import { optics } from '../studio/optics.js';
import { filmLens } from './lens.js?r=2';
import { canvasPNG } from '../src/capture.js';

const $=id=>document.getElementById(id);
const frame=$('frame'),score=$('score'),seek=$('seek'),status=$('status');
const query=new URLSearchParams(location.search);
let version=['A','B','C'].includes(query.get('v'))?query.get('v'):'C';
let tall=query.get('format')==='portrait',t=T.MathUtils.clamp(Number(query.get('t'))||0,0,12);
let playing=false,sound=true,locked=false,last=0,slow=0,low=false,dirty=true;
const versions=document.querySelectorAll('[data-v]'),cues=document.querySelectorAll('[data-t]');
const cache=new Map(), labels={
  A:'Original studio render',
  B:'Atmosphere · Sunlight, material detail and airborne dust',
  C:'Cinema · Fabric simulation, contact lighting and a multi-sample shutter on paused frames'
};
function address(){
  const url=new URL(location.href);
  url.search='';url.searchParams.set('v',version);
  if(t>0&&!playing)url.searchParams.set('t',t.toFixed(5));
  if(tall)url.searchParams.set('format','portrait');
  history.replaceState(null,'',url);
}
function transport(){
  seek.value=t;$('clock').textContent=t.toFixed(2)+' / 12 s';
  const at=t<2?0:t<2.83?1:t<4.25||t>=5.58&&t<6?2:t<5.58?3:4;
  cues.forEach((button,i)=>button.setAttribute('aria-current',String(i===at)));
}
function ui(){
  versions.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.v===version)));
  $('monitor').classList.toggle('tall',tall);
  $('ratio').textContent=tall?'9:16':'16:9';
  $('ratio').title=tall?'Switch to landscape':'Switch to portrait';
  $('note').textContent=labels[version]+' · Switch A / B / C to compare this frame.';
  $('start').hidden=playing||locked||!status.hidden||(t>0&&t<12);
  $('start').textContent='▶  '+(t===12?'Replay':'Play')+(sound?' with sound':'');
  $('play').textContent=playing?'Ⅱ':'▶';
  $('play').setAttribute('aria-label',playing?'Pause':'Play');
  $('sound').textContent=sound?'Sound on':'Sound off';
  $('sound').setAttribute('aria-pressed',String(sound));
  address();transport();dirty=true;
}
function pause(at=t){
  if(locked)return;
  playing=false;score.pause();last=0;
  t=T.MathUtils.clamp(at,0,12);ui();
}
function audio(){
  if(!sound||!playing){score.pause();return}
  score.currentTime=t;
  score.play().catch(error=>{
    if(error.name==='AbortError'||!playing)return;
    sound=false;last=0;ui();$('note').textContent='Playing silently. Tap Sound off to retry the audio.';
  });
}
function toggle(){
  if(locked||!status.hidden)return;
  if(playing)return pause();
  if(t>=12)t=0;
  playing=true;last=0;audio();ui();
}
function select(v){
  if(locked||v===version)return;
  version=v;low=false;slow=0;pause();
}
function fail(error){
  playing=false;score.pause();
  status.textContent='Frame unavailable. '+error.message;
  status.hidden=false;$('start').hidden=true;
  console.error(error);
}
try {
  ui();
  const {build,shutter}=await import('./scene.js?r=2');
  const renderer=new T.WebGLRenderer({canvas:frame,preserveDrawingBuffer:true,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  const hdr=renderer.extensions.has('EXT_color_buffer_float');
  const original=optics(renderer),film=filmLens(renderer,hdr);
  let shaderIssue='';
  renderer.debug.onShaderError=(gl,program,vs,fs)=>{
    shaderIssue=gl.getShaderInfoLog(vs)+' '+gl.getShaderInfoLog(fs)+' '+gl.getProgramInfoLog(program);
  };
  function paint(uhd=false){
    const fast=playing&&low&&!uhd;
    const size=uhd?3840:fast?720:matchMedia('(max-width:650px)').matches?960:1280;
    const short=size*9/16,[w,h]=tall?[short,size]:[size,short];
    if(frame.width!==w||frame.height!==h)renderer.setSize(w,h,false);
    const gl=renderer.getContext();
    if(gl.isContextLost()||gl.drawingBufferWidth!==w||gl.drawingBufferHeight!==h)
      throw Error('Graphics memory is low. Reload and try a smaller frame.');
    if(!cache.has(version))cache.set(version,build(version,hdr));
    const {scene,camera,sun,prepare}=cache.get(version);
    const sizeMap=Math.min(renderer.capabilities.maxTextureSize,uhd?4096:fast?1024:2048);
    if(sun.shadow.mapSize.x!==sizeMap){
      sun.shadow.mapSize.setScalar(sizeMap);sun.shadow.map?.dispose();sun.shadow.map=null;
    }
    const cinema=version==='C';
    renderer.toneMappingExposure=cinema?1.01:1.04;
    const samples=version==='A'||playing||dragging?1:cinema?(uhd?8:4):2;
    for(let i=0;i<samples;i++){
      const now=shutter(t,i,samples);
      const {distance,blur}=prepare(now,tall);
      if(samples>1){
        const angle=(i+.5)*Math.PI*2/samples;
        camera.setViewOffset(w,h,.38*Math.cos(angle),.38*Math.sin(angle),w,h);
      }
      if(version==='A')original(scene,camera,distance,blur,fast);
      else film(scene,camera,distance,blur,now,cinema,fast,i);
      if(samples>1)camera.clearViewOffset();
      if(shaderIssue)throw Error(shaderIssue);
    }
    dirty=false;
    transport();
  }
  let dragging=false;
  function loop(stamp){
    if(!locked&&!document.hidden){
      if(playing){
        if(last&&stamp-last>55&&++slow>=3)low=true;
        if(sound)t=Math.min(12,score.currentTime);
        else if(last)t=Math.min(12,t+(stamp-last)/1000);
        last=stamp;
        if(t>=12)pause(12);
      }
      if(dirty||playing){
        try{paint()}catch(error){dirty=false;fail(error)}
      }
    }
    requestAnimationFrame(loop);
  }
  versions.forEach(button=>button.onclick=()=>select(button.dataset.v));
  cues.forEach(button=>button.onclick=()=>pause(+button.dataset.t));
  $('start').onclick=$('play').onclick=frame.onclick=toggle;
  $('prev').onclick=()=>pause(t-1/24);$('next').onclick=()=>pause(t+1/24);
  $('ratio').onclick=()=>{tall=!tall;pause()};
  $('sound').onclick=()=>{sound=!sound;last=0;audio();ui()};
  seek.oninput=()=>{dragging=true;pause(+seek.value)};
  seek.onchange=()=>{dragging=false;dirty=true};
  document.addEventListener('keydown',event=>{
    if(locked||event.metaKey||event.altKey||event.ctrlKey)return;
    const k=event.key.toUpperCase();
    if(['A','B','C'].includes(k))select(k);
    if(event.target===seek)return;
    if(k==='ARROWLEFT'||k==='ARROWRIGHT'){event.preventDefault();pause(t+(k==='ARROWLEFT'?-1:1)/24)}
    if(event.code==='Space'&&event.target.tagName!=='BUTTON'){event.preventDefault();toggle()}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()});
  score.onended=()=>{if(playing&&sound)pause(12)};
  $('copy').onclick=async()=>{
    pause();
    try{await navigator.clipboard.writeText(location.href);$('note').textContent='Frame link copied.'}
    catch{$('note').textContent=location.href}
  };
  $('save').onclick=async()=>{
    if(locked)return;
    pause();locked=true;
    const buttons=document.querySelectorAll('button,input');
    buttons.forEach(b=>b.disabled=true);
    $('start').hidden=true;status.hidden=false;status.textContent='Rendering 4K still…';
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    let result;
    try{
      paint(true);
      await canvasPNG(frame,'The-Last-Key-'+version+'-'+t.toFixed(3)+(tall?'-portrait':'')+'.png');
      result='Saved '+frame.width+' × '+frame.height+' PNG.';
    }catch(e){result='Export failed. '+e.message}
    finally{
      locked=false;buttons.forEach(b=>b.disabled=false);status.hidden=true;ui();
      $('note').textContent=result;
    }
  };
  paint();status.hidden=true;ui();dirty=false;
  requestAnimationFrame(loop);
}catch(error){fail(error)}
