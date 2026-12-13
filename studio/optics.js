import * as T from '../vendor/three.module.min.js';
// Variable-radius disk in camera space. Reject nearer samples when gathering
// background, so a dark sleeve cannot smear across the focused page.
export function optics(renderer) {
  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    samples: 2,
  });
  const pass = new T.Scene(),
    flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const uniforms = {
    beauty: { value: target.texture },
    depthMap: { value: target.depthTexture },
    clip: { value: new T.Vector2() },
    px: { value: new T.Vector2() },
    focus: { value: 1 },
    strength: { value: 0 },
  };
  const mat = new T.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    uniforms,
    vertexShader: 'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `
 varying vec2 coord;
 uniform sampler2D beauty,depthMap;
 uniform vec2 clip,px;
 uniform float focus,strength;
 float distanceAt(vec2 p){
  float z=texture2D(depthMap,p).x;
  return clip.x*clip.y/(clip.y-z*(clip.y-clip.x));
 }
 void main(){
   float d=distanceAt(coord);
   float radius=min(1.,abs(1.-focus/d)*2.)*strength;
   vec3 color=texture2D(beauty,coord).rgb;
   float weight=1.;
   if(radius>.33){
     vec2 arm=vec2(.98,.2);
     for(int i=0;i<18;i++){
       arm=mat2(-.73737,.67549,-.67549,-.73737)*arm;
       vec2 tap=coord+arm*sqrt((float(i)+.5)/18.)*radius*px;
       float g=distanceAt(tap);
       float w=smoothstep(.52,.91,g/d);
       color+=w*texture2D(beauty,tap).rgb;
       weight+=w;
     }
   }
   color/=weight;
   vec2 v=coord-.5;
   color*=vec3(1.028,1.,.958)*(1.-.52*dot(v,v));
   gl_FragColor=vec4(color,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`,
  });
  const screen = new T.Mesh(new T.PlaneGeometry(2, 2), mat);
  screen.frustumCulled = false;
  pass.add(screen);
  const dims = new T.Vector2();
  return function draw(scene, camera, distance, blur, economy=false) {
    renderer.getDrawingBufferSize(dims);
    const [w, h] = dims.toArray();
    target.samples = economy || Math.max(w, h) > 2000 ? 0 : 2;
    target.setSize(w, h);
    uniforms.clip.value.set(camera.near, camera.far);
    uniforms.px.value.set(1 / w, 1 / h);
    uniforms.focus.value = distance;
    uniforms.strength.value = (blur * Math.max(w, h)) / 1250;
    try {
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
    } finally {
      renderer.setRenderTarget(null);
    }
    renderer.render(pass, flat);
  };
}
