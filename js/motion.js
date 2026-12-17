'use strict';
// A continuous sky behind both columns. Layers travel at different depths
// in pixels per second, independently of frame rate and page transitions.
(() => {
  const sky=$('#dust'),ctx=sky.getContext('2d');
  if(!ctx)return;
  const TAU=Math.PI*2;
  let w,h,stars=[],clock=0,prev=0,id;
  const still=()=>root.classList.contains('still');
  const drift=1.08;
  const between=(lo,hi)=>lo+Math.random()*(hi-lo);
  let meteor=null, nextMeteor=between(6,12);
  function sprite(radius,spikes,white) {
    const s=document.createElement('canvas');s.width=s.height=64;
    const g=s.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
    r.addColorStop(0,'white');r.addColorStop(radius,white?'#dcf5ff':'#95d7ff');
    r.addColorStop(radius+.042,'#70c8ffc4');r.addColorStop(.25,'#358aff49');
    r.addColorStop(.54,'#286aff14');r.addColorStop(1,'#005fff00');
    g.fillStyle=r;g.fillRect(0,0,64,64);
    if(spikes) {
      const l=g.createLinearGradient(0,0,64,0);
      ['#65aaff00','#bfefff2a','#e4fdffeb','#bfefff2a','#65aaff00'].forEach((c,i)=>l.addColorStop(i/4,c));
      g.fillStyle=l;g.fillRect(0,31,64,2);g.translate(64,0);g.rotate(Math.PI/2);g.fillRect(0,31,64,2);
    }
    return s;
  }
  const lights=[sprite(.15,false,false),sprite(.105,false,true),sprite(.058,true,true)];
  // Use the sky's clock so changing pages never restarts the countdown.
  function shootingStar(){
    if(clock<nextMeteor)return;
    if(!meteor){
      const angle=between(.28,.68);
      const direction=Math.random()<.5?-1:1;
      const travel=Math.min(w*.57,h*.68,510)*between(.62,1);
      const dx=direction*travel*Math.cos(angle),dy=travel*Math.sin(angle);
      const pad=.04*w+Math.abs(dx)*.5;
      meteor={
        start:clock, life:between(.82,1.16),dx,dy,
        x:between(pad,w-pad)-dx*.5,y:between(h*.07,h*.90-dy),
        trail:travel*between(.31,.47),intensity:between(.68,.94)
      };
    }
    const m=meteor, p=(clock-m.start)/m.life;
    if(p>=1){
      meteor=null;
      nextMeteor=clock+between(18,40);
      return;
    }
    // The ice-blue tail grows from the head, tapers, and fades away.
    const length=m.trail*Math.min(1,p*3.5)*(1-.38*p);
    if(length<1)return;
    ctx.save();
    ctx.translate(m.x+m.dx*p,m.y+m.dy*p);
    ctx.rotate(Math.atan2(m.dy,m.dx));
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=m.intensity*Math.sin(Math.PI*p)**.82;
    const tail=ctx.createLinearGradient(-length,0,0,0);
    tail.addColorStop(0,'#3275ff00');tail.addColorStop(.61,'#4aabff70');
    tail.addColorStop(.93,'#97dcffeb');tail.addColorStop(1,'#f3fcff');
    ctx.fillStyle=tail;
    ctx.drawImage(lights[1],0,0,32,64,-length*.54,-2.5,length*.54,5);
    ctx.beginPath();ctx.moveTo(-length,0);ctx.lineTo(0,-.78);
    ctx.lineTo(0,.78);ctx.fill();
    ctx.drawImage(lights[1],-10,-10,20,20);
    ctx.restore();
  }
  function resize() {
    const scale=Math.min(devicePixelRatio||1,1.8,2400/innerWidth);
    w=innerWidth;h=innerHeight;sky.width=w*scale;sky.height=h*scale;
    ctx.setTransform(scale,0,0,scale,0,0);
    let seed=137;
    const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
    const count=Math.max(155,Math.min(1240,Math.round(w*h/2100)));
    stars=Array.from({length:count},(_,i)=>{
      const depth=rand(),x=rand(),d=rand();
      const kind=d>.974?2:d>.80?1:0;
      const size=[3.3+rand()*3.5,8+rand()*6,18+rand()*13][kind];
      const y=i%5?rand():.88-.88*x+(rand()+rand()-1)*.23;
      return {x:x*(w+40),y:y*h,light:lights[kind],size,
        strength:(.5+.5*rand())*[.55,.77,1][kind],
        phase:rand()*TAU,speed:drift*(.65+depth*depth*3.15),freq:.28+rand()*.78};
    });
    paint();
  }
  function paint(){
    ctx.clearRect(0,0,w,h);
    for(const s of stars){
      const x=(s.x+clock*s.speed)%(w+40)-20;
      const y=s.y+Math.sin(s.phase+clock*.049)*1.6;
      ctx.globalAlpha=s.strength*(.79+.21*Math.sin(clock*s.freq+s.phase));
      ctx.drawImage(s.light,x-s.size/2,y-s.size/2,s.size,s.size);
    }
    ctx.globalAlpha=1;
    if(!still()&&!document.hidden)shootingStar();
  }
  function draw(now) {
    id=requestAnimationFrame(draw);
    const dt=now-prev;
    if(dt<40)return;
    if(prev)clock+=Math.min(dt,125)*.001;
    prev=now;paint();
  }
  function run(){
    cancelAnimationFrame(id);prev=0;
    if(!still()&&!document.hidden)id=requestAnimationFrame(draw);
    else if(meteor){
      meteor=null;nextMeteor=clock+between(18,40);
      paint();
    }
  }
  window.addEventListener('resize',resize);
  window.addEventListener('motionchange',run);
  document.addEventListener('visibilitychange',run);
  resize();run();
})();

// Perspective projection of an icosahedron and three tilted rings.
// Negative z is behind the core. Paint the back and front ring arcs separately.
(() => {
  const canvas=$('#core'),ctx=canvas.getContext('2d');
  if(!ctx)return;
  let variant=0;
  const phi=(Math.sqrt(5)+1)/2,vertices=[],edges=[];
  function shape(){
    vertices.length=0;edges.length=0;
    if(variant===0){
  for(const a of [-1,1])for(const b of [-phi,phi]) vertices.push([0,a,b],[a,b,0],[b,0,a]);
    }else if(variant===1){
      for(const i of [-1,1]) for (const j of [-1,1])for(const k of [-1,1])vertices.push([i,j,k]);
    }else {
      for(const i of [-1.42,1.42])vertices.push([i,0,0],[0,i,0],[0,0,i]);
    }
  for(let i=0;i<vertices.length;i++)for(let j=0;j<i;j++) {
    if(Math.hypot(...vertices[i].map((n,k)=>n-vertices[j][k]))<2.01)edges.push([i,j]);
  }
  }
  shape();
  $('#remix').onclick=()=>{variant=(variant+1)%3;shape();audio.cue('confirm');sync()};
  const mul=([x,y,z],v)=>[x*v,y*v,z*v];
  function rotate([x,y,z],ax,ay) {
    const ny=y*Math.cos(ax)-z*Math.sin(ax), nz=z*Math.cos(ax)+y*Math.sin(ax);
    return [x*Math.cos(ay)+nz*Math.sin(ay),ny,nz*Math.cos(ay)-x*Math.sin(ay)];
  }
  let ax=.43, ay=.68, dragging, last=0, id, visible=true;
  function render(t) {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w || !h)return;
    const ratio=Math.min(2,devicePixelRatio);
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    }
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,w,h);
    if(!dragging && last && !root.classList.contains('still')) ay+=Math.min(50,t-last)*.00034;
    last=t;
    const radius=.425*Math.min(w,h);
    function project([x,y,z]) {
      const scale=radius*4/(4-z);
      return [w*.5+x*scale,h*.5+y*scale];
    }
    const align=p=>rotate(p,ax,ay);
    const halo=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,radius*1.13);
    halo.addColorStop(0,'#67baff85');halo.addColorStop(.45,'#4278ff33');halo.addColorStop(1,'#6688ff00');
    ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
    const orbits=[.66,.83,1].map((r,j)=>Array.from({length:201},(_,i)=>{
      const theta=i*Math.PI/100;
      return align(rotate([r*Math.cos(theta),r*Math.sin(theta),0],.7+j*.98,.6-j*.51));
    }));
    function rings(front) {
      orbits.forEach((ring,j)=>{
        ctx.lineWidth=j===2?1.2:1.6;
        ctx.strokeStyle=front?['#caf6ff','#62b4ff','#928bff'][j]:'#658dde75';
        ctx.beginPath();
        for(let i=1;i<ring.length;i++) {
          if((ring[i][2]>0)!==front)continue;
          ctx.moveTo(...project(ring[i-1]));ctx.lineTo(...project(ring[i]));
        }
        ctx.stroke();
        const p=ring[41+j*67];
        if((p[2]>0)===front){
          ctx.fillStyle=front?'#a5ecff':'#478dc6';
          ctx.beginPath();ctx.arc(...project(p),3+p[2],0,2*Math.PI);ctx.fill();
        }
      });
    }
    rings(false);
    const points=vertices.map(v=>align(mul(v,.265)));
    edges.sort(([a,b],[c,d])=>points[a][2]+points[b][2]-points[c][2]-points[d][2]);
    for(const [a,b] of edges) {
      const front=(points[a][2]+points[b][2])>0;
      ctx.strokeStyle=front?'#e4f6ff':'#62aeff88';ctx.lineWidth=front?1.8:.9;
      ctx.beginPath();ctx.moveTo(...project(points[a]));ctx.lineTo(...project(points[b]));ctx.stroke();
    }
    for(const p of points){ctx.fillStyle='#d6ecff';ctx.beginPath();ctx.arc(...project(p),2+p[2],0,2*Math.PI);ctx.fill()}
    rings(true);
  }
  function loop(t) {
    if(t-last>26)render(t);
    id=requestAnimationFrame(loop);
  }
  function sync() {
    cancelAnimationFrame(id);last=0;
    if($('#projects').hidden || $('#site').hidden || document.hidden || !visible)return;
    render(performance.now());
    if(!root.classList.contains('still'))id=requestAnimationFrame(loop);
  }
  canvas.addEventListener('pointerdown',e=>{
    dragging=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);audio.cue('tap');
  });
  canvas.addEventListener('pointermove',e=>{
    if(!dragging)return;
    ay+=(e.clientX-dragging[0])*.012;ax-=(e.clientY-dragging[1])*.012;
    dragging=[e.clientX,e.clientY];render(performance.now());
  });
  canvas.onlostpointercapture=()=>dragging=null;
  canvas.onkeydown=e=>{
    const d={ArrowRight:[.16,0],ArrowLeft:[-.16,0],ArrowDown:[0,-.16],ArrowUp:[0,.16]}[e.key];
    if(!d)return;
    e.preventDefault();ay+=d[0];ax+=d[1];render(performance.now());
  };
  if('IntersectionObserver'in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting;sync()}).observe(canvas);
  for(const name of ['resize','projectchange','motionchange']) window.addEventListener(name,sync);
  document.addEventListener('visibilitychange',sync);
  sync();
})();

// The contact signature uses the exact silhouette of the home monogram.
// Each particle has its own depth, velocity and release time.
(() => {
  const cv=$('#signature'),g=cv.getContext('2d');
  if(!g)return;
  const outline=new Path2D('M37 5H17L3 19l7 7h23l-7 7H9l-8 8h28l15-15-8-7H15l6-6h8z');
  const spark=new Path2D('M44 0c.9 6.9 2.6 8.5 10 9.7-7.2 1-9 2.8-10 10.3C42.8 12.6 41.3 11 34 9.7 41.4 8.6 43 6.8 44 0z');
  const dots=[],sin=Math.sin,cos=Math.cos;
  for(let i=0;i<18400;i++){
    const x=Math.random()*54,y=Math.random()*46;
    const star=g.isPointInPath(spark,x,y);
    if(star||g.isPointInPath(outline,x,y)){
      dots.push([x-27,y-23,(Math.random()-.5)*3.4,Math.random(),star,Math.random()*6.28]);
    }
  }
  let id,last=0,origin=0,boost=0,tilt=0;
  const paint=(t)=>{
    const still=root.classList.contains('still');
    if(!still)id=requestAnimationFrame(paint);
    if(t-last<34&&last)return;
    const phase=still?0:t*.001,entry=still?1:Math.min(1,(t-origin)/1000);
    const rot=sin(phase*.54)*.235+tilt, wave=cos(phase*.43)*.18;
    const c=cos(rot),s=sin(rot);
    last=t;
    g.setTransform(cv.width/72,0,0,cv.width/72,cv.width/2,cv.height/2);
    g.clearRect(-36,-36,72,72);
    g.globalCompositeOperation='lighter';
    const glow=g.createRadialGradient(17,-13,0,17,-13,15);
    glow.addColorStop(0,'#80dfff');glow.addColorStop(.25,'#146eff45');glow.addColorStop(1,'#226bff00');
    g.globalAlpha=.65*entry;g.fillStyle=glow;g.fillRect(0,-30,34,34);
    for(const [x,y,z,r,star,seed] of dots){
      const jitter=(1-entry)**3*(8+r*28)+Math.max(0,r-.84)**2*110+boost*6*r;
      const Z=z*c-x*s;
      const zoom=100/(100-Z);
      const X=(x*c+z*s)*zoom+sin(phase+seed)*jitter;
      const Y=(y+Z*wave)*zoom+cos(phase+seed)*jitter;
      const glint=cos(.12*x-.13*y+phase*1.25)**8;
      g.globalAlpha=(.3+.65*sin(phase+seed)**2)*(.93-r*.52)+.09;
      g.fillStyle=star?'#97efff':glint>.74?'#c6f6ff':r>.4?'#398dff':'#73d0ff';
      const radius=zoom*(.13+.19*(1-r)+.12*glint);
      g.fillRect(X,Y,radius,radius);
    }
    g.globalAlpha=1;boost*=.84;
  };
  function reset(){
    cancelAnimationFrame(id);
    if($('#contact').hidden||document.hidden||!cv.clientWidth)return;
    cv.width=cv.height=Math.min(1080,Math.round(cv.clientWidth*Math.min(2,devicePixelRatio)));
    origin=performance.now();last=0;paint(origin);
  }
  window.addEventListener('copied',()=>{if(!root.classList.contains('still'))boost=1});
  $('#contact').addEventListener('pointermove',e=>tilt=(e.clientX/innerWidth-.5)*.28);
  for(const event of ['pagechange','motionchange','resize'])window.addEventListener(event,reset);
  document.addEventListener('visibilitychange',reset);reset();
})();
