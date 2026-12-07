import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {blocking,rearCurtain} from '../src/shadow-curtain.js';
import {stops} from '../src/walk-motion.js';
test('Two different walk cycles cross and exchange sides in the opening',()=>{
 let start=blocking(.8),end=blocking(3.7);assert(start.x[0]<start.x[1]&&end.x[0]>end.x[1]);
 assert(start.phase[0]!==start.phase[1]);assert.deepEqual(blocking(2.4),blocking(2.4));
 assert(blocking(8,true).x.every((v,i)=>Math.abs(v-blocking(0,true).x[i])<1e-8));
});
test('Walk and film see an unbroken, opaque-depth cloth with separate transmitted silhouettes',()=>{
 const s=new T.Scene(),go=rearCurtain(s,-3.88,1.0),cloth=s.getObjectByName('Closed backlit linen');
 assert.equal(cloth.material.transparent,false);assert.equal(cloth.material.depthWrite,true);
 go(2.5);const u=cloth.material.uniforms,pose=u.xPos.value.toArray();go(4);assert.notDeepEqual(u.xPos.value.toArray(),pose);go(2.5);assert.deepEqual(u.xPos.value.toArray(),pose);
 const stop=stops.find(a=>a.id==='curtain');assert(stop.z<1);assert(stops.find(a=>a.id==='workspace').z>2);
});
