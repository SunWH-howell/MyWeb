const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const {sin, cos, max, min, floor} = Math;
const clamp = x => min(1,max(0,x));
const mix = (a,b,t) => a+(b-a)*t;
function smooth(x) {
  x=clamp(x);
  return x*x*(3-2*x);
}

// Heights sampled across the reference viewport, at 5% intervals.
const crest = [.40,.36,.33,.32,.323,.347,.425,.506,.58,.637,.67,.70,.74,.749,.725,.69,.654,.64,.636,.635,.66];
const foot = [.61,.621,.656,.68,.697,.692,.684,.696,.715,.73,.742,.751,.76,.778,.776,.758,.747,.74,.715,.707,.75];
const distant = [.43,.43,.47,.45,.43,.41,.45,.458,.416,.428,.395,.45,.45,.44,.43,.47,.465,.505,.519,.507,.476];
const fold = [.61,.60,.573,.533,.49,.457,.54,.62,.648,.644,.63,.626,.63,.631,.622,.608,.59,.567,.54,.503,.477];
const crossing = [.435,.422,.463,.447,.424,.401,.461,.531,.601,.65,.684,.71,.746,.739,.705,.65,.606,.569,.54,.505,.477];
function curve(points,x) {
  const t=clamp(x)*20, i=floor(t), u=t-i;
  const a=points[max(0,i-1)], b=points[i], c=points[min(20,i+1)], d=points[min(20,i+2)];
  return mix(b,c,smooth(u))+.5*u*(1-u)*((c-a)*(1-u)-(d-b)*u);
}

let seed=361;
const rand=()=> (seed=seed*16807%2147483647)/2147483647;
const spread=()=> rand()+rand()+rand()-1.5;
const layers=[];
// Sample broad pockets and smaller streaks in slope coordinates.
function packing(x,y) {
  const v=y-.7*curve(crest,x), u=x+.012*sin(45*v+21*x);
  return clamp(.6+.23*sin(46*u+19*v)*cos(63*v-12*u)
    +.21*cos(81*u-53*v+sin(96*v))+.15*sin(176*u+113*v)+.1*cos(315*u-187*v));
}
const motions=4096;
const offsets=new Float32Array(motions*2);
function flow(time) {
  for(let i=0;i<motions;i++) {
    const t=time*(.39+.00017*i), a=i*2.39996, b=i*1.097;
    const r=.35+(i%19)/22+(i%13===0?1:0);
    offsets[2*i]=r*(.62*sin(t+a)+.27*cos(1.63*t+b));
    offsets[2*i+1]=r*(.85*cos(.82*t+b)+.35*sin(1.72*t-a));
  }
}
function cloud(count, sample, drift=.004) {
  const grains=new Float32Array(count*3), ids=new Uint16Array(count);
  for(let i=0;i<count;i++) {
    const x=rand()*1.2-.1;
    const [y,light]=sample(x,rand());
    if(rand()>.38+.62*packing(x,y)) { i--; continue; }
    grains.set([x,y,light*rand()],i*3);
    ids[i]=2*floor(motions*rand());
  }
  layers.push({grains,ids,drift});
}

// The nearer slope partially obscures the fine grains behind it.
cloud(174000,(x,z)=>{
  const top=curve(distant,x)+.005*sin(97*x)+.002*sin(243*x);
  const seam=curve(fold,x);
  const y=mix(top,seam,smooth(z));
  const behind=smooth((y-curve(crest,x)+.01)/.05);
  return [y+.005*spread(),21*(1-.93*behind)*min(1,.15+6*Math.abs(seam-top))];
},.0017);
// Two translucent sheets meet at the saddle, with a dark pocket underneath.
cloud(123000,(x,z)=>{
  const top=curve(crossing,x), bottom=curve(foot,x);
  const y=mix(top,bottom,smooth(z));
  return [y+.009*spread()+.002*sin(x*51+z*9),34*min(1,.04+5*(bottom-top))];
});
cloud(54000,(x,z)=>{
  const y=mix(curve(fold,x),curve(crest,x),z**1.45);
  return [y+.009*spread(),24*(.3+.7*smooth((.8-x)/.2))];
});
cloud(21500,(x,z)=>{
  const y=curve(crest,x)+.035*z*z;
  return [y+.009*spread(),40*smooth((x-.22)/.12)*smooth((.66-x)/.2)];
});
// Narrow bands of loose grains trace the exposed edges.
cloud(18500,(x,z)=>[curve(crest,x)+.011*z*z+.005*spread(),
  32-19*smooth((x-.28)/.2)],.002);
cloud(13000,(x,z)=>[curve(crossing,x)+.009*z*z+.004*spread(),
  22*(1-.85*smooth((x-.26)/.1)*smooth((.78-x)/.1))],.0018);

const dots=[];
function dot(x,y,r,light,drift,slope=0) {
  dots.push(x,y,r,light*(.32+.68*rand()),drift,slope,2*floor(rand()*motions));
}
for(let i=0;i<32000;i++) {
  const x=rand()*1.2-.1, z=rand()**1.48;
  const y=mix(curve(crest,x),curve(foot,x),z)+.009*spread();
  const near=1-.72*smooth((x-.26)/.27)+.26*smooth((x-.7)/.3);
  if(rand()>.21+.76*packing(x,y)) continue;
  const slope=(curve(crest,x+.002)-curve(crest,x-.002))/.004;
  dot(x,y,(.9+rand()*1.15)*(.56+.44*near),18+95*near,
    (.003+.004*z)*near,slope*(1-z));
}
// Project a rippled ground plane towards the saddle. The same inverse
// distance scales lateral spacing, dot radius and apparent movement.
for(let i=0;i<43000;i++) {
  const u=rand()*2.2-1.3, depth=.45+rand()*1.39;
  const p=1/depth, x=.6+u*p;
  if(x<-.13 || x>1.13) continue;
  const ripple=.023*sin(15*u+depth*3)+.011*cos(32*u-5*depth);
  const y=.43+(.393+ripple+.012*spread())*p;
  if(y>1.16 || y<curve(foot,x)-.014+.015*spread()) continue;
  const band=.60+.24*cos(21*u+depth*2)+.13*sin(54*u-4*depth);
  if(rand()>band) continue;
  dot(x,y,p*(1.08+rand()*1.12),42+45*p,.0065*p);
}
for(let i=0;i<145;i++) dot(rand(),rand()*.65,.65+rand(),62,.018);

const camera={x:0,y:0}, trail=[];
let pointer=null, previous=null;
function release(){ pointer=previous=null; }
canvas.addEventListener('pointermove',e=>{
  if(still.matches) return;
  pointer={x:e.clientX*width/innerWidth,y:e.clientY*height/innerHeight};
  if(!previous) previous=pointer;
});
canvas.addEventListener('pointerleave',release);
canvas.addEventListener('pointercancel',release);
addEventListener('blur',release);

// Store the wake in a coarse screen-space field. Each stroke pushes
// sideways as well as along the motion, then relaxes exponentially.
const grid=128, wake=new Float32Array(grid*grid*2);
let cell,active=0;
function interact(dt) {
  const ease=1-Math.exp(-dt*4.6);
  camera.x=mix(camera.x,pointer?(.5-pointer.x/width)*.158:0,ease);
  camera.y=mix(camera.y,pointer?(.5-pointer.y/height)*.214:0,ease);
  cell=max(width,height)/(grid-2);
  const fade=Math.exp(-dt*5.2);
  active*=fade;
  for(let i=0;i<wake.length;i++) wake[i]*=fade;
  for(const p of trail) p.age+=dt;
  while(trail.length && trail[0].age>.21) trail.shift();
  if(!pointer) return;
  const {x,y}=previous, vx=pointer.x-x, vy=pointer.y-y;
  previous=pointer;
  const length=Math.hypot(vx,vy);
  if(!length) return;
  trail.push({x,y,vx,vy,age:0});
  active=1;
  const r=min(width,height)*.045, strength=min(1,length/r*1.6);
  for(let j=0;j<grid;j++) for(let i=0;i<grid;i++) {
    const a=i*cell-x,b=j*cell-y,t=clamp((a*vx+b*vy)/(length*length));
    const dx=a-t*vx,dy=b-t*vy,d=(dx*dx+dy*dy)/(r*r);
    if(d>=1) continue;
    const k=2*(j*grid+i), f=strength*(1-d)**3;
    wake[k]=mix(wake[k],dx*1.35+.19*r*vx/length,f);
    wake[k+1]=mix(wake[k+1],dy*1.35+.19*r*vy/length,f);
  }
}
let px,py;
function project(x,y,depth,id) {
  px=(x+camera.x*depth)*width;
  py=(y+camera.y*depth)*height;
  // Only the foreground plane responds to the wake, fading in with proximity.
  if(depth<=.94 || active<.005 || px<0 || px>=width || py<0 || py>=height) return;
  const u=px/cell,v=py/cell,a=u-floor(u),b=v-floor(v);
  const k=2*(floor(v)*grid+floor(u)), l=k+2*grid;
  const gain=.38*smooth((depth-.94)/.32)*(.7+(id%23)*.025);
  px+=gain*mix(mix(wake[k],wake[k+2],a),mix(wake[l],wake[l+2],a),b);
  py+=gain*mix(mix(wake[k+1],wake[k+3],a),mix(wake[l+1],wake[l+3],a),b);
}
// One continuous radial footprint per particle, with subpixel motion.
function drawDots() {
  const scale=Math.sqrt(width*height/1760000), buf=image.data;
  for(let i=0;i<dots.length;i+=7) {
    const id=dots[i+6], drift=dots[i+4], dx=offsets[id]*drift;
    const v=dots[i+1]+dx*dots[i+5]+offsets[id+1]*drift*.68;
    project(dots[i]+dx,v,.94+.49*smooth((v-.73)/.37),id);
    const x=px,y=py;
    const r=max(1.05,dots[i+2]*scale), inv=1/(r*r);
    if(x<r || y<r || x>=width-r || y>=height-r) continue;
    for(let b=floor(y-r)+1;b<=y+r;b++) {
      const row=1-(b-y)*(b-y)*inv;
      for(let a=floor(x-r)+1;a<=x+r;a++) {
        const w=row-(a-x)*(a-x)*inv;
        if(w>0) buf[(b*width+a)*4+3]+=dots[i+3]*w*w;
      }
    }
  }
}

const still=matchMedia('(prefers-reduced-motion: reduce)');
let image, width, height;
function resize() {
  const scale=min(2,devicePixelRatio,Math.sqrt(2600000/(innerWidth*innerHeight)));
  width=canvas.width=Math.round(innerWidth*scale);
  height=canvas.height=Math.round(innerHeight*scale);
  image=ctx.createImageData(width,height);
  image.data.fill(255);
  release();
  trail.length=0;
  wake.fill(0);
  active=camera.x=camera.y=0;
  render(0);
}

function render(time) {
  const density=1.58*min(1.4,(width*height/1760000)**.72);
  flow(time);
  for(let i=3;i<image.data.length;i+=4) image.data[i]=0;
  let layer=0;
  for(const {ids,drift,grains:points} of layers) {
    const depth=[.46,.8,.69,.94,.94,.8][layer++];
    for(let i=0;i<points.length;i+=3) {
      const id=ids[i/3], dx=offsets[id]*drift, dy=offsets[id+1]*drift;
      project(points[i]+dx,points[i+1]+dy,depth,id);
      const x=px,y=py;
      if(x<0 || x>=width-1 || y<0 || y>=height-1) continue;
      const index=(floor(y)*width+floor(x))*4+3;
      const a=x-floor(x), b=y-floor(y), l=points[i+2]*density;
      const buf=image.data;
      buf[index]+=l*(1-a)*(1-b);
      buf[index+4]+=l*a*(1-b);
      buf[index+width*4]+=l*(1-a)*b;
      buf[index+width*4+4]+=l*a*b;
    }
  }
  drawDots();
  ctx.putImageData(image,0,0);
  ctx.strokeStyle='#fff';
  ctx.lineCap='round';
  for(const p of trail) {
    ctx.globalAlpha=.46*(1-p.age/.21)**2;
    ctx.lineWidth=max(1,width/1200);
    ctx.beginPath();
    ctx.moveTo(p.x,p.y);
    ctx.lineTo(p.x+p.vx,p.y+p.vy);
    ctx.stroke();
  }
  ctx.globalAlpha=1;
}
let last=0;
function animate(ms) {
  if(still.matches) return;
  if(ms-last>=1000/30-1) {
    interact(min(.1,(ms-last)/1000));
    render(ms/1000);
    last=ms;
  }
  requestAnimationFrame(animate);
}
still.addEventListener('change',()=>{ if(still.matches) resize(); else requestAnimationFrame(animate); });
addEventListener('resize',resize);
resize();
requestAnimationFrame(animate);
