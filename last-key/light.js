import * as T from '../vendor/three.module.min.js';
import { seeded } from './location.js';
import { gust } from '../src/desert-wind.js';

const {sin,cos,PI}=Math;
function texture(n,repeat,fn){
  const pixels=new Uint8Array(n*n*4),rand=seeded(60123);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const v=T.MathUtils.clamp(fn(i/n,j/n,rand()),0,1)*255;
    pixels.set([v,v,v,255],4*(j*n+i));
  }
  const map=new T.DataTexture(pixels,n,n);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.repeat.setScalar(repeat);
  map.needsUpdate=true;
  return map;
}

// Lat-long radiance map in linear half-float. Three prefilters it for each roughness.
function courtyardLight(){
  const w=256,h=128,pixels=new Uint16Array(w*h*4);
  for(let i=0;i<w*h;i++){
    const a=(i%w/w-.5)*PI*2,b=(Math.floor(i/w)/h-.5)*PI;
    const sky=Math.max(0,sin(b));
    const portal=Math.abs(sin(a+.35))<.29&&b>-.14&&b<.64;
    const sun=28*Math.exp(-180*((a+2.67)**2+(b-.42)**2));
    const base=portal?2.5:.16;
    const rgb=[base+.41*sky+sun,base*.79+.63*sky+.68*sun,base*.56+sky+.37*sun,1];
    for(let j=0;j<4;j++)pixels[i*4+j]=T.DataUtils.toHalfFloat(rgb[j]);
  }
  const map=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.HalfFloatType);
  map.mapping=T.EquirectangularReflectionMapping;
  map.magFilter=map.minFilter=T.LinearFilter;
  map.needsUpdate=true;
  return map;
}

function modify(m,id,snippet){
  const old=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>key+'-last-key-'+id;
  m.onBeforeCompile=function(s,renderer){
    old.call(this,s,renderer);
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',snippet+'\n#include <opaque_fragment>');
  };
}

function finishes(scene,cinema){
  const grain=texture(512,1,(x,y,n)=>{
    const rings=y+.006*sin(19*x+7*sin(17*y))+.004*cos(28*y+8*x);
    return .58+.14*sin(rings*168)+.11*sin(967*rings)+.17*n-.23*(n<.04);
  });
  const pores=texture(256,5,(x,y,n)=>.25+.53*n+.09*cos(72*x)*sin(49*y));
  const weave=texture(256,4,(x,y,n)=>.46+.2*sin(y*PI*128)+.2*cos(x*PI*128+.5*sin(y*PI*128))+.14*n);
  const worn=texture(512,1,(x,y,n)=>.73+.11*sin(16*y+cos(25*x))+.12*n-.23*(n<.012));
  const materials=new Map();
  scene.traverse(o=>{
    if(!o.material?.isMeshStandardMaterial)return;
    const name=o.name;
    const skin=name==='skin',eyes=name==='eyes',cloth=/clothes|Sumada|thobe|shawl|Shawl|woven curtain/.test(name);
    if(skin||eyes||cloth||name==='hair'||name==='brows'){
      if(skin||eyes)o.receiveShadow=true;
      if(materials.has(o.material)){o.material=materials.get(o.material);return}
      const m=o.material.clone();
      materials.set(o.material,m);o.material=m;
      if(skin){
        m.roughness=cinema?.62:.69;m.emissiveIntensity=.038;
        m.bumpMap=pores;m.bumpScale=cinema?.00032:.00017;
        m.roughnessMap=worn;
        // Diffuse wrap approximates light scattering in skin, with a warmer grazing edge.
        modify(m,'skin',`
          vec3 nWorld=inverseTransformDirection(normal,viewMatrix);
          float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
          float warm=max(0.,dot(nWorld,normalize(vec3(-.6,.45,-.6))));
          outgoingLight+=diffuseColor.rgb*vec3(.26,.106,.064)*(.33+warm+rim);
          outgoingLight+=vec3(.14,.053,.019)*rim*warm;`);
      }
      if(eyes){
        m.roughness=.135;
        modify(m,'catchlight',`
          vec3 eyeLight=normalize(vec3(-.32,.56,1.)+normalize(vViewPosition));
          outgoingLight+=vec3(1.45,1.25,1.)*pow(max(0.,dot(normal,eyeLight)),165.);`);
      }
      if(cloth){
        m.bumpMap=weave;m.bumpScale=.00074;m.roughness=.91;
        modify(m,'cloth',`
          float nap=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);
          outgoingLight+=sqrt(diffuseColor.rgb)*nap*.094;`);
      }
      if(name==='hair'||name==='brows'){
        m.roughness=.59;m.alphaTest=.24;
        modify(m,'hair',`
          vec2 f=vMapUv*vec2(1650.,70.);
          float strand=sin(f.x+2.*sin(f.y))*(1.-smoothstep(.5,4.,fwidth(f.x)));
          outgoingLight*=1.+.29*strand;`);
      }
    }else if(name==='Solid desk top'){
      const m=o.material;
      m.map=grain;m.bumpMap=grain;m.roughnessMap=worn;m.bumpScale=.003;m.roughness=.63;
      modify(m,'table',`
        vec2 st=vMapUv;
        float seam=abs(fract(st.y*5.)-.5);
        float ring=abs(length((st-vec2(.462,.674))*vec2(1.6,.91))-.064);
        outgoingLight*=1.-.28*smoothstep(.487,.5,seam)-.16*(1.-smoothstep(.0004,.003,ring));`);
    }else if(/Key|Laptop|Return key/.test(name)){
      o.material.roughness=.49;o.material.metalness=.23;o.material.bumpScale=.00025;
    }else if(o.material.userData.glass){
      o.material.roughness=.13;o.material.metalness=.25;
    }else if(o.isInstancedMesh&&o.customDepthMaterial){
      modify(o.material,'canopy',`
        vec3 nWorld=inverseTransformDirection(normal,viewMatrix);
        outgoingLight+=diffuseColor.rgb*vec3(.46,.55,.16)*max(0.,-nWorld.y);`);
    }
  });
  const cloth=scene.getObjectByName('Closed backlit linen').material;
  cloth.fragmentShader=cloth.fragmentShader.replace('gl_FragColor=vec4(linen,1.);',`
    float hill=st.x+.28*(1.-st.y)+.019*fold+.017*sin(time*1.7+st.y*4.);
    float shaft=exp(-75.*pow(abs(hill-.46),2.))+.58*exp(-180.*pow(abs(hill-.91),2.));
    vec3 dye=mix(vec3(.34,.48,.66),vec3(1.5,1.25,.82),.19+shaft*.74+lamp*.36);
    linen*=dye*(.88+.12*fold);
    linen+=vec3(1.,.62,.28)*shaft*(1.-mask)*(.27+.28*lamp)*(1.-.66*tree);
    gl_FragColor=vec4(linen,1.);`);
}

export function relight(scene,cinema,hdr){
  finishes(scene,cinema);
  if(cinema&&hdr){scene.environment=courtyardLight();scene.environmentIntensity=.29}
  const sun=scene.userData.sun,hemi=scene.children.find(o=>o.isHemisphereLight);
  const lamp=scene.getObjectByName('Desk light'), linen=scene.getObjectByName('Closed backlit linen');
  const monitor=new T.PointLight('#85d9ff',.07,.83,1.8);
  monitor.position.set(-4.55,.894,2.02);
  const bounce=new T.PointLight('#ffce91',.51,2.65,1.7);
  bounce.position.set(-3.68,1.39,1.67);
  const edge=new T.DirectionalLight('#ffcd88',.85);
  edge.position.set(2,3,-5);
  scene.add(monitor,bounce,edge);
  sun.shadow.normalBias=.0017;
  sun.shadow.bias=-.000055;
  return (t,at)=>{
    const crane=T.MathUtils.smoothstep(t,6.27,8.66),wind=gust(t);
    const lens=cinema?1:.72;
    const shade=.88+.12*sin(1.4*t-.4);
    // Fit the shadow map to the performers until the lens lifts off the set.
    const extent=2.65+9.75*crane;
    sun.target.position.set(-3.88*(1-crane),.94*(1-crane),2.02*(1-crane));
    sun.position.copy(sun.target.position).add(new T.Vector3(-9,4.2+2.4*crane,3.7));
    Object.assign(sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent});
    sun.shadow.camera.updateProjectionMatrix();
    sun.color.set('#ffddaa');
    sun.intensity=(3.85-.54*crane)*shade;
    hemi.color.set('#bad8ff');hemi.groundColor.set('#e0a272');
    hemi.intensity=(cinema?.49:.81)+.3*crane;
    edge.intensity=lens*(1.45-1.09*crane);
    lamp.color.set('#ffe0bd');
    lamp.intensity=.47+.07*wind;
    bounce.intensity=lens*(.45+.19*shade);
    monitor.intensity=(cinema?.056:.034)*(.86+.2*T.MathUtils.smoothstep(at,2.85,3.16));
    linen.material.uniforms.daylight.value.set(1.02,.59,wind);
    scene.fog.color.set('#d5b699');scene.fog.density=.032-.019*crane;
    scene.traverse(o=>{if(o.material?.userData.glass)o.material.emissiveIntensity*=3.2});
  };
}
