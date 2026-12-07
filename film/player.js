import {makeFilm} from './scene.js';
import {scenes,duration,frameAt} from './timeline.js';
const $=s=>document.querySelector(s),fmt=v=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0');
const play=$('#play'),seek=$('#time'),params=new URLSearchParams(location.search);
const audio=$('#foley'),sound=$('#sound');let audible=false;
function syncAudio(){if(!audible||!run||document.hidden){audio.pause();return}audio.currentTime=t;audio.play().catch(()=>{audible=false;sound.textContent='Sound off';sound.setAttribute('aria-pressed','false')})}
sound.onclick=()=>{audible=!audible;sound.textContent=audible?'Sound on':'Sound off';sound.setAttribute('aria-pressed',String(audible));syncAudio()};
let t=scenes.find(s=>s.id===params.get('shot'))?.start||0,run=false,last=0,idx=-1;
seek.max=duration;const buttons=scenes.map((s,i)=>{let li=document.createElement('li');li.textContent=s.cues.map(c=>c[1]).join(' ');$('#transcript').append(li);let b=document.createElement('button'),n=document.createElement('span');n.textContent=String(i+1).padStart(2,'0')+'   /   '+fmt(s.start);b.append(n,s.title);b.disabled=true;$('.chapters').append(b);return b});
try{const draw=await makeFilm($('canvas'));function show(x){t=Math.min(duration,Math.max(0,x));draw(t);seek.value=t;$('#clock').value=fmt(t)+' / '+fmt(Math.ceil(duration));let i=frameAt(t).i;if(i!==idx){buttons.forEach((b,j)=>b.setAttribute('aria-current',String(j===i)));idx=i}}
function running(v){run=v;play.textContent=run?'Pause':t>=duration?'Replay film':'Play film';last=performance.now();syncAudio()}
function loop(n){if(run&&!document.hidden){show(audible&&!audio.paused&&audio.readyState>=3?audio.currentTime:t+(n-last)/1000);if(t===duration)running(false)}last=n;requestAnimationFrame(loop)}
buttons.forEach((b,i)=>{b.disabled=false;b.onclick=()=>{show(scenes[i].start);running(true)}});
play.onclick=()=>{if(t>=duration)show(0);running(!run)};seek.oninput=()=>{show(+seek.value);running(false)};
document.addEventListener('visibilitychange',()=>{last=performance.now();syncAudio()});
$('#full').onclick=()=>{const f=$('#stage-film');if(document.fullscreenElement)document.exitFullscreen();else if(f.requestFullscreen)f.requestFullscreen().catch(()=>{});else window.scrollTo(0,f.offsetTop)};
play.disabled=false;$('#err').textContent='';show(t);document.documentElement.dataset.ready='true';if(params.get('play')==='1')running(true);requestAnimationFrame(loop)
}catch(e){$('#err').textContent='This film needs WebGL 2. Enable graphics acceleration and reload, or read the transcript below.';console.error(e)}
