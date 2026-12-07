// Time in seconds. A slow crosswind carries the grains to the right and slightly downstage.
import * as T from '../vendor/three.module.min.js';
const tau=2*Math.PI, period=24;
export function gust(t){return .46+.25*Math.sin(tau*t/period-.65)+.16*Math.sin(tau*3*t/period-1.9)+.06*Math.cos(tau*5*t/period+.4)}
// Integral of a positive wind speed: the sand keeps moving even between gusts.
export function travel(t){return .40*t-.085*period/tau*Math.cos(tau*t/period-.65)-.047*period/(3*tau)*Math.cos(3*tau*t/period-1.9)}
export function desertWind(scene){
 const group=new T.Group();group.name='Crosswind over the orchard and wadi';scene.add(group);
 let seed=71847;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const uniforms={time:{value:0},distance:{value:0},gust:{value:0}};
 const field=`
 uniform float time,distance,gust;
 attribute vec4 lane;attribute vec4 grain;
 varying float alpha;
 vec3 path(){
  float u=fract(lane.x+distance*lane.w/13.4);
  float x=mix(-6.7,6.7,u);
  float z=lane.y+(u-.5)*.62+.047*sin(6.283*u+grain.x);
  float ground=.014+clamp((.33-z)*1.9,0.,1.)*(1.-pow(min(abs(x)/7.,1.),9.))*(.085+.042*sin(x*4.+z*3.)+.016*cos(z*13.+x));
  float hop=abs(sin(distance*grain.y+grain.x));
  float y=ground+.012+lane.z*(.24+.76*hop)*(.53+.65*gust);
  alpha=smoothstep(0.,.10,u)*(1.-smoothstep(.88,1.,u))*(.35+.65*gust);
  return vec3(x,y,z);
 }`;
 const color=`#include <tonemapping_fragment>
 #include <colorspace_fragment>`;
 function attrs(g,n,mist){const a=[],b=[];for(let i=0;i<n;i++){
 // Most of the sand rides in the exposed channel and by the foot of the rear curtain.
 const near=i%3===0;const z=near?.18+rand()*.26:-.37-rand()*2.85;
 a.push(rand(),z,mist?.045+rand()*.055:.015+rand()**2*.22,.70+rand()*.68);b.push(rand()*tau,3+rand()*7,rand(),rand())}
 for(const [name,arr] of [['lane',a],['grain',b]])g.setAttribute(name,mist?new T.InstancedBufferAttribute(new Float32Array(arr),4):new T.Float32BufferAttribute(arr,4))}
 const dustGeo=new T.BufferGeometry();dustGeo.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(640*3),3));attrs(dustGeo,640,false);
 const grains=new T.Points(dustGeo,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
 vertexShader:field+`varying float shade;void main(){vec3 p=path();vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp((3.+2.6*grain.w)/max(.6,-mv.z),1.15,4.);shade=grain.z;}`,
 fragmentShader:`varying float alpha,shade;void main(){vec2 q=gl_PointCoord-.5;float w=1.-smoothstep(.14,.5,length(q));gl_FragColor=vec4(mix(vec3(.27,.18,.096),vec3(.88,.68,.40),shade),w*alpha*.62);
 `+color+'\n}'}));grains.name='Low hopping sand grains';grains.frustumCulled=false;group.add(grains);
 const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1));g.instanceCount=42;attrs(g,42,true);
 const streamers=new T.Mesh(g,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:field+`varying vec2 st;varying float seed;void main(){vec3 p=path();st=uv;seed=grain.x;float tail=position.x;
 p.x+=tail*(.48+grain.w*.94);p.z+=tail*.13;p.y+=(position.y+.5)*(.050+.11*grain.z)+.021*sin(tail*5.+seed+time*.9);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec2 st;varying float seed,alpha;uniform float time;void main(){float billow=.47+.10*sin(st.x*10.+seed+time*.7)+.05*sin(st.x*21.-time);
 vec2 q=vec2((st.x-.5)*2.,(st.y-billow)*2.7);float soft=pow(max(0.,1.-dot(q,q)),2.);
 gl_FragColor=vec4(.73,.56,.35,soft*alpha*.22);
 `+color+'\n}'}));streamers.name='Windblown sand veils';streamers.frustumCulled=false;group.add(streamers);
 return t=>{uniforms.time.value=t;uniforms.distance.value=travel(t);uniforms.gust.value=gust(t)}
}
