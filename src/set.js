import {fibres} from './fibre.js';
import {lighting} from './light.js';
import {furnish,windLeaves} from './dressing.js';
import {porters} from './porters.js';
import {desertWind,gust} from './desert-wind.js';
import {workstation} from './workstation.js';
import {rearCurtain} from './shadow-curtain.js';
import {regional} from './regional.js';
import {programPlates} from './popup.js';
import * as T from '../vendor/three.module.min.js';
import {curtain,escarpment,material,atmosphere,foliage} from './workshop.js';
import {actionAt} from './shots.js';
const V=(x,y,z)=>new T.Vector3(x,y,z), PI=Math.PI;
export function makeSet(scene,{highResolution=false}={}){
 let seed=933071;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const panes=['#ffbc69','#ffe09e','#e7a75a','#ffa04c'].map((emissive,i)=>{
  const m=new T.MeshStandardMaterial({color:['#49515b','#34464e','#272732','#66504a'][i],roughness:.22,emissive,emissiveIntensity:0});
  m.userData.glass=true;return m
 });
 // Round the main earthen masses. The inlaid trim stays sharp.
 const facade=new T.BoxGeometry(1,1,1,10,12,10),coords=facade.attributes.position;
 for(let j=0;j<coords.count;j++){
   const a=new T.Vector3().fromBufferAttribute(coords,j);
   for(const k of ['x','y','z'])if(Math.abs(a[k])>.31&&Math.abs(a[k])<.49)a[k]=Math.sign(a[k])*.482;
   const b=a.clone().clampScalar(-.478,.478);
   a.sub(b).setLength(.022).add(b);
   a.z+=.003*Math.sin(a.x*23+a.y*14)*Math.cos(a.y*17);
   coords.setXYZ(j,a.x,a.y,a.z);
 }
 facade.computeVertexNormals();
 const paints=new Map(),batches=new Map(),gBox=new T.BoxGeometry(1,1,1),gOrb=new T.IcosahedronGeometry(1,1),gRock=new T.CylinderGeometry(1,1.05,1,13),gStick=new T.CylinderGeometry(.75,1,1,7),gLeaf=foliage();
 const paint=c=>{if(typeof c!=='string')return c;if(!paints.has(c))paints.set(c,material(c,['#9e734d','#73573f','#72543b','#70553c','#736044'].includes(c)?'wood':'earth'));return paints.get(c)};
 const ivory='#ead9b4',cream='#ffebbd',clay='#ba8057',earth='#996247',dark='#433a31',red='#934831',green='#405643',gold='#c88d57',olive='#839060';
 const leaves=new Map();
 const obj=new T.Object3D(),up=V(0,1,0);
 function part(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){let m=paint(c);if(g===gLeaf){
   if(!leaves.has(c))leaves.set(c,material(c,'leaf',{side:T.DoubleSide,roughness:.99,bumpScale:.001,vertexColors:true}));
   m=leaves.get(c)
 }const key=g.uuid+m.uuid;obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz);obj.scale.set(w,h,d);obj.updateMatrix();if(!batches.has(key))batches.set(key,{g,m,a:[]});batches.get(key).a.push(obj.matrix.clone())}
 const box=(...p)=>part(gBox,...p),orb=(...p)=>part(gOrb,...p);
 function beam(c,a,b,r){let d=b.clone().sub(a),q=new T.Quaternion().setFromUnitVectors(up,d.clone().normalize()),e=new T.Euler().setFromQuaternion(q),mid=a.clone().lerp(b,.5);part(gStick,c,mid.x,mid.y,mid.z,r,d.length(),r,e.x,e.y,e.z)}
 function surface(w,h,draw){
  const can=document.createElement('canvas');can.width=w;can.height=h;let p=can.getContext('2d');draw(p,w,h);
  let tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return new T.MeshStandardMaterial({map:tex,roughness:1,side:T.DoubleSide})
 }
 function sheet(m,w,h,parent,x,y,z,floor=false){let o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);if(floor){o.rotation.x=-PI/2;o.name='Printed folio'}parent.add(o);o.receiveShadow=true;return o}
 function flat(n,c,x,y,z,w,h,d,parent){let o=new T.Mesh(gBox,paint(c));o.name=n;o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
 function group(n,x=0,y=0,z=0){let g=new T.Group();g.name=n;g.position.set(x,y,z);scene.add(g);return g}
 function paper(p,w,h,c='#eadab9'){p.fillStyle=c;p.fillRect(0,0,w,h);fibres(p,w,h);for(let i=0;i<w*h/70;i++){p.fillStyle=rand()>.5?'#7f663413':'#fff8db24';p.fillRect(rand()*w,rand()*h,rand()*4+1,1)}}
 function line(p,s,x,y,size,ink='#403c31',serif=false){p.fillStyle=ink;p.font=(serif?'':'600 ')+size+'px '+(serif?'Georgia, serif':'Arial, sans-serif');p.fillText(s,x,y)}
 // Binding, folios and paper edge. All coordinates refer to the same book.
 box('#55483a',0,-.72,0,22,.8,15.5);box('#b7a38a',0,-1.52,0,150,.34,150);box('#394b3c',0,-.29,0,15.2,.17,9.5)
 for(let j=0;j<9;j++)for(let side of [-1,1])box(j%3===0?'#c7ae86':ivory,side*3.68,-.18+j*.019,0,7.33,.019,9.22-j*.018);
 box('#a75138',0,-.02,.1,.105,.036,9.52)
 for(let i=0;i<2;i++){
 const tex=surface(1024,1280,(p,w,h)=>{paper(p,w,h);p.strokeStyle='#9b6247';p.lineWidth=2;p.strokeRect(45,42,w-90,h-90);line(p,i?'NORTHERN  YEMEN':'RAMA KEN   /   FIELD EDITION',58,h-72,26);line(p,i?'02':'01',w-110,h-72,22,red);line(p,'THE REPORT COMES ALIVE',58,85,20,red);p.globalAlpha=.27;for(let j=0;j<11;j++){p.beginPath();for(let k=0;k<120;k++){let x=k*w/118,y=200+j*58+42*Math.sin(k*.05+j*.4)+12*Math.sin(k*.11);if(k)p.lineTo(x,y);else p.moveTo(x,y)}p.stroke()}});sheet(tex,7.31,9.05,scene,(i?1:-1)*3.68,.001,0,true)}
 // Printed citation on the report page. This inset is our own typesetting.
 const source=surface(850,375,(p,w,h)=>{paper(p,w,h,'#ebdabe');p.fillStyle='#98583f';p.fillRect(0,0,9,h);line(p,'SOURCE   /   ANTHROPIC',35,68,43,red);line(p,'Detecting and countering',33,155,53,dark,true);line(p,'misuse of AI',33,219,55,dark,true);line(p,'SEPTEMBER 2026     /     GTG-87001',34,319,28)});
 sheet(source,3.08,1.36,scene,2.78,.012,2.94,true);
 // A low grapevine follows the left page edge, with dark fruit under folded leaves.
 for(let k=0;k<22;k++){let a=-6.99+k*.065,b=.53+.23*Math.sin(k*.31),z=2.4+.1*Math.sin(k*.53);beam('#756342',V(a,b,z),V(a+.115,.53+.23*Math.sin((k+1)*.31),2.4+.1*Math.sin((k+1)*.53)),.029);for(let j=0;j<3;j++){let rot=k*.78+j*1.47;part(gLeaf,['#7c8850','#879452','#6d7948'][j],a+.07*Math.cos(rot),b+.07,z+.095*Math.sin(rot),.079,.019,.11,.35,rot,.24)}if(k===4||k===11||k===17)for(let j=0;j<13;j++){let rr=(1-j/16)*.057;orb('#4a3f43',a+rr*Math.cos(j*2.4),b-.035-j*.013,z+rr*Math.sin(j*2.4),.032,.039,.032)}}
 for(let x of [-6.99,-6.36,-5.66])beam('#736044',V(x,.015,2.4),V(x,.54,2.4),.034);
 atmosphere(scene);const sand=desertWind(scene);
 let land=material('#c5b390','earth');
 // Orchard floor dissolves into the unprinted part of the page at its fringe.
 let floor=new T.PlaneGeometry(13.88,4.5,98,46);floor.rotateX(-PI/2);
 let pp=floor.attributes.position,colours=[];
 for(let i=0;i<pp.count;i++){let x=pp.getX(i),z=pp.getZ(i)-1.92;let rise=Math.max(0,Math.min(1,(.33-z)*1.9))*Math.max(0,1-(Math.abs(x)/7)**9);
 pp.setXYZ(i,x,.014+rise*(.085+.042*Math.sin(x*4+z*3)+.016*Math.cos(z*13+x)),z);
 let k=.77+.17*Math.sin(x*2+z*1.1)**2+.10*rand();colours.push(k,k*.97,k*.89);
 }floor.setAttribute('color',new T.Float32BufferAttribute(colours,3));floor.computeVertexNormals();
 land.vertexColors=true;land.map=land.map.clone();land.map.repeat.set(9,3);land.map.needsUpdate=true;
 let ground=new T.Mesh(floor,land);ground.name='Mineral wash';ground.receiveShadow=true;scene.add(ground);
 [[-5.5,-1.4,1.36,1.47,.91],[-6.38,-.65,.74,.86,.57],[-4.88,-.56,.80,.77,.53],[-5.25,.16,.54,.35,.35],[-6.1,-2.69,1.05,1.11,.75]].forEach((a,i)=>escarpment(scene,...a,i));
 for(let k=0;k<85;k++){let xx=rand()*12-6,zz=.16-rand()*3.8;for(let j=0;j<5;j++){let a=rand()*PI*2;part(gLeaf,['#908654','#807947','#74794c'][j%3],xx+Math.cos(a)*.06,.12+rand()*.05,zz+Math.sin(a)*.07,.017,.17,.021,.53*Math.cos(a),a,.57*Math.sin(a))}}
 for(let i=0;i<155;i++){let x=rand()*9-3.3,z=-.45+.42*Math.sin(x*1.35)+(rand()-.5)*.51,r=.026+rand()*.069;orb(['#a89579','#b6a58b','#866e57'][i%3],x,r*.37,z,r,r*.43,r*.64)}
 // Earthen façades have actual reveals and raised plaster trim.
 for(let [x,z,w,d,h] of [[3.4,-2.65,1.48,1.28,2.68],[4.82,-2.06,1.36,1.26,2.14],[2.16,-2.87,1.05,1.06,1.73],[5.8,-3.35,1.27,1.07,2.83]]){
 part(facade,material(clay,'plaster',{roughness:.98,bumpScale:.026}),x,h/2,z,w,h,d);
 for(let k=0;k<13;k++){
    const f=(k-6)/13;
    box(k%3?'#c18c66':'#bb855f',x+f*w,h+.012+.015*Math.sin(5*k+x),z+d*.455,w/13+.001,.085,d*.086);
    orb('#a67c59',x+f*w,.126,z+d*.5+.06,.048+.055*Math.abs(f),.021+.029*Math.abs(f),.044);
 }
 box('#a77959',x,.20,z,w+.09,.4,d+.08);const face=z+d/2;
 for(let band=0;band<Math.floor(h/.51);band++){let yy=band*.51+.31;box(earth,x,yy,z,w+.025,.018,d+.025)}
 for(let yy of [.18,h-.26,h-.13,h-.035])box(cream,x,yy,z,w+.048,.035,d+.048);
 for(let col of [-1,0,1])for(let row=0;row<Math.floor((h-.38)/.52);row++){
 let xx=x+col*w*.28,yy=.55+row*.51;box(cream,xx,yy,face+.006,.22,.3,.02);box(panes[(row*7+col+Math.floor(x*8))%4],xx,yy-.012,face+.02,.16,.22,.011);
 for(const side of [-1,1])box('#d2b48d',xx+side*.088,yy-.01,face+.032,.019,.236,.045);
 box('#8d6246',xx,yy-.128,face+.038,.18,.013,.045);orb(cream,xx,yy+.14,face+.016,.114,.093,.019);orb(earth,xx,yy+.14,face+.034,.077,.061,.012);box(cream,xx,yy+.034,face+.048,.16,.017,.016);
 if(col===0){box(cream,x-w/2-.01,yy,z,.028,.3,.2);box(panes[(row+1)%4],x-w/2-.03,yy,z,.018,.21,.14)}}
 for(let side of [-1,1])box('#cf9468',x+side*(w/2-.05),h+.063,z,.10,.15,d);
 for(let k=0;k<9;k++)box(cream,x-w*.43+k*w*.108,h-.19,face+.022,.055,.055,.026,0,0,.785);
 box(dark,x,.18,face+.014,.27,.36,.023)}
 for(let j=0;j<3;j++)for(let i=0;i<26;i++){let r=.11+rand()*.03;orb('#b7a087',1.43+i*.2+(j%2)*.08,.08+j*.13,-1.3+.14*Math.sin(i/7),r*(1+.25*rand()),.081+rand()*.025,.13*(.85+.30*rand()),rand()*.24,rand()*1.9,rand()*.22)}
 // Split branches, folded leaves and crowned pomegranates. Repeated geometry is instanced.
 function tree(x,z,s,fruitTree=true){
 let P=(xx,yy,zz)=>V(x+s*xx,s*yy,z+s*zz);
 beam('#72543b',P(0,0,0),P(.035,.88,.025),.085*s)
 for(let j=0;j<(fruitTree?11:17);j++){let a=j*2.399,b=fruitTree?.43+rand()*.25:.76+rand()*.52,y=fruitTree?.99+rand()*.27:.98+rand()*.13,ex=b*Math.sin(a),ez=b*Math.cos(a);beam('#70553c',P(.03,.47+j*.017,0),P(ex,y,ez),.035*s);
 for(let k=0;k<(fruitTree?47:33);k++){let t=rand()*PI*2,r=Math.sqrt(rand())*(fruitTree?.41:.35),v=P(ex+Math.cos(t)*r,y+(rand()-.4)*(fruitTree?.43:.23),ez+Math.sin(t)*r);if(k%6===0)beam('#70553c',P(ex,y,ez),v,.009*s);part(gLeaf,[green,'#6f8153',olive,'#5b7249'][k%4],v.x,v.y,v.z,s*.027,s*.042,s*.096,rand(),t,.4)}
 if(fruitTree&&j%2===0){let q=P(ex*1.23,y-.20,ez*1.23),r=.089*s;beam('#70553c',P(ex,y,ez),q.clone().add(V(0,r,0)),.011*s);orb('#b44935',q.x,q.y,q.z,r,r*1.07,r);part(gStick,'#8b412d',q.x,q.y+r,q.z,r*.4,r*.52,r*.4)}}
 }
 for(let t of [[-3.3,-2.75,.98],[-2.15,-2.81,.94],[-.8,-2.9,.99],[.55,-2.72,.82],[-2.8,-1.62,1.03],[-1.4,-1.38,1.17],[.12,-1.46,.96],[-.52,-.32,.83]])tree(...t);
 // The thorn tree is built separately with compound leaf sprays in regional.js.
 // A dedicated cutaway on the near left. Stage and desk remain fixed for the return.
 const ax=-3.88,az=2.02;
 box('#ba9e76',ax,.065,az,3.36,.13,1.75);box('#c79772',ax,.31,az-.73,3.28,.51,.12);box('#cc9f77',ax,1.57,az-.73,3.28,.16,.13);
 for(let k of [-1,1]){box('#be916e',ax+k*1.36,1.05,az-.72,.55,1.12,.14);box('#7b573b',ax+k*1.09,1.06,az-.70,.065,1.04,.16)}
 box('#775339',ax,.60,az-.70,2.31,.073,.19);box('#775339',ax,1.48,az-.70,2.31,.06,.16);for(let i of [-1,1])box('#926b49',ax+i*.39,1.04,az-.728,.03,.90,.053);
 
 const walkBehind=rearCurtain(scene,ax,az-1.02,{highResolution});
 const moveCloth=curtain(scene,ax,az-.51);
 const desk=workstation(scene,ax,az),crew=porters(scene);
 scene.userData.hookPerformers=desk.performers.map(p=>p.rig);
 box('#9c5f49',ax,.139,az+.05,2.96,.011,1.14);
 for(let j=0;j<31;j++)box(j%3?'#673f34':'#c4a572',ax,.147,az-.48+j*.033,2.94,.006,.008);
 const exhibits=programPlates({group,surface,sheet,flat,paper,line});
 let folder=group('Offline folder',3.0,.035,3.15);
 const ft=surface(768,448,(p,w,h)=>{paper(p,w,h,'#cda76e');line(p,'04    /    FIELD ARCHIVE',35,67,24,red);line(p,'Offline toolkit',32,179,78,dark,true);for(let [i,t] of ['MODEL FLIGHTS','TEST SOFTWARE','COMPARE RESULTS'].entries()){p.fillStyle='#e1c69b';p.fillRect(33,217+i*65,699,55);line(p,t,46,254+i*65,27)}});
 sheet(ft,2.37,1.36,folder,0,.015,0,true);
 let notice=group('Account notice',2.97,.05,3.82);let nt=surface(512,256,(p,w,h)=>{paper(p,w,h,'#d7c6a4');line(p,'ACCOUNT ACCESS',26,92,49);line(p,'Closed',26,183,69,red,true)});sheet(nt,2.39,1.23,notice,0,.615,0);
 regional(scene,{box,orb,beam,part,gLeaf,group,surface,sheet,paper,line});
 const ambient=furnish(scene,desk.group,{box,orb,beam,part,rand}),clock={value:new T.Vector2()};
 // Flush static batches once so camera and prop updates stay inexpensive.
 for(let {g,m,a} of batches.values()){let o=new T.InstancedMesh(g,m,a.length);a.forEach((mat,i)=>o.setMatrixAt(i,mat));o.castShadow=o.receiveShadow=true;if(g===gLeaf)windLeaves(o,clock);scene.add(o)}
 let hemi=new T.HemisphereLight('#e6f0ff','#bd8b69',1.36);scene.add(hemi);
 let sun=new T.DirectionalLight('#ffebc6',2.45);sun.position.set(-8,8,4);sun.castShadow=true;sun.shadow.mapSize.setScalar(highResolution?4096:2048);Object.assign(sun.shadow.camera,{left:-11,right:11,top:9,bottom:-9,near:.5,far:38});sun.shadow.radius=3;sun.shadow.normalBias=.004;sun.shadow.bias=-.00015;scene.add(sun,sun.target);
 const light=lighting(scene,sun,hemi,panes);
 // Draw the editorial underline on the actual citation plane, beneath the camera.
 const ink=new T.Mesh(new T.PlaneGeometry(1,.021),new T.MeshBasicMaterial({color:'#993f29'}));
 ink.name='Source underline';ink.rotation.x=-PI/2;scene.add(ink);
 Object.defineProperty(scene.userData,'sun',{value:sun});
 return function update(t,performerTime=t,weatherTime=performerTime){let s=actionAt(t);
 const draw=T.MathUtils.smoothstep(scene.userData.lastKey??0,8.14,9.38);
 ink.visible=draw>0;ink.scale.x=2.61*draw;ink.position.set(1.38+1.305*draw,.018,3.19);
 desk.tick(performerTime,weatherTime);
 ambient(weatherTime);
 clock.value.set(weatherTime,gust(weatherTime-.33));
 crew(weatherTime,t<16.8&&!scene.userData.exhibitStage&&!scene.userData.quietLane);
 walkBehind(weatherTime);sand(weatherTime);moveCloth(weatherTime,gust(weatherTime-.17));
 exhibits(t,s.cards);
 notice.visible=t>=29.7&&t<35.99;notice.rotation.x=-PI*(1-s.notice)*.52;folder.visible=t>=29.7;folder.position.y=.035+s.folder*.025;light(weatherTime,performerTime);
 }
}
