const {sin,cos,exp,max,min}=Math;
const hill=t=>exp(-t*t);
// x is east, d is distance north. All ridges share one continuous valley floor.
function elevation(x,d){
  const bend=1.6+.95*sin(d*.68-1.8);
  const floor=-1.32-.38*hill((x-bend)/1.8)+.13*sin(x*1.7+d*.73)+.075*cos(x*.94-d*2);
  const spur=.74*hill((d-3.55-.24*sin(x*1.6))/1.04)*hill((x+2.9)/2.65);
  const crown=5.6+.43*sin(.95*x)+.16*x;
  const main=2.78*exp(-(((x+3.96)/2.72)**2)-((d-crown)/1.38)**2);
  const east=1.42*hill((x-9.1)/3.82)*hill((d-7.5-.45*sin(x))/1.8);
  const shelf=(.65+.12*cos(x*1.1))*hill((d-9.5-.54*sin(.85*x))/1.33);
  const rim=15.4+1.13*cos(.59*x)+.44*sin(1.46*x);
  const peaks=3.05+.22*cos(.84*x)+.19*sin(1.57*x)+.11*sin(3.2*x)
    +.57*hill((x+7.8)/1.2)+.74*hill((x+.61)/1.15)+.43*hill((x-3.6)/1.05);
  const wall=peaks*hill((d-rim)/3.1);
  const folds=.036*sin(3*x+1.1*d)*sin(d*2.6)+.018*sin(6.2*x-3*d);
  return floor+spur+main+east+shelf+wall+folds;
}

export function buildTerrain(rand){
  const vertices=[],positions=[],attributes=[];
  const width=360,rows=216;
  for(let j=0;j<=rows;j++)for(let i=0;i<=width;i++){
    const x=(i-width/2)*.125,d=.5+j*.1;
    vertices.push(elevation(x,d));
  }

  function grain(x,y,d,size,light,motion){
    positions.push(x,y,-d);
    attributes.push(size,light*(.25+.75*rand()),motion,rand()*62.83);
  }
  // Sample the grid triangles, with extra grains on steep slopes.
  for(let n=0;n<438000;n++){
    const d=1+rand()*17.4,x=(rand()*2-1)*min(22,1.35*d+2.6);
    const u=x*8+width/2,v=(d-.5)*10;
    const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;
    const row=width+1,k=j*row+i;
    const h=vertices[k],opposite=vertices[k+row+1];
    const dx=b<a?vertices[k+1]-h:opposite-vertices[k+row];
    const dz=opposite-h-dx;
    const y=h+dx*a+dz*b;
    const far=min(1,max(0,(d-5)/6));
    const density=.23+.66*far+.14*Math.abs(dz*10)+.09*sin(x*3+d)*cos(d*2);
    if(rand()>density)continue;
    const rough=rand()+rand()+rand()-1.5;
    const size=(2.4+rand()*3.6)*(1-.24*far);
    const light=(.175+.045*far)*(.87+.13*sin(d*4-x*2));
    grain(x,y+rough*(.055+.047*far),d,size,light,1.3-.59*far);
  }
  // Negative motion tags distinguish low mist (-1) and rising dust (-2).
  for(let i=0;i<1900;i++){
    const mist=i<1200,d=4.3+rand()*(mist?12:8),x=(rand()-.5)*2.45*d;
    const y=elevation(x,d);
    if(mist)grain(x,y+.42*rand(),d,92+rand()*104,.018,-1);
    else grain(x,y,d,2.8+rand()**2*6,.58,-2);
  }
  return {positions,attributes};
}
