// Animated book sculptures. Dimensions and movement are in page space.
import * as T from '../vendor/three.module.min.js';
import {material} from '../src/workshop.js';
const PI=Math.PI, TAU=PI*2;
const ease=(q,a,b)=>{const k=T.MathUtils.clamp((q-a)/(b-a),0,1);return k*k*(3-2*k)};
const cube=new T.BoxGeometry(), sphere=new T.SphereGeometry(1,20,12), disk=new T.CylinderGeometry(1,1,1,40);
const ink=material('#203d3a','cloth'),leather=material('#784232','cloth'),paper=material('#ffe7ba'),brass=material('#c79858','metal',{metalness:.34,roughness:.36}),oxide=material('#ae4930'),slate=material('#233733'),felt=material('#42645b','cloth'),dark=material('#292c27'),mint=material('#a4c7ac'),amber=material('#e8ac5d');
function group(p,name,x=0,y=0,z=0){const g=new T.Group();g.name=name;g.position.set(x,y,z);p.add(g);return g}
function mesh(p,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
function scaled(p,g,m,x,y,z,w,h,d){const o=mesh(p,g,m,x,y,z);o.scale.set(w,h,d);return o}
const box=(p,m,...v)=>scaled(p,cube,m,...v),ball=(p,m,...v)=>scaled(p,sphere,m,...v),cyl=(p,m,x,y,z,r,h)=>scaled(p,disk,m,x,y,z,r,h,r);
function ring(p,m,x,y,z,r,th=.018){return mesh(p,new T.TorusGeometry(r,th,8,56),m,x,y,z)}
function shape(p,coords,mat,depth=.03){const s=new T.Shape();coords.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return mesh(p,new T.ExtrudeGeometry(s,{depth,bevelEnabled:false}),mat)}
function inscribe(p,text,x,y,z,w,h,bg='#314b43',fg='#ffedc9'){
 const c=document.createElement('canvas');c.width=1024;c.height=Math.max(64,Math.round(1024*h/w));const g=c.getContext('2d');
 g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.strokeStyle=fg;g.lineWidth=2;g.strokeRect(8,7,c.width-16,c.height-14);
 g.fillStyle=fg;g.font='bold '+Math.round(c.height*.57)+'px sans-serif';g.textBaseline='middle';g.textAlign='center';g.fillText(text,c.width/2,c.height*.52,c.width*.92);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const o=mesh(p,new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.87}),x,y,z);o.castShadow=false;return o
}
function line(p,m,pts,r){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),32,r,7,false),m)}
function plane(p,size){ // origami glider, with a raised central crease
 const g=group(p,'Folded glider');const a=[0,.07,.28],b=[0,.015,-.22],l=[-.28,0,-.19],r=[.28,0,-.19],m=[0,.085,-.13];
 for(const [pts,mat] of [[[a,m,l],paper],[[l,m,b],brass],[[a,r,m],paper],[[m,r,b],amber]]){
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));geo.computeVertexNormals();const o=mesh(g,geo,mat.clone());o.material.side=T.DoubleSide}
 g.scale.setScalar(size);return g
}
export function fieldStudy(p){
 const tray=group(p,'Illustrated field test');box(tray,ink,0,.048,0,3.6,.096,1.36);box(tray,paper,0,.115,0,3.54,.05,1.31);
 // Stepped cut edges cast shadows onto the page. The dotted arc is an illustrator's gesture.
 // Scalloped upper corners and exposed lamination separate ink from the distant façades.
 const leaf=[[-1.77,0],[-1.77,1.56],[-1.66,1.70],[-1.47,1.77],[-1.06,1.83],[-.58,1.94],[.04,2.01],[.81,2.02],[1.47,1.93],[1.70,1.83],[1.77,1.66],[1.77,0]];
 shape(tray,leaf,brass,.028).position.set(.012,.14,-.66);
 shape(tray,leaf,paper,.032).position.set(0,.14,-.62);
 for(let j=0;j<5;j++){const points=Array.from({length:26},(_,n)=>{const x=-1.7+n*3.4/25;return [x,.44+j*.058+.10*Math.sin(x*2.65+j*.15)+.032*Math.sin(x*7+j*.5),-.58]});line(tray,brass,points,.006)}
 for(let j=0;j<3;j++){const ridge=[[-1.73,0]];for(let n=0;n<=35;n++){const x=-1.73+n*3.46/35;ridge.push([x,.16+(2-j)*.10+.08*Math.sin(x*3+j)+.045*Math.sin(x*8.4-j)])}
 ridge.push([1.73,0]);shape(tray,ridge,[brass,leather,oxide][j],.065).position.set(0,.14,-.59+.22*j)}
 inscribe(tray,'FIELD TEST   /   ILLUSTRATION',0,.085,.684,1.74,.16);
 const rocket=group(tray,'Scene 02 • paper rocket in profile');
 shape(rocket,[[-.045,-.16],[-.085,-.20],[-.08,-.115],[-.05,-.065],[-.05,.093],[0,.235],[.05,.093],[.05,-.065],[.08,-.115],[.085,-.20],[.045,-.16]],oxide,.045);
 shape(rocket,[[0,-.15],[.044,-.15],[.047,.089],[0,.232]],leather,.008).position.z=.046;
 box(rocket,paper,0,.068,.049,.091,.024,.010);
 const curve=new T.CubicBezierCurve3(new T.Vector3(-1.41,.23,.21),new T.Vector3(-1.17,1.48,.15),new T.Vector3(-.02,1.95,.07),new T.Vector3(1.19,1.55,-.01));
 const dots=new T.InstancedMesh(sphere,ink,30),o=new T.Object3D();for(let j=0;j<30;j++){o.position.copy(curve.getPointAt(j/30));o.scale.setScalar(.023);o.updateMatrix();dots.setMatrixAt(j,o.matrix)}dots.computeBoundingSphere();tray.add(dots);
 return q=>{tray.visible=q>=4.35;const s=ease(q,4.72,8.52),v=curve.getTangentAt(s);rocket.scale.setScalar(1.36);rocket.position.copy(curve.getPointAt(s));rocket.rotation.z=-Math.atan2(v.x,v.y);dots.count=Math.floor(30*s);tray.rotation.y=-.10+.13*s}
}
function instruments(p){
 const stands=[-1.13,0,1.13].map((x,i)=>{const g=group(p,['Flight mobile','Software reader','Result comparator'][i],x,.32,.04);cyl(g,brass,0,.030,0,.435,.055);cyl(g,ink,0,.091,0,.413,.078);cyl(g,felt,0,.143,0,.352,.029);return g});
 const [a,b,c]=stands;
 // Small armillary with an orbiting folded glider.
 const yoke=group(a,'Armillary',0,.64,0);cyl(a,brass,0,.256,0,.054,.21);
 const hoop=ring(yoke,brass,0,0,0,.38,.024);hoop.rotation.z=.22;ring(yoke,mint,0,0,0,.32,.014).rotation.y=1.05;ring(yoke,brass,0,0,0,.305,.009).rotation.x=1.15;
 const arm=group(yoke,'Suspension arm');const glider=plane(arm,.92);glider.position.set(.23,0,.02);glider.rotation.y=PI/2;box(arm,brass,.11,-.013,0,.24,.016,.016);
 // Punch-card reader. Two rollers draw a perforated strip beneath optical windows.
 box(b,slate,0,.34,0,.74,.35,.48);box(b,brass,0,.50,.005,.76,.035,.505);
 const rollers=[-.24,.24].map(x=>{const g=group(b,'Feed roller',x,.54,0);const ax=cyl(g,ink,0,0,0,.069,.41);ax.rotation.x=PI/2;box(g,brass,0,.066,0,.022,.012,.38);return g});
 const sheet=group(b,'Punched test strip',0,.595,0);box(sheet,paper,0,0,0,.87,.018,.21);for(let i=0;i<14;i++)for(let j=0;j<2;j++)if((i*3+j)%5>0)box(sheet,dark,-.40+i*.061,.012,-.050+j*.095,.026,.007,.029);
 const arch=group(b,'Reader gate');for(const z of [-.19,.19])box(arch,brass,0,.64,z,.045,.23,.045);box(arch,mint,0,.75,0,.055,.045,.42);
 const lamps=[-.21,0,.21].map(x=>ball(b,amber,x,.37,.25,.032,.032,.019));
 // Two independent embossed traces are drawn past a shared viewing cursor.
 const tracks=[];for(let j=0;j<2;j++){const g=group(c,'Result ribbon '+(j?'B':'A'),0,.35+j*.26,.01);box(g,slate,0,0,0,.87,.21,.12);
 const pts=Array.from({length:17},(_,i)=>[-.38+i*.0475,.049*Math.sin(i*.8+j*.6)+.012*Math.cos(i*1.8),.074]);line(g,j?amber:mint,pts,.012);
 tracks.push(g)}for(let x of [-.33,.33])box(c,brass,x,.41,-.095,.031,.49,.035);
 const cursor=group(c,'Comparison cursor',0,.49,.12);box(cursor,brass,0,0,0,.020,.55,.018);for(let y of [-.27,.27])box(cursor,brass,0,y,0,.095,.025,.029);
 return (time,opening,shot)=>{stands.forEach((s,i)=>{const u=ease(opening,1.9+i*.19,4.5+i*.15);s.scale.set(1,.13+.87*u,1);s.position.y=.32+.12*u});
 const t=shot?time:0;arm.rotation.y=.45+2.55*ease(t,.0,3.05);yoke.rotation.y=.25+.65*ease(t,.12,2.77);
 const read=ease(t,3.02,5.83);sheet.position.x=-.14+.28*read;rollers.forEach(v=>v.rotation.z=-read*5.8);
 lamps.forEach((l,i)=>l.material=read>(i+.5)/3?mint:amber);
 const compare=ease(t,5.98,8.13);cursor.position.x=-.31+.62*compare;tracks.forEach((v,i)=>v.position.x=(i?1:-1)*.074*(1-compare))}
}
export function caseStudy(p,shot){
 const shell=group(p,'Offline simulation toolkit');box(shell,leather,0,.15,.02,3.52,.25,1.64);box(shell,ink,0,.28,.02,3.50,.07,1.62);
 for(let side of [-1,1]){box(shell,leather,side*1.72,.36,.02,.09,.24,1.64);box(shell,brass,side*1.72,.487,.02,.094,.022,1.65);box(shell,leather,0,.36,.02+side*.77,3.45,.24,.095);box(shell,brass,0,.487,.02+side*.77,3.45,.022,.10)}
 const lid=group(shell,'Hinged lid',0,.503,-.79);box(lid,leather,0,.82,0,3.54,1.64,.12);box(lid,felt,0,.82,.066,3.37,1.49,.045);
 const outer=group(lid,'Exterior lettering',0,.82,-.064);outer.rotation.x=PI;inscribe(outer,'OFFLINE SIMULATION TOOLKIT',0,0,0,2.98,.42,'#663d30');
 inscribe(lid,'OFFLINE SIMULATION TOOLKIT',0,1.24,.093,3.04,.32);
 for(let j=0;j<3;j++){box(lid,ink,-1.12+j*1.12,.61,.092,.93,.56,.032);for(let k=0;k<3;k++)box(lid,brass,-1.44+j*1.12+k*.18,.60,.13,.023,.32-k*.052,.027)}
 for(const x of [-1.5,1.5]){const peg=cyl(shell,brass,x,.50,-.79,.058,.32);peg.rotation.z=PI/2}
 const clasps=[-1.32,1.32].map(x=>{const g=group(shell,'Brass catch',x,.31,.86);box(g,brass,0,.082,0,.19,.20,.044);box(g,dark,0,.086,.027,.10,.055,.013);return g});
 line(shell,dark,[[-.40,.31,.854],[-.36,.28,.99],[0,.23,1.015],[.36,.28,.99],[.40,.31,.854]],.034);
 const run=instruments(shell);
 return q=>{const a=shot?6.2:q;clasps.forEach((g,i)=>g.rotation.x=1.88*ease(a,.42+i*.16,1.0+i*.16));lid.rotation.x=PI/2-1.69*ease(a,1.02,3.38);run(q,a,shot)}
}
// Hand-cut uppercase display letters. Closed counters in D and O are genuine holes.
const glyphs={
 N:[[[0,0],[0,1],[.16,1],[.59,.31],[.59,1],[.75,1],[.75,0],[.59,0],[.16,.69],[.16,0]]],
 O:[[[.14,0],[0,.14],[0,.86],[.14,1],[.60,1],[.74,.86],[.74,.14],[.60,0]],[[.22,.16],[.52,.16],[.58,.22],[.58,.78],[.52,.84],[.22,.84],[.16,.78],[.16,.22]]],
 E:[[[0,0],[0,1],[.63,1],[.63,.84],[.16,.84],[.16,.59],[.56,.59],[.56,.44],[.16,.44],[.16,.16],[.65,.16],[.65,0]]],
 V:[[[0,1],[.17,1],[.39,.25],[.61,1],[.78,1],[.47,0],[.31,0]]],
 I:[[[0,0],[0,.14],[.12,.14],[.12,.86],[0,.86],[0,1],[.40,1],[.40,.86],[.28,.86],[.28,.14],[.40,.14],[.40,0]]],
 D:[[[0,0],[0,1],[.48,1],[.73,.80],[.73,.20],[.48,0]],[[.16,.16],[.43,.16],[.57,.27],[.57,.73],[.43,.84],[.16,.84]]],
 C:[[[.15,0],[0,.15],[0,.85],[.15,1],[.59,1],[.72,.87],[.61,.76],[.52,.84],[.22,.84],[.16,.78],[.16,.22],[.22,.16],[.52,.16],[.61,.24],[.72,.13],[.59,0]]]
};
export function closingType(p){
 p.position.set(0,.035,4.16);const title=group(p,'No evidence • relief lettering');let x=0;
 for(const ch of 'NO EVIDENCE'){if(ch===' '){x+=.53;continue}const [outer,...holes]=glyphs[ch];
 const outline=(path,points)=>{points.forEach(([a,b],i)=>i?path.lineTo(a,b):path.moveTo(a,b));path.closePath();return path};
 const s=outline(new T.Shape(),outer);s.holes=holes.map(h=>outline(new T.Path(),h));
 const o=mesh(title,new T.ExtrudeGeometry(s,{depth:.115,bevelEnabled:true,bevelSize:.013,bevelThickness:.013,bevelSegments:2}),[ink,brass],x,0,0);
 o.name=ch;x+=Math.max(...outer.map(v=>v[0]))+.10}
 title.position.set(-x/2,.18,0);
 const plinth=group(p,'Letterpress baseline');box(plinth,ink,0,.08,.035,x+.35,.16,.31);
 inscribe(plinth,'OF A DEPLOYED WORKING WEAPON',0,.095,.199,x*.69,.20,'#283e36');
 return q=>{const k=ease(q,2.79,3.28);title.visible=plinth.visible=q>=2.79;title.rotation.x=-1.42*(1-k);title.position.y=.18+.045*Math.sin(k*PI)}
}
export function cameraFor(id,q){
 const lerp=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
 function shot(a,b,eye,eye2,aim,aim2,f0,f1){let k=ease(q,a,b);return [lerp(eye,eye2,k),lerp(aim,aim2,k),f0+(f1-f0)*k]}
 if(id==='field'){
 if(q<2.22)return shot(0,2.22,[-3.80,1.27,-1.06],[-3.88,1.24,-.78],[-3.88,.93,1],[-3.89,.92,1],44,43);
 if(q<4.35)return shot(2.22,4.35,[-5.16,1.22,2.56],[-4.99,1.075,2.43],[-4.49,.85,2.02],[-4.49,.85,2.02],31,31);
 return shot(4.35,8.88,[1.32,1.13,5.77],[3.24,1.77,6.68],[1.88,.69,2.81],[2.76,1.02,2.76],40,37)}
 if(id==='archive')return shot(.66,5.95,[3.2,3.76,4.40],[3.06,2.45,6.42],[2.7,.32,2.77],[2.70,.94,2.70],48,48);
 if(id==='toolkit'){
 if(q<3.05)return shot(0,2.98,[3.06,2.45,6.42],[1.89,1.58,4.25],[2.70,.94,2.70],[1.57,1.08,2.80],48,36);
 if(q<5.95)return shot(3.05,5.87,[2.37,1.68,4.23],[2.92,1.58,4.23],[2.69,1.05,2.79],[2.70,1.01,2.79],35,35);
 return shot(5.95,9.17,[4.37,1.62,4.20],[4.12,1.34,4.25],[3.85,.99,2.84],[3.85,.99,2.84],36,36)}
 if(id==='end'){
 if(q<.81)return shot(0,.81,[-3.17,1.28,-1.43],[-3.8,1.26,-1.23],[-3.88,.96,1],[-3.88,.93,1],42,42);
 if(q<1.48)return shot(.81,1.48,[3.45,1.61,5.6],[2.72,1.59,5.55],[2.83,.99,1.12],[2.86,1,1.12],40,40);
 if(q<2.13)return shot(1.48,2.13,[2.40,2.66,5.46],[2.84,2.57,5.4],[2.7,.99,2.74],[2.7,.99,2.74],47,47);
 if(q<2.79)return shot(2.13,2.79,[.78,1.02,.95],[1.53,1.15,.83],[-.33,1,-1.63],[1.06,1.1,-2.04],53,54);
 return shot(2.79,5.88,[.62,2.06,11.50],[.35,6.90,15.4],[0,.89,3.91],[0,.76,1.0],36,37)}
}
