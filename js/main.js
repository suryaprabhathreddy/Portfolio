'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const root = document.documentElement;
const prefersStill = matchMedia('(prefers-reduced-motion: reduce)');
const memory = {
  read(key) { try { return localStorage.getItem('surya-'+key); } catch { return null; } },
  save(key,value) { try { localStorage.setItem('surya-'+key, value); } catch {} }
};
let toastTimer;
function showToast(text) {
  clearTimeout(toastTimer);
  $('#toast').textContent = text;
  $('#toast').classList.add('show');
  toastTimer = setTimeout(()=>$('#toast').classList.remove('show'),2500);
}

const menu = $('#menu'), palette = $('#palette'), resume = $('#resume');
function openDialog(d) {
  const active = $('dialog[open]');
  if (active && active !== d) active.close();
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
$('#menuButton').onclick = () => openDialog(menu);
$$('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
$$('dialog').forEach(d => {
  d.addEventListener('click',e=>{
    if(e.target!==d) return;
    const b=d.getBoundingClientRect();
    if(e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) d.close();
  });
});
$('#copy').onclick=async()=>{
  const link = $('#email');
  let copied = false;
  try { await navigator.clipboard.writeText(link.textContent);copied=true; }
  catch {
    const selection = getSelection();
    const range = document.createRange();
    range.selectNodeContents(link);
    selection.removeAllRanges();selection.addRange(range);
    try {copied = document.execCommand('copy');} catch {}
    if(copied) selection.removeAllRanges();
  }
  if(copied){audio.cue('confirm');window.dispatchEvent(new Event('copied'))}
  showToast(copied?'Email address copied':'Address selected. Copy it from the selection.');
};

// Two levels of simplification. Recruiter mode is local to the current visit.
let recruiter=false;
let motionPreference = memory.read('motion');
function updateMotion() {
  const moving = !recruiter && (motionPreference===null?!prefersStill.matches:motionPreference==='yes');
  root.classList.toggle('still',!moving);
  root.classList.toggle('motion-on',moving);
  $('#motion').setAttribute('aria-pressed',String(moving));
  $('#motion span').textContent=moving?'On':'Off';
  window.dispatchEvent(new Event('motionchange'));
}
function setRecruiter(value) {
  recruiter=value;
  root.classList.toggle('recruiter',value);
  $('#mode').setAttribute('aria-pressed',String(value));
  $('#mode span').textContent=value?'On':'Off';

  $('#motion').disabled=value;
  $('#sound').disabled=value;
  $$('[data-sound],#music,#fx').forEach(input=>input.disabled=value);
  if(value) {audio.set(false);stopSort();}
  updateMotion();

}
$('#mode').onclick = () => setRecruiter(!recruiter);
$('#motion').onclick=()=>{
  motionPreference=root.classList.contains('still')?'yes':'no';
  memory.save('motion',motionPreference);
  updateMotion();
};
prefersStill.addEventListener('change',updateMotion);
updateMotion();

// Page changes leave the fixed navigation in place. Input can interrupt an animation.
const pages = $$('main > section');
const nav = $$('#nav a');
const labels = ['Home','Skills & interests','Projects','LeetCode','GitHub','Journey','Certificates','Contact'];
let current=0, phaseTimer, revision=0;
const wrap = i => (i+pages.length)%pages.length;
function updateHeader() {
  for(const [i,e] of nav.entries()) {
    const step=$$('#steps button')[i];
    [step,e].forEach(n=>{
      if(i===current)n.setAttribute('aria-current','page');
      else n.removeAttribute('aria-current');
    });
  }
  $('#pageIndex').textContent=String(current+1).padStart(2,'0');
  $('#next span').textContent=labels[wrap(current+1)];
  $('#next').setAttribute('aria-label','Next page, '+labels[wrap(current+1)]);
  $('#prev').setAttribute('aria-label','Previous page, '+labels[wrap(current-1)]);
  document.title=(current?labels[current]+' · ':'')+'Surya Prabhath Reddy C — Beyond the Code';
}
function changePage(to, direction, initial=false) {
  const old = pages.find(p=>!p.hidden);
  const from=pages.indexOf(old);
  const target = pages[to];
  const token=++revision;
  current=to;
  updateHeader();
  clearTimeout(phaseTimer);
  film.stop();
  pages.forEach(p=>{p.getAnimations().forEach(a=>a.cancel());p.classList.remove('in')});
  const activate=()=>{
    if(revision!==token) return;
    pages.forEach(p=>{p.hidden=p!==target;p.inert=false});
    target.scrollTop=0;
    if(!initial){
      target.classList.add('in');
      target.tabIndex=-1;
      if(!$('dialog[open]'))target.focus({preventScroll:true});
      if(!root.classList.contains('still')) target.animate([
        {opacity:.05,transform:'translate3d('+direction*2+'vw,0,0) scale(.96)'},
        {opacity:1,transform:'none'}],{duration:510,easing:'cubic-bezier(.2,.74,.27,1)'});
    }
    window.dispatchEvent(new Event('projectchange'));
    window.dispatchEvent(new Event('pagechange'));
  };
  if(initial || old===target) {activate();return;}
  audio.cue('transition',to,direction);
  if(root.classList.contains('still')) {activate();return;}
  old.inert=true;
  old.animate([{opacity:1,transform:'none'},{opacity:0,filter:'blur(5px)',transform:'translate3d('+(-direction*3)+'vw,0,0) scale(1.08)'}],
    {duration:322,fill:'forwards',easing:'cubic-bezier(.5,0,.84,.48)'});
  film.start(from,to,direction);
  phaseTimer=setTimeout(()=>{old.getAnimations().forEach(a=>a.cancel());activate()},314);
}
function showSection(hash, direction=0, write=true, initial=false) {
  const id=hash.replace(/^#/,'')||'hero';
  $('dialog[open]')?.close();
  let target=document.getElementById(id);
  if(target instanceof HTMLDialogElement) {if(initial)updateHeader();openDialog(target);audio.cue('panel');return;}
  if(id==='extra' && $('#extraTab').hidden)target=$('#projects');
  if(target?.matches('[role=tabpanel]')){
    chooseProject(document.getElementById(target.getAttribute('aria-labelledby')));
    target=$('#projects');
  }
  if(['about','creative'].includes(id)) {
    target=$('#skills');
    if(id==='creative')chooseSkill(5);
  }
  if(id==='achievements')target=$('#certificates');
  if(id==='coding')target=$('#leetcode');
  const to=Math.max(0,pages.indexOf(target));
  if(write && location.hash!=='#'+pages[to].id){
    const path='#'+pages[to].id;
    try {history.pushState(null,'',path);}catch{location.hash=path}
  }
  if(!initial && current===to)return;
  changePage(to,direction || Math.sign(to-current) || 1,initial);
}
function advance(step){showSection('#'+pages[wrap(current+step)].id,step)}
$('#prev').onclick=()=>advance(-1);
$('#next').onclick=()=>advance(1);
nav.forEach((link,i)=>{
  const button=document.createElement('button');
  button.title=labels[i];button.setAttribute('aria-label','Go to '+labels[i]);
  button.onclick=()=>showSection(link.hash);
  $('#steps').append(button);
});
document.addEventListener('click',e=>{
  const anchor=e.target.closest('a[href^="#"]'),button=e.target.closest('[data-dialog]');
  if(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)return;
  if(anchor){e.preventDefault();showSection(anchor.hash)}
  if(button)showSection('#'+button.dataset.dialog);
});
window.addEventListener('hashchange',()=>showSection(location.hash,0,false));
window.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.repeat||$('dialog[open]')||e.target.closest('input,textarea,#core,#globe,[role=tab]'))return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();advance(e.key==='ArrowRight'?1:-1);
  }
});

// Each category shares its content with the text-only skills dialog.
const skills=[
 ['Languages',['C','C++','Java'],'M8 6 2 12l6 6m8-12 6 6-6 6M14 3l-4 18'],
 ['Web',['JavaScript','React.js','HTML · CSS'],'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2Q3 12 12 22Q21 12 12 2Z'],
 ['Dev tools',['Git · GitHub','Vite','VS Code'],'M3 4h18v16H3ZM7 9l3 3-3 3m6 0h4'],
 ['Core CS',['Data structures & algorithms','OOP · DBMS','Networks'],'M8 4h8v5H8zM3 16h6v5H3zm12 0h6v5h-6zM12 9v4H6v3m6-3h6v3'],
 ['Editing',['DaVinci Resolve','Foundational skills'],'M2 5h14v14H2zM16 10l6-4v12l-6-4Z'],
 ['Interests',['3D modelling','Visual effects','Motion graphics'],'M12 2l9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5M12 12v10']
];
let rotation=0;
function chooseSkill(index) {
  $$('#skillButtons button').forEach((btn,i)=>btn.setAttribute('aria-pressed', String(index===i)));
  const list=$('#skillList');
  list.replaceChildren();
  const heading=document.createElement('strong');
  heading.textContent=skills[index][0];list.append(heading);
  list.classList.toggle('dense',[3,4,5].includes(index));
  for(const text of skills[index][1]){
    const row=document.createElement('div');row.textContent=text;list.append(row);
  }
  rotation+=((index*60-rotation%360+900)%360)-180;
  $('#beam').style.transform='rotate('+rotation+'deg)';
}
skills.forEach(([name,items,path],i)=>{
  const button=document.createElement('button'),angle=(i/3-.5)*Math.PI;
  const x=Math.cos(angle),y=Math.sin(angle);
  button.style.left=(50+x*236/6)+'%';
  button.style.top=(50+y*236/6)+'%';
  button.innerHTML='<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="'+path+'"/></svg><span>'+name+'</span>';
  button.onclick=()=>{chooseSkill(i);audio.cue('sort',i)};
  $('#skillButtons').append(button);
  const edges=$('#edges');
  edges.setAttribute('d',(edges.getAttribute('d')||'')+' M'+(300+165*x)+' '+(300+165*y)+'L'+(300+236*x)+' '+(300+236*y));
  const term=document.createElement('dt'),data=document.createElement('dd');
  term.textContent=name;data.textContent=i===3?'Data structures & algorithms, object-oriented programming, database management systems and computer networks':items.join(' · ');$('#allSkills').append(term,data);
});
chooseSkill(0);
// Project tabs and the interactive CodeQuest sample.
const tabs = $$('.project-tabs button');
function chooseProject(tab) {
  if(!tab || tab.hidden)return;
  stopSort();
  tabs.forEach(button=>{
    const current = button===tab;
    button.setAttribute('aria-selected',String(current));
    button.tabIndex = current?0:-1;
    document.getElementById(button.getAttribute('aria-controls')).hidden=!current;
  });
  window.dispatchEvent(new Event('projectchange'));
}
tabs.forEach((tab,i)=>{
  tab.onclick=()=>{chooseProject(tab);audio.cue('panel',i)};
  tab.onkeydown=e=>{
    const live=tabs.filter(tab=>!tab.hidden), at=live.indexOf(tab);
    const next={ArrowLeft:at+live.length-1,ArrowRight:at+1,Home:0,End:live.length-1}[e.key];
    if(next===undefined) return;
    e.preventDefault();const target=live[next%live.length];target.focus();target.click();
  };
});
const base=[64,25,12,53,38,17,47];
let values, pass, compare, timer, done;
function paintSort(message,pair=[]) {
  $$('#bars span').forEach((bar,i)=>{
    bar.firstChild.textContent=values[i];
    bar.style.height=values[i]/67*100+'%';
    bar.className=done || i>=values.length-pass?'sorted':pair.includes(i)?'active':'';
  });
  $('#stepText').textContent=message;
  $('#step').disabled=done;
}
function stopSort() {
  clearInterval(timer);timer=null;
  $('#play').textContent=done?'Replay':'Play';
}
function resetSort() {
  values=base.slice();compare=0;pass=0;done=false;stopSort();
  paintSort('Compare two neighbours at a time.');
}
function stepSort() {
  if(done) return;
  const left=compare, right=compare+1, a=values[left], b=values[right];
  if (a>b) [values[left],values[right]]=[b,a];
  compare++;
  if(compare===values.length-1-pass) {compare=0;pass++;}
  if(pass===values.length-1) {
    done=true;paintSort('Sorted in 21 comparisons.');stopSort();audio.cue('confirm');
  } else {
    paintSort(a>b?'Swapped '+a+' and '+b+'.':a+' ≤ '+b+'. No swap needed.',[left,right]);
    audio.cue('sort',left);
  }
}
base.forEach(()=>{const bar=document.createElement('span');bar.append(document.createElement('b'));$('#bars').append(bar)});
$('#step').onclick=()=>{stopSort();stepSort()};
$('#reset').onclick=resetSort;
$('#play').onclick=()=>{
  if(timer) {stopSort();return;}
  if(done) resetSort();
  $('#play').textContent='Pause';
  timer=setInterval(stepSort,590);
  stepSort();
};
resetSort();
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSort()});

$('#sortDialog').addEventListener('close',stopSort);
const sizes=['XS','S','M','L','XL'];
function updateMatch(){
  const cm=Number($('#chest').value),pos=Math.floor((cm-80)/10);
  $('#cm').value=cm+' cm';
  $('#sizeChart').replaceChildren(...sizes.map((size,i)=>{
    const row=document.createElement('div');
    row.innerHTML=size+'<small>'+(80+i*10)+'–'+(89+i*10)+'</small>';
    row.classList.toggle('hit',i===pos);return row;
  }));
  $('#match').textContent=sizes[pos]?'The sample chart places '+cm+' cm in size '+sizes[pos]+'.':'This measurement is outside the sample chart.';
}
$('#chest').oninput=updateMatch;
$('#chest').onchange=()=>audio.cue('confirm');
updateMatch();
// Keyboard-accessible search and commands.
const queryInput = $('#query');
const commands=[
  ...$$('.all-links a').map(link=>[link.textContent,()=>showSection(link.hash)]),
  ...tabs.map(tab=>['Project · '+tab.textContent,()=>{chooseProject(tab);showSection('#projects')}]),
  ['About me',()=>openDialog($('#bio'))],
  ['All skills',()=>openDialog($('#skillOverview'))],
  ['Java certificate',()=>openDialog($('#proof'))],
  ['Toggle recruiter mode',()=>setRecruiter(!recruiter)],
  ['Toggle sound',()=>audio.toggle()],
  ['Sound & motion settings',()=>openDialog(menu)],
  ['Next page',()=>advance(1)],
  ['Copy email address',()=>$('#copy').click()],
  ...$$('.socials a').map(a=>['Open '+a.getAttribute('aria-label'),()=>a.click()])
];
function filterCommands() {
  const list = $('#commands');list.replaceChildren();
  const q=queryInput.value.toLowerCase().trim();
  for(const [label,run] of commands) {
    if(label==='Project · More work' && $('#extraTab').hidden)continue;
    if(!label.toLowerCase().includes(q)) continue;
    const button=document.createElement('button');button.textContent=label;
    button.onclick=()=>{palette.close();run()};list.append(button);
  }
  if(!list.childElementCount)list.textContent='No matches. Try a project or section name.';
  list.scrollTop=0;
}
function openPalette() {
  openDialog(palette);queryInput.value='';filterCommands();queryInput.focus();
}
$('#kb').onclick=openPalette;
queryInput.oninput=filterCommands;
palette.onkeydown=e=>{
  if(e.key==='Enter' && document.activeElement===queryInput) {
    e.preventDefault();$('#commands button')?.click();
  }
  if(e.key==='ArrowDown' || e.key==='ArrowUp') {
    e.preventDefault();
    const options=[queryInput,...$$('#commands button')];
    options[(options.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:options.length-1))%options.length].focus();
  }
};
window.addEventListener('keydown',e=>{
  if(e.repeat)return;
  const key=e.key.toLowerCase();
  if((e.metaKey || e.ctrlKey) && key==='k') {
    e.preventDefault();if(palette.open) palette.close();else openPalette();
  } else if(!e.metaKey && !e.ctrlKey && !e.altKey && key==='m' && !e.target.closest('input,textarea')) {
    audio.toggle();
  }
});
$('#openSearch').onclick=openPalette;
showSection(location.hash,0,false,true);
