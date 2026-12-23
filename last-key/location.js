import * as T from '../vendor/three.module.min.js';
import { material } from '../src/workshop.js';
import { footAt } from '../src/porters.js';
import { travel } from '../src/desert-wind.js';

export function seeded(seed) {
  return () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
const {sin,cos,PI}=Math;
function batches(scene) {
  const items=new Map(), obj=new T.Object3D();
  function add(g,m,x,y,z,w,h,d,angle=0,pitch=0,roll=0) {
    if (!items.has(m)) items.set(m,{g,list:[]});
    obj.position.set(x,y,z);
    obj.scale.set(w,h,d);
    obj.rotation.set(pitch,angle,roll);
    obj.updateMatrix();
    items.get(m).list.push(obj.matrix.clone());
  }
  function flush() {
    for(const [m,{g,list}] of items) {
      const mesh=new T.InstancedMesh(g,m,list.length);
      list.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));
      mesh.castShadow=mesh.receiveShadow=true;
      mesh.name='Workshop and wadi details';
      scene.add(mesh);
    }
  }
  return {add,flush};
}

// Open front and roof for the crane. Side walls keep the book edge out of the close-ups.
function walls(add,rand,cinema,nearWall) {
  const block=new T.BoxGeometry(), mud=material('#bd8764','plaster'),
    chalk=material('#eed8ac','plaster'), wood=material('#704126','wood'),
    iron=material('#41312a','metal',{metalness:.65,roughness:.48});
  for(const side of [-1,1]) {
    const x=-3.88+side*1.633;
    const wall=(m,y,z,w,h,d,angle=0,offset=0)=>(side<0?nearWall:add)(block,m,x-side*offset,y,z,w,h,d,0,angle);
    wall(mud,.40,2.06,.086,.54,1.57);
    wall(mud,1.67,2.06,.086,.33,1.57);
    for(const z of [1.49,2.63]) wall(mud,1.085,z,.086,.84,.435);
    for(const y of [.636,1.53,1.72,1.79]) wall(chalk,y,2.06,.096,.029,1.57);
    wall(wood,.68,2.06,.16,.044,.855);
    wall(wood,1.49,2.06,.12,.068,.86);
    for(const z of [1.71,2.41]) wall(wood,1.08,z,.108,.81,.054);
    for(let i=-4;i<=4;i++) {
      wall(wood,1.08,2.06+i*.078,.021,.79,.012);
      wall(wood,1.08+i*.084,2.06,.024,.014,.68);
      if(cinema) for(let j=-3;j<=3;j++) {
        wall(wood,1.12+j*.084,2.099+i*.078,.014,.009,.105,PI/4);
        wall(iron,1.08+j*.084,2.06+i*.078,.03,.023,.023,PI/4);
      }
    }
    for(let i=0;i<13;i++) {
      wall(i%2?wood:chalk,1.63,1.38+i*.112,.012,.065,.065,PI/4,.045);
    }
    for(let i=0;i<45;i++){
      wall(chalk,.155+rand()*.43,1.39+rand()*1.36,.003,.003+rand()*.006,.009+rand()*.057,.04*rand(),.043);
    }
  }
  // Hand-laid coping, short rain spouts, projecting window sills and paired shutters.
  for(const [x,z,w,d,h] of [[3.4,-2.65,1.48,1.28,2.68],[4.82,-2.06,1.36,1.26,2.14],
      [2.16,-2.87,1.05,1.06,1.73],[5.8,-3.35,1.27,1.07,2.83]]) {
    const f=z+d/2;
    for(let j=0;j<13;j++)
      add(block,j%4?mud:chalk,x+w*(j-6)/13,h+.04+rand()*.019,z-d*.45,w/13,.101,d*.1,rand()*.04);
    for(const s of [-1,1])add(block,wood,x+s*w*.39,h-.095,f+.078,.055,.038,.25,0,.08);
    for(let r=0;r<Math.floor((h-.38)/.52);r++) for(const i of [-1,0,1]){
      const a=x+i*w*.28,b=.55+r*.51;
      add(block,wood,a,b-.153,f+.053,.247,.021,.104);
      add(block,wood,a,b-.028,f+.046,.011,.216,.018);
      if(rand()<.31)add(block,wood,a-.088,b-.027,f+.057,.082,.21,.015,rand()*.71);
    }
  }
}

function relief(scene,add,rand,cinema) {
  const rock=new T.DodecahedronGeometry(1), blades=new T.ConeGeometry(1,1,4);
  const colours=['#826348','#be9268','#ad7657','#c2a681'].map(c=>material(c,'rock'));
  const greens=['#767542','#a4995c','#c9aa68'].map(c=>material(c,'leaf'));
  const floor=scene.getObjectByName('Mineral wash');
  const ground=(x,z)=>.014+T.MathUtils.clamp((.33-z)*1.9,0,1)*Math.max(0,1-(Math.abs(x)/7)**9)*
    (.085+.042*sin(x*4+z*3)+.016*cos(z*13+x)+.009*sin(21*x+8*z+sin(16*z))+.006*cos(42*z+x*5));
  for(const o of scene.children) {
    const cliff=o.name==='Eroded sandstone';
    if(!cliff && o!==floor && !o.material?.isMeshLambertMaterial)continue;
    const g=o.geometry,p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i),y=p.getY(i);
      if(o===floor){p.setY(i,ground(x,z));continue}
      const ridge=sin(x*9+z*6)+.48*sin(25*x+14*z+y*12)+.23*cos(x*57+z*33);
      if(!cliff){p.setY(i,y+.25*ridge);continue}
      const joint=Math.pow(Math.max(0,cos(x*13+z*9+y*1.6)),12);
      p.setXYZ(i,x+.029*ridge-.047*joint,y+.012*ridge,z+.02*sin(x*23+y*12)-.03*joint);
      const c=g.attributes.color;
      const k=1-.29*joint-.08*ridge;
      c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k);
    }
    g.computeVertexNormals();
    if(cliff)o.material.bumpScale=.016;
  }
  for(let i=0;i<(cinema?2100:920);i++){
    const x=rand()*13.1-6.55,z=-.21-3.89*rand(),r=.005+.043*rand()**4+(x<-4?.069*rand()**2:0);
    add(rock,colours[i%4],x,ground(x,z)+r*.19,z,r,r*.58,r*.67,rand()*6,rand(),rand());
    if(i%13===0)for(let j=0;j<11;j++){
      const h=.04+rand()*.13;
      add(blades,greens[j%3],x+.037*cos(j*2.4),ground(x,z)+h*.32,z+.034*sin(j*2.4),
        .006,h,.009,j,.72*sin(j*2.4),.77*cos(j*2.4));
    }
  }
}

// Scatter the grains from each actual foot plant. Evaluate analytically for reverse seeks.
function footDust(scene,rand) {
  const n=128, g=new T.BufferGeometry(),p=new T.Float32BufferAttribute(new Float32Array(3*n),3);
  g.setAttribute('position',p);
  const seeds=Array.from({length:n},()=>[rand()*6.28,rand(),rand()]);
  const dust=new T.Points(g,new T.PointsMaterial({color:0xe4b480,transparent:true,opacity:.46,size:.009,depthWrite:false}));
  dust.name='Footfall grit';
  dust.frustumCulled=false;
  scene.add(dust);
  return t=>{
    dust.visible=t>=6;
    if(!dust.visible)return;
    for(let i=0;i<n;i++){
      const id=i>>6,step=t/.52+(id?21.8:3.7),plant=Math.floor(step)-(i>>5)%2;
      const a=footAt(plant+.001,plant%2?1:-1,id),[phi,s,h]=seeds[i],age=(step-plant)*.52;
      const u=Math.min(1,age/(.26+h*.73)),r=.039+s*.155*u;
      p.setXYZ(i,a.x+cos(phi)*r+travel(t)-travel(t-age),.022+.084*h*4*u*(1-u)-(u===1?.15:0),a.z+sin(phi)*r);
    }
    p.needsUpdate=true;
  };
}
export function locationDetails(scene,cinema) {
  const rand=seeded(9274), {add,flush}=batches(scene);
  // The portrait desk and crane lenses sit outside the west wall.
  // Keep this removable flat separate, like the fourth wall of a film set.
  const west=new T.Group();
  west.name='West screen';
  scene.add(west);
  const side=batches(west);
  walls(add,rand,cinema,side.add);
  side.flush();
  relief(scene,add,rand,cinema);
  flush();
  const dust=footDust(scene,rand);
  const motes=scene.getObjectByName('Sunlit dust');
  const g=motes.geometry.clone(), particles=new Float32Array((cinema?1450:680)*3);
  for(let i=0;i<particles.length;i++)particles[i]=rand();
  g.setAttribute('position',new T.BufferAttribute(particles,3));
  motes.geometry=g;
  motes.material.vertexShader=motes.material.vertexShader.replace('shine=.44','shine=.28')
    .replace('3.8/max','(1.2+2.2*position.y)/max');
  return (t,tall)=>{
    west.visible=!(tall&&((t>=2&&t<2.83)||t>=6));
    dust(t);
  };
}
