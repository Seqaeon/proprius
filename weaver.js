// Coordinates are in the 1254 px illustration. Each joint has a fixed pivot.
// The fibre follows two moving endpoints, with slack settling after each pull.
(async () => {
  const scene = document.querySelector('.weaver');
  const source = scene.querySelector('img');
  const canvas = scene.querySelector('canvas');
  const control = document.querySelector('.motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  await source.decode();
  const size = 1254;
  const tau = Math.PI*2;
  const rad = Math.PI/180;
  function layer(x,y,w,h,path) {
    const part = document.createElement('canvas');
    part.width=w; part.height=h;
    const c=part.getContext('2d');
    c.translate(-x,-y);
    c.clip(new Path2D(path));
    c.drawImage(source,0,0,size,size);
    return () => ctx.drawImage(part,x,y);
  }
  const branch=layer(630,0,420,321,'M630 0H1040L989 111L966 142L1040 240V258L1000 265L960 215L914 163L637 60Z');
  const leaves=layer(962,0,292,326,'M989 111L1030 0H1254V326H1085L1027 173L979 132Z');
  const nest=layer(510,382,627,872,'M757 425L831 391L860 388L885 394L911 401L926 395L966 392L949 446L1103 674L1130 1254H510V819L566 770L574 746L576 677Z');
  const bird=layer(558,140,648,402,'M666 159L795 143L907 182L976 231L1017 276L1106 319L1206 512L1194 542L1099 511L992 419L969 394L934 391L915 402L890 407L887 394L839 388L735 358L685 318L653 288Z');
  const head=layer(560,146,240,229,'M560 158H726Q819 253 703 317L664 331L635 352L603 371L565 344Z');
  const rotate=(x,y,a)=>{
    ctx.translate(x,y);
    ctx.rotate(a);
    ctx.translate(-x,-y);
  };
  const point=(x,y)=>{
    const m=ctx.getTransform();
    return [m.a*x+m.c*y+m.e, m.b*x+m.d*y+m.f];
  };
  function stroke(d,colour,width){
    ctx.lineCap='round';
    ctx.strokeStyle=colour;
    ctx.lineWidth=width;
    ctx.stroke(new Path2D(d));
  }
  function draw(seconds) {
    const t=seconds%8;
    const wave=tau*t/8;
    const pulse=(at,span)=>{
      const phase=(t-at)/span;
      return Math.abs(phase)<1 ? .5+.5*Math.cos(Math.PI*phase) : 0;
    };
    // Two short gathering motions, a larger pull and a pause to inspect the weave.
    const gather=pulse(.66,.66)+.72*pulse(2.58,.56)+.81*pulse(5.55,.82);
    const pull=pulse(1.53,.81)+.72*pulse(3.34,.65)+pulse(6.46,.9);
    const look=pulse(4.25,.85);
    const turn=(1.7*Math.sin(3*wave)-9*gather+11*pull+4*look)*rad;
    const nod=(-6*gather+8*pull+10*look)*rad;
    const sway=rad*(1.32*Math.sin(wave*3-.6)+1.15*pulse(1.95,1.05)
      -.7*pulse(3.1,.75)+1.5*pulse(6.85,.88));
    const blink=Math.max(pulse(.73,.115),pulse(3.95,.105),pulse(5.46,.106),pulse(7.34,.12));
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,size,size);
    ctx.save();
    // Keep the perch behind the bird as the wing uncovers it.
    stroke('M1000 239 Q1030 302 922 421','#252e1d',28);
    stroke('M995 235 Q1020 302 917 418','#4a4829',6);
    stroke('M960 141 Q980 115 1001 108','#44472a',6);
    branch();
    rotate(982,121,rad*(2.2*Math.sin(2*wave)+.95*Math.sin(5*wave)));
    leaves();
    ctx.restore();
    ctx.save();
    rotate(901,392,sway);
    const [nx,ny]=point(573,761);
    // The upper legs tuck under the feathers behind the hip pivot.
    stroke('M827 398 L869 382 M872 407 L904 392','#302817',12);
    stroke('M822 397 L862 383 M871 405 L895 394','#826947',3);
    nest();
    ctx.restore();
    ctx.save();
    rotate(898,390,turn);
    bird();
    rotate(706,242,nod);
    const [bx,by]=point(603,367);
    head();
    if(blink>.01){
      ctx.save();
      ctx.translate(636.5,281);
      ctx.rotate(-.67);
      ctx.beginPath();ctx.ellipse(0,0,16.6,14.2,0,0,tau);ctx.clip();
      ctx.fillStyle='#b85b0f';
      ctx.fillRect(-18,-15,36,15*blink);
      ctx.fillRect(-18,15*(1-blink),36,16);
      stroke('M-16 '+(-14+14*blink)+' q16 5 32 0','#47200f',2.7);
      ctx.restore();
    }
    ctx.restore();
    const taut=pull-.6*gather;
    const low=831+13*Math.sin(3*wave-.8)-41*taut;
    const side=32+29*taut+8*Math.sin(3*wave);
    const mid=463-24*taut+11*Math.sin(3*wave+.8);
    const path='M'+bx+' '+by+' C'+(bx-58)+' '+(by+137)+' 374 '+mid+' 258 '+mid+
      ' C126 '+mid+' '+side+' '+(mid+82)+' '+side+' '+(mid+181)+
      ' C'+side+' '+(low-68)+' 144 '+low+' 268 '+low+
      ' C386 '+low+' '+(nx-86)+' '+(ny+11)+' '+nx+' '+ny;
    stroke(path,'#063e39',7);
    stroke(path,'#168170',1.5);
  }
  let running=!reduced.matches, visible=true, frame=0, last=0, elapsed=0;
  function step(now){
    if(!last)last=now;
    if(now-last>=32){
      elapsed+=Math.min(now-last,90);
      last=now;
      draw(elapsed/1000);
    }
    frame=requestAnimationFrame(step);
  }
  function sync(){
    cancelAnimationFrame(frame);
    last=0;
    control.setAttribute('aria-label',running?'Pause weaverbird animation':'Play weaverbird animation');
    control.title=control.getAttribute('aria-label');
    control.dataset.state=running?'playing':'paused';
    if(running && visible && !document.hidden)frame=requestAnimationFrame(step);
  }
  function reveal(){
    draw(elapsed/1000);
    scene.classList.add('animated');
  }
  control.onclick=()=>{
    running=!running;
    if(running)reveal();
    sync();
  };
  reduced.addEventListener('change',()=>{
    running=!reduced.matches;
    if(running)reveal();else scene.classList.remove('animated');
    sync();
  });
  document.addEventListener('visibilitychange',sync);
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()}).observe(scene);
  }
  if(running)reveal();
  control.hidden=false;
  sync();
})().catch(()=>{ /* Keep the static, fully illustrated hero if canvas is unavailable. */ });
