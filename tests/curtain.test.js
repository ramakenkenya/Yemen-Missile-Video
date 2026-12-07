import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {rearCurtain} from '../src/shadow-curtain.js';
import {workstation} from '../src/workstation.js';
import {deskBeat} from '../src/desk-action.js';
import {stops} from '../src/walk-motion.js';

function setup(){
 const noop=()=>{};globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>noop,set:()=>true})})};
 const scene=new T.Scene(),stage=workstation(scene,0,0);rearCurtain(scene,0,-1);
 return {scene,...stage};
}

test('The linen samples an offscreen layer containing the seated cast and its props',()=>{
 const {scene,group}=setup(),cloth=scene.getObjectByName('Closed backlit linen');
 assert(cloth.material.uniforms.stage.value.isRenderTargetTexture);
 assert.equal(cloth.material.transparent,false);assert.equal(cloth.layers.isEnabled(6),false);
 group.traverse(o=>{if(o.isMesh)assert(o.layers.isEnabled(6),o.name)});
 for(const name of ['Laptop display','Handoff sheet','Solid desk top','Return key'])assert(group.getObjectByName(name));
 assert(stops.find(s=>s.id==='curtain').z<1&&stops.find(s=>s.id==='workspace').z>2);
});

test('Desk blocking clears the solid top and the sheet stays against the reviewer’s hand during a lift',()=>{
 const {group,tick,performers}=setup(),page=group.getObjectByName('Handoff sheet'),key=group.getObjectByName('Return key'),v=new T.Vector3();
 for(const t of [0,.6,1,1.6,2,2.9,3.6,4.7,5.5,7.15,0]){
  tick(t);group.updateMatrixWorld(true);
  for(const [id,p] of performers.entries()){
   const clothes=p.rig.root.getObjectByName('clothes'),skin=p.rig.root.getObjectByName('skin');skin.skeleton.update();
   for(let i=0;i<clothes.geometry.attributes.position.count;i+=3){
    clothes.getVertexPosition(i,v).applyMatrix4(clothes.matrixWorld);
    assert(!(Math.abs(v.x)<.799&&Math.abs(v.z)<.454&&v.y>.613&&v.y<.672),'garment inside desk at '+t);
   }
   let contact=Infinity;
   const {skinIndex,skinWeight}=skin.geometry.attributes;
   for(let i=0;i<skinIndex.count;i++){
    const bone=skinIndex.array[4*i];if(![4,7].includes(bone)||skinWeight.array[4*i]<.7)continue;
    skin.getVertexPosition(i,v).applyMatrix4(skin.matrixWorld);
    if(Math.abs(v.x)<.80&&Math.abs(v.z)<.455)assert(v.y>=.672,'hand through desk at '+t);
    if(id===1&&bone===4){page.worldToLocal(v);contact=Math.min(contact,Math.hypot(Math.max(0,Math.abs(v.x)-.105),Math.max(0,Math.abs(v.z)-.125),Math.max(0,Math.abs(v.y)-.003)))}
   }
   if(id===1)assert(contact<.003,'grip misses sheet at '+t);
  }
  assert(Math.abs(key.position.y-(.020-.003*deskBeat(t).enter))<1e-7);
  if(t===2)assert(page.position.y>.92);if(t===0)assert(page.position.y<.69);
 }
});
