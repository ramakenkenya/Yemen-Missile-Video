// Start audio in a user gesture. Match the loop to the scene after seeks, tabs
// returning from the background, and slow frames on a handheld device.
export function windListen(button,clock,active=()=>true){
 const audio=new Audio(new URL('../assets/audio/desert-wind.mp3',import.meta.url).href);audio.loop=true;audio.preload='none';
 let enabled=false,pending=false,epoch=0;
 function label(){button.textContent=enabled?'Wind sound on':'Wind sound off';button.setAttribute('aria-pressed',String(enabled))}
 function sync(){const should=enabled&&active()&&!document.hidden;
 if(!should){if(!audio.paused||pending){epoch++;pending=false;audio.pause()}return}
 const target=((clock()%24)+24)%24;if(Number.isFinite(audio.duration)){
  const diff=Math.abs(audio.currentTime-target);if(Math.min(diff,Math.abs(24-diff))>.38)audio.currentTime=target
 }
 if(audio.paused&&!pending){let e=++epoch;pending=true;audio.play().catch(()=>{if(e===epoch){enabled=false;label()}}).finally(()=>{if(e===epoch)pending=false})}}
 button.onclick=()=>{enabled=!enabled;label();sync()};
 document.addEventListener('visibilitychange',sync);audio.addEventListener('loadedmetadata',sync);label();return sync
}
