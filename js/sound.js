/* Daybreak is local. The short cues are synthesized only after a user gesture. */
const audio = (() => {
  const music = new Audio();
  music.preload = 'none';
  music.loop = true;
  music.src = 'assets/daybreak.mp3';
  const toggle = document.querySelector('#sound');
  const musicLevel = document.querySelector('#music');
  const fxLevel = document.querySelector('#fx');
  const switches = document.querySelectorAll('[data-sound]');
  let ctx, master, wet, air, fadeFrame, suspendLater;
  let enabled = false, hoverAt = 0, shut = false;
  const level = () => (+musicLevel.value / 100) ** 1.65 * .62;

  function connect() {
    const WebAudio = window.AudioContext || window.webkitAudioContext;
    if (!WebAudio || ctx) return;
    ctx = new WebAudio();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -14;
    limiter.ratio.value = 5;
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(limiter).connect(ctx.destination);
    // Stereo reflection tail, with most of the energy in the first 200 ms.
    const impulse = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 2.6), ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const samples = impulse.getChannelData(ch);
      for (let i = 0; i < samples.length; i++) {
        samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length) ** 4;
      }
    }
    const room = ctx.createConvolver();
    room.buffer = impulse;
    wet = ctx.createGain();
    wet.gain.value = .56;
    wet.connect(room).connect(master);
    air = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = air.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  function route(node, start, volume, attack, duration, pan = 0, tail = true) {
    const amp = ctx.createGain();
    const panNode = ctx.createStereoPanner();
    panNode.pan.value = pan;
    amp.gain.setValueAtTime(.00001, start);
    amp.gain.linearRampToValueAtTime(volume, start + attack);
    amp.gain.exponentialRampToValueAtTime(.00001, start + duration);
    node.connect(amp).connect(panNode);
    panNode.connect(master);
    if (tail) panNode.connect(wet);
    return panNode;
  }
  function note(from, to, seconds, volume, startDelay=0, attack=.012, pan=0) {
    const at = ctx.currentTime + startDelay;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(from, at);
    o.frequency.exponentialRampToValueAtTime(to, at + seconds * .66);
    route(o, at, volume, attack, seconds, pan);
    o.start(at);
    o.stop(at + seconds + .03);
  }
  function flyby(length, pan=1, peak=850) {
    const at = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = air;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = .73;
    filter.frequency.setValueAtTime(130, at);
    filter.frequency.exponentialRampToValueAtTime(peak, at + length*.36);
    filter.frequency.exponentialRampToValueAtTime(90, at + length);
    const spread = route(filter, at, .39, length*.32, length, -.52 * pan);
    spread.pan.linearRampToValueAtTime(.6*pan, at + length*.73);
    noise.connect(filter);
    noise.start(at);
    noise.stop(at + length);
  }
  // Eight short stereo stems. Crossfade interruptions instead of stacking hits.
  const stems=[];
  const fades=new Map();
  function prepareScore(){
    if(stems.length)return;
    for(let i=0;i<8;i++){
      const el=new Audio('assets/audio/'+i+'.mp3');
      el.preload='auto';
      el.volume=0;
      const stem={el};
      // Media elements can play directly from an extracted ZIP.
      if(ctx && /^https?:$/.test(location.protocol)){
        try{
          const pan=ctx.createStereoPanner();
          ctx.createMediaElementSource(el).connect(pan).connect(ctx.destination);
          stem.pan=pan;
        }catch{}
      }
      stems.push(stem);
    }
  }
  function silence(stem,instant=false){
    const el=stem.el;
    clearInterval(fades.get(stem));
    if(el.paused)return;
    if(instant){el.pause();return}
    const timer=setInterval(()=>{
      if(el.volume<.018){el.pause();clearInterval(timer);fades.delete(stem)}
      else el.volume*=.57;
    },15);
    fades.set(stem,timer);
  }
  function passage(index,dir){
    prepareScore();
    for(const s of stems)if(s!==stems[index])silence(s);
    const stem=stems[index],el=stem.el;
    clearInterval(fades.get(stem));fades.delete(stem);
    if(stem.pan){
      const pan=stem.pan.pan;pan.cancelScheduledValues(ctx.currentTime);
      pan.setValueAtTime(-dir*.4,ctx.currentTime);
      pan.linearRampToValueAtTime(dir*.42,ctx.currentTime+.56);
      pan.linearRampToValueAtTime(0,ctx.currentTime+1.1);
    }
    el.volume=+fxLevel.value*.0072;
    try{el.currentTime=0}catch{}
    el.play().catch(err=>{
      if(err.name!=='AbortError'&&enabled&&!document.hidden){
        flyby(.72,dir,1580);note(87,49,.5,.17,.25);
        note([293,440,220,392,523,349,587,330][index],293,.75,.09,.31,.015);
      }
    });
  }
  function cue(kind, value=0, direction=1) {
    if (!ctx || !enabled || document.hidden || +fxLevel.value === 0) return;
    switch(kind) {
      case 'hover':
        if (performance.now() - hoverAt < 130) return;
        hoverAt = performance.now();
        note(950,690,.078,.025,0,.003);
        break;
      case 'tap':
        note(266,100,.16,.08,0,.005);
        note(1174,1168,.26,.024,.016);
        break;
      case 'transition':
        passage(value,direction);
        break;
      case 'sweep':
        if (performance.now() - hoverAt < 95) return;
        hoverAt=performance.now();
        flyby(.27,.33,970);note(494,784,.23,.04,.018,.038,.22);break;
      case 'panel':
        flyby(.58);
        note(180,61,.48,.105);
        note(587,587,.78,.032,.12,.022);
        break;
      case 'confirm':
        [587.33,880,1174.66].forEach((f,i)=>note(f,f,.9,.057-i*.013,.085*i,.016));
        break;
      case 'sort': {
        const pitch = [294,330,349,392,440,523,587][value%7];
        note(pitch,pitch,.38,.052,0,.01,(value-3)/8);
        break;
      }
      case 'open':
      {
        const frame = Math.abs(value)%3;
        const voice = [[146.83,220,440,659.25],[196,293.66,587.33,880],[130.81,196,392,523.25]][frame];
        flyby(1.72, value<0 ? -1 : 1, [1100,1600,620][frame]);
        note(120,42,1.85,.24,.12,.28);
        voice.forEach((f,i)=>note(f*1.008,f,2.7-i*.15,.086-i*.014,.09+i*.13,.18,i*.24-.36));
        break;
      }
    }
  }
  function fadeMusic(volume, duration) {
    cancelAnimationFrame(fadeFrame);
    const start = performance.now(), before = music.volume;
    function fade(now) {
      const r = Math.min(1,Math.max(0,(now-start)/duration));
      music.volume = Math.min(1,Math.max(0,before + (volume-before)*r));
      if (r < 1) fadeFrame = requestAnimationFrame(fade);
      else if (!volume) music.pause();
    }
    fadeFrame = requestAnimationFrame(fade);
  }
  function update(quick = false) {
    clearTimeout(suspendLater);
    const audible = enabled && !document.hidden;
    for(const stem of stems){
      if(!audible)silence(stem,document.hidden);
      else if(!stem.el.paused&&!fades.has(stem))stem.el.volume=+fxLevel.value*.0072;
    }
    if (ctx) {
      if (audible) ctx.resume().catch(()=>{});
      master.gain.setTargetAtTime(audible ? +fxLevel.value * .009 : 0, ctx.currentTime,.026);
      if (!audible) suspendLater = setTimeout(()=>ctx.suspend().catch(()=>{}),250);
    }
    if (document.hidden) {
      cancelAnimationFrame(fadeFrame);
      music.pause();
      music.volume = 0;
    } else if (audible && level()) {
      if (music.paused) {
        music.volume = 0;
        music.play().catch(err => {
          if (enabled && err.name !== 'AbortError') showToast('Music could not start in this browser.');
        });
      }
      fadeMusic(level(), quick ? 80 : 1250);
    } else fadeMusic(0,240);
  }
  function set(on) {
    if (on && document.documentElement.classList.contains('recruiter')) {
      showToast('Exit recruiter mode to enable sound.');
      return;
    }
    enabled = on;
    if (enabled && !ctx) {
      try { connect(); } catch { showToast('Audio effects unavailable in this browser.'); }
    }
    toggle.setAttribute('aria-pressed',String(enabled));
    document.querySelector('#soundLabel').textContent = enabled ? 'Sound on' : 'Sound off';
    for (const b of switches) {
      b.setAttribute('aria-pressed',String(enabled));
      b.querySelector('span').textContent = enabled ? 'On' : 'Off';
    }
    update();
    if (enabled) {prepareScore();cue('open');}
  }
  for (const b of [toggle,...switches]) b.addEventListener('click',()=>set(!enabled));
  for (const input of [musicLevel, fxLevel]) {
    input.addEventListener('input',()=>{if(enabled) update(true)});
    if (input===fxLevel) input.addEventListener('change',()=>cue('tap'));
  }
  document.addEventListener('visibilitychange',()=>{ if(enabled) update() });
  window.addEventListener('pagehide',()=>{shut=enabled;set(false)});
  window.addEventListener('pageshow',e=>{if(e.persisted && shut) set(true)});
  document.addEventListener('pointerover',event=>{
    if (event.pointerType!=='mouse') return;
    const hot=event.target.closest('button,a,summary');
    if(hot && !hot.contains(event.relatedTarget)) cue(hot.matches('.btn,#next,#prev,#nexus a,#seal')?'sweep':'hover');
  });
  document.addEventListener('click',event=>{
    const button=event.target.closest('a,button,summary');
    if (!button || button.matches('#sound,[data-sound],#prev,#next,#steps button,#step,[role=tab],#copy,[data-dialog],a[href^="#"],#skillButtons button')) return;
    cue(button.matches('#menuButton,#kb') ? 'panel' : 'tap');
  });
  return {cue, set, toggle:()=>set(!enabled)};
})();
