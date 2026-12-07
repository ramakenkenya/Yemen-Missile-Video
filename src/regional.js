import * as T from '../vendor/three.module.min.js';
import {material} from './workshop.js';
// Small physical inserts live on exposed page margins. All specimen forms are illustrative.
export function regional(sc,{box,orb,beam,part,gLeaf,group,surface,sheet,paper,line}){
 const V=(...a)=>new T.Vector3(...a),pi=Math.PI;let seed=290119;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const crag=new T.IcosahedronGeometry(1,1),verts=crag.attributes.position;
 for(let i=0;i<verts.count;i++){let x=verts.getX(i),y=verts.getY(i),z=verts.getZ(i),f=.98+.13*Math.sin(11*x+1.3)*Math.cos(7*z-4*y);verts.setXYZ(i,x*f,y*f,z*f)}crag.computeVertexNormals();
 const stone=(...args)=>part(crag,...args);
 const cone=new T.ConeGeometry(1,1,7),leaf=(c,x,y,z,a,b,l,rx,ry,rz)=>part(gLeaf,c,x,y,z,a,b,l,rx,ry,rz);
 function strip(name,rows,color){let pos=[],idx=[],uv=[];for(let i=0;i<rows.length;i++){pos.push(...rows[i][0],...rows[i][1]);uv.push(i/8,0,i/8,1);let a=i*2;if(i)idx.push(a-2,a-1,a,a,a-1,a+1)}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();let m=new T.Mesh(geo,material(color,'earth',{side:T.DoubleSide}));m.name=name;m.receiveShadow=true;sc.add(m)}
 function plate(id,title,x,z,w,d){
 let g=group(id,x,0,z);for(let j=0;j<3;j++)box(['#594a37','#b4956e','#e3d3b1'][j],x,.035+j*.031,z,w-j*.012,.035,d-j*.012);
 let tex=surface(720,112,(p,W,H)=>{paper(p,W,H,'#e9d9b9');line(p,title,18,76,45,'#69422e')});sheet(tex,w-.1,.17,g,0,.108,d/2-.11,true)
 }
 // A shallow channel and two silt margins weaving in and out of orchard ground.
 const channel=x=>-.41+.24*Math.sin(x*1.23)+.10*Math.sin(x*2.41);
 for(let b=0;b<3;b++){let rows=[];for(let k=0;k<=90;k++){let x=-3.4+k*.103,z=channel(x),w=.18+.055*Math.cos(x*1.2);let y=.151+.012*Math.sin(x*.86);let offsets=[[-1.4,-.75],[-.75,.84],[.84,1.45]][b];rows.push(offsets.map(o=>[x,y+.013*Math.abs(o),z+o*w]))}strip('Wadi sediment '+b,rows,['#b59b76','#c7b698','#b6a282'][b])}
 for(let i=0;i<380;i++){let x=-3.35+rand()*9.1,z=channel(x)+(rand()-.5)*.38,r=.011+rand()**2*.044;orb(['#a38d72','#99826a','#d5c7aa','#756d60'][i%4],x,.168+r*.2,z,r*1.4,r*.37,r*.68,0,rand()*pi,0)}
 // Dark volcanic float on pale limestone, on a separate page specimen.
 let X=-6.0,Z=3.56;plate('Road geology inset','ROAD   /   HUTH – AL-HARF',X,Z,2.12,1.01);
 let rows=[];for(let i=0;i<42;i++){let x=X-.98+i*.0478,z=Z-.05+.12*Math.sin(i*.1);rows.push([[x,.113,z-.16],[x,.113,z+.16]])}strip('Pale road cutting',rows,'#e3d3aa');
 for(let i=0;i<102;i++){let a=(rand()-.5)*1.94,z=(rand()-.5)*.62-.08;let dark=i<18,r=dark?.054+rand()*.069:.014+rand()*.050;stone(dark?['#514a40','#63594a','#3d3e38'][i%3]:'#d3c8aa',X+a,.112+r*.34,Z+z,r*1.23,r*.70,r,rand(),rand()*3,rand())}
 // Branch pads of scale foliage on irregular, tapered mountain junipers.
 X=6.04;Z=3.23;plate('Mountain juniper inset','KET FAH   /   MOUNTAIN STUDY',X,Z,1.95,1.25);
 for(let i=0;i<84;i++){let x=(rand()-.5)*1.77,z=(rand()-.5)*.89-.035,r=.026+rand()*.072;stone(['#9d927a','#a29a83','#777a65'][i%3],X+x,.116+r*.28,Z+z,r*1.14,r*.58,r)}
 for(let [ox,oz,s] of [[-.32,-.08,1],[.36,-.19,.63],[.63,.13,.34]]){
 let cx=X+ox,cz=Z+oz,cy=.12,P=(x,y,z)=>V(cx+x*s,cy+y*s,cz+z*s);
 beam('#685a47',P(0,0,0),P(.025,.86,.018),s*.041);
 for(let j=0;j<31;j++){let f=j/31,a=j*2.4,r=(.36-.29*f)*(.82+.32*rand()),dx=Math.cos(a)*r,dz=Math.sin(a)*r,h=.15+f*.78;
 beam('#796c55',P(.018,h-.07,.01),P(dx,h+.085,dz),s*(.021-.011*f));
 for(let k=0;k<10;k++){let t=rand(),v=P(dx*t+(rand()-.5)*.09,h+.06+.09*t+.07*rand(),dz*t+(rand()-.5)*.09);orb(['#586f55','#475e4c','#68795c','#65745a'][k%4],v.x,v.y,v.z,s*.062,s*.048,s*.098,.33,a,.24)}}
 }
 // Contour terraces: actual earth shelves terminating in two irregular courses of stone.
 X=-1.32;Z=3.49;plate('Highland terrace inset','HIGHLANDS   /   CONTOUR STUDY',X,Z,2.42,1.32);
 const contour=(x,j)=>Z+.27-j*.19+.075*Math.sin(2.9*x+j*.32)+.028*Math.sin(7*x);
 for(let j=0;j<4;j++){let rows=[];for(let k=0;k<=40;k++){let x=-1.12+k*.056,z=contour(x,j);rows.push([[X+x,.16+j*.113,z],[X+x,.16+j*.113,z-.30]])}strip('Terrace tread '+j,rows,['#b39770','#a99c71','#a28e68','#9b9168'][j]);
 strip('Terrace face '+j,rows.map(pair=>{let [x,y,z]=pair[0];return [[x,y-.116,z],[x,y,z]]}),'#9c8867');
 for(let l=0;l<2;l++)for(let k=0;k<29;k++){let x=-1.10+k*.076+(l%2)*.028,r=.04+rand()*.014;stone(['#827a67','#a5977d','#968670'][k%3],X+x,.111+j*.113+l*.043,contour(x,j)+.009,r*(1.08+.38*rand()),r*(.50+.23*rand()),r*.76,rand()*.2,rand(),rand()*.24)}}
 // Magnified botanical specimen on a separate tab on the highland leaf.
 let px=-.87,pz=3.54,by=.29;stone('#a6a183',px,.229,pz,.19,.093,.15,0,.18,0);for(let j=0;j<12;j++){let a=j*2.4,r=.10;leaf('#99a17b',px+Math.sin(a)*r,by+.039,pz+Math.cos(a)*r,.048,.022,.134,-.18,a,.08)}
 beam('#889168',V(px,by,pz),V(px+.02,by+.68,pz),.012);
 for(let j=0;j<11;j++){let a=j*2.399,h=.27+j*.034,ex=px+.018+.075*Math.cos(a),ez=pz+.065*Math.sin(a);
 beam('#90986e',V(px+.012,by+h-.055,pz),V(ex,by+h,ez),.006);
 if(j<8){for(let k=0;k<5;k++){let u=k*pi*.4;orb('#e3bb55',ex+.020*Math.cos(u),by+h+.019*Math.sin(u),ez+.008,.018,.020,.008,0,0,u)}orb('#b9813e',ex,by+h,ez+.016,.01,.01,.006)}
 else orb('#aaa268',ex,by+h,ez,.012,.018,.011)}
 // Open court with a recessed entrance; the taller houses immediately behind it are in the original set.
 for(let [x,z,w,d,h] of [[2.95,-1.82,.66,.10,.47],[3.94,-1.82,.71,.10,.47],[2.64,-2.02,.10,.50,.50],[4.26,-2.00,.10,.46,.48]]){
 box('#b68863',x,h/2+.10,z,w,h,d);for(let j=0;j<3;j++)box('#ac7856',x,.18+j*.15,z,w+.01,.017,d+.01)}
 // Paired pale spines and subdivided leaf sprays on a branching canopy.
 X=6.06;Z=-.47;let P=(x,y,z)=>V(X+x,y,Z+z);
 let trunk=P(.07,.66,-.025);beam('#6b5745',P(-.08,.06,.05),trunk,.094);
 for(let j=0;j<13;j++){
 let a=j*2.4,r=.62+.55*rand(),h=.94+.23*rand(),fork=P(.46*r*Math.cos(a),.87,.46*r*Math.sin(a)),b=P(r*Math.cos(a),h,r*Math.sin(a));beam('#675743',trunk,fork,.044);beam('#79644c',fork,b,.029);
 for(let k=0;k<7;k++){let aa=a+(k-3)*.43,rr=.18+rand()*.27,tip=V(b.x+rr*Math.cos(aa),b.y+.12+rand()*.17,b.z+rr*Math.sin(aa));beam('#867353',b,tip,.012);
 for(let side of [-1,1]){part(cone,'#d4be98',tip.x+side*.02,tip.y+.025,tip.z,.008,.075,.008,0,aa,-side*.64);
 for(let n=0;n<4;n++){let ang=aa+side*(.34+n*.22),dl=.11+rand()*.055;
 let end=V(tip.x+Math.cos(ang)*dl,tip.y+.037,tip.z+Math.sin(ang)*dl);beam('#7b8057',tip,end,.003);
 for(let ii=1;ii<=5;ii++)for(let si of [-1,1]){let v=tip.clone().lerp(end,ii/6);leaf(['#758656','#657b4d','#899465'][ii%3],v.x+si*.014*Math.sin(ang),v.y,v.z-si*.014*Math.cos(ang),.009,.005,.028,.13,pi/2-ang+si*.7,.11)}}}}
 }
}
