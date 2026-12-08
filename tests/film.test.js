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
import {cameraFor} from '../film/sculptures.js';
test('The open case matches the first tool cut and the final wide holds through the ending',()=>{
 assert.deepEqual(cameraFor('archive',6.2),cameraFor('toolkit',0));
 assert.deepEqual(cameraFor('end',6),cameraFor('end',7.2));
 for(const id of ['field','archive','toolkit','end'])for(let q=0;q<9.2;q+=.05)
   assert.ok(cameraFor(id,q).flat().every(Number.isFinite))
});
test('Illustrated trail, lifting instruments and dimensional closing type can be scrubbed',()=>{
 const c=new Proxy({},{get:()=>()=>{},set:()=>true});globalThis.document={createElement:()=>({getContext:()=>c})};
 const scene=new T.Scene(),draw=buildExhibits(scene);
 const tray=scene.getObjectByName('Illustrated field test'),dots=tray.children.find(x=>x.isInstancedMesh);
 draw('field',7.5,37.3);assert(dots.count>10);draw('field',1,30.8);assert(!tray.visible);assert.equal(dots.count,0);
 const archive=scene.getObjectByName('Film exhibit / archive'),tool=scene.getObjectByName('Film exhibit / toolkit');
 draw('archive',0,63.9);const parked=archive.getObjectByName('Flight mobile').scale.y;draw('archive',6.2,70.1);assert(archive.getObjectByName('Flight mobile').scale.y>parked);
 draw('toolkit',0,70.1);for(const n of ['Hinged lid','Flight mobile','Result comparator'])assert.deepEqual(archive.getObjectByName(n).quaternion.toArray(),tool.getObjectByName(n).quaternion.toArray());
 const word=scene.getObjectByName('No evidence • relief lettering');draw('end',.2,79.5);assert(!word.visible);draw('end',5,84.3);assert(word.visible);assert.equal(word.children.length,10);assert(word.children.every(x=>x.geometry.type==='ExtrudeGeometry'));
});
