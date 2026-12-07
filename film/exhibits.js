// Miniature book arts. Every mechanism in this file moves paper, light or a camera.
import * as T from '../vendor/three.module.min.js';
import {material} from '../src/workshop.js';
const pi=Math.PI, tau=2*pi, clamp=x=>Math.max(0,Math.min(1,x)), E=x=>(x=clamp(x),x*x*(3-2*x)),slide=(t,a,b)=>E((t-a)/(b-a));
const V=(x,y,z)=>new T.Vector3(x,y,z);
let seed=61593;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const boxG=new T.BoxGeometry(),ballG=new T.SphereGeometry(1,20,16);
function group(p,x=0,y=0,z=0){const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
function mesh(p,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
function box(p,m,x,y,z,w,h,d){let o=mesh(p,boxG,m,x,y,z);o.scale.set(w,h,d);return o}
function oval(p,m,x,y,z,w,h,d){let o=mesh(p,ballG,m,x,y,z);o.scale.set(w,h,d);return o}
function tube(p,m,pts,r=.014){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),Math.max(10,pts.length*4),r,7,false),m)}
function ring(p,m,x,y,z,rad,th){return mesh(p,new T.TorusGeometry(rad,th,9,64),m,x,y,z)}
const wood=material('#865839','wood'),cloth=material('#395c55','cloth'),ox=material('#9f4c37','cloth'),pages=material('#ead8b5'),char=material('#373b31'),brass=material('#d3a774','metal',{metalness:.48,roughness:.4}),ivory=material('#eedec2'),ink=material('#394a40'),red=material('#993f31'),sage=material('#84a096');
function print(p,w,h,draw,x=0,y=0,z=.024,bg='#e8dbc0'){
 const can=document.createElement('canvas');can.width=800;can.height=Math.max(200,Math.round(800*h/w));
 const c=can.getContext('2d'),H=can.height;c.fillStyle=bg;c.fillRect(0,0,800,H);
 for(let k=0;k<800*H/45;k++){c.fillStyle=k%3?'rgba(71,50,32,.075)':'rgba(255,252,230,.21)';c.fillRect(rand()*800,rand()*H,1+rand()*4,1)}
 c.scale(800,H);draw(c);const tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const o=mesh(p,new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex,roughness:.95,side:T.DoubleSide}),x,y,z);o.castShadow=false;return o
}
function txt(c,str,x,y,size=0.09,col='#333e32',serif=false){c.save();c.fillStyle=col;c.translate(x,y);c.scale(.001,.001);c.font=(serif?'':'bold ')+(size*1000)+'px '+(serif?'Georgia,serif':'Arial,sans-serif');c.fillText(str,0,0,915);c.restore()}
function rule(c,y,col='#9b8666'){c.fillStyle=col;c.fillRect(.045,y,.91,.005)}
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function path(c,pts,col,w=.008,fill=false){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(fill){c.closePath();c.fillStyle=col;c.fill()}else{c.lineWidth=w;c.strokeStyle=col;c.stroke()}}
function panel(p,m,x,y,z,w,h,d=.04){return box(p,m,x,y,z,w,h,d)}
function lightDust(p){let g=new T.BufferGeometry(),a=new Float32Array(110*3),base=[];
 for(let i=0;i<a.length/3;i++)base.push([rand()*12-6,rand()*3.2+.1,rand()*5,rand()*tau]);
 g.setAttribute('position',new T.BufferAttribute(a,3));let m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{px:{value:1.4}},vertexShader:'uniform float px;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(px*4.0/-mv.z,1.15,3.5);}',fragmentShader:'void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(1.,.87,.62,.42*(1.-smoothstep(.18,1.,d)));}'});let pts=new T.Points(g,m);pts.frustumCulled=false;p.add(pts);return t=>{base.forEach(([x,y,z,k],i)=>{a[i*3]=x+.18*Math.sin(.38*t+k);a[i*3+1]=y+.16*Math.sin(.49*t+k);a[i*3+2]=z+.12*Math.cos(.32*t+k)});g.attributes.position.needsUpdate=true}}
export function buildExhibits(scene){
 seed=61593;const dust=lightDust(scene),pieces=new Map(),anchor=[2.7,.08,2.75];
 function stage(id,fn){let p=group(scene,...anchor);p.name='Film exhibit / '+id;p.visible=false;
 const tick=fn(p)||(()=>{});pieces.set(id,{p,tick});}
 // Claude Code. A bookbinder's interpretation of a laptop, down to raised keycaps.
 stage('software',p=>{
 const lid=group(p,0,.20,0);panel(lid,char,0,.83,0,2.8,1.65,.095);
 print(lid,2.62,1.45,c=>{txt(c,'SESSION LOG     /     CLAUDE CODE',.055,.14,.06,'#f3c390');rule(c,.20,'#8d9d85');
 ['Writing','Research','Review'].forEach((v,i)=>{txt(c,'0'+(i+1),.06,.39+i*.235,.063,'#e4b480');txt(c,v,.17,.40+i*.235,.125,'#f6ebcf',true);rect(c,.57,.357+i*.235,.32,.02,'#62786a')})},0,.82,.051,'#233c35');
 const bars=[0,1,2].map(i=>box(lid,sage,.44,1.03-i*.34,.063,.66,.031,.011));
 box(p,ink,0,.12,.38,2.82,.13,1.03);for(let j=0;j<4;j++)for(let i=0;i<13;i++)box(p,ivory,-1.12+i*.185,.202,.16+j*.135,.143,.035,.085);
 return q=>{lid.rotation.x=-.20-.75*(1-slide(q,0,1.4));bars.forEach((b,i)=>{b.scale.x=.04+.39*slide(q,.5+i*.95,2.7+i*.95);b.position.x=.48+b.scale.x/2})}
 });
 // Two separate leaves pivot on a binding, exchanging a simulation print for a field record.
 stage('field',p=>{
 let left=group(p,-.76,0,0),right=group(p,.77,0,-.025);
 for(let [i,g] of [left,right].entries()){
 panel(g,i?wood:cloth,0,.87,0,1.49,1.69);print(g,1.39,1.59,c=>{txt(c,i?'PLATE B   /   FIELD RECORD':'PLATE A   /   DESK RECORD',.06,.10,.05);rule(c,.14);
 txt(c,i?'Field test':'Simulation',.055,.30,.133,'#3c4536',true);
 if(!i){for(let k=0;k<6;k++){rect(c,.08,.40+k*.057,.82,.005,'#b4aa8e');for(let j=0;j<9;j++)rect(c,.09+j*.097,.39,.003,.31,'#c9bca3')}
 path(c,[[.08,.62],[.27,.62],[.27,.50],[.48,.50],[.48,.58],[.71,.58],[.71,.46],[.91,.46]],'#506a5c',.013)}
 else{for(let k=0;k<3;k++){let pts=[[.06,.78]];for(let j=0;j<=27;j++){let x=.06+j*.032;pts.push([x,.50+.077*k+.045*Math.sin(j*.61+k*2)+.014*Math.cos(j*2.4)])}pts.push([.925,.78]);path(c,pts,['#bda789','#a28c70','#7e775d'][k],0,true)}}
 rule(c,.82);txt(c,i?'ONE REPORTED TEST':'SOFTWARE UNDER REVIEW',.06,.91,.052)},0,.87,.026)}
 for(let j=0;j<6;j++)ring(p,brass,0,.23+j*.235,.038,.050,.010);
 return q=>{left.rotation.y=-.28+.14*slide(q,0,2.8);right.rotation.y=-1.50+1.47*slide(q,3.7,5.3)}
 });
 // An embossed pocket watch sits beside a folded return slip.
 stage('return',p=>{
 let clock=group(p,-.73,.88,.06);const body=mesh(clock,new T.CylinderGeometry(.72,.72,.15,64),brass);body.rotation.x=pi/2;
 ring(clock,wood,0,0,.102,.64,.033);ring(clock,brass,0,.82,0,.10,.023);
 let face=print(clock,1.25,1.25,c=>{c.fillStyle='#f2e2bf';c.beginPath();c.arc(.5,.5,.49,0,tau);c.fill();for(let i=0;i<60;i++){let a=i*tau/60;let l=i%5?.015:.066;path(c,[[.5+.45*Math.sin(a),.5-.45*Math.cos(a)],[.5+(.45-l)*Math.sin(a),.5-(.45-l)*Math.cos(a)]],'#534b3b',i%5?.004:.012)}txt(c,'WITHIN HOURS',.285,.72,.067)},0,0,.098);
 const map=face.material.map;face.geometry.dispose();face.geometry=new T.CircleGeometry(.619,64);face.material.map=map;
 let hands=[.31,.46].map((len,i)=>{let g=group(clock,0,0,.123+i*.009);box(g,i?red:ink,0,len/2,0,i?.016:.031,len,.012);return g});oval(clock,brass,0,0,.15,.046,.046,.02);
 let slip=group(p,.83,.68,0);slip.rotation.z=-.04;panel(slip,pages,0,0,0,1.39,1.14);
 print(slip,1.35,1.10,c=>{txt(c,'FIELD NOTE   /   05',.07,.13,.057);rule(c,.20);txt(c,'Apparent',.07,.40,.145,'#824834',true);txt(c,'failure',.07,.56,.145,'#824834',true);rule(c,.67);txt(c,'RETURN TO CLAUDE',.07,.84,.065)},0,0,.024);
 return q=>{let k=slide(q,.5,4.8);hands[0].rotation.z=.9-1.2*k;hands[1].rotation.z=-.32-5.9*k;slip.position.x=.83+.87*(1-slide(q,2.2,4.6))}
 });
 // Small letterpress, inked tickets and a single loose request moving past the platen.
 stage('safety',p=>{
 box(p,wood,-.4,.12,.16,1.68,.20,1.02);for(let i of [-1,1])box(p,ink,-.4+i*.66,.83,-.12,.105,1.39,.13);
 box(p,cloth,-.4,1.54,-.1,1.63,.16,.27);
 let head=group(p,-.4,0,.15);box(head,brass,0,1.02,0,.115,.84,.115);box(head,char,0,.67,0,1.04,.22,.65);
 let wheel=group(p,-.4,1.79,-.08);ring(wheel,brass,0,0,0,.23,.032);for(let i=0;i<3;i++)box(wheel,brass,0,0,0,.43,.018,.018).rotation.z=i*pi/3;
 const receipt=(title,colour)=>{let g=group(p);box(g,pages,0,0,0,1.05,.61,.022);print(g,1.03,.59,c=>{txt(c,'REQUEST SLIP',.07,.20,.079);rule(c,.31);txt(c,title,.065,.68,.2,colour,true);[0,1,2,3,4,5,6,7,8,9].forEach(j=>rect(c,.07+j*.042,.79,.018+(j%2)*.009,.08,'#776c5b'))},0,0,.014);return g};
 let stack=[0,1,2].map(()=>receipt('Blocked','#873f31')),loose=receipt('Passed','#365846');stack.forEach((s,i)=>{s.rotation.z=.035*i;s.position.set(-.38+.046*i,.34+.07*i,.62+.02*i)});loose.rotation.z=-.09;
 return q=>{let k=slide(q,3.42,5.10);head.position.y=-.21*(.5-.5*Math.cos(Math.min(1,q/3.65)*tau*3));wheel.rotation.z=.7*Math.sin(q*3);loose.position.set(-.35+1.57*k,.35+.22*k,.19+.46*k);loose.visible=q>3.42;stack.forEach((s,i)=>s.visible=q>.45+i*.73)}
 });
 // Loupe, account card and folded correspondence share a single mount.
 stage('response',p=>{
 let slip=group(p,-.84,.80,0);panel(slip,pages,0,0,0,1.22,1.39);
 print(slip,1.18,1.35,c=>{txt(c,'ACTIVITY LOG',.06,.12,.07);rule(c,.18);for(let i=0;i<6;i++){rect(c,.08,.24+i*.099,.08,.013,'#a34f34');rect(c,.21,.239+i*.099,.55-(i%3)*.09,.015,'#787c69')}},0,0,.023);
 let lens=group(p,-1,.85,.15);ring(lens,brass,0,0,0,.285,.041);tube(lens,wood,[[.18,-.20,0],[.30,-.34,0],[.46,-.54,0]],.042);
 let badge=group(p,-.81,.69,.21);badge.rotation.z=.12;panel(badge,ox,0,0,0,1.11,.34);print(badge,1.04,.29,c=>txt(c,'ACCESS REVOKED',.04,.70,.38,'#fff0d4'),0,0,.023,'#874632');
 const envelopes=[0,1].map(i=>{let g=group(p);panel(g,pages,0,0,0,1.12,.72);
 print(g,1.10,.70,c=>{path(c,[[0,1],[.45,.36],[.54,.36],[1,1]],'#ac9672');path(c,[[0,0],[.50,.60],[1,0]],'#8b755d',.015);txt(c,i?'PRIVATE SECTOR':'PUBLIC SECTOR',.07,.89,.081)},0,0,.023,i?'#e4d4af':'#ebdfbf');oval(g,red,0,-.014,.044,.073,.069,.022);return g});
 return q=>{lens.position.x=-1.04+.48*slide(q,0,2.4);lens.position.y=.98-.29*slide(q,0,2.4);lens.visible=q<3.15;badge.visible=q>=2.7;badge.position.z=.22+.56*(1-slide(q,2.7,3.35));envelopes.forEach((o,i)=>{let k=slide(q,4.8+i*.65,6.4+i*.65);o.visible=k>0;o.position.set(.34+.59*i+.42*k,.73+(i?.22:-.22)*k,.04+.09*i);o.rotation.z=(i?.07:-.075)*k;o.scale.setScalar(.40+.60*k)})}
 });
 // Cloth-bound archive case with a real hinged lid, turned brass catches and lining.
 function archive(p){
 box(p,cloth,0,.23,.13,3.0,.42,.98);box(p,brass,0,.44,.13,3.01,.032,.98);
 for(let s of [-1,1]){box(p,brass,s*1.26,.28,.636,.20,.14,.028);box(p,wood,s*1.26,.28,.657,.08,.06,.022)}
 let lid=group(p,0,.45,-.35);box(lid,cloth,0,.53,0,3.01,1.05,.105);
 print(lid,2.87,.93,c=>{rule(c,.16);txt(c,'STANDALONE ARCHIVE',.06,.42,.19,'#d1bb90',true);txt(c,'OFFLINE     /     LOCAL COPY',.063,.75,.090,'#e1cda8');rule(c,.87)},0,.53,.056,'#344d43');
 const plug=group(p,1.9,.23,.28);tube(plug,char,[[.05,0,0],[.29,.06,0],[.41,-.11,.15],[.60,-.16,.28]],.035);box(plug,char,-.035,0,0,.17,.12,.13);box(plug,brass,-.14,0,0,.09,.075,.085);
 // A removable media cartridge stays in its recess when the case is opened.
 box(p,char,-.24,.465,.17,1.42,.08,.64);box(p,sage,-.24,.514,.17,1.18,.024,.40);
 for(let j=0;j<6;j++)box(p,brass,.16+j*.059,.512,.21,.025,.018,.31);
 return {lid,plug}
 }
 stage('archive',p=>{let {lid,plug}=archive(p);return q=>{lid.rotation.x=1.52-1.59*slide(q,.58,3.55);plug.position.x=1.62+.30*slide(q,1.1,2.35)}});
 stage('toolkit',p=>{let {lid}=archive(p);lid.rotation.x=-.12;
 const tiles=['Model flights','Test software','Compare results'].map((title,i)=>{
 let leaf=group(p,-1.08+i*1.08,.45,.34);panel(leaf,pages,0,.62,0,1.03,1.24);
 print(leaf,.99,1.20,c=>{txt(c,'0'+(i+1)+'   /   TOOL',.07,.11,.057);rule(c,.16);
 if(!i){for(let j=0;j<4;j++)path(c,Array.from({length:27},(_,k)=>{let a=k*tau/26;return [.50+(.34-j*.065)*Math.cos(a),.45+(.14+j*.014)*Math.sin(a)+.058*Math.cos(a)]}),'#748477',.009)}
 else if(i===1){for(let j=0;j<3;j++){rect(c,.17,.27+j*.13,.10,.07,'#738e78');path(c,[[.18,.30+j*.13],[.205,.325+j*.13],[.25,.27+j*.13]],'#eee5cd',.01);rect(c,.37,.29+j*.13,.4-j*.045,.021,'#686e5c')}}
 else{for(let j=0;j<4;j++){rect(c,.14,.28+j*.082,.31+j*.08,.024,'#8b7056');rect(c,.14,.308+j*.082,.45+j*.031,.017,'#647967')}}
 rule(c,.72);txt(c,title,.055,.87,.115,'#343b31',true)},0,.62,.023);return leaf});
 return q=>tiles.forEach((o,i)=>{let k=slide(q,.12+i*2.75,1.57+i*2.75);o.rotation.x=-1.50+1.46*k;o.position.z=.40+.045*i;o.visible=k>0})});
 stage('end',p=>{let folio=group(p,0,.08,0);for(let i=0;i<5;i++)panel(folio,i===0?cloth:pages,.012*i,.85,.008*i,3.25,1.62);
 print(folio,3.18,1.55,c=>{txt(c,'ANTHROPIC     /     SEPTEMBER 2026',.065,.16,.056,'#854a35');rule(c,.23);txt(c,'No evidence of',.06,.48,.17,'#344438',true);txt(c,'operational deployment.',.06,.69,.15,'#344438',true);rule(c,.79);txt(c,'END OF CASE NOTE      •      GTG-87001',.065,.92,.049)},.046,.85,.065);
 return q=>{folio.rotation.x=-.16+.13*slide(q,0,2.1)}});
 return (id,q,t)=>{dust(t);pieces.forEach(({p,tick},k)=>{p.visible=k===id;if(p.visible)tick(q)})}
}
