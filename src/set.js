import * as T from '../vendor/three.module.min.js';
import {actionAt} from './shots.js';
const V=(x,y,z)=>new T.Vector3(x,y,z), PI=Math.PI;
export function makeSet(scene){
 let seed=933071;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const paints=new Map(),batches=new Map(),gBox=new T.BoxGeometry(1,1,1),gOrb=new T.IcosahedronGeometry(1,1),gRock=new T.CylinderGeometry(1,1.05,1,13),gStick=new T.CylinderGeometry(.75,1,1,7),gLeaf=new T.OctahedronGeometry(1);
 const paint=c=>{if(typeof c!=='string')return c;if(!paints.has(c))paints.set(c,new T.MeshStandardMaterial({color:c,roughness:.92}));return paints.get(c)};
 const ivory='#ead9b4',cream='#ffebbd',clay='#ba8057',earth='#996247',dark='#433a31',red='#934831',green='#405643',gold='#c88d57',olive='#839060';
 const obj=new T.Object3D(),up=V(0,1,0);
 function part(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){const m=paint(c),key=g.uuid+m.uuid;obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz);obj.scale.set(w,h,d);obj.updateMatrix();if(!batches.has(key))batches.set(key,{g,m,a:[]});batches.get(key).a.push(obj.matrix.clone())}
 const box=(...p)=>part(gBox,...p),orb=(...p)=>part(gOrb,...p);
 function beam(c,a,b,r){let d=b.clone().sub(a),q=new T.Quaternion().setFromUnitVectors(up,d.clone().normalize()),e=new T.Euler().setFromQuaternion(q),mid=a.clone().lerp(b,.5);part(gStick,c,mid.x,mid.y,mid.z,r,d.length(),r,e.x,e.y,e.z)}
 function surface(w,h,draw){
  const can=document.createElement('canvas');can.width=w;can.height=h;let p=can.getContext('2d');draw(p,w,h);
  let tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return new T.MeshStandardMaterial({map:tex,roughness:1,side:T.DoubleSide})
 }
 function sheet(m,w,h,parent,x,y,z,floor=false){let o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);if(floor)o.rotation.x=-PI/2;parent.add(o);o.receiveShadow=true;return o}
 function flat(n,c,x,y,z,w,h,d,parent){let o=new T.Mesh(gBox,paint(c));o.name=n;o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
 function group(n,x=0,y=0,z=0){let g=new T.Group();g.name=n;g.position.set(x,y,z);scene.add(g);return g}
 function paper(p,w,h,c='#eadab9'){p.fillStyle=c;p.fillRect(0,0,w,h);for(let i=0;i<w*h/70;i++){p.fillStyle=rand()>.5?'#7f663413':'#fff8db24';p.fillRect(rand()*w,rand()*h,rand()*4+1,1)}}
 function line(p,s,x,y,size,ink='#403c31',serif=false){p.fillStyle=ink;p.font=(serif?'':'600 ')+size+'px '+(serif?'Georgia, serif':'Arial, sans-serif');p.fillText(s,x,y)}
 // Binding, folios and paper edge. All coordinates refer to the same book.
 box('#303c34',0,-.72,0,200,.8,200);box('#394b3c',0,-.29,0,15.2,.17,9.5)
 for(let j=0;j<9;j++)for(let side of [-1,1])box(j%3===0?'#c7ae86':ivory,side*3.68,-.18+j*.019,0,7.33,.019,9.22-j*.018);
 box('#a75138',0,-.02,.1,.105,.036,9.52)
 for(let i=0;i<2;i++){
 const tex=surface(1024,1280,(p,w,h)=>{paper(p,w,h);p.strokeStyle='#9b6247';p.lineWidth=2;p.strokeRect(45,42,w-90,h-90);line(p,i?'NORTHERN  YEMEN':'RAMA KEN   /   FIELD EDITION',58,h-72,26);line(p,i?'02':'01',w-110,h-72,22,red);line(p,'THE REPORT COMES ALIVE',58,85,20,red);p.globalAlpha=.27;for(let j=0;j<11;j++){p.beginPath();for(let k=0;k<120;k++){let x=k*w/118,y=200+j*58+42*Math.sin(k*.05+j*.4)+12*Math.sin(k*.11);if(k)p.lineTo(x,y);else p.moveTo(x,y)}p.stroke()}});sheet(tex,7.31,9.05,scene,(i?1:-1)*3.68,.001,0,true)}
 // Printed citation on the report page. This inset is our own typesetting.
 const source=surface(850,375,(p,w,h)=>{paper(p,w,h,'#ebdabe');p.fillStyle='#98583f';p.fillRect(0,0,9,h);line(p,'SOURCE   /   ANTHROPIC',35,68,43,red);line(p,'Detecting and countering',33,155,53,dark,true);line(p,'misuse of AI',33,219,55,dark,true);line(p,'SEPTEMBER 2026     /     GTG-87001',34,319,28)});
 sheet(source,3.08,1.36,scene,2.78,.012,2.94,true);
 // A low grapevine follows the left page edge, with dark fruit under folded leaves.
 for(let k=0;k<22;k++){let a=-6.62+k*.115,b=.53+.23*Math.sin(k*.31),z=2.4+.1*Math.sin(k*.53);beam('#756342',V(a,b,z),V(a+.115,.53+.23*Math.sin((k+1)*.31),2.4+.1*Math.sin((k+1)*.53)),.029);for(let j=0;j<3;j++){let rot=k*.78+j*1.47;part(gLeaf,['#7c8850','#879452','#6d7948'][j],a+.07*Math.cos(rot),b+.07,z+.095*Math.sin(rot),.079,.019,.11,.35,rot,.24)}if(k===4||k===11||k===17)for(let j=0;j<13;j++){let rr=(1-j/16)*.057;orb('#4a3f43',a+rr*Math.cos(j*2.4),b-.035-j*.013,z+rr*Math.sin(j*2.4),.032,.039,.032)}}
 for(let x of [-6.62,-5.37,-4.19])beam('#736044',V(x,.015,2.4),V(x,.54,2.4),.034);
 // Tapered ridge silhouettes, each on its own folded strip.
 for(let j=0;j<3;j++){let g=new T.Shape();g.moveTo(-7.14,0);g.lineTo(7.14,0);for(let i=60;i>=0;i--){let x=-7.14+i*.238;g.lineTo(x,(2.35-j*.48)+.34*Math.sin(x*1.14+j)+.19*Math.cos(1.94*x+j)+rand()*.08)}g.closePath();let o=new T.Mesh(new T.ExtrudeGeometry(g,{depth:.085,bevelEnabled:false}),paint(['#b5a283','#af9477','#aa8668'][j]));o.position.z=-4.27+j*.18;scene.add(o);o.receiveShadow=true}
 // Sandstone ledges and a gravel wash.
 for(let [x,z,w,h] of [[-5.5,-1.4,1.45,1.54],[-6.45,-.61,.72,.83],[-4.68,-.2,.79,.84],[-5.15,.48,.64,.42]]){
 for(let j=0;j<13;j++){let r=w*(1-.48*Math.pow(j/13,1.5))*(1+Math.sin(j*2.1)*.034);part(gRock,[gold,'#be8358','#dea372','#bd7c50'][j%4],x+.05*Math.sin(j*.45),h*(j+.5)/13,z,r,h/13+.01,r*.69,0,.18,-.025)}}
 for(let i=0;i<155;i++){let x=rand()*9-3.3,z=-.45+.42*Math.sin(x*1.35)+(rand()-.5)*.51,r=.026+rand()*.069;orb(['#a89579','#b6a58b','#866e57'][i%3],x,r*.37,z,r,r*.43,r*.64)}
 // Earthen façades have actual reveals and raised plaster trim.
 for(let [x,z,w,d,h] of [[3.4,-2.65,1.48,1.28,2.68],[4.82,-2.06,1.36,1.26,2.14],[2.16,-2.87,1.05,1.06,1.73],[5.8,-3.35,1.27,1.07,2.83]]){
 box(clay,x,h/2,z,w,h,d);const face=z+d/2;
 for(let yy of [.18,h-.26,h-.13,h-.035])box(cream,x,yy,z,w+.048,.035,d+.048);
 for(let col of [-1,0,1])for(let row=0;row<Math.floor((h-.38)/.52);row++){
 let xx=x+col*w*.28,yy=.55+row*.51;box(cream,xx,yy,face+.006,.22,.3,.02);box(dark,xx,yy-.012,face+.024,.16,.22,.021);orb(cream,xx,yy+.14,face+.016,.114,.093,.019);orb(earth,xx,yy+.14,face+.034,.077,.061,.012);box(cream,xx,yy+.034,face+.048,.16,.017,.016);
 if(col===0){box(cream,x-w/2-.01,yy,z,.028,.3,.2);box(dark,x-w/2-.03,yy,z,.018,.21,.14)}}
 for(let side of [-1,1])box('#cf9468',x+side*(w/2-.05),h+.063,z,.10,.15,d);
 for(let k=0;k<9;k++)box(cream,x-w*.43+k*w*.108,h-.19,face+.022,.055,.055,.026,0,0,.785);
 box(dark,x,.18,face+.014,.27,.36,.023)}
 for(let j=0;j<3;j++)for(let i=0;i<26;i++){let r=.11+rand()*.03;orb('#b7a087',1.43+i*.2+(j%2)*.08,.08+j*.13,-1.3+.14*Math.sin(i/7),r,.099,.13)}
 // Split branches, folded leaves and crowned pomegranates. Repeated geometry is instanced.
 function tree(x,z,s,fruitTree=true){
 let P=(xx,yy,zz)=>V(x+s*xx,s*yy,z+s*zz);
 beam('#72543b',P(0,0,0),P(.035,.88,.025),.085*s)
 for(let j=0;j<(fruitTree?11:17);j++){let a=j*2.399,b=fruitTree?.43+rand()*.25:.76+rand()*.52,y=fruitTree?.99+rand()*.27:.98+rand()*.13,ex=b*Math.sin(a),ez=b*Math.cos(a);beam('#70553c',P(.03,.47+j*.017,0),P(ex,y,ez),.035*s);
 for(let k=0;k<(fruitTree?47:33);k++){let t=rand()*PI*2,r=Math.sqrt(rand())*(fruitTree?.41:.35),v=P(ex+Math.cos(t)*r,y+(rand()-.4)*(fruitTree?.43:.23),ez+Math.sin(t)*r);part(gLeaf,[green,'#6f8153',olive,'#5b7249'][k%4],v.x,v.y,v.z,s*.039,s*.025,s*.122,rand(),t,.4)}
 if(fruitTree&&j%2===0){let q=P(ex*1.17,y-.12,ez*1.17),r=.089*s;orb('#a74632',q.x,q.y,q.z,r,r*1.07,r);part(gStick,'#8b412d',q.x,q.y+r,q.z,r*.4,r*.52,r*.4)}}
 }
 for(let t of [[-3.3,-2.75,.98],[-2.15,-2.81,.94],[-.8,-2.9,.99],[.55,-2.72,.82],[-2.8,-1.62,1.03],[-1.4,-1.38,1.17],[.12,-1.46,.96],[-.52,-.32,.83]])tree(...t);
 tree(6.06,-.47,1.16,false);
 // A dedicated cutaway on the near left. Stage and desk remain fixed for the return.
 const ax=-3.88,az=2.02;
 box('#ba9e76',ax,.065,az,3.36,.13,1.75);box(ivory,ax,.89,az-.71,3.26,1.52,.09);
 box('#7b5a41',ax,1.72,az-.51,3.51,.075,.10);
 for(let side of [-1,1])for(let i=0;i<9;i++){let xx=ax+side*(1.14+i*.061);part(gStick,i%2?'#a9533a':'#8b4633',xx,.99,az-.40+.035*Math.cos(i*2.3),.071,1.42,.096,0,0,.015*side)}
 box('#9e734d',ax,.63,az+.03,2.36,.085,.71);
 for(let i of [-1,1])for(let j of [-1,1])box('#73573f',ax+i*1.01,.35,az+.03+j*.25,.085,.54,.085)
 let figures=[];
 function person(x,face){
 let body=group('Paper figure',x,0,az-.24),sil=paint('#353c33');
 let shape=new T.Shape();let profile=[[-.21,.14],[.18,.14],[.19,.64],[.13,.79],[.10,.85],[.18,.91],[.105,.99],[.096,1.09],[.01,1.155],[-.13,1.14],[-.195,1.035],[-.167,.91],[-.108,.825],[-.225,.73]];
 profile.forEach(([u,v],i)=>i?shape.lineTo(u,v):shape.moveTo(u,v));shape.closePath();let o=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.052,bevelEnabled:false}),sil);o.scale.x=face;o.castShadow=true;body.add(o);
 let arm=new T.Group();arm.position.set(.04*face,.75,.075);body.add(arm);let a=flat('Sleeve',sil,face*.168,.015,0,.345,.082,.062,arm);a.rotation.z=face*.085;let f=flat('Forearm',sil,face*.33,.017,.013,.22,.067,.05,arm);figures.push({arm,face});}
 person(ax-.62,1);person(ax+.71,-1)
 box(dark,ax+.19,.91,az-.07,.54,.39,.05);box('#dfd5a1',ax+.19,.91,az-.031,.46,.30,.018);for(let i=0;i<4;i++)box(green,ax+.16,.992-i*.052,az-.014,.22+(i%2)*.09,.014,.013)
 let loose=flat('Handoff sheet',ivory,ax,.687,az+.18,.43,.012,.28,scene);loose.rotation.y=-.16;
 // Printed editorial cards, with titles kept as selectable HTML in the camera caption too.
 let cardTitles=[['01','GUIDED','ROCKET','Reported program'],['02','BALLISTIC','MISSILE','Range goal above 2,000 km'],['03','ADVANCED','VARIANTS','Proposed glide vehicle']];
 let cards=[];
 for(let i=0;i<3;i++){let root=group('Fold-out '+(i+1),1.05+i*1.88,.05,1.08);let tex=surface(512,496,(p,w,h)=>{paper(p,w,h,['#e2cd9f','#ead9b7','#d7c29e'][i]);p.fillStyle='#954b35';p.fillRect(0,0,w,15);line(p,cardTitles[i][0],30,106,73,red,true);line(p,'PROGRAM  /  REGISTER',31,150,21);p.fillStyle='#ba9c70';p.fillRect(30,175,w-60,2);line(p,cardTitles[i][1],26,261,62);line(p,cardTitles[i][2],26,331,62);line(p,cardTitles[i][3],30,415,25);});sheet(tex,1.77,1.71,root,0,.855,.012);flat('Card stock',ivory,0,.855,0,1.77,1.71,.018,root);cards.push(root)}
 let folder=group('Offline folder',3.0,.035,3.15);
 const ft=surface(768,448,(p,w,h)=>{paper(p,w,h,'#cda76e');line(p,'04    /    FIELD ARCHIVE',35,67,24,red);line(p,'Offline toolkit',32,179,78,dark,true);for(let [i,t] of ['MODEL FLIGHTS','TEST SOFTWARE','COMPARE RESULTS'].entries()){p.fillStyle='#e1c69b';p.fillRect(33,217+i*65,699,55);line(p,t,46,254+i*65,27)}});
 sheet(ft,2.37,1.36,folder,0,.015,0,true);
 let notice=group('Account notice',2.97,.05,3.82);let nt=surface(512,256,(p,w,h)=>{paper(p,w,h,'#d7c6a4');line(p,'ACCOUNT ACCESS',26,92,49);line(p,'Closed',26,183,69,red,true)});sheet(nt,2.39,1.23,notice,0,.615,0);
 // Flush static batches once so camera and prop updates stay inexpensive.
 for(let {g,m,a} of batches.values()){let o=new T.InstancedMesh(g,m,a.length);a.forEach((mat,i)=>o.setMatrixAt(i,mat));o.castShadow=o.receiveShadow=true;scene.add(o)}
 let hemi=new T.HemisphereLight('#fff4dd','#af916e',2.0);scene.add(hemi);
 let sun=new T.DirectionalLight('#ffebc6',2.45);sun.position.set(-5,12,7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-11,right:11,top:9,bottom:-9,near:.5,far:38});sun.shadow.normalBias=.015;sun.shadow.bias=-.00015;scene.add(sun,sun.target);
 return function update(t){let s=actionAt(t);
 loose.position.x=ax-.39+.84*s.page;loose.position.z=az+.19-.09*Math.sin(s.page*PI);loose.rotation.y=-.16+s.page*.34;
 figures.forEach(({arm,face},i)=>{arm.rotation.z=face*(.06+.23*Math.sin(PI*s.hand))+(i===1?.035:0);arm.position.z=.075+.065*Math.sin(PI*s.hand)});
 cards.forEach((c,i)=>{c.rotation.x=-PI/2+s.cards[i]*PI*.49;c.visible=t>=16.8&&t<29.7});
 notice.visible=t>=29.7&&t<35.99;notice.rotation.x=-PI*(1-s.notice)*.52;folder.visible=t>=29.7;folder.position.y=.035+s.folder*.025;sun.color.set(s.late>.5?'#f4e7d3':'#ffebc6');
 }
}
