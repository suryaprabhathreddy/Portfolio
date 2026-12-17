/* GitHub public events and optional LeetCode feed. Public data only. */
(() => {
  'use strict';
  const PERIOD = 15 * 60 * 1000;
  const ghKey = 'surya-v7-gh-v1:' + GH.user;
  const lcKey = 'surya-v6-lc:' + LC.user + ':' + LC.provider + ':' + LC.endpoint;
  const integer = x => Number.isSafeInteger(x) && x >= 0;
  const dateOK = x => typeof x === 'string' && Number.isFinite(Date.parse(x));
  const stamp = t => new Date(t).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
  const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
  let ghBusy = false, lcBusy = false, ghNext = 0, lcNext = 0, ghBlock = 0;
  let ghSnapshot = null, lcSnapshot = null;
  const repoOK = r => r && typeof r.name === 'string' && r.name.length > 0 && /^[A-Za-z0-9_.-]+$/.test(r.name) && integer(r.stars) && integer(r.forks)
    && Array.isArray(r.topics) && r.topics.every(t=>typeof t==='string') && typeof r.description==='string'
    && (r.review == null || (typeof r.review.featured==='boolean' && integer(r.review.strength) && typeof r.review.summary==='string'));
  const eventOK = e => e && typeof e.id === 'string' && dateOK(e.date) && typeof e.type === 'string' && typeof e.repo === 'string';
  function githubValid(s) {
    return s && s.user === GH.user && integer(s.fetchedAt) && integer(s.publicRepos) && integer(s.followers) && integer(s.following) && Array.isArray(s.repos) && s.repos.every(repoOK) && (s.events === null || (Array.isArray(s.events) && s.events.every(eventOK) && integer(s.eventsAt)));
  }
  function leetcodeValid(s) {
    if (!s || s.username !== LC.user || !['easy','medium','hard'].every(k => integer(s[k]))) return false;
    const sum = s.easy + s.medium + s.hard;
    if (!integer(sum) || (s.total != null && s.total !== sum)) return false;
    return s.avail == null || ['easy','medium','hard'].every(k => s.avail[k] == null || (integer(s.avail[k]) && s.avail[k] >= s[k]));
  }
  function badge(id, message, good) {
    const b = document.getElementById(id); b.textContent = message; b.classList.toggle('ok', good);
  }
  function showGitHub(s, cached = false, failed = false) {
    GH.source = cached ? 'cached' : 'live';
    // Reconstruct links from the known public username rather than trust URLs from a cache.
    GH.repos = s.repos.map(r => ({...r, url: `https://github.com/${encodeURIComponent(GH.user)}/${encodeURIComponent(r.name)}`}));
    drawNexus();showSelection(GH.repos);
    badge('ghstatus',(failed?'Refresh failed · Saved ':cached?'Saved ':'Updated ')+stamp(s.fetchedAt),!failed);
    const stats=$('#ghstats');
    stats.replaceChildren();
    const stars=s.repos.reduce((a,r)=>a+r.stars,0);
    for(const [n,k] of [[s.publicRepos,'Public repos'],[stars,'Stars'],[s.followers,'Followers'],[s.following,'Following']]){
      const row=document.createElement('div'),count=document.createElement('strong');
      count.textContent=n;row.append(count,k);stats.append(row);
    }
    const cells = document.getElementById('cells'), label = document.getElementById('ghgridlabel');
    document.getElementById('activity').hidden = s.events === null;
    if (s.events === null) { label.textContent = 'Public activity grid · unavailable'; cells.setAttribute('aria-label','Public event data unavailable'); return; }
    const DAY = 86400000, counts = new Map();
    for (const e of s.events) { const d = new Date(e.date).toISOString().slice(0,10); counts.set(d, (counts.get(d)||0)+1); }
    const end = new Date(s.eventsAt); end.setUTCHours(0,0,0,0);
    const last = end.getTime(), first = last - 29 * DAY;
    const colors = ['#182a47','#2767af','#448df5','#6db5ff','#9cefff'];
    label.textContent = 'Public events · 30 days through '+end.toISOString().slice(0,10)+' UTC';
    cells.setAttribute('aria-label','Public activity for the past 30 days, based on up to 300 events.');
    cells.replaceChildren(...Array.from({length:30},()=>document.createElement('i')));
    [...cells.children].forEach((cell,i) => {
      const time = first + i * DAY, day = new Date(time).toISOString().slice(0,10);
      const n = counts.get(day) || 0;
      cell.style.background = colors[Math.min(n,4)];
      cell.title = day+' · '+n+' public events';
    });
  }
  function showLeetCode(s, cached = false, failed = false) {
    Object.assign(LC, {easy:s.easy,medium:s.medium,hard:s.hard,total:s.easy+s.medium+s.hard,avail:Object.fromEntries(['easy','medium','hard'].map(k=>[k,s.avail?.[k]??null])),source:cached?'cached':'live'});
    drawReactor();
    const provider=LC.endpoint?'Profile feed':s.provider==='alfa'?'Alfa LeetCode API':'LeetCode API by Faisal';
    badge('lcstatus',(failed?'Refresh failed · Saved ':cached?'Saved ':'Updated ')+stamp(s.fetchedAt)+' · '+provider, !failed);
  }
  async function get(url, github = false) {
    if (github && Date.now() < ghBlock) throw new Error('GitHub rate limited');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), github?12000:20000);
    try {
      const res = await fetch(url, {signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-cache',headers:github?{'Accept':'application/vnd.github+json'}:{'Accept':'application/json'}});
      if (github && (res.status===429 || res.status===403)) {
        const retry = Number(res.headers.get('retry-after')) || 0;
        const reset = Number(res.headers.get('x-ratelimit-reset')) * 1000 || 0;
        ghBlock = Math.max(Date.now()+PERIOD, Date.now()+retry*1000, reset);
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      if (github) { const poll = Number(res.headers.get('x-poll-interval')); if (poll>0) ghNext=Math.max(ghNext,Date.now()+poll*1000); }
      return await res.json();
    } finally { clearTimeout(timer); }
  }
  let reviewing=false;
  async function reviewProjects(snapshot){
    if(!snapshot||reviewing||ghBusy||document.hidden||$('#projects').hidden||Date.now()<ghBlock)return;
    reviewing=true;
    const due=snapshot.repos.filter(r=>selection.policy(r)==='check'&&!r.review&&(r.retryAt||0)<Date.now()).slice(0,3);
    try {
      for(const r of due){
        if($('#projects').hidden||ghBusy||ghSnapshot!==snapshot||Date.now()<ghBlock)break;
        const base='https://api.github.com/repos/'+encodeURIComponent(GH.user)+'/'+encodeURIComponent(r.name);
        try {
          const readme=await get(base+'/readme',true);
          if(readme.encoding!=='base64'||readme.size>600000)throw new Error('Unsupported README');
          const docs=new TextDecoder().decode(Uint8Array.from(atob(readme.content),c=>c.charCodeAt(0)));
          let paths=[];
          if(docs.length>=640){
            const tree=await get(base+'/git/trees/'+encodeURIComponent(r.branch)+'?recursive=1',true);
            paths=tree.tree.filter(f=>f.type==='blob').map(f=>f.path);
          }
          r.review=selection.evaluate(paths,docs);
        }catch{r.retryAt=Date.now()+6*3600000}
      }
      if(due.length&&ghSnapshot===snapshot){
        save(ghKey,snapshot);
        const current=new Map(snapshot.repos.map(r=>[r.name,r]));
        GH.repos.forEach(r=>{r.review=current.get(r.name)?.review});
        showSelection(GH.repos);
      }
    }finally{reviewing=false}
  }
  async function fetchGitHub() {
    if (ghBusy || Date.now()<ghNext || Date.now()<ghBlock) return;
    ghBusy=true;ghNext=Date.now()+PERIOD;
    $('#ghRefresh').disabled=true;
    badge('ghstatus','Checking GitHub…',false);
    const base = 'https://api.github.com/users/'+encodeURIComponent(GH.user);
    try {
      const profile = await get(base,true);
      if (profile.login?.toLowerCase() !== GH.user.toLowerCase() || ![profile.public_repos,profile.followers,profile.following].every(integer)) throw new Error('Invalid GitHub profile');
      const repos = new Map();
      // GitHub's public repository endpoint is paginated; no credentials required.
      for (let page=1; page<=Math.max(1,Math.ceil(profile.public_repos/100)+1); page++) {
        const list = await get(`${base}/repos?type=owner&sort=updated&direction=desc&per_page=100&page=${page}`,true);
        if (!Array.isArray(list)) throw new Error('Invalid repository response');
        for (const r of list) {
          if (r.private !== false || r.owner?.login?.toLowerCase() !== GH.user.toLowerCase()) continue;
          const item = {name:r.name,stars:r.stargazers_count,forks:r.forks_count,language:typeof r.language==='string'?r.language:null,
            topics:Array.isArray(r.topics)?r.topics.filter(t=>typeof t==='string'):[],
            description:typeof r.description==='string'?r.description.slice(0,280):'',
            updated:r.pushed_at, size:r.size, branch:r.default_branch,fork:r.fork,archived:r.archived||r.disabled,template:r.is_template};
          if (!repoOK(item)) throw new Error('Invalid repository item');
          repos.set(item.name,item);
        }
        if (list.length<100) break;
      }
      const sorted = [...repos.values()];
      for(const r of sorted){
        const old=ghSnapshot?.repos.find(x=>x.name===r.name);
        if(old && old.updated===r.updated && old.branch===r.branch){
          r.review=old.review;r.retryAt=old.retryAt;
        }
      }
      // Preserve the original CodeQuest featured position if it is still public.
      const featured = sorted.findIndex(r=>r.name.toLowerCase()==='code-quest');
      if (featured>0) sorted.unshift(...sorted.splice(featured,1));
      let events = ghSnapshot?.events ?? null, eventsAt = ghSnapshot?.eventsAt ?? null;
      try {
        const rows = new Map();
        for (let page=1;page<=3;page++) {
          const list = await get(`${base}/events/public?per_page=100&page=${page}`,true);
          if (!Array.isArray(list)) throw new Error('Invalid event response');
          for (const e of list) {
            if (e.public !== true) continue;
            const item = {id:e.id,type:e.type,date:e.created_at,repo:e.repo?.name};
            if (eventOK(item)) rows.set(item.id,item);
          }
          if (list.length<100) break;
        }
        events=[...rows.values()].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)); eventsAt=Date.now();
      } catch { /* Existing event snapshot, if any, stays dated. */ }
      ghSnapshot={user:GH.user,publicRepos:profile.public_repos,followers:profile.followers,following:profile.following,repos:sorted,events,eventsAt,fetchedAt:Date.now()};
      save(ghKey,ghSnapshot); showGitHub(ghSnapshot);
    } catch {
      if (ghSnapshot) showGitHub(ghSnapshot,true,true);
      else badge('ghstatus','Offline · Showing the featured repository',false);
    } finally { ghBusy=false;$('#ghRefresh').disabled=false;reviewProjects(ghSnapshot); }
  }

  const languageKey = 'surya-lc-languages:' + LC.user;
  const savedLanguages = read(languageKey);
  let languageBusy = false, languageNext = 0;
  function showLanguages(counts, fetchedAt){
    if(!counts || typeof counts !== 'object' || Array.isArray(counts))return false;
    const rows=Object.entries(counts);
    if(!rows.length || !rows.every(([name,n])=>name.trim() && integer(n) && n>0))return false;
    const group=$('#lcLanguages');
    group.replaceChildren(...rows.sort((a,b)=>b[1]-a[1]).map(([name,n])=>{
      const item=document.createElement('span'), count=document.createElement('b');
      count.textContent=n;
      item.append(name+' ',count);
      return item;
    }));
    group.title=fetchedAt?'Language counts as of '+stamp(fetchedAt):'Saved language counts';
    group.hidden=false;
    return true;
  }
  if(integer(savedLanguages?.fetchedAt) && showLanguages(savedLanguages.counts,savedLanguages.fetchedAt)){
    languageNext=Math.min(Date.now()+PERIOD,savedLanguages.fetchedAt+PERIOD);
  }else showLanguages(LC.languages);

  async function fetchLanguages(){
    if(languageBusy || Date.now()<languageNext || LC.endpoint || LC.provider!=='public')return;
    languageBusy=true;
    languageNext=Date.now()+PERIOD;
    try{
      const data=await get('https://alfa-leetcode-api.onrender.com/'+encodeURIComponent(LC.user)+'/language');
      const rows=data?.languageProblemCount;
      if(!Array.isArray(rows) || !rows.every(r=>typeof r?.languageName==='string'))return;
      const counts=Object.fromEntries(rows.map(r=>[r.languageName,r.problemsSolved]));
      const fetchedAt=Date.now();
      if(showLanguages(counts,fetchedAt))save(languageKey,{counts,fetchedAt});
    }catch{ /* Keep the last language counts if this feed is unavailable. */ }
    finally{languageBusy=false;}
  }
  async function fetchLeetCode(){
    fetchLanguages();
    if(lcBusy || Date.now()<lcNext || (!LC.endpoint && LC.provider!=='public'))return;
    lcBusy=true;lcNext=Date.now()+PERIOD;
    $('#lcRefresh').disabled=true;
    badge('lcstatus','Checking LeetCode counts…',false);
    try{
      let counts,provider='custom';
      if(LC.endpoint){
        const url=new URL(LC.endpoint,location.href);
        if(!['https:','http:'].includes(url.protocol)||url.username||url.password)throw new Error('Invalid feed URL');
        counts=await get(url.href);
      }else{
        const user=encodeURIComponent(LC.user);
        for(const [source,url] of [
          ['faisal','https://leetcode-api-faisalshohag.vercel.app/'+user],
          ['alfa','https://alfa-leetcode-api.onrender.com/'+user+'/solved']
        ]){
          try{
            const data=await get(url);
            if(!data || data.error || data.errors?.length || (data.username && data.username!==LC.user))continue;
            const result={username:LC.user,easy:data.easySolved,medium:data.mediumSolved,hard:data.hardSolved,total:data.totalSolved??data.solvedProblem};
            if(leetcodeValid(result) && (result.easy+result.medium+result.hard>0 || LC.total===0)){
              counts=result;provider=source;break;
            }
          }catch{ /* Leave the existing snapshot on screen until another source succeeds. */ }
        }
      }
      if(!leetcodeValid(counts) || (LC.total>0 && !counts.easy&&!counts.medium&&!counts.hard))throw new Error('Invalid counts');
      lcSnapshot={provider,username:LC.user,easy:counts.easy,medium:counts.medium,hard:counts.hard,avail:counts.avail??null,fetchedAt:Date.now()};
      save(lcKey,lcSnapshot);showLeetCode(lcSnapshot);
    }catch{
      if(lcSnapshot)showLeetCode(lcSnapshot,true,true);
      else badge('lcstatus','Sync unavailable · Showing saved counts',false);
    }finally{lcBusy=false;$('#lcRefresh').disabled=false;}
  }
  const cachedGH=read(ghKey),cachedLC=read(lcKey);
  if(githubValid(cachedGH)){ghSnapshot=cachedGH;showGitHub(cachedGH,true);ghNext=Math.min(Date.now()+PERIOD,cachedGH.fetchedAt+PERIOD);}
  if(leetcodeValid(cachedLC)&&integer(cachedLC.fetchedAt)){
    lcSnapshot=cachedLC;showLeetCode(cachedLC,true);lcNext=Math.min(Date.now()+PERIOD,cachedLC.fetchedAt+PERIOD);
  }
  let lastGH=0,lastLC=0;
  $('#ghRefresh').onclick=()=>{
    if(ghBlock>Date.now()){badge('ghstatus','GitHub rate limit · Retrying after '+stamp(ghBlock),false);return;}
    if(Date.now()-lastGH<15000){showToast('Wait a few seconds before refreshing again.');return}
    lastGH=Date.now();ghNext=0;fetchGitHub();
  };
  $('#lcRefresh').onclick=()=>{
    if(Date.now()-lastLC<15000){showToast('Wait a few seconds before refreshing again.');return}
    lastLC=Date.now();lcNext=languageNext=0;fetchLeetCode();
  };
  function tick(){
    if(document.hidden)return;
    if(!$('#github').hidden||!$('#projects').hidden){fetchGitHub();reviewProjects(ghSnapshot);}
    if(!$('#leetcode').hidden)fetchLeetCode();
  }
  tick();setInterval(tick,60000);window.addEventListener('pagechange',tick);
  document.addEventListener('visibilitychange',tick);
  window.addEventListener('online',()=>{ghNext=lcNext=languageNext=0;tick()});
})();
