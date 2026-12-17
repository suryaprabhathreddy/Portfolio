'use strict';
// An instrument made of light. Three closed curves carry the same strands,
// so a change of shape can keep each thread and each spark in flight.
(() => {
  const home = $('#hero'), canvas = home.querySelector('#globe');
  const ctx = canvas.getContext('2d', {willReadFrequently:true});
  if (!ctx) return;
  const stage = canvas.parentElement;
  const {sin, cos, abs, min, max, PI, sqrt, floor, round, exp} = Math;
  const tau = 2 * PI, count = 336;
  const clamp = (x, lo = 0, hi = 1) => min(hi, max(lo, x));
  const ease = x => x * x * (3 - 2 * x);
  const still = () => root.classList.contains('still');
  const visible = () => !document.hidden && !home.hidden && !root.classList.contains('recruiter');
  let seed = 12068;
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;

  // The three centre lines are parameterised in the same direction.
  const forms = ['Trefoil', 'Infinity', 'Starlight'];
  const spine = Array.from({length: count}, (_, i) => {
    const t = tau * i / count;
    const s = sin(t), c = cos(t), u = sin(2*t), v = cos(2*t);
    const a = 1.16 * s + 2.12 * u, b = 1.16 * c - 2.12 * v;
    const r = 1.48 + 1.78*(.5+.5*cos(4*t))**1.5;
    return {
      t,
      paths: [
        [a*.89 - b*.456, b*.89 + a*.456, -1.49*sin(3*t)],
        [3.05*s + .58*u, 1.56*u - 1.31*s, 1.04*c],
        [r*s, -r*c, 1.1*u]
      ],
      x:0, y:0, z:0, X:0, Y:0, Z:0, ax:0, ay:0, az:0, bx:0, by:0, bz:0, light:0
    };
  });
  const weights = [1, 0, 0], start = weights.slice();
  let form = 0, morph = 1, clock = 0, flash = 0, yaw = 0, pitch = 0;
  let lookX = 0, lookY = 0, targetX = 0, targetY = 0, drag, previous, frame;
  let width, height, side, pixels, light, image, scale, ox, oy;

  // A moving orthogonal frame along the curve. The two axes twist at
  // different rates from the highlight to make the material flow.
  function build() {
    const turn = yaw + lookX + .16*sin(clock*.39) + .16*weights[0];
    const tilt = pitch + lookY + .15*cos(clock*.33) - .11*weights[0];
    const c = cos(turn), s = sin(turn), d = cos(tilt), e = sin(tilt);
    const roll = .205*sin(clock*.28) + weights[2]*.21*cos(clock*.36);
    const cr = cos(roll), sr = sin(roll);
    const opening = .04 * flash;
    // Project the whole frame together, even when a curve turns edge-on.
    const xx=c*cr-s*e*sr, xy=-d*sr, xz=s*cr+c*e*sr;
    const yx=c*sr+s*e*cr, yy=d*cr, yz=s*sr-c*e*cr;
    const zx=-d*s, zy=e, zz=d*c;
    for (const p of spine) {
      let x=0, y=0, z=0;
      for (let j=0; j<3; j++) {
        const k = weights[j], v = p.paths[j];
        x+=k*v[0]; y+=k*v[1]; z+=k*v[2];
      }
      const ripple = 1 + .04*sin(4*p.t + clock*.6) + opening;
      p.X=x*ripple; p.Y=y*ripple; p.Z=z*ripple;
      p.x=(xx*x+xy*y+xz*z)*ripple;
      p.y=(yx*x+yy*y+yz*z)*ripple;
      p.z=(zx*x+zy*y+zz*z)*ripple;
    }
    let xmin=10, ymin=10, xmax=-10, ymax=-10;
    for (let i=0; i<count; i++) {
      const p=spine[i], q=spine[(i+count-1)%count], r=spine[(i+1)%count];
      const dx=r.X-q.X, dy=r.Y-q.Y, dz=r.Z-q.Z;
      const flat = sqrt(dx*dx + dy*dy + .0000001);
      const length = sqrt(flat*flat + dz*dz);
      const nx=-dy/flat, ny=dx/flat;
      const bx=-dz*ny/length, by=dz*nx/length, bz=flat/length;
      const twist = 2*p.t + .87*sin(3*p.t - .38*clock) + .31*clock;
      const w = (.84 + .125*sin(5*p.t + .5*clock) - .118*weights[1] - .24*weights[2])
        *(1+flash*.16)*(.4+.6*clamp(flat*12));
      const u = cos(twist)*w, v = sin(twist)*w;
      const ax=nx*u+bx*v, ay=ny*u+by*v, az=bz*v;
      const ex=bx*u-nx*v, ey=by*u-ny*v, ez=bz*u;
      p.ax=xx*ax+xy*ay+xz*az; p.bx=xx*ex+xy*ey+xz*ez;
      p.ay=yx*ax+yy*ay+yz*az; p.by=yx*ex+yy*ey+yz*ez;
      p.az=zx*ax+zy*ay+zz*az; p.bz=zx*ex+zy*ey+zz*ez;
      const spec = .5+.5*sin(p.t*5 - clock*1.32);
      const ray = .5+.5*cos(3*p.t - clock*.93);
      p.light = (.41 + .72*spec**4 + 1.63*ray**22) * (1+1.3*flash);
      const zoom = 13/(13-p.z), x=p.x*zoom, y=p.y*zoom;
      xmin=min(xmin,x); xmax=max(xmax,x); ymin=min(ymin,y); ymax=max(ymax,y);
    }
    scale = side * min(.149, .89/(xmax-xmin+1.44), .718/(ymax-ymin+1.46));
    ox = width*.5 - scale*(xmin+xmax)*.5;
    oy = height*.48 - scale*(ymin+ymax)*.5;
  }

  // Coarse depth field. The pass nearer the viewer screens out the far
  // strands without making the edges of the ribbons opaque.
  const grid=100, depth=new Float32Array(grid*grid);
  let gridScale;
  function shadows() {
    depth.fill(-10);
    gridScale=(grid-1)/width;
    const radius=scale*gridScale*1.02;
    for(let i=0;i<count;i+=3){
      const p=spine[i], zoom=scale*13/(13-p.z);
      const x=(ox+p.x*zoom)*gridScale, y=(oy+p.y*zoom)*gridScale;
      const inv=3.3/(radius*radius);
      for(let b=max(0,floor(y-radius)); b<=y+radius && b<grid; b++){
        const z=p.z-(y-b)*(y-b)*inv;
        for(let a=max(0,floor(x-radius));a<=x+radius && a<grid;a++){
          const j=b*grid+a;
          depth[j]=max(depth[j],z-(x-a)*(x-a)*inv);
        }
      }
    }
  }
  function transmit(x,y,z){
    x*=gridScale;y*=gridScale;
    const a=x|0, b=y|0, j=b*grid+a, u=x-a, v=y-b;
    const cover=(depth[j]*(1-u)+depth[j+1]*u)*(1-v)+(depth[j+grid]*(1-u)+depth[j+grid+1]*u)*v;
    return 1-.954*ease(clamp((cover-z-.41)/1.4));
  }

  // Two curved, fluted sheets of fibres, with fine loose strands outside.
  const fibres = Array.from({length: 208}, (_,i) => {
    let k=(i%84)/83, x=2*k-1, y=.39*(1-x*x), power=.135+.79*random()**3;
    if (i<168) {
      if (i>=84) { y=-y; power*=.69; }
      power *= .42+1.32*cos(12*k)**10+2.79*x**14;
      if(i%84===0 || i%84===83 || i%84===13)power=2.1;
    } else {
      const angle=random()*tau, r=.91+random()*.66;
      x=r*cos(angle); y=r*sin(angle); power=.05+random()**3*.28;
    }
    return {x,y,power};
  });
  const sparks = Array.from({length: 7250}, (_,i) => {
    const a=tau*random(), r=.45+random()**1.7*1.66;
    return {
      t:count*random(), speed:count*(.013+random()*.042), x:r*cos(a), y:r*sin(a),
      phase:tau*random(), mass:random()**5*(i<40?16:2.4)+.12
    };
  });

  // Deposit a subpixel line into a linear light buffer. Keeping the
  // exposure separate avoids clipping highlights where many strands meet.
  function thread(x, y, x1, y1, power) {
    let dx=x1-x, dy=y1-y;
    const steps = max(abs(dx),abs(dy));
    if (steps < .01) return;
    const n = (steps|0)+1;
    dx/=n; dy/=n;
    const value = power*sqrt(dx*dx+dy*dy);
    x+=dx*.5; y+=dy*.5;
    for (let i=0; i<n; i++,x+=dx,y+=dy) {
      const a=x|0, b=y|0, j=b*width+a, fx=x-a, fy=y-b;
      const l=value*(1-fy), h=value*fy;
      light[j]+=l*(1-fx); light[j+1]+=l*fx;
      light[j+width]+=h*(1-fx); light[j+width+1]+=h*fx;
    }
  }
  function weave() {
    const unit = side/800;
    for (const f of fibres) {
      let a=0, b=0;
      for (let i=0; i<=count; i++) {
        const p=spine[i===count?0:i];
        const z=p.z+f.x*p.az+f.y*p.bz;
        const zoom = scale*13/(13-z);
        const x=ox+zoom*(p.x+f.x*p.ax+f.y*p.bx);
        const y=oy+zoom*(p.y+f.x*p.ay+f.y*p.by);
        if (i && x>1 && y>1 && x<width-2 && y<height-2 && a>1 && b>1 && a<width-2 && b<height-2) {
          thread(a,b,x,y, f.power*p.light*unit*max(.19,.91+z*.44)*transmit(x,y,z));
        }
        a=x; b=y;
      }
    }
  }
  function scatter() {
    for (const f of sparks) {
      const t=(f.t+f.speed*clock)%count, i=t|0;
      const p=spine[i], q=spine[i+1===count?0:i+1], w=t-i;
      const z=p.z+f.x*p.az+f.y*p.bz+w*(q.z-p.z+f.x*(q.az-p.az)+f.y*(q.bz-p.bz)), zoom=scale*13/(13-z);
      const x=ox+zoom*(p.x+f.x*p.ax+f.y*p.bx+w*(q.x-p.x+f.x*(q.ax-p.ax)+f.y*(q.bx-p.bx)));
      const y=oy+zoom*(p.y+f.x*p.ay+f.y*p.by+w*(q.y-p.y+f.x*(q.ay-p.ay)+f.y*(q.by-p.by)));
      if (x<3||x>=width-3||y<3||y>=height-3) continue;
      const dx=x-floor(x), dy=y-floor(y), j=floor(y)*width+floor(x);
      const glow = f.mass*(.55+.45*sin(f.phase+clock*1.56)) * (.9+.17*z) * transmit(x,y,z) * (1+flash) * side/366;
      light[j]+=glow*(1-dx)*(1-dy); light[j+1]+=glow*dx*(1-dy);
      light[j+width]+=glow*(1-dx)*dy; light[j+width+1]+=glow*dx*dy;
    }
  }

  // A film-like exposure curve, from deep cobalt through ice to white.
  const palette = new Uint32Array(4096);
  for(let i=0;i<palette.length;i++) {
    const x=i/512;
    const r=round(253*(1-exp(-.225*x**1.48)));
    const g=round(254*(1-exp(-.8*x**1.18)));
    const b=round(255*(1-exp(-2.74*x)));
    const a=min(255,round(1200*x));
    palette[i]=(a<<24)|(b<<16)|(g<<8)|r;
  }

  function draw() {
    light.fill(0);
    build(); shadows();
    weave();
    scatter();
    for(let i=0;i<light.length;i++)pixels[i]=palette[min(4095,light[i]*500|0)];
    ctx.putImageData(image,0,0);
    illuminate();
  }
  function resize() {
    const size=stage.clientWidth;
    if(!size)return;
    const dpi=min(devicePixelRatio||1,2,ceiling/size);
    const w=round(canvas.clientWidth*dpi), h=round(canvas.clientHeight*dpi);
    if(width===w && height===h)return;
    width=canvas.width=w;
    side=height=canvas.height=h;
    image=ctx.createImageData(width,height);
    pixels=new Uint32Array(image.data.buffer);
    light=new Float32Array(width*height);
  }

  // Diffraction spikes and the blue halo share the shape of the star
  // in the wordmark. They are drawn once and then reused at each size.
  function sprite(spikes) {
    const art=document.createElement('canvas');
    art.width=art.height=256;
    const g=art.getContext('2d');
    g.translate(128,128);
    const grad=g.createRadialGradient(0,0,0,0,0,128);
    const stops = spikes ? [[0,'#ffffff'],[.022,'#ffffff'],[.055,'#a7f4ffea'],
      [.105,'#369cffac'],[.25,'#106aff54'],[.52,'#1247ff18'],[1,'#074cff00']] :
      [[0,'#4688ffdd'],[.16,'#1477ff96'],[.51,'#0e56ff35'],[1,'#0a47ff00']];
    for(const [t,color] of stops)grad.addColorStop(t,color);
    g.fillStyle=grad;
    g.fillRect(-128,-128,256,256);
    if(spikes){
      for(let i=0;i<4;i++){
        const length=i%2?53:128;
        const beam=g.createLinearGradient(0,0,length,0);
        beam.addColorStop(0,'white');beam.addColorStop(.21,'#b7f6ff94');beam.addColorStop(1,'#488dff00');
        g.fillStyle=beam;
        g.beginPath();g.moveTo(0,-9);g.quadraticCurveTo(3,-1,length,-.65);
        g.lineTo(length,.65);g.quadraticCurveTo(3,1,0,9);g.fill();
        g.rotate(PI*.5);
      }
    }
    return art;
  }
  const shine=sprite(true), halo=sprite(false);
  function glow(texture,x,y,r,amount) {
    const margin=min(x,width-x,y,height-y);
    if (margin<1) return;
    ctx.globalAlpha=clamp(amount)*clamp(margin/(r*.67));
    ctx.drawImage(texture,x-r,y-r,r*2,r*2);
  }

  let pointer=null;
  function illuminate(){
    ctx.globalCompositeOperation='lighter';
    let closest=side*.21, anchor;
    for (let i=0;i<count;i+=3){
      const p=spine[i], zoom=scale*13/(13-p.z);
      const x=ox+p.x*zoom, y=oy+p.y*zoom;
      const luminance=p.light*clamp(.64+p.z*.29);
      glow(halo,x,y,side*.161,.13*luminance);
      if(pointer) {
        const distance=Math.hypot(pointer.x-x,pointer.y-y);
        if(distance<closest){closest=distance;anchor={x,y}}
      }
    }
    if(anchor)glow(halo,anchor.x,anchor.y,side*.18,.89*(1-closest/(side*.21)));
    for (let i=0;i<99;i++){
      const f=sparks[i], major=i<3;
      const t=major?(count*((clock*.93/tau+i)/3+.018))%count:(f.t+clock*f.speed)%count;
      const j=floor(t), p=spine[j], q=spine[(j+1)%count];
      const a=major?(i===1?-.99:.99):f.x, b=major?0:f.y;
      const lerp=(v,w)=>v+(t-j)*(w-v);
      const z=lerp(p.z+a*p.az+b*p.bz, q.z+a*q.az+b*q.bz), zoom=scale*13/(13-z);
      const x=ox+zoom*lerp(p.x+a*p.ax+b*p.bx, q.x+a*q.ax+b*q.bx);
      const y=oy+zoom*lerp(p.y+a*p.ay+b*p.by, q.y+a*q.ay+b*q.by);
      if(x<=1||x>=width-1||y<=1||y>=height-1)continue;
      const shimmer=.5+.5*sin(f.phase+clock*(major?1.6:2.18));
      const intensity=transmit(x,y,z)*clamp(.85+z*.29);
      const strength=major ? .81+.22*shimmer : .24+.76*shimmer**3;
      const radius=side*(major ? .106+.041*shimmer : .009+.022*shimmer**2);
      glow(shine,x,y,radius,intensity*strength);
      if(major)glow(halo,x,y,radius*.67,intensity*.82);
    }
    ctx.globalAlpha=1;
    ctx.globalCompositeOperation='source-over';
  }

  function blend(){
    const mix=ease(morph);
    for(let i=0;i<3;i++)weights[i]=start[i]*(1-mix)+(i===form?mix:0);
  }
  function reshape(){
    stage.classList.add('touched');
    for(let i=0;i<3;i++)start[i]=weights[i];
    form=(form+1)%forms.length;
    canvas.setAttribute('aria-label',forms[form]+'. Drag or use arrow keys to rotate. Press Enter to change shape.');
    audio.cue('sort',[2,4,6][form]);
    morph=still()?1:0;
    if(still()){blend();draw()}
    else flash=.7;
  }

  // Adapt internal resolution to the measured drawing time.
  let ceiling=900, measured=0, elapsed=0;
  function tick(now) {
    if (!visible() || still()) return;
    frame=requestAnimationFrame(tick);
    // Cap idle work. Clock and input stay independent of display refresh.
    if (now-previous < (drag||morph<1 ? 15 : 32)) return;
    const delta=(now-previous)*.001;
    const dt=min(.1,delta);
    previous=now;
    clock+=dt;
    if(morph<1){morph=min(1,morph+delta*.96);blend()}
    flash*=exp(-3.5*delta);
    const follow=1-exp(-5.5*delta);
    lookX+=(targetX-lookX)*follow;
    lookY+=(targetY-lookY)*follow;
    if (!drag) {
      yaw*=exp(-1.65*delta);
      pitch*=exp(-1.65*delta);
    }
    const before=performance.now();
    if(side>ceiling)resize();
    draw();
    elapsed+=performance.now()-before;
    if(++measured===45){
      if(elapsed/measured>21 && side>500){
        ceiling=round(side*.8);
      }
      measured=elapsed=0;
    }
  }
  function run() {
    cancelAnimationFrame(frame);
    if (!visible()) {drag=null; pointer=null;targetX=targetY=lookX=lookY=0;return}
    resize();
    if (!side) return;
    if (still()){
      flash=targetX=targetY=lookX=lookY=0;
      pointer=null;
      morph=1;
      blend();
    }
    previous=performance.now();
    draw();
    if(!still())frame=requestAnimationFrame(tick);
  }
  function turn(x,y) {
    yaw+=x;
    if(abs(yaw)>PI)yaw-=Math.sign(yaw)*tau;
    pitch=clamp(pitch+y,-1.36,1.36);
    if(still())draw();
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0||drag)return;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0};
    if(!still())flash=.35;
    audio.cue('tap');
  };
  canvas.onpointermove=e=>{
    if(drag && e.pointerId===drag.id) {
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      drag.x=e.clientX;drag.y=e.clientY;
      drag.moved+=Math.hypot(dx,dy);
      turn(dx*4.6/stage.clientWidth,-dy*3.1/stage.clientWidth);
    }
    if(still())return;
    const bounds=canvas.getBoundingClientRect();
    const x=(e.clientX-bounds.left)/bounds.width,y=(e.clientY-bounds.top)/bounds.height;
    pointer={x:x*width,y:y*height};
    targetX=(x-.5)*.7;targetY=-(y-.5)*.52;
  };
  canvas.onpointerleave=()=>{pointer=null;targetX=targetY=0};
  canvas.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(drag.moved<7)reshape();
    drag=null;
    if(e.pointerType!=='mouse')canvas.onpointerleave();
  };
  canvas.onlostpointercapture=canvas.onpointercancel=e=>{
    if(drag?.id===e.pointerId){drag=null;canvas.onpointerleave()}
  };
  // Screen readers can invoke a button without a preceding pointer event.
  canvas.onclick=e=>{ if(e.detail===0)reshape() };
  canvas.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault();
      if(!e.repeat)reshape();
      return;
    }
    const move={ArrowLeft:[-.39,0],ArrowRight:[.39,0],ArrowUp:[0,.36],ArrowDown:[0,-.36]}[e.key];
    if(!move)return;
    e.preventDefault();
    turn(...move);
    if(!e.repeat)audio.cue('sort',3);
  };
  document.addEventListener('visibilitychange',run);
  for(const event of ['resize','motionchange','pagechange'])window.addEventListener(event,run);
  if (matchMedia('(pointer:fine)').matches) {
    stage.querySelector('.drag-hint').lastChild.nodeValue='Click to reshape';
  }
  run();
})();
