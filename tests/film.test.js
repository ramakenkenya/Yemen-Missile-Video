import test from 'node:test';import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';import {scenes,duration,frameAt} from '../film/timeline.js';import {buildExhibits} from '../film/exhibits.js';
test('Film covers ten contiguous scenes with readable cues and exact boundaries',()=>{assert.equal(scenes.length,10);assert.equal(duration,86.5);for(let [i,s] of scenes.entries()){assert.equal(s.start,i?scenes[i-1].end:0);assert.equal(frameAt(s.start).i,i);for(let j=0;j<s.cues.length;j++){let [q,str]=s.cues[j];assert.equal(frameAt(s.start+q+.0001).caption,str);let next=s.cues[j+1]?.[0]??(s.end-s.start);assert.ok(next-q>1.6)}}assert.equal(frameAt(duration).s.id,'end')});
test('Every new miniature has solid geometry, moves, hides on exit and rewinds',()=>{
 let c=new Proxy({},{get:()=>()=>{},set:()=>true});globalThis.document={createElement:()=>({getContext:()=>c})};const sc=new T.Scene(),go=buildExhibits(sc);const pose=g=>{let a=[];g.traverse(o=>a.push(...o.position.toArray(),...o.rotation.toArray().slice(0,3),o.visible));return JSON.stringify(a)};
 for(let s of scenes.slice(2)){let g=sc.getObjectByName('Film exhibit / '+s.id);assert.ok(g);go(s.id,0,s.start);let first=pose(g);go(s.id,s.end-s.start-.1,s.end-.1);assert.notEqual(pose(g),first);assert.ok(sc.children.filter(o=>o.name.startsWith('Film exhibit')&&o.visible).length===1);go(s.id,0,s.start);assert.equal(pose(g),first);go('opening',0,0);assert.equal(g.visible,false)}
});
import {details,stopFor} from '../src/field-guide.js';
import {makeSet} from '../src/set.js';
test('Ten regional landmarks have inspectable camera marks and separate physical habitat studies',()=>{
 const c=new Proxy({},{get:()=>()=>{},set:()=>true});globalThis.document={createElement:()=>({getContext:()=>c})};
 const sc=new T.Scene();makeSet(sc);assert.equal(new Set(details.map(s=>s.id)).size,10);
 for(const d of details){const {h,x,z,pitch,yaw}=stopFor(d);assert.ok([h,x,z,pitch,yaw].every(Number.isFinite));let dir=new T.Vector3(0,0,-1).applyEuler(new T.Euler(pitch,yaw,0,'YXZ')),wanted=new T.Vector3(...d.aim).sub(new T.Vector3(...d.eye)).normalize();assert.ok(dir.dot(wanted)>.999)}
 for(const id of ['Road geology inset','Mountain juniper inset','Highland terrace inset','Terrace tread 3','Wadi sediment 1'])assert.ok(sc.getObjectByName(id),id);
});
