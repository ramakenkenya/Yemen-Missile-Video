import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {desertWind,gust,travel} from '../src/desert-wind.js';
test('Wind and grain transport repeat their speed across the sound loop without reversing',()=>{
 for(let t=-1;t<48;t+=.1){assert(gust(t)>0&&gust(t)<1);assert(Math.abs(gust(t)-gust(t+24))<1e-10);assert(travel(t+.01)>travel(t))}
});
test('Outdoor streamers and grains share a deterministic clock and stay off the silhouette layer',()=>{
 const scene=new T.Scene(),set=desertWind(scene),p=scene.getObjectByName('Low hopping sand grains'),s=scene.getObjectByName('Windblown sand veils');
 assert.equal(p.material.uniforms,s.material.uniforms);assert(p.geometry.getAttribute('lane').count===640);assert.equal(s.geometry.instanceCount,42);assert(!s.layers.isEnabled(6));assert(!p.layers.isEnabled(6));set(5);const d=s.material.uniforms.distance.value;set(9);assert(s.material.uniforms.distance.value>d);set(5);assert.equal(s.material.uniforms.distance.value,d);
});
