import {test} from 'node:test';
import assert from 'node:assert/strict';
import { build,shutter,cuts } from '../last-key/scene.js';
import { drape } from '../last-key/motion.js';
import { framing } from '../studio/views.js';
import { readFileSync } from 'node:fs';

globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true})})};

test('Shutter samples never cross the cut or reverse the score',()=>{
  for(const t of [...cuts,...Array.from({length:289},(_,i)=>i/24)]){
    const k=Math.min(cuts.length-2,cuts.findLastIndex(x=>t>=x));
    for(let i=0;i<8;i++){
      const at=shutter(t,i,8);
      assert.ok(at>=cuts[k]&&at<cuts[k+1]);
    }
  }
  const audio=readFileSync(new URL('../assets/audio/last-key.wav',import.meta.url));
  assert.equal((audio.length-44)/audio.readUInt32LE(28),12);
});
test('Fabric simulation pins the rail and leaves the hem free',()=>{
  const f=drape();
  let max=0;
  for(let i=0;i<=288;i++){
    assert.equal(f(i/24,.22,0),0);
    max=Math.max(max,Math.abs(f(i/24,.22,1)));
  }
  assert.ok(max>.01&&max<.25);
});
test('The three versions share the lens path and support frame-accurate scrubbing',()=>{
  const sets=['A','B','C'].map(v=>build(v,true));
  const positions=o=>o.geometry.attributes.position.array.slice();
  for(const [i,{scene,camera,prepare}] of sets.entries()){
    const cloth=scene.getObjectByName('Closed backlit linen');
    const editor=scene.userData.hookPerformers[0].root.getObjectByName('skin');
    prepare(4.32,false);
    const start=positions(cloth),hands=positions(editor);
    scene.updateMatrixWorld(true);
    for(const tall of [false,true])for(const t of [0,1.15,2.46,3.92,5.12,5.75,6,7.35,9.38,12]){
      const result=prepare(t,tall), pose=framing('key',t,tall);
      assert.deepEqual(camera.position.toArray(),pose.pos);
      assert.equal(camera.fov,pose.fov);
      if(i>0)assert.equal(scene.getObjectByName('West screen').visible,!(tall&&((t>=2&&t<2.83)||t>=6)));
      assert.ok(result.distance>0);
      assert.equal(scene.getObjectByName('Workshop lane').visible,i>0&&t>=6);
      assert.ok(positions(cloth).every(Number.isFinite));
      assert.ok(positions(editor).every(Number.isFinite));
      assert.equal(scene.getObjectByName('Source underline').visible,t>8.14);
    }
    prepare(4.32,false);
    assert.deepEqual(positions(cloth),start);
    assert.deepEqual(positions(editor),hands);
    assert.equal(!!scene.environment,i===2);
    assert.equal(!!scene.getObjectByName('Walnut reading table'),i===2);
    assert.equal(!!scene.getObjectByName('Footfall grit'),i!==0);
  }
});
