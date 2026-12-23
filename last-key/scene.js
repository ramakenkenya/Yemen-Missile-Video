import * as T from '../vendor/three.module.min.js';
import { framing } from '../studio/views.js';
import { makeSet } from '../src/set.js';
import { locationDetails } from './location.js?r=2';
import { relight } from './light.js';
import { readingTable } from './folio.js';
import { animation } from './motion.js?r=2';

export const cuts=[0,2,2.83,4.25,5.58,6,12];
export function shutter(t,i,count) {
  if(count===1)return t;
  const idx=Math.min(cuts.length-2,cuts.findLastIndex(c=>t>=c));
  return T.MathUtils.clamp(t+((i+.5)/count-.5)/48,cuts[idx],cuts[idx+1]-1e-6);
}
export function build(version,hdr){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,16/9,.025,120);
  scene.fog=new T.FogExp2('#ebcba4',.025);
  scene.userData.light='cloud';
  const enhanced=version!=='A',cinema=version==='C';
  const update=makeSet(scene,{highResolution:enhanced});
  const environment=enhanced&&locationDetails(scene,cinema);
  const lighting=enhanced&&relight(scene,cinema,hdr);
  const table=cinema&&readingTable(scene);
  const action=cinema&&animation(scene);
  const sun=scene.userData.sun;
  function prepare(t,tall){
    const pose=framing('key',t,tall);
    camera.position.fromArray(pose.pos);
    camera.lookAt(...pose.aim);
    camera.fov=pose.fov;
    camera.aspect=tall?9/16:16/9;
    camera.near=t<2?(1-pose.pos[2])*.91:.025;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    scene.userData.quietLane=!enhanced||t<6;
    scene.userData.haze=.025-.011*T.MathUtils.smoothstep(camera.position.y,3.5,15.5);
    scene.userData.lastKey=t;
    const at=Math.min(t<2?t+5.2:t-2,6.98);
    update(2,at,t);
    if(enhanced){
      environment(t,tall);
      lighting(t,at);
      if(cinema){
        table(t);
        const wide=T.MathUtils.smoothstep(t,6.52,8.65);
        scene.fog.density*=1-.32*wide;
        sun.intensity*=1-.25*wide;
        action(t,at);
      }
    }
    return {distance:-new T.Vector3(...pose.focus).applyMatrix4(camera.matrixWorldInverse).z,blur:pose.blur};
  }
  return {scene,camera,sun,prepare};
}
