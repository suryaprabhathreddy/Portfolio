'use strict';
(() => {
  const magnets='.btn,.round,#next,.socials a,.under,#sound,#menuButton,#nav a,.project-tabs button,#nexus a,#seal,.medal,.handle';
  const reduced=()=>root.classList.contains('still');
  let item,frame,px,py;
  function release(){
    cancelAnimationFrame(frame);
    if(!item)return;
    for(const k of ['--dx','--dy','--ax','--ay','--spot-x','--spot-y'])item.style.removeProperty(k);
    item=null;
  }
  function position(){
    frame=0;
    if(!item)return;
    const rect=item.getBoundingClientRect();
    const x=Math.max(-.5,Math.min(.5,(px-rect.left)/rect.width-.5)),y=Math.max(-.5,Math.min(.5,(py-rect.top)/rect.height-.5));
    item.style.setProperty('--dx',x*8+'px');item.style.setProperty('--dy',y*7+'px');
    item.style.setProperty('--spot-x',x*100+50+'%');item.style.setProperty('--spot-y',y*100+50+'%');
    item.style.setProperty('--ax',-y*9+'deg');item.style.setProperty('--ay',x*10+'deg');
  }
  document.addEventListener('pointermove',e=>{
    if(reduced()||e.pointerType!=='mouse')return;
    const next=e.target.closest(magnets);
    if(next!==item){release();item=next}
    if(!item)return;
    px=e.clientX;py=e.clientY;
    if(!frame)frame=requestAnimationFrame(position);
  });
  document.addEventListener('pointerout',e=>{if(item&&!item.contains(e.relatedTarget))release()});
  window.addEventListener('pagechange',release);
  window.addEventListener('motionchange',release);
  document.addEventListener('pointerdown',e=>{
    if(reduced())return;
    const el=e.target.closest('button:not(:disabled),a');
    if(!el)return;
    if(el.matches('.btn,.round,#next,#nexus a,.socials a,.under,#seal,.project-tabs button,#sound')){
      el.animate([{scale:1},{scale:.934,offset:.24},{scale:1.035,offset:.73},{scale:1}],{duration:325,easing:'ease-out'});
    }
  });
  const beam=$('#beam'),preview=beam.cloneNode(false);
  preview.id='preview-beam';preview.setAttribute('stroke','#caf9ff');
  preview.setAttribute('stroke-dasharray','2 6');beam.before(preview);
  $$('#skillButtons button').forEach((el,i)=>{
    const enter=()=>{preview.style.transform='rotate('+i*60+'deg)';preview.style.opacity=1};
    const exit=()=>preview.style.opacity=0;
    el.onpointerenter=enter;el.onpointerleave=exit;el.onfocus=enter;el.onblur=exit;
    el.addEventListener('click',()=>{
      if(reduced())return;
      $('#skillList').animate([{opacity:0,transform:'translateY(7px) scale(.96)'},{opacity:1,transform:'none'}],{duration:395,easing:'ease-out'});
    });
  });
})();
