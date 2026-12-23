import * as T from '../vendor/three.module.min.js';

const vertexShader=`
varying vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const glow=`
varying vec2 st;
uniform sampler2D image;
uniform vec2 px;
uniform float extract;
void main(){
  vec3 sum=vec3(0.);
  for(int i=-4;i<=4;i++){
    vec3 c=texture2D(image,st+px*float(i)).rgb;
    float hot=max(max(c.r,c.g),c.b);
    sum+=c*mix(1.,smoothstep(.61,1.65,hot),extract)*(5.-abs(float(i)));
  }
  gl_FragColor=vec4(sum/25.,1.);
}`;

const finish=`
varying vec2 st;
uniform sampler2D beauty,depthMap,bloom;
uniform vec2 clip,px;
uniform mat4 toWorld;
uniform float focus,blur,time,quality,wide,budget;
uniform vec3 origin;
float zAt(vec2 p){
  float z=texture2D(depthMap,p).r;
  return clip.x*clip.y/(clip.y-z*(clip.y-clip.x));
}
vec3 world(vec2 p){
  vec4 q=toWorld*vec4(2.*p-1.,2.*texture2D(depthMap,p).r-1.,1.);
  return q.xyz/q.w;
}
float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
// Local scattering inside the room, clipped against the actual visible surface.
// Project each ray sample towards the perforated western wall at x = -5.51.
float air(vec3 end,float jitter){
  if(wide>.985)return 0.;
  vec3 ray=end-origin;
  float len=min(length(ray),5.);
  vec3 dir=normalize(ray);
  float total=0.;
  int count=budget>.5?6:(quality>.5?21:11);
  for(int i=0;i<21;i++){
    if(i>=count)break;
    vec3 p=origin+dir*len*(float(i)+jitter)/float(count);
    float dx=p.x+5.51;
    vec2 uv=p.zy+vec2(.26,.39)*dx-vec2(2.06,1.08);
    float edge=max(abs(uv.x)*2.62,abs(uv.y)*2.31);
    float hole=(1.-smoothstep(.83,1.15,edge))*smoothstep(0.,.15,dx);
    float bars=sin(uv.x*80.)+sin(uv.y*75.);
    float shaft=hole*(.7+.18*bars);
    // Dappled back light through the central linen panels.
    float h=p.x+3.88+.54*(p.y-1.)+.31*(p.z-1.3)+.035*sin(2.*time);
    float band=exp(-19.*h*h)+.57*exp(-60.*(h-.76)*(h-.76));
    float room=smoothstep(.94,1.48,p.z)*(1.-smoothstep(2.25,2.95,p.z));
    total+=shaft+room*band;
  }
  return (1.-wide)*total*len/float(count);
}
void main(){
  vec2 q=st;
  vec3 hit=world(q);
  float d=zAt(q);
  float grain=noise(gl_FragCoord.xy);
  float desert=smoothstep(6.8,8.15,time)*(1.-smoothstep(9.,9.5,time))
    *smoothstep(1.,2.,-hit.z)*(1.-smoothstep(.12,.93,hit.y));
  q.x+=.0009*desert*sin(time*8.+hit.z*25.+1.2*sin(hit.x*7.+time*3.));
  float radius=blur*min(1.,abs(1.-focus/d)*2.3);
  // Let the edge of the desk fall out of focus beyond the book.
  float outside=smoothstep(5.1,10.,max(abs(hit.x)*.66,abs(hit.z)));
  radius+=wide*quality*outside*.009/px.y;
  vec3 sharp=texture2D(beauty,q).rgb;
  vec3 color=sharp;
  float wt=1.,occ=0.;
  vec2 arm=vec2(cos(grain*6.28),sin(grain*6.28));
  int taps=budget>.5?7:(quality>.5?22:12);
  float reach=min(.095,d*.047);
  for(int i=0;i<22;i++){
    if(i>=taps)break;
    arm=mat2(-.73737,.67549,-.67549,-.73737)*arm;
    vec2 v=arm*sqrt((float(i)+.5)/float(taps));
    if(radius>.35){
      vec2 sampleUV=q+v*px*radius;
      float s=smoothstep(.58,.95,zAt(sampleUV)/d);
      color+=s*texture2D(beauty,sampleUV).rgb;
      wt+=s;
    }
    if(i<12){
      vec2 offset=v*vec2(px.x/px.y,1.)*min(.043,reach/d);
      float a=d-zAt(q+offset),b=d-zAt(q-offset);
      // Symmetric samples cancel sloping surfaces. Reject depth discontinuities.
      float delta=(a+b)/reach;
      occ+=smoothstep(.04,.69,delta)*(1.-smoothstep(1.,2.5,max(abs(a),abs(b))/reach));
    }
  }
  color/=wt;
  color*=1.-(.45+.26*quality)*occ/min(12.,float(taps));
  color+=texture2D(bloom,st).rgb*mix(.12,.17,quality);
  float mist=air(hit,grain);
  color+=vec3(1.,.65,.32)*mist*(.067+.052*quality);
  vec2 edge=st-.5;
  float shade=1.-(.63+.28*quality)*dot(edge,edge);
  color*=1.-.57*outside*wide*quality;
  float l=dot(color,vec3(.2126,.7152,.0722));
  color*=mix(vec3(.89,1.,1.115),vec3(1.065,1.013,.94),smoothstep(.019,.39,l));
  color=mix(vec3(l),color,.925)*shade;
  color=pow(max(vec3(0.),color),vec3(1.025+.035*quality));
  gl_FragColor=vec4(color,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb+=vec3((grain-.5)*.013);
}`;

export function filmLens(renderer,hdr) {
  const type=hdr?T.HalfFloatType:T.UnsignedByteType;
  const buffer=new T.WebGLRenderTarget(1,1,{type,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)});
  const small=()=>new T.WebGLRenderTarget(1,1,{type,depthBuffer:false});
  const h=small(),v=small();
  const plane=new T.PlaneGeometry(2,2),camera=new T.OrthographicCamera(-1,1,1,-1,0,2);
  function screen(shader,values){
    const uniforms=Object.fromEntries(Object.entries(values).map(([k,value])=>[k,{value}]));
    const mesh=new T.Mesh(plane,new T.ShaderMaterial({depthTest:false,depthWrite:false,
      vertexShader,fragmentShader:shader,uniforms}));
    mesh.frustumCulled=false;
    return [mesh,uniforms];
  }
  const [pass,g]=screen(glow,{image:null,px:new T.Vector2(),extract:1});
  const [end,u]=screen(finish,{beauty:buffer.texture,depthMap:buffer.depthTexture,bloom:v.texture,
    px:new T.Vector2(),clip:new T.Vector2(),toWorld:new T.Matrix4(),origin:new T.Vector3(),
    focus:1,blur:0,time:0,wide:0,quality:1,budget:0});
  // Accumulate shutter samples on the default framebuffer in display space.
  end.material.transparent=true;
  end.material.blending=T.CustomBlending;
  end.material.blendSrc=T.ConstantColorFactor;
  end.material.blendDst=T.OneMinusConstantColorFactor;
  end.material.blendSrcAlpha=T.OneFactor;
  end.material.blendDstAlpha=T.ZeroFactor;
  const dims=new T.Vector2();
  return (scene,cam,focus,blur,t,cinema,low,sample)=>{
    const {x:w,y:height}=renderer.getDrawingBufferSize(dims);
    const bw=Math.ceil(w/4),bh=Math.ceil(height/4);
    buffer.setSize(w,height);h.setSize(bw,bh);v.setSize(bw,bh);
    u.px.value.set(1/w,1/height);
    u.clip.value.set(cam.near,cam.far);
    u.toWorld.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);
    u.origin.value.copy(cam.position);
    u.focus.value=focus;u.blur.value=blur*Math.max(w,height)/1120;
    u.time.value=t;u.wide.value=T.MathUtils.smoothstep(t,6.25,7.25);
    u.quality.value=+cinema;u.budget.value=+low;
    try {
      renderer.setRenderTarget(buffer);renderer.render(scene,cam);
      g.image.value=buffer.texture;g.px.value.set(1.25/bw,0);g.extract.value=1;
      renderer.setRenderTarget(h);renderer.render(pass,camera);
      g.image.value=h.texture;g.px.value.set(0,1.25/bh);g.extract.value=0;
      renderer.setRenderTarget(v);renderer.render(pass,camera);
      renderer.setRenderTarget(null);
      renderer.autoClear=sample===0;
      end.material.blendColor.setScalar(1/(sample+1));
      renderer.render(end,camera);
    } finally {
      renderer.autoClear=true;renderer.setRenderTarget(null);
    }
  };
}
