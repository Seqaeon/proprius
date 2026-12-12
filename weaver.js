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
    return (target=ctx) => target.drawImage(part,x,y);
  }
  const branch=layer(630,0,420,321,'M630 0H1040L989 111L966 142L1040 240V258L1000 265L960 215L914 163L637 60Z');
  const leaves=layer(962,0,292,326,'M989 111L1030 0H1254V326H1085L1027 173L979 132Z');
  const nest=layer(510,382,627,872,'M757 425L831 391L860 388L885 394L911 401L926 395L966 392L949 446L1103 674L1130 1254H510V819L566 770L574 746L576 677Z');
  const bird=layer(558,140,648,402,'M666 159L795 143L907 182L981 241L1019 277L1106 319L1206 512L1194 542L1099 511L992 419L971 390L936 392L913 405L898 403L889 392L862 389L735 358L685 318L653 288Z');
  const head=layer(560,146,240,229,'M560 158H726Q819 253 703 317L664 331L635 352L603 371L565 344Z');
  // Keep the 17 reed paths on their original choreography timeline.
  // Reserve a second for each flight. Idle motion runs in real seconds.
  const buildSeconds=10;
  function buildPhase(seconds){
    if(seconds<1.5)return seconds*6;
    if(seconds<2.5)return 9+(seconds-1.5)*3;
    if(seconds<7.5)return 12+(seconds-2.5)*7.2;
    if(seconds<8.5)return 48+(seconds-7.5)*3;
    return 51+(seconds-8.5)*6;
  }
  const mix = (a,b,f) => a + (b-a)*f;
  const ease = (a,b,t) => {
    const f=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return f*f*(3-2*f);
  };
  const bump = (t,at,width) => Math.abs(t-at)<width ? .5+.5*Math.cos(Math.PI*(t-at)/width) : 0;
  const rotate=(x,y,a)=>{
    ctx.translate(x,y);
    ctx.rotate(a);
    ctx.translate(-x,-y);
  };
  function stroke(d,colour,width,c=ctx){
    c.lineCap='round';
    c.strokeStyle=colour;
    c.lineWidth=width;
    c.stroke(typeof d==='string' ? new Path2D(d) : d);
  }

  // Each pass has a leading reed (from the previous knot to the bill),
  // the supporting weave and the width of the newly packed material.
  // The first three passes hang the frame. The next twelve are worked
  // from the side. The final pair ties the shoulder back to the perch.
  const passes=[
    [15,'M814 437 C965 615 681 771 734 539 Q753 483 795 462',
        'M800 448 C1010 653 615 782 747 510 M830 464 Q853 565 748 619'],
    [18,'M792 455 C566 693 964 950 953 697 Q935 574 835 492',
        'M789 464 C624 737 1071 1019 923 626 Q893 544 810 483 M779 488 C630 725 784 801 897 732'],
    [20,'M844 478 C1008 650 976 905 770 879 C502 844 628 655 745 524',
        'M778 484 C531 725 697 943 902 811 Q1050 670 837 489 M811 479 Q941 673 692 807'],
    [34,'M846 482 C903 614 1057 738 887 832 Q663 956 657 720 Q655 606 799 554',
        'M826 466 C642 568 552 821 690 894 Q845 972 930 747 Q984 554 826 466 M860 511 Q783 690 627 680'],
    [36,'M805 495 C593 683 923 979 995 811 C1083 631 826 530 734 648',
        'M796 473 Q626 630 878 854 Q1046 912 1020 720 Q993 574 852 495 M661 689 Q860 531 1011 690'],
    [27,'M784 510 C639 703 481 784 612 987 C766 1183 1087 982 974 738 Q897 635 713 709',
        'M771 511 C654 700 487 949 740 1020 C972 1088 1110 856 976 659 M605 738 Q870 901 1002 660'],
    [29,'M898 555 C1184 811 1016 1123 806 1147 C572 1155 444 875 702 761',
        'M841 515 C1197 784 987 1195 714 1098 Q494 1023 619 756 M939 589 Q1069 813 756 932'],
    [30,'M799 546 C664 807 407 959 677 1148 C916 1298 1165 870 950 771 Q855 710 694 825',
        'M815 523 C786 736 456 976 659 1145 C916 1346 1225 725 900 647 M970 662 Q1062 886 827 1127'],
    [38,'M752 536 C481 966 650 1328 935 1150 C1128 1023 1039 765 828 822 Q689 866 647 921',
        'M773 529 C598 906 499 1238 831 1214 C1064 1203 1193 706 862 562 M566 891 C752 700 1080 915 993 1077'],
    [40,'M947 600 C1173 807 930 1179 656 1134 Q439 997 689 869 Q932 829 804 1058',
        'M559 864 C511 1217 911 1392 1031 1014 Q1091 764 853 728 M582 822 Q896 767 1002 1065 M690 1172 Q894 1020 759 816'],
    [44,'M618 711 C354 1205 1139 1278 1071 821 Q1063 716 861 756 Q569 832 601 1016 Q615 1085 721 1070',
        'M565 831 C534 1203 981 1397 1055 943 Q1072 707 812 809 M667 1184 Q1136 1125 933 738 M847 1235 Q1109 1035 934 847'],
    [52,'M1026 731 C1184 1008 922 959 689 1075 C536 1140 512 890 726 859',
        'M1036 677 C1220 1158 443 1226 577 945 Q712 766 824 953 M1045 749 Q1128 1057 705 1197 M887 838 Q769 1172 610 1111'],
    [63,'M783 1042 Q794 833 640 896 Q505 960 611 1082 Q750 1197 937 1144 Q1096 1060 919 910 Q826 834 698 839',
        'M567 936 Q810 643 830 1008 Q810 1227 611 1093 M691 1199 Q1123 1134 937 866 M1076 832 Q1103 1124 844 1230'],
    [76,'M1045 692 Q1142 886 978 964 Q698 1085 642 1083 C532 1062 558 932 718 867',
        'M574 894 Q602 1191 900 1182 Q1114 1114 1039 827 M584 771 Q787 637 1006 749 M549 922 Q834 636 1046 945'],
    [86,'M978 963 C1026 696 894 552 688 729',
        'M795 1216 C502 1174 475 759 758 680 Q1015 578 1061 862 M926 1167 Q1114 984 904 686 M1066 875 Q958 1203 690 1133'],
    [82,'M572 887 Q839 615 1056 852 Q981 521 775 593',
        'M552 920 Q558 603 813 502 Q1081 619 1066 928 M635 656 Q876 455 1016 734 M864 482 Q799 685 608 830'],
    [80,'M955 982 C1082 689 739 652 822 478',
        'M615 776 Q789 438 975 666 M663 638 Q818 584 804 439 M859 525 Q977 637 908 829'],
    [85,'M564 882 Q755 784 877 698 Q990 606 790 465',
        'M782 424 Q872 670 1041 712 M740 498 Q567 831 904 914 M844 474 Q1092 693 970 961']
  ];

  // Pre-sample the spines once. A loose fibre keeps its fixed end while
  // tension propagates along its length from the bird's moving bill.
  const reeds=passes.map(([width,spine,weft],i)=>{
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d',spine);
    const length=path.getTotalLength();
    const points=Array.from({length:97},(_,j)=>path.getPointAtLength(j*length/96));
    const backing=new Path2D(weft);
    const start=i*3+(i>=3?3:0)+(i>=15?3:0);
    return {start,points,width,backing,spine:new Path2D(spine)};
  });

  // Keep completed work in a cropped buffer. Only the current reed and
  // the widening rows behind it need to be evaluated on each frame.
  function buffer(){
    const c=document.createElement('canvas');
    c.width=622;c.height=872;
    const g=c.getContext('2d');
    g.translate(-510,-382);
    g.lineJoin='round';
    return g;
  }
  const fixed=buffer(), cloth=buffer();
  let packed=-1;
  function pack(g,r,f){
    stroke(r.backing,'#072f25',r.width*f,g);
    stroke(r.spine,'#072f25',(r.width+7)*f,g);
  }
  function weave(t){
    const count=reeds.filter(r=>t>=r.start+3).length;
    if(packed!==count){
      fixed.clearRect(510,382,622,872);
      stroke('M788 447 Q821 410 869 490 M768 468 Q836 484 841 453','#111',62,fixed);
      stroke('M889 469 L959 389','#111',45,fixed);
      stroke('M794 446 Q675 601 784 592 Q883 589 837 465 M809 450 Q925 636 760 637 Q706 580 803 470','#111',18,fixed);
      for(const r of reeds.slice(0,count)) pack(fixed,r,1);
      packed=count;
    }
    if(count===reeds.length){nest();return;}
    const next=reeds[count];
    const f=ease(.48,2.85,t-next.start);
    cloth.clearRect(510,382,622,872);
    cloth.drawImage(fixed.canvas,510,382);
    if(f>0)pack(cloth,next,f);
    if(t>54) {
      cloth.globalAlpha=ease(54,56.95,t);
      cloth.fillRect(510,382,622,872);
      cloth.globalAlpha=1;
    }
    // Close the entrance's shadow only once its rim can hold its shape.
    const depth=ease(34,40,t);
    if(depth>0){
      cloth.beginPath();
      cloth.ellipse(688,985,102*depth,110*depth,.24,0,tau);
      cloth.fill();
    }
    cloth.globalCompositeOperation='source-in';
    nest(cloth);
    cloth.globalCompositeOperation='source-over';
    ctx.drawImage(cloth.canvas,510,382);
  }
  // Body poses are measured about the hip. Mirror only while the bird
  // is outside the frame. On the wall the feet grip below the bill.
  const perch={x:898,y:390,angle:0,nod:0,scale:1};
  const tilts=[36,38,35,35,28,19,0,0,17,23,30,37];
  const sidePose=(i)=>{
    const {x,y}=reeds[i].points.at(-1);
    const angle=tilts[i-3], a=angle*rad;
    const scale=.85;
    return {x:x-(295*Math.cos(a)-23*Math.sin(a))*scale,
      y:y+(295*Math.sin(a)+23*Math.cos(a))*scale,angle,nod:0,scale};
  };
  function blend(a,b,f){
    return {x:mix(a.x,b.x,f),y:mix(a.y,b.y,f),angle:mix(a.angle,b.angle,f),
      nod:mix(a.nod,b.nod,f),scale:mix(a.scale,b.scale,f)};
  }
  function pose(t){
    const i=Math.min(16,Math.max(0,reeds.findLastIndex(r=>r.start<=t)));
    const s=t-reeds[i].start;
    const tug=.52*bump(s,.85,.85);
    const tuck=.67*bump(s,2.05,.95);
    const side=t>=10.35 && t<49.45;
    let p={...perch};
    if(side){
      const k=Math.min(14,Math.max(3,i));
      p=sidePose(k);
      if(k<14)p=blend(p,sidePose(k+1),ease(.72,3,s));
      // Keep the belly close to the surface on the lower courses.
      const minX=427+.001*(895-p.y)**2;
      p.x=Math.max(p.x,minX);
      const shift=t<12||t>=48 ? 0 : Math.sin(Math.PI*s/3);
      p.x-=shift*10+19*tug;
      p.y-=shift*21+16*tug;
      p.angle+=tug*8-tuck*2;
      p.nod+=tug*12-tuck*5;
    }else{
      p.angle=1.5*Math.sin(t*.7)+10*tug-24*tuck;
      p.nod=9*tug-12*tuck;
    }
    // Two short flights with separate takeoff, glide and landing arcs.
    const flight=t>=9&&t<12 || t>=48&&t<51;
    if(flight){
      let u;
      if(t<10.35){
        u=ease(9,10.35,t);
        p=blend(perch,{x:-445,y:527,angle:4,nod:16,scale:.83},u);
        p.y-=146*Math.sin(Math.PI*u);
      }else if(t<12){
        u=ease(10.35,12,t);
        p=blend({x:-435,y:548,angle:9,nod:13,scale:.85},sidePose(3),u);
        p.y-=119*Math.sin(Math.PI*u);
      }else if(t<49.45){
        u=ease(48,49.45,t);
        p=blend(sidePose(14),{x:786,y:-465,angle:52,nod:11,scale:.84},u);
        p.x-=155*Math.sin(Math.PI*u);
      }else{
        u=ease(49.45,51,t);
        p=blend({x:1642,y:194,angle:-6,nod:18,scale:.89},perch,u);
        p.y-=40*Math.sin(Math.PI*u);
      }
      p.fold=(t<10.35||t>=48&&t<49.45) ? ease(0,.13,u) : ease(1,.87,u);
      p.flap=Math.sin(Math.PI*u)**.6;
      p.y+=p.flap*11*Math.sin(11*tau*t/3);
    }
    p.side=side;
    p.blink=Math.max(bump(s,.9,.105),bump(s,2.42,.095),bump(t,58.29,.11));
    return p;
  }
  function transform(p){
    ctx.translate(p.x,p.y);
    ctx.scale(p.side?-p.scale:p.scale,p.scale);
    ctx.rotate(p.angle*rad);
    ctx.translate(-898,-390);
  }
  function bill(p){
    ctx.save();
    transform(p);
    rotate(706,242,p.nod*rad);
    const tip=ctx.getTransform().transformPoint({x:603,y:367});
    ctx.restore();
    return tip;
  }
  // Fan the primary feathers out from the wrist through the upstroke.
  const fan=document.createElement('canvas');
  fan.width=445;fan.height=330;
  const feathers=fan.getContext('2d');
  for(let i=0;i<12;i++){
    feathers.save();
    feathers.translate(45,272);
    feathers.rotate((i*4.4-43)*rad);
    const span=350-1.43*i*i;
    feathers.scale(span/350,1);
    const quill=new Path2D('M0 -19 Q161 -53 350 0 Q312 33 145 28 Q60 24 0 12Z');
    const shade=feathers.createLinearGradient(0,-28,0,31);
    for(const [stop,ink] of [[0,'#411e08'],[.22,'#e68804'],[.52,'#ffc43c'],[.58,'#58310b'],[.64,'#be6508'],[1,'#361d06']]){
      shade.addColorStop(stop,ink);
    }
    feathers.fillStyle=shade;feathers.fill(quill);
    stroke(quill,'#512609',2,feathers);
    for(let j=22;j<315;j+=4){
      stroke('M'+j+' 3 l35 -16','#54220673',1,feathers);
    }
    feathers.restore();
  }
  function wing(lift,far){
    ctx.save();
    ctx.translate(far?797:818,far?238:259);
    ctx.rotate((26-lift*(far?138:109))*rad);
    ctx.scale(1,.24+lift*.76);
    ctx.drawImage(fan,-45,-272);
    ctx.restore();
  }
  function drawBird(p,t){
    ctx.save();
    transform(p);
    const lift=p.flap*(.55+.45*Math.sin(tau*5.5*t));
    if(lift>.04)wing(lift,true);
    bird();
    if(lift>.04)wing(lift,false);
    rotate(706,242,p.nod*rad);
    head();
    const blink=p.blink;
    if(blink>.01){
      ctx.translate(636.5,281);
      ctx.rotate(-.67);
      ctx.beginPath();ctx.ellipse(0,0,16.6,14.2,0,0,tau);ctx.clip();
      ctx.fillStyle='#b85b0f';
      ctx.fillRect(-18,-15,36,15*blink);
      ctx.fillRect(-18,15*(1-blink),36,16);
      stroke('M-16 '+(-14+14*blink)+' q16 5 32 0','#47200f',2.7);
    }
    ctx.restore();
  }

  // Grip points follow the left contour. The knee folds during flight.
  function feet(p,t){
    ctx.save();
    transform(p);
    const m=ctx.getTransform();
    ctx.restore();
    for(const offset of [-22,18]){
      const leg=m.transformPoint({x:(p.side?846:887)+offset,y:371});
      const fold=p.fold||0;
      const h=p.y+offset*.68;
      const rim=548+.00095*(890-h)**2+(t<18?54*ease(18,16,t):0);
      const x=mix(p.side?rim+7+offset*.4:814+offset,leg.x+(p.side?-29:29),fold);
      const y=mix(p.side?h:429+offset*.25,leg.y+54,fold);
      const d='M'+leg.x+' '+leg.y+' Q'+(leg.x+(p.side?12:-9))+' '+(leg.y+24)+' '+x+' '+y;
      stroke(d,'#201f13',14);
      stroke(d,'#8a7050',7);
      stroke(d,'#e3c799',2);
      if(p.side || fold>.05){
        for(let j=-1;j<=1;j++){
          const claw='M'+x+' '+y+' q25 '+(j*19)+' 20 '+(j*39+5);
          stroke(claw,'#252418',7);
          stroke(claw,'#ae9067',2.3);
        }
      }
    }
  }
  // A loose end hangs in a catenary-like bow. Feed it through the rim,
  // take up the slack and let the last few centimetres spring into place.
  function layReed(r,t,tip,gold){
    const s=t-r.start;
    const tight=ease(.32,2.78,s);
    const loose=1-tight;
    const end=r.points.at(-1);
    const dx=tip.x-end.x,dy=tip.y-end.y;
    const take=r.start===0 ? 1 : ease(0,.36,s);
    const held=take*(1-ease(2.39,2.89,s));
    const curve=new Path2D();
    const bow=(r.start<9||r.start>48 ? 540:284)*loose*take;
    const jerk=1-.32*bump(s,.78,.48)-.16*bump(s,1.61,.34);
    for(let j=0;j<=96;j++){
      const v=j/96;
      const point=r.points[j];
      const weight=v**(1+3*tight);
      const slack=Math.sin(v*Math.PI)*bow*jerk;
      const x=point.x+dx*held*weight-slack*(.82+.18*Math.sin(5*v+t*.6));
      const room=Math.min(1,(1240-point.y)/190);
      const y=point.y+dy*held*weight+slack*room*(.26-.34*Math.cos(v*tau));
      curve.lineTo(x,y);
    }
    const ink=gold?['#462d09','#c4841d','#ffdb69']:['#09281d','#147055','#8ebd81'];
    const width=13*(r.start===0?1:take)*(1-ease(2.58,3,s));
    if(width<.1)return;
    stroke(curve,ink[0],width);
    stroke(curve,ink[1],width*.76);
    stroke(curve,ink[2],width*.36);
    stroke(curve,ink[1],width*.22);
    stroke(curve,ink[0],width*.08);
  }
  function resting(seconds){
    const t=seconds%8, wave=tau*t/8;
    const pulse=(at,span)=>bump(t,at,span);
    const gather=pulse(.66,.66)+.72*pulse(2.58,.56)+.81*pulse(5.55,.82);
    const pull=pulse(1.53,.81)+.72*pulse(3.34,.65)+pulse(6.46,.9);
    const look=pulse(4.25,.85);
    return {...perch, wave, taut:pull-.6*gather,
      angle:1.7*Math.sin(3*wave)-9*gather+11*pull+4*look,
      nod:-6*gather+8*pull+10*look,
      sway:rad*(1.32*Math.sin(wave*3-.6)+1.15*pulse(1.95,1.05)
        -.7*pulse(3.1,.75)+1.5*pulse(6.85,.88)),
      blink:Math.max(pulse(.73,.115),pulse(3.95,.105),pulse(5.46,.106),pulse(7.34,.12))};
  }
  function draw(seconds) {
    const t=buildPhase(Math.min(buildSeconds,seconds));
    const idle=resting(Math.max(0,seconds-buildSeconds));
    const settle=ease(9.55,buildSeconds,seconds);
    const p=seconds>=buildSeconds ? idle : pose(t);
    if(seconds<buildSeconds) {
      p.angle*=1-settle;
      p.blink=Math.max(bump(seconds,.72,.11),bump(seconds,4.7,.11),bump(seconds,9.24,.11));
    }
    const sway=mix(rad*(1.1*Math.sin(seconds*3-.6)+.66*Math.sin(seconds*5.5)),idle.sway,settle);
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,size,size);
    ctx.save();
    stroke('M1000 239 Q1030 302 922 421','#252e1d',28);
    stroke('M995 235 Q1020 302 917 418','#4a4829',6);
    stroke('M960 141 Q980 115 1001 108','#44472a',6);
    branch();
    rotate(982,121,rad*(2.2*Math.sin(seconds*1.57)+.95*Math.sin(seconds*3.93)));
    leaves();
    ctx.restore();
    ctx.save();
    rotate(901,392,sway);
    weave(t);
    const tip=ctx.getTransform().inverse().transformPoint(bill(p));
    const active=reeds.findIndex(r=>t>=r.start && t<r.start+3);
    if(active>=0)layReed(reeds[active],t,tip,active%3===1);
    if(t>=54){
      const slack=1-ease(54,57,t);
      const {wave,taut}=idle;
      const low=831+13*Math.sin(3*wave-.8)-41*taut;
      const side=32+29*taut+8*Math.sin(3*wave);
      const mid=463-24*taut+11*Math.sin(3*wave+.8);
      const path='M'+tip.x+' '+tip.y+' C'+(tip.x-58)+' '+(tip.y+137)+' 374 '+mid+' 258 '+mid+
        ' C126 '+mid+' '+side+' '+(mid+82)+' '+side+' '+(mid+181)+
        ' C'+side+' '+(low-68)+' 144 '+low+' 268 '+low+' C386 '+low+' 487 772 573 761';
      ctx.globalAlpha=1-slack;
      stroke(path,'#063e39',7);
      stroke(path,'#168170',1.5);
    }
    ctx.restore();
    feet(p,t);
    drawBird(p,seconds);
  }
  let running=!reduced.matches, visible=true, frame=0, last=0, elapsed=0;
  function step(now){
    if(!last)last=now;
    if(now-last>=32){
      elapsed+=now-last;
      last=now;
      draw(elapsed/1000);
    }
    frame=requestAnimationFrame(step);
  }
  function sync(){
    cancelAnimationFrame(frame);
    last=0;
    const action=running?'Pause':'Play';
    control.setAttribute('aria-label',action+' weaverbird animation');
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
    if(running)reveal();
    else scene.classList.remove('animated');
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
