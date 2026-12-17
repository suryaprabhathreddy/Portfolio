'use strict';
// A persistent point set passes between eight page-specific silhouettes.
// Draw above the content but below fixed controls. Navigation stays interruptible.
const film=(()=>{
  const view=document.querySelector('#passage'),g=view.getContext('2d');
  const tau=Math.PI*2,{sin,cos,abs,pow}=Math;
  const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>x*x*(3-2*x);
  const focus=['.orbital','#constellation','.project:not([hidden]) .project-visual','#reactor','#nexus','.studies','#seal','#signature'];
  let frame,origin,finish,scale,span,width,height,points;
  let seed=241;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const motes=Array.from({length:1050},(_,i)=>({i,a:random(),b:random(),c:random(),d:random(),e:random()}));
  function box(page){
    const el=document.querySelector(focus[page]),r=el?.getBoundingClientRect();
    if(!r?.width)return null;
    return [r.left+r.width/2,r.top+r.height/2,Math.min(r.width,r.height)*(page===0?.282:page===7?.43:.44)];
  }
  function point(page,p,rect){
    const {i,a,b,c,d}=p;
    let A=tau*a,x,y,k;
    switch(page){
      case 0:k=.6+.4*Math.sqrt(b);x=k*cos(A);y=k*sin(A);break;
      case 1:k=i%6*tau/6-Math.PI/2;x=.88*cos(k)+.12*cos(A)*b;y=.88*sin(k)+.12*sin(A)*b;break;
      case 2:x=(a-.5)*1.95;y=(b-.5)*.45+(i%3-1)*.43;x+=y*.4;y-=.18*x;break;
      case 3:k=.91+b*.11;x=k*cos(A);y=k*sin(A);break;
      case 4:
        k=i%6*tau/5-Math.PI/2;
        x=(i%6===5?0:1.21*cos(k))+.13*cos(A)*b;
        y=(i%6===5?0:.78*sin(k))+.13*sin(A)*b;break;
      case 5:x=(a-.5)*3;y=(i%3-1)*.64+.03*(b-.5);break;
      case 6:k=[.63,.84,1][i%3]+.02*d;x=k*cos(A);y=k*sin(A);break;
      case 7:{
        const outline=[[-.76,.78],[.26,.78],[.85,.12],[.59,-.08],[-.49,-.08],[-.05,-.72],[.54,-.72]];
        const j=Math.min(5,Math.floor(a*6)),u=6*a-j;
        x=outline[j][0]*(1-u)+outline[j+1][0]*u+.32*(b-.5);
        y=outline[j][1]*(1-u)+outline[j+1][1]*u+.28*(c-.5);break;
      }
    }
    return [rect[0]+x*rect[2],rect[1]+y*rect[2]];
  }
  function stop(){
    cancelAnimationFrame(frame);
    if(g)g.clearRect(0,0,width||1,height||1);
    view.hidden=true;
  }
  function start(from,to,sign){
    if(!g)return;
    stop();view.hidden=false;
    width=innerWidth;height=innerHeight;scale=Math.min(window.devicePixelRatio,1.5);
    view.width=width*scale;view.height=height*scale;g.setTransform(scale,0,0,scale,0,0);
    span=Math.min(width,height);
    origin=box(from)||[width*.56,height*.5,span*.31];finish=null;
    const scene=sign<0?from:to;
    const tint=['#529cff','#73dfff','#ac80ff','#64e7df','#6bb4ff','#a7cfff','#e3eaff','#7aeaff'][scene];
    const count=width>780?1000:540;
    points=motes.slice(0,count).map(m=>({...m,src:point(from,m,origin)}));
    const begin=performance.now();
    const anchor=[width*.5,height*.5,span*.4];
    const path=(p,t)=>{
      const {a,b,c,d,i,src,dst}=p;
      const phase=clamp((t-.145*d)/.835),m=smooth(phase),amp=sin(Math.PI*phase);
      let x=src[0]+((dst||anchor)[0]-src[0])*m,y=src[1]+((dst||anchor)[1]-src[1])*m;
      const theta=a*tau+sign*m*(scene===3?4:1.9);
      const z=amp*span*(.16+c*.43);
      if(scene===1||scene===0){x+=z*cos(theta);y+=z*sin(theta)}
      if(scene===2){x+=sign*amp*width*(b-.65);y-=amp*(b-.5)*height*.6}
      if(scene===3){x+=z*cos(theta)*1.3;y+=z*sin(theta)*.71}
      if(scene===4){x+=amp*(i%5-2)*width*.18;y+=amp*(b-.5)*height*.9}
      if(scene===5){x+=sign*amp*(a-.5)*width;y+=amp*(i%3-1)*height*.165}
      if(scene===6){x+=z*cos(theta)*1.25;y+=z*sin(theta)*.89}
      if(scene===7){x+=z*sign*(b-.75)*2;y-=amp*height*(a-.38)}
      return [x,y];
    };
    function paint(now){
      const t=clamp((now-begin)/1030);
      if(t>=1||document.hidden||document.documentElement.classList.contains('still')){stop();return}
      if(!finish&&t>.303){
        finish=box(to);
        if(finish)points.forEach(p=>p.dst=point(to,p,finish));
      }
      g.clearRect(0,0,width,height);
      const arc=sin(Math.PI*t),impact=Math.exp(-(((t-.326)*8)**2));
      const cx=origin[0]+((finish||anchor)[0]-origin[0])*smooth(t),cy=origin[1]+((finish||anchor)[1]-origin[1])*smooth(t);
      g.globalCompositeOperation='source-over';g.globalAlpha=.52*impact;
      g.fillStyle='#020817';g.fillRect(0,0,width,height);
      g.globalCompositeOperation='lighter';
      const shine=g.createRadialGradient(cx,cy,1,cx,cy,span*.69);
      shine.addColorStop(0,tint);shine.addColorStop(.39,'#1d55c365');shine.addColorStop(1,'#103aec00');
      g.globalAlpha=.58*impact+.09*arc;g.fillStyle=shine;g.fillRect(0,0,width,height);
      if(impact>.02){
        g.save();g.translate(cx,cy);
        if([2,5,4,7].includes(scene)){
          g.rotate(scene===2?-.39:scene===7?.18:0);
          for(let j=-2;j<=2;j++){
            const y=j*span*(.11+.09*t);
            const line=g.createLinearGradient(-width*.66,0,width*.66,0);
            line.addColorStop(0,'#388dff00');line.addColorStop(.5,tint);line.addColorStop(1,'#388dff00');
            g.globalAlpha=.56*impact;g.fillStyle=line;g.fillRect(-width*.66,y,width*1.32,1.3);
          }
        }else{
          for(let j=0;j<4;j++){
            g.beginPath();g.ellipse(0,0,span*(.085+.84*t+.037*j),span*(.085+.84*t+.037*j)*(scene===0?.56:1),-.42,t*4*sign+j,t*4*sign+4+j);
            g.strokeStyle=tint;g.lineWidth=j===1?2:.8;g.globalAlpha=impact*.6;g.stroke();
          }
        }
        g.restore();
      }
      // A few long exposure trails carry the characteristic lines between shapes.
      for(let i=0;i<23;i++){
        const p=points[i*13],v=Math.min(1,t*8,(1-t)*3.7);
        g.beginPath();
        for(let j=0;j<16;j++){
          const [x,y]=path(p,Math.max(0,t-(1-j/15)*.135));
          if(!j)g.moveTo(x,y);else g.lineTo(x,y);
        }
        g.lineWidth=5;g.globalAlpha=v*.056;g.strokeStyle=tint;g.stroke();
        g.lineWidth=1.2;g.globalAlpha=v*.56;g.stroke();
      }
      for(const p of points){
        const [x,y]=path(p,t),[x0,y0]=path(p,Math.max(0,t-(scene===2?.045:.019)*p.b));
        const v=Math.min(1,t*9,(1-t)*4);
        g.globalAlpha=v*(.17+.74*p.e)*(1-.45*t);
        g.strokeStyle=p.i%5?tint:'#eeffff';g.lineWidth=.4+p.e*1.15;
        g.beginPath();g.moveTo(x0,y0);g.lineTo(x,y);g.stroke();
        g.fillStyle=p.i%3?tint:'#e9ffff';const size=.7+p.c**3*2.1;
        g.fillRect(x,y,size,size);
      }
      g.globalAlpha=1;frame=requestAnimationFrame(paint);
    }
    frame=requestAnimationFrame(paint);
  }
  stop();return {start,stop};
})();
