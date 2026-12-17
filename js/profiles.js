'use strict';
function drawReactor() {
  const svg=$('#segments'), controls=$('#lcnums');
  const keys=['easy','medium','hard'], colors=['#5ee8cd','#599dff','#ca91ff'];
  const percent=k=>LC.total?100*LC[k]/LC.total:0;
  let active=-1,offset=0;
  svg.replaceChildren();controls.replaceChildren();
  function inspect(which){
    const key=keys[which];
    $('#total').textContent=key?LC[key]:LC.total;
    $('#totalTitle').textContent=key?key+' · '+Math.round(percent(key))+'%':'Solved';
    $$('#lcnums button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));
    $$('#segments circle').forEach((c,i)=>{
      c.style.opacity=(which<0||which===i)?1:.18;
      c.style.strokeWidth=which===i?'20':'15';
    });
  }
  for(const [i,key] of keys.entries()){
    const part=percent(key);
    const segment=document.createElementNS('http://www.w3.org/2000/svg','circle');
    for(const [a,v] of Object.entries({cx:200,cy:200,r:149,fill:'none',pathLength:100,stroke:colors[i],
      'stroke-dashoffset':-offset,'stroke-dasharray':Math.max(0,part-Math.min(.46,.1*part))+' 100'}))segment.setAttribute(a,v);
    svg.append(segment);offset+=part;
    const b=document.createElement('button'),total=document.createElement('strong');
    b.style.setProperty('--dot',colors[i]);
    const label=key[0].toUpperCase()+key.slice(1);
    total.textContent=LC[key];b.append(label,total);controls.append(b);
    b.setAttribute('aria-label',label+' '+LC[key]+', '+percent(key).toFixed(1)+' percent. Toggle focus.');
    for(const el of [b,segment]){
      el.onpointerenter=e=>{if(e.pointerType==='mouse')inspect(i)};
      el.onpointerleave=()=>inspect(active);
      el.onclick=()=>{active=active===i?-1:i;inspect(active)};
    }
    segment.style.cursor='pointer';
  }
  inspect(-1);
}
function cleanDescription(s){
  return String(s||'').replace(/^#+\s*/,'').replace(/[*_`]+/g,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\s+/g,' ').trim();
}
// One real link per repository. Place them around the account without
// changing their order when a visitor previews one or changes the view.
let repoPage=0, repoView='map', inspected='';
const repoIcons={
  code:'M8 6 2 12l6 6m8-12 6 6-6 6M14 3l-4 18',
  layers:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
  memory:'M8 3h10c1.1 0 2 .9 2 2v11c0 1.1-.9 2-2 2H8c-1.1 0-2-.9-2-2V5c0-1.1.9-2 2-2ZM3 7v11q0 3 3 3h10m-3-15 3.4 4.4-3.4 4.4-3.4-4.4Z',
  math:'M6 2h12q2 0 2 2v16q0 2-2 2H6q-2 0-2-2V4q0-2 2-2Zm2 5h8M8 11h.1m3.9 0h.1m3.9 0h.1M8 14.5h.1m3.9 0h.1m4-.1V18M8 18h.1m3.9 0h.1',
  plant:'M12 21v-7Q12 4 22 4q-.1 10-10 10Zm0 3Q12 8 2 8q0 9 10 9ZM7 21h10',
  book:'M5 19V5q0-2 2-2h12v18H7q-2 0-2-2t2-2h12M9 7h6m-6 4h4',
  folder:'M3 6q0-2 2-2h5l3 3h6q2 0 2 2v9q0 2-2 2H5q-2 0-2-2Z'
};
function repoBadge(r){
  const name=r.name.replace(/[-_]+/g,' ').trim();
  if(/^code quest$/i.test(name))return ['CodeQuest','code','#8cdcff'];
  if(/^portfolio$/i.test(name))return ['Portfolio','layers','#a8b4ff'];
  if(/^2 player memory game$/i.test(name))return ['Memory Game','memory','#a0bdff'];
  if(/^calculator application$/i.test(name))return ['Calculator','math','#a5abff'];
  if(/^crop recommendation/i.test(name))return ['Crop System','plant','#69eadf'];
  return [name,r.fork?'book':'folder','#91ceff'];
}
const repoPositions=[
  [], [[50,18]], [[16,43],[84,43]], [[50,18],[82,68],[18,68]],
  [[21,24],[79,24],[79,74],[21,74]],
  [[50,18],[84,39],[73,77],[27,77],[16,39]]
];
function repoMeta(r){
  const date=Date.parse(r.updated);
  const pushed=Number.isFinite(date)?new Date(date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'';
  const stars=Number.isInteger(r.stars)?r.stars+(r.stars===1?' star':' stars'):'';
  const forks=Number.isInteger(r.forks)?r.forks+(r.forks===1?' fork':' forks'):'';
  const description=({'code-quest':'Interactive computer science lessons with algorithm visualizations and quizzes.',
    'portfolio':'Source code for my developer portfolio.'})[r.name.toLowerCase()]||cleanDescription(r.description);
  return {pushed,stars,forks,description};
}
function inspectRepo(r,index){
  const card=$('#repo-details');
  const target=$$('#nexus .satellite')[index];
  const {pushed,stars,forks,description}=repoMeta(r);
  inspected=r.name;
  $$('#nexus .satellite').forEach(el=>el.classList.toggle('lit',el===target));
  $$('#nexus .link-line').forEach((el,i)=>el.classList.toggle('lit',i===index));
  card.style.setProperty('--repo',repoBadge(r)[2]);
  const name=card.querySelector('strong'),info=card.querySelector('p');
  name.textContent=r.name;name.title=r.name;
  card.querySelector('b').textContent=r.language||'Source';
  info.textContent=[pushed?'Pushed '+pushed:'',stars,forks].filter(Boolean).join('  ·  ');
  info.title=description;
  card.querySelector('.repo-desc').textContent=description;
}
function drawNexus(){
  const list=$('#nexus'),details=$('#repo-details'),map=repoView==='map';
  const count=5,max=Math.ceil(GH.repos.length/count);
  repoPage=Math.min(repoPage,Math.max(0,max-1));
  const repos=GH.repos.slice(repoPage*count,(repoPage+1)*count);
  const savedFocus=list.contains(document.activeElement)?document.activeElement.href:null;
  list.replaceChildren();details.replaceChildren();
  list.className=map?'map-view':'list-view';
  $('#repoList').setAttribute('aria-pressed',String(!map));
  $('#repoMap').setAttribute('aria-pressed',String(map));
  $('#pages').hidden=max<=1;
  $('#repoPage').textContent=(repoPage+1)+' / '+max;
  $('#repoBack').disabled=repoPage===0;
  $('#repoNext').disabled=repoPage+1>=max;
  if(!repos.length){list.textContent='No public repositories found.';return}
  let paths;
  if(map){
    list.innerHTML='<div class="repo-orbits" aria-hidden="true"><i></i><i></i><i></i></div>'+
      '<svg class="repo-lines" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100"></svg>'+
      '<a class="github-hub" target="_blank" rel="noopener noreferrer" title="View GitHub profile"><svg class="icon" aria-hidden="true"><use href="#github-icon"/></svg></a>';
    const hub=list.querySelector('.github-hub');
    hub.href=$('#github .handle').href;
    hub.setAttribute('aria-label','GitHub profile of '+GH.user);
    paths=list.querySelector('svg.repo-lines');
  }
  details.innerHTML='<div><strong></strong><b></b></div><p></p><p class="repo-desc"></p>';
  repos.forEach((repo,i)=>{
    const a=document.createElement('a'),[name,icon,color]=repoBadge(repo);
    a.href=repo.url;a.target='_blank';a.rel='noopener noreferrer';
    a.className='satellite';a.style.setProperty('--repo',color);
    const {pushed,stars,forks,description}=repoMeta(repo);
    const caption=[repo.name,repo.language,pushed,stars,forks].filter(Boolean).join(' · ');
    a.setAttribute('aria-label',caption);
    a.title=[caption,description].filter(Boolean).join('\n');
    a.innerHTML='<i><svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path/></svg></i><strong></strong><small></small>';
    a.querySelector('path').setAttribute('d',repoIcons[icon]);
    a.querySelector('strong').textContent=map?name:repo.name;
    a.querySelector('small').textContent=repo.language||'Source';
    if(map){
      const [x,y]=repoPositions[repos.length][i];
      a.style.left=x+'%';a.style.top=y+'%';
      if(y<30)a.classList.add('north');
      const ns='http://www.w3.org/2000/svg';
      const link=document.createElementNS(ns,'g');
      link.setAttribute('class','link-line');link.style.setProperty('--repo',color);
      const dx=x-50,dy=y-48;
      // The two cubic tangents make each path arrive radially at its endpoint.
      const d='M50 48 C'+(50+dx*.3-dy*.115)+' '+(48+dy*.3+dx*.115)+' '+(50+dx*.69)+' '+(48+dy*.69)+' '+x+' '+y;
      for(let j=0;j<3;j++){
        const path=document.createElementNS(ns,'path');
        path.setAttribute('d',d);path.setAttribute('pathLength',100);
        path.style.animationDelay=(-i*.94)+'s';
        link.append(path);
      }
      paths.append(link);
    }
    a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')inspectRepo(repo,i)});
    a.addEventListener('focus',()=>inspectRepo(repo,i));
    list.append(a);
  });
  const index=Math.max(0,repos.findIndex(r=>r.name===inspected));
  inspectRepo(repos[index],index);
  if(savedFocus)[...list.querySelectorAll('a')].find(a=>a.href===savedFocus)?.focus({preventScroll:true});
}
$('#repoMap').onclick=()=>{repoView='map';drawNexus()};
$('#repoList').onclick=()=>{repoView='list';drawNexus()};
$('#repoBack').onclick=()=>{repoPage=Math.max(0,repoPage-1);drawNexus()};
$('#repoNext').onclick=()=>{repoPage++;drawNexus()};
drawNexus();drawReactor();
