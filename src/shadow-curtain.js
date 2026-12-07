// A closed, backlit linen drop on the rear of the desk set. Only diffuse light and
// two animated occlusion masks reach the exterior surface. No scene colour is sampled.
import * as T from '../vendor/three.module.min.js';
const browser=typeof window!=='undefined',loader=new T.TextureLoader();
const strides=await Promise.all([0,1].map(i=>browser?loader.loadAsync(new URL('../assets/curtain/stride-'+i+'.webp',import.meta.url).href):null));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function blocking(t,repeat=false){
 // One slightly taller person passes nearer the cloth. Their companion travels in the other direction.
 const q=repeat?((t+1.68)%8+8)%8:clamp(t+1.68,0,8);
 return {x:[-.19+q*.172,1.23-q*.155],phase:[((t*.95+.18)%1+1)%1,((t*.88+.63)%1+1)%1]};
}
const vert=`
 varying vec2 st; varying float fold;uniform float time;
 void main(){st=uv;float k=uv.x*74.+.55*sin(uv.y*5.+uv.x*15.)+.23*sin(time*1.1+uv.x*8.)*(1.-uv.y);
 fold=sin(k)+.27*sin(2.*k+.6);vec3 p=position;p.z+=fold*(.035+.014*(1.-uv.y));p.y+=.014*cos(k)*(1.-uv.y);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}
`;
const frag=`
 varying vec2 st;varying float fold;uniform sampler2D nearWalk,farWalk;uniform vec2 xPos,phase;uniform float time;
 float tile(sampler2D tex,float i,vec2 p){float col=mod(i,7.);float row=floor(i/7.);return texture2D(tex,(vec2(col,1.-row)+clamp(p,.002,.998))/vec2(7.,2.)).r;}
 float castShadow(sampler2D tex,float x,float base,float height,float gait,float signX){
 vec2 p=vec2((st.x-x)*signX/(height*.308)+.5,(st.y-base)/height);
 if(min(p.x,p.y)<0.||max(p.x,p.y)>1.)return 0.;
 float f=gait*14.;return mix(tile(tex,floor(f),p),tile(tex,mod(floor(f)+1.,14.),p),smoothstep(0.,1.,fract(f)));}
 void main(){float u=st.x,v=st.y;
 float nearMask=0.,farMask=0.;
 if(gl_FrontFacing){nearMask=castShadow(nearWalk,xPos.x,.065,.81,phase.x,1.);farMask=castShadow(farWalk,xPos.y,.099,.724,phase.y,-1.);}
 float lamp=exp(-3.4*dot((st-vec2(.48,.49))*vec2(1.25,.79),(st-vec2(.48,.49))*vec2(1.25,.79)));
 float lit=.38+.62*lamp;
 vec3 linen=mix(vec3(.255,.112,.054),vec3(.72,.453,.223),lit);
 float fl=.94+.09*fold+.052*cos(u*74.+.4);
 float hem=min(min(u,1.-u)*1.98,min(v,1.-v));
 linen*=fl*(.83+.17*smoothstep(.012,.037,hem));
 // The fibre pattern is filtered in screen space so it disappears at a distance.
 vec2 thread=st*vec2(325.,185.);vec2 coverage=1.-smoothstep(vec2(.22),vec2(1.),fwidth(thread));
 vec2 weave=cos(6.283185*thread);linen*=1.+dot(coverage*weave,vec2(.065,.070));
 linen*=1.-.065*(1.-smoothstep(.001,.003,abs(v-.037)));
 linen*=1.-.09*(1.-smoothstep(.001,.004,abs(v-.96)));
 linen*=1.-.065*(1.-smoothstep(.002,.006,abs(u-.57)));
 vec3 shade=vec3(.068,.039,.028)*(.93+.05*fold);linen=mix(linen,shade,1.-(1.-.61*farMask)*(1.-.86*nearMask));
 gl_FragColor=vec4(linen,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`;
export function rearCurtain(scene,x,z){
 const group=new T.Group();group.name='Rear curtain · walking silhouettes';group.position.set(x,1.022,z);group.rotation.y=Math.PI;scene.add(group);
 const uniforms={time:{value:0},nearWalk:{value:strides[0]},farWalk:{value:strides[1]},xPos:{value:new T.Vector2()},phase:{value:new T.Vector2()}};
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms,vertexShader:vert,fragmentShader:frag});
 const cloth=new T.Mesh(new T.PlaneGeometry(3.4,1.77,150,22),mat);cloth.name='Closed backlit linen';group.add(cloth);
 const bronze=new T.MeshStandardMaterial({color:0x785739,roughness:.53,metalness:.32});
 function prop(g,x,y,z){const m=new T.Mesh(g,bronze);m.position.set(x,y,z);group.add(m);m.castShadow=true;return m}
 prop(new T.CylinderGeometry(.021,.021,3.56,16),0,.933,0).rotation.z=Math.PI/2;
 for(const side of [-1,1])prop(new T.SphereGeometry(.039,12,10),side*1.79,.933,0);
 for(let j=0;j<17;j++)prop(new T.TorusGeometry(.033,.007,8,16),-1.64+j*.205,.908,0).rotation.y=Math.PI*.4;
 const tick=(time,repeat=false)=>{const pose=blocking(time,repeat);uniforms.time.value=time;uniforms.xPos.value.fromArray(pose.x);uniforms.phase.value.fromArray(pose.phase)};
 tick(0);return tick;
}
