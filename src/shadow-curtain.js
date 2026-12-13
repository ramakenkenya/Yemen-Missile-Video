import {canopy} from './light.js';
import {gust} from './desert-wind.js';
// A closed, backlit linen drop on the rear of the desk set. Only diffuse light and
// the shadow of the shared desk performance reach the exterior surface. No scene colour is sampled.
import * as T from '../vendor/three.module.min.js';
const vert=`
 varying vec2 st; varying float fold;uniform float time,wind;
 void main(){st=uv;float k=uv.x*74.+.55*sin(uv.y*5.+uv.x*15.)+.23*sin(time*1.1+uv.x*8.)*(1.-uv.y);
 fold=sin(k)+.27*sin(2.*k+.6);vec3 p=position;p.z+=fold*(.016+.008*(1.-uv.y));p.y+=.004*cos(k)*(1.-uv.y);p.z+=wind*.044*sin(time*2.15+uv.x*2.1+uv.y*3.3)*pow(1.-uv.y,2.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}
`;
const frag=`
 varying vec2 st;varying float fold;uniform vec3 daylight;uniform sampler2D branches;uniform sampler2D stage;uniform vec2 texel;uniform float time;
 float ink(vec2 uv){return texture2D(stage,uv).r;}
 void main(){float u=st.x,v=st.y;vec2 uv=st+vec2(fold*.0006,0.);vec2 d=texel*2.7;
 float mask=.24*ink(uv);
 mask+=.12*(ink(uv+vec2(d.x,0.))+ink(uv-vec2(d.x,0.))+ink(uv+vec2(0.,d.y))+ink(uv-vec2(0.,d.y)));
 mask+=.07*(ink(uv+d)+ink(uv-d)+ink(uv+d*vec2(1.,-1.))+ink(uv-d*vec2(1.,-1.)));
 if(!gl_FrontFacing)mask=0.;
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
 float band=.50-.41*cos(time*.62);
 vec2 leafUV=vec2(st.x*1.5-.45*band,st.y+.075*sin(5.*st.x+time*1.4));
 leafUV+=.028*daylight.z*vec2(sin(st.y*18.+time*3.),cos(st.x*25.-time*2.));
 float tree=1.-texture2D(branches,leafUV,1.65).r;
 float sweep=exp(-9.*pow(abs(st.x-band+.24*(st.y-.5)),2.));
 linen*=daylight.x*(1.-daylight.y*sweep*(.34+.66*tree)*vec3(1.,.91,.78));
 vec3 shade=vec3(.068,.039,.028)*(.93+.05*fold);linen=mix(linen,shade,mask*.92);
 gl_FragColor=vec4(linen,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`;
export function rearCurtain(scene,x,z,{highResolution=false}={}){
 const group=new T.Group();group.name='Rear curtain · desk performance';group.position.set(x,1.022,z);group.rotation.y=Math.PI;scene.add(group);
 const scale=highResolution?2:1;
 const target=new T.WebGLRenderTarget(640*scale,336*scale,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 const camera=new T.OrthographicCamera(-1.7,1.7,.885,-.885,.05,6);
 camera.position.set(x,1.022,z-2);camera.lookAt(x,1.022,z);camera.layers.set(6);
 const ink=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`#include <common>
 #include <morphtarget_pars_vertex>
 #include <skinning_pars_vertex>
 varying float depth;
 void main(){
 #include <skinbase_vertex>
 #include <begin_vertex>
 #include <morphtarget_vertex>
 #include <skinning_vertex>
 vec4 p=modelViewMatrix*vec4(transformed,1.);depth=-p.z;gl_Position=projectionMatrix*p;}
 `,fragmentShader:'varying float depth;void main(){float v=clamp(.91-(depth-3.)*.18,.63,1.);gl_FragColor=vec4(v,v,v,1.);}'});
 const black=new T.Color(0),uniforms={branches:{value:canopy()},daylight:{value:new T.Vector3(1,.65,.5)},wind:{value:0},time:{value:0},stage:{value:target.texture},texel:{value:new T.Vector2(1/640,1/336)}};
 let busy=false,dirty=true;
 const prev=scene.onBeforeRender;
 scene.onBeforeRender=function(renderer,...args){
 // Inside the desk the back face ignores silhouettes, so skip the extra render.
 const view=args[1];
 if(!busy&&dirty&&(!view||view.position.z<z+.15)){busy=true;
 const old=renderer.getRenderTarget(),bg=scene.background,ov=scene.overrideMaterial,sh=renderer.shadowMap.enabled,xr=renderer.xr.enabled;
 try{renderer.xr.enabled=false;renderer.shadowMap.enabled=false;scene.background=black;scene.overrideMaterial=ink;
 renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera);dirty=false}
 finally{renderer.setRenderTarget(old);scene.background=bg;scene.overrideMaterial=ov;renderer.shadowMap.enabled=sh;renderer.xr.enabled=xr;busy=false}}
 prev?.call(this,renderer,...args)};
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms,vertexShader:vert,fragmentShader:frag});
 const cloth=new T.Mesh(new T.PlaneGeometry(3.4,1.77,150,22),mat);cloth.name='Closed backlit linen';group.add(cloth);
 const bronze=new T.MeshStandardMaterial({color:0x785739,roughness:.53,metalness:.32});
 function prop(g,x,y,z){const m=new T.Mesh(g,bronze);m.position.set(x,y,z);group.add(m);m.castShadow=true;return m}
 prop(new T.CylinderGeometry(.021,.021,3.56,16),0,.933,0).rotation.z=Math.PI/2;
 for(const side of [-1,1])prop(new T.SphereGeometry(.039,12,10),side*1.79,.933,0);
 for(let j=0;j<17;j++)prop(new T.TorusGeometry(.033,.007,8,16),-1.64+j*.205,.908,0).rotation.y=Math.PI*.4;
 const tick=time=>{uniforms.wind.value=gust(time-.07);uniforms.time.value=time;dirty=true};tick(0);return tick
}
