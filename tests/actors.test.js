import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {seatedActor} from '../src/actors.js';
import {stops} from '../src/walk-motion.js';
test('Both desk performers have fitted clothes, eyes and weighted fingers, and rewind exactly',()=>{
 const parent=new T.Group();const cast=[1,-1].map(dir=>seatedActor(parent,dir,1.82,dir));
 for(const {root,tick} of cast){
  const skin=root.getObjectByName('skin'),eye=root.getObjectByName('eyes');
  assert(skin.isSkinnedMesh&&eye.isSkinnedMesh);assert(skin.geometry.attributes.position.count>7500);
  assert.deepEqual(root.children.filter(o=>o.isSkinnedMesh).map(o=>o.name),['skin','eyes','brows','hair','clothes','feet']);
  const poses=t=>{tick(t);return [...tick.rig.head.rotation.toArray(),...skin.morphTargetInfluences,...tick.rig.arms.flatMap(a=>a.palm.position.toArray())]};
  let p=poses(2);assert.notDeepEqual(poses(3),p);assert.deepEqual(poses(2),p);
  assert(skin.geometry.morphAttributes.position.every(a=>a.array.some(x=>Math.abs(x)>.001)));
 }
 assert.notDeepEqual(cast[0].root.getObjectByName('skin').geometry.attributes.position.count,cast[1].root.getObjectByName('skin').geometry.attributes.position.count);
 assert(stops.some(s=>s.id==='workspace'))
});
