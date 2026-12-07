import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {workstation} from '../src/workstation.js';
test('Wardrobe follows its performer and stays clear of the solid desktop through the seated action',()=>{
 const noop=()=>{};globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>noop,set:()=>true})})};
 const {group,performers,tick}=workstation(new T.Scene(),0,0),rigs=performers.map(f=>f.rig);
 assert.equal(group.getObjectByName('Sumada · soft crown').parent,rigs[0].head);
 assert.equal(group.getObjectByName('Shoulder shawl · two hanging ends').parent,rigs[1].chest);
 const pieces=[];group.traverse(o=>{if(/Sumada|shawl|fringe|Seated thobe/i.test(o.name))pieces.push(o)});
 assert.equal(pieces.filter(p=>p.name.startsWith('Seated thobe')).length,2);
 for(const t of [0,.9,2.1,2.9,4.7,6.1]){tick(t);group.updateMatrixWorld(true);
  for(const o of pieces){assert(o.layers.isEnabled(6));const pos=o.geometry.attributes.position,v=new T.Vector3();
   for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);assert(Number.isFinite(v.y));assert(!(Math.abs(v.x)<.8&&Math.abs(v.z)<.455&&v.y>.6125&&v.y<.6725),o.name+' intersects desk')}
  }
 }
});
