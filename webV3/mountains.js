import * as T from './node_modules/three/build/three.module.js';
import {buildTerrain} from './terrain.js';

const canvas=document.querySelector('canvas');
const gl=canvas.getContext('webgl2',{alpha:true});
if(gl) start();
else { canvas.classList.add('fallback'); import('./scene.js'); }

function start(){
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true});
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(53.13,1,.1,40);
  const {min,max,exp}=Math;
  let seed=12345;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const mix=(a,b,t)=>a+(b-a)*t;
  const clamp=x=>max(0,min(1,x));
  const {positions,attributes}=buildTerrain(rand);
  const field=Array.from({length:32},()=>new T.Vector4());

  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('grain',new T.Float32BufferAttribute(attributes,4));
  const uniforms={time:{value:0},resolution:{value:new T.Vector2()},field:{value:field},count:{value:0}};
  uniforms.lightTheme={value:document.documentElement.classList.contains('light')};
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms,
    vertexShader:`
      attribute vec4 grain;
      uniform float time;
      uniform vec2 resolution;
      uniform int count;
      uniform vec4 field[32];
      varying float opacity,textureSeed,kind;
      void main(){
        vec3 p=position;
        float s=grain.w;
        textureSeed=s;
        kind=grain.z;
        float distanceToEye=cameraPosition.z-p.z;
        if(kind<0.){
          bool mist=kind> -1.5;
          float cycle=time/(4.8+5.2*fract(s*3.47))+fract(s);
          float age=fract(cycle);
          float seed=s+floor(cycle)*17.37;
          float lift=.6+3.7*fract(sin(seed)*73.41);
          if(mist){
            p.x+=.43*sin(time*.23+p.z*.6+s*.12);
            p.y+=.13*cos(time*.39+p.x*.9+s);
          }else{
            p.y+=age*lift+.04*sin(time*2.+s);
            p.x+=age*(.5*sin(seed)+.24*sin(time*.94+s))+.055*sin(time*2.1+s);
            p.z+=age*.33*cos(seed);
          }
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
          gl_PointSize=clamp(grain.x*resolution.y*.008/max(1.,gl_Position.w),1.5,mist?260.:14.);
          float fade=mist ? .72+.28*sin(time*.47+p.x+s) : smoothstep(0.,.16,age)*(1.-smoothstep(.48,1.,age));
          opacity=grain.y*fade*smoothstep(1.8,4.5,distanceToEye);
          return;
        }
        float nearWeight=1.-smoothstep(3.,7.,distanceToEye);
        float clockTime=time*(1.52+.46*nearWeight);
        float t=clockTime*(.48+.68*fract(s));
        vec2 wind=vec2(sin(clockTime*.62+p.z*2.-p.x*4.),cos(clockTime*.52-p.x*3.+p.y*9.));
        vec2 drift=vec2(sin(t+s)+.32*sin(1.63*t+2.*s),cos(t*.83+3.*s)+.36*cos(t*1.72+s));
        float current=sin(p.x*7.+p.y*11.-clockTime*.92+p.z);
        vec2 gust=vec2(sin(9.*p.y+5.*p.z+clockTime+wind.x),
                       cos(8.*p.x-3.*p.z-clockTime*.73+wind.y));
        float energy=.78+.43*fract(s*3.73)+.26*current;
        p.xy+=.014*grain.z*(drift*energy+wind*(.82+.52*nearWeight)+.67*gust);
        p.z+=.018*energy*sin(t*1.37+s+gust.x);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        vec4 clip=projectionMatrix*mv;
        if(distanceToEye < 6. && distanceToEye>.65 && count>0){
          vec2 uv=clip.xy/clip.w*.5+.5;
          float radius=.092*min(resolution.x,resolution.y);
          // Warp the field with moving eddies shared by neighbouring grains.
          vec2 cell=uv*resolution/radius;
          vec2 eddy=sin(cell.yx*3.4+vec2(time*1.87,-time*1.51)+sin(cell*2.2));
          vec2 warp=.18*eddy+.08*gust+.055*drift;
          vec2 push=vec2(0.);
          for(int i=0;i<count;i++){
            vec2 q=(uv-field[i].xy)*resolution/radius+warp;
            float falloff=max(0.,1.-dot(q,q));
            push+=field[i].z*q*falloff*falloff*falloff;
          }
          float strength=.75+1.32*fract(s*2.17)+.39*gust.y;
          float swirl=.92*eddy.x+.59*cos(t*1.63+s)+.36*gust.x;
          vec2 offset=strength*push+swirl*vec2(-push.y,push.x);
          clip.xy+=2.*clip.w*radius*(1.-smoothstep(3.9,6.,distanceToEye))*offset/resolution;
        }
        gl_Position=clip;
        float size=grain.x*resolution.y/456.*4./max(.8,-mv.z);
        gl_PointSize=max(1.35,size);
        opacity=grain.y*min(1.,size*size/1.82)*(.95+.08*sin(s+t)+.11*current)*smoothstep(.65,1.8,distanceToEye);
      }`,
    fragmentShader:`
      uniform bool lightTheme;
      varying float opacity,textureSeed,kind;
      void main(){
        vec2 r=gl_PointCoord*2.-1.;
        if(kind<0.){
          if(kind> -1.5) r.y*=1.85;
          float d2=dot(r,r);
          float glow=kind> -1.5 ? exp(-3.8*d2) : .76*exp(-9.*d2)+.24*exp(-3.*d2);
          vec3 tint=lightTheme ? (kind> -1.5 ? vec3(.85,.86,.85) : vec3(.23,.29,.31)) : vec3(.95,.97,1.);
          gl_FragColor=vec4(tint,opacity*glow*(1.-smoothstep(.6,1.,d2)));
          return;
        }
        float d=dot(r,r);
        vec2 cell=floor(r*7.);
        float dust=fract(52.982*fract(dot(cell,vec2(.06711,.00584))+textureSeed));
        float core=.76*exp(-6.*d)+.24*exp(-3.*d);
        vec3 ink=lightTheme ? vec3(.08,.19,.24) : vec3(1.);
        gl_FragColor=vec4(ink,(lightTheme?1.55:1.)*opacity*core*(.48+1.04*dust)*(1.-smoothstep(.65,1.,d)));
      }`
  });
  scene.add(new T.Points(geo,material));
  addEventListener('themechange',e=>{
    uniforms.lightTheme.value=e.detail;
    renderer.render(scene,camera);
  });
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let x=.5,y=.5,inside=false,last=0;
  const samples=[];
  // Each interval contributes the difference of two damped spring step responses.
  const response=t=>1-exp(-6*t)*(Math.cos(16*t)+.375*Math.sin(16*t));
  function updateField(now){
    const latest=samples.at(-1);
    if(latest && latest.end===null && (!inside||latest.x!==x||latest.y!==y))latest.end=now;
    if(inside && (!latest||latest.end!==null))samples.push({x,y,start:now,end:null});
    while(samples.length>field.length || (samples.length && now-(samples[0].end??now)>.9))samples.shift();
    samples.forEach((sample,i)=>{
      const weight=response(now-sample.start)-response(now-(sample.end??now));
      field[i].set(sample.x,sample.y,weight,0);
    });
    uniforms.count.value=samples.length;
  }
  let drag=null,target=0,travel=0,pan=0;
  canvas.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey)return;
    const unit=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1;
    e.preventDefault();
    target=clamp(target+e.deltaY*unit/1400);
    if(reduced.matches){
      travel=target;
      positionCamera();
      renderer.render(scene,camera);
    }
  },{passive:false});
  canvas.style.touchAction='none';
  canvas.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'||!e.isPrimary||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,start:e.clientX,origin:target};
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;});
  canvas.addEventListener('pointermove',e=>{
    if(drag?.id===e.pointerId)target=clamp(drag.origin+(drag.start-e.clientX)/innerWidth*1.6);
    x=e.clientX/innerWidth;y=1-e.clientY/innerHeight;
    inside=true;
  });
  function reset(){inside=false;x=y=.5;}
  canvas.addEventListener('pointerleave',reset);
  canvas.addEventListener('pointercancel',reset);
  addEventListener('blur',reset);
  function resize(){
    renderer.setPixelRatio(min(devicePixelRatio,2,Math.sqrt(3600000/(innerWidth*innerHeight))));
    renderer.setSize(innerWidth,innerHeight,false);
    camera.aspect=innerWidth/innerHeight;
    camera.updateProjectionMatrix();
    uniforms.resolution.value.set(canvas.width,canvas.height);
    renderer.render(scene,camera);
  }
  function positionCamera(){
    camera.position.x=1.58*travel+pan;
    camera.position.z=-2.5*travel;
    camera.position.y=.21*travel+tilt;
    camera.rotation.y=-.052*travel;
  }
  let tilt=0;
  function frame(ms){
    if(reduced.matches)return;
    const dt=min(.08,(ms-last)/1000),ease=1-exp(-3.3*dt);
    last=ms;
    travel=mix(travel,target,ease);
    pan=mix(pan,(x-.5)*.62,ease);
    tilt=mix(tilt,(y-.5)*.39,ease);
    positionCamera();
    updateField(ms/1000);
    uniforms.time.value=ms/1000;
    renderer.render(scene,camera);
    requestAnimationFrame(frame);
  }
  reduced.addEventListener('change',()=>{
    reset();pan=tilt=target=travel=0;positionCamera();samples.length=uniforms.count.value=0;
    if(reduced.matches)renderer.render(scene,camera);else requestAnimationFrame(frame);
  });
  addEventListener('resize',resize);
  resize();requestAnimationFrame(frame);
}
