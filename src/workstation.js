import * as T from '../vendor/three.module.min.js';
import {sitter,material} from './workshop.js';
import {deskBeat} from './desk-action.js';

export function workstation(scene,x,z){
 const group=new T.Group();group.name='Paired coding desk';group.position.set(x,0,z);scene.add(group);
 const paints=new Map(),paint=c=>{if(!paints.has(c))paints.set(c,material(c,c==='#916a48'?'wood':'earth'));return paints.get(c)};
 function box(parent,name,c,w,h,d,px,py,pz){const o=new T.Mesh(new T.BoxGeometry(w,h,d),paint(c));o.name=name;o.position.set(px,py,pz);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
 const top=.6725;
 box(group,'Solid desk top','#916a48',1.60,.060,.91,0,top-.030,0);
 for(const a of [-1,1])for(const b of [-1,1])box(group,'Table leg','#785b45',.055,.48,.055,a*.68,.38,b*.386);
 const editor=sitter(group,-1.10,0,1),reader=sitter(group,1.10,0,-1);
 // Display is at an angle to the audience, facing its operator. Both silhouettes
 // retain negative space between the nose, hands, display and the other person.
 const computer=new T.Group();group.add(computer);computer.position.set(-.645,top,0);computer.rotation.y=Math.PI/2+.30;
 box(computer,'Keyboard chassis','#363c37',.41,.016,.177,0,.010,-.015);
 let returnKey;for(let j=0;j<4;j++)for(let i=0;i<12;i++){const key=box(computer,'Key','#726e60',.025,.006,.022,(i-5.5)*.031,.020,(j-1.5)*.032-.016);if(i===0&&j===2){key.name='Return key';returnKey=key}}
 const lid=new T.Group();computer.add(lid);lid.position.set(0,.018,.083);lid.rotation.x=.24;
 box(lid,'Laptop display','#303731',.411,.285,.016,0,.142,0);
 function display(){const c=document.createElement('canvas');c.width=400;c.height=244;const ctx=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const plane=new T.Mesh(new T.PlaneGeometry(.389,.263),new T.MeshBasicMaterial({map:tex}));plane.rotation.y=Math.PI;plane.position.set(0,.143,-.009);lid.add(plane);let last='';
 return b=>{if(scene.userData.fieldDisplay){const step=Math.min(18,Math.floor(b.t*6)),key='simulation-'+step;if(last===key)return;last=key;ctx.fillStyle='#1b302e';ctx.fillRect(0,0,400,244);ctx.fillStyle='#c5d9ba';ctx.font='bold 20px sans-serif';ctx.fillText('SIMULATION   /   REVIEW',16,32);for(let row=0;row<2;row++){ctx.strokeStyle=row?'#e4ae6e':'#8dc4ac';ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<=step;i++){let x=23+i*19,y=86+row*67-15*Math.sin(i*.68+row*.7)-5*Math.cos(i*.97);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)}ctx.stroke()}ctx.fillStyle='#e5dbc0';ctx.font='16px monospace';ctx.fillText(step>=17?'REVIEWING RUN':'RUN IN PROGRESS',16,218);tex.needsUpdate=true;return}const count=Math.min(12,Math.floor((b.t%7.2)*8)),status=b.checked>.52,k=count+'-'+status;if(last===k)return;last=k;
 ctx.fillStyle='#203833';ctx.fillRect(0,0,400,244);ctx.fillStyle='#ede4cc';ctx.font='bold 23px sans-serif';ctx.fillText('Session notes',20,40);
 ctx.font='20px monospace';ctx.fillStyle='#b3cdb6';ctx.fillText('check(notes)'.slice(0,count),20,100);ctx.fillStyle=status?'#ecd098':'#92a49a';ctx.fillText(status?'Review complete':'Editing',20,172);tex.needsUpdate=true}}
 const draw=display();
 const page=box(group,'Handoff sheet','#eee1c3',.21,.006,.25,0,0,0); // pose follows the gripping hand
 for(let i=0;i<5;i++)box(page,'Pencil mark','#91836a',.11-.009*(i%3),.001,.003,-.009,.0036,i*.026-.055);
 box(group,'Notebook','#907356',.245,.023,.185,.30,top+.014,-.25);
 box(group,'Notebook sheets','#d7c9a8',.23,.009,.177,.30,top+.031,-.25);
 // The shadow camera includes only the people and objects that physically belong at the desk.
 group.traverse(o=>{if(o.isMesh)o.layers.enable(6)});
 // Pick the support finger from the actual posed skin. Keeping the same vertex
 // on the paper avoids a slipping or hovering prop during the lift.
 const skin=reader.rig.root.getObjectByName('skin'),attrs=skin.geometry.attributes;
 const tip=new T.Vector3(),grip=new T.Vector3(),rest=new T.Vector3();
 let contact=-1,lowest=Infinity;group.updateWorldMatrix(true,false);group.updateMatrixWorld(true);skin.skeleton.update();
 for(let i=0;i<attrs.position.count;i++){
   let weight=0;for(let k=0;k<4;k++)if(attrs.skinIndex.array[i*4+k]===4)weight+=attrs.skinWeight.array[i*4+k];
   if(weight<.7)continue;skin.getVertexPosition(i,rest).applyMatrix4(skin.matrixWorld);
   if(rest.y<lowest){lowest=rest.y;contact=i}
 }
 function tick(t){
  const b=deskBeat(t);editor(t);reader(t);draw(b);returnKey.position.y=.020-.003*b.enter;
  group.updateWorldMatrix(true,false);group.updateMatrixWorld(true);
  skin.skeleton.update();skin.getVertexPosition(contact,tip).applyMatrix4(skin.matrixWorld);group.worldToLocal(tip);
  page.rotation.order='YXZ';page.rotation.set(-b.lift*1.03,.05+b.lift*.10,0);
  grip.set(.061,.003,-.119).applyQuaternion(page.quaternion);
  page.position.copy(tip).sub(grip);page.position.y=Math.max(page.position.y,top+.003+Math.abs(Math.sin(page.rotation.x))*.125);
 }
 return {group,tick,performers:[editor,reader]}
}
