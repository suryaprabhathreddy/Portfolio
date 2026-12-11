/* V4 data-only integration. No styles, audio or navigation changes. */
(() => {
  'use strict';
  const PERIOD = 15 * 60 * 1000;
  const ghKey = 'surya-v4-gh-v1:' + GH.user;
  const lcKey = 'surya-v4-lc-v1:' + LC.user + ':' + LC.endpoint;
  const integer = x => Number.isSafeInteger(x) && x >= 0;
  const dateOK = x => typeof x === 'string' && Number.isFinite(Date.parse(x));
  const stamp = t => new Date(t).toLocaleString();
  const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
  let ghBusy = false, lcBusy = false, ghNext = 0, lcNext = 0, ghBlock = 0;
  let ghSnapshot = null, lcSnapshot = null;
  const repoOK = r => r && typeof r.name === 'string' && r.name.length > 0 && /^[A-Za-z0-9_.-]+$/.test(r.name) && integer(r.stars) && integer(r.forks);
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
    drawNexus();
    badge('ghstatus', cached ? 'CACHED DATA' : 'GITHUB CONNECTED', !cached);
    const stars = s.repos.reduce((a,r) => a + r.stars, 0);
    const forks = s.repos.reduce((a,r) => a + r.forks, 0);
    let message = `${s.publicRepos} public repositories · ${s.followers} followers · ${s.following} following. ${stars} stars · ${forks} forks across ${s.repos.length} fetched public repos. Updated ${stamp(s.fetchedAt)}.`;
    if (s.events && s.events.length) { const e = s.events[0]; message += ` Latest public event: ${e.type.replace(/Event$/, '')} · ${e.repo} · ${stamp(e.date)}.`; }
    if (failed) message += ' Refresh unavailable; showing the last successful snapshot.';
    document.getElementById('ghmessage').textContent = message;
    const cells = document.getElementById('cells'), label = document.getElementById('ghgridlabel');
    if (s.events === null) { label.textContent = 'Public activity grid · unavailable'; cells.setAttribute('aria-label','Public event data unavailable'); return; }
    const DAY = 86400000, counts = new Map();
    for (const e of s.events) { const d = new Date(e.date).toISOString().slice(0,10); counts.set(d, (counts.get(d)||0)+1); }
    const end = new Date(s.eventsAt); end.setUTCHours(0,0,0,0);
    const last = end.getTime(), first = last - 181 * DAY;
    const colors = ['#0a1224','#0b3059','#075fa3','#008cd2','#80DFFF'];
    label.textContent = 'Public events · 30 days through '+end.toISOString().slice(0,10)+' UTC';
    cells.setAttribute('aria-label','Recent public events returned by GitHub, not total contributions. Days outside the 30-day window have no data. Up to 300 events, possibly delayed.');
    [...cells.children].forEach((cell,i) => {
      const time = first + i * DAY, day = new Date(time).toISOString().slice(0,10);
      const known = time >= last - 29 * DAY, n = counts.get(day) || 0;
      cell.style.animation = 'none';
      cell.style.background = known ? colors[Math.min(n,4)] : '#0a1224';
      cell.style.opacity = known ? '1' : '.28';
      cell.title = known ? `${day}: ${n} public events returned (not total contributions)` : `${day}: outside API window`;
    });
  }
  function showLeetCode(s, cached = false, failed = false) {
    Object.assign(LC, {easy:s.easy,medium:s.medium,hard:s.hard,total:s.easy+s.medium+s.hard,avail:Object.fromEntries(['easy','medium','hard'].map(k=>[k,s.avail?.[k]??null])),source:cached?'cached':'live'});
    drawReactor(false);
    badge('lcstatus', cached ? 'CACHED DATA' : 'DATA FEED CONNECTED', !cached);
    document.getElementById('lcmessage').textContent = 'Difficulty counts from the configured authorized data feed. Hover a ring to inspect it.';
    document.getElementById('lcmeta').textContent = `Fetched ${stamp(s.fetchedAt)}.${dateOK(s.asOf)?' Source data as of '+stamp(s.asOf)+'.':''}${failed?' Refresh unavailable; showing the last successful snapshot.':''} Ranking, contests, streaks and other metrics are not supplied by this feed.`;
  }
  async function get(url, github = false) {
    if (github && Date.now() < ghBlock) throw new Error('GitHub rate limited');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const res = await fetch(url, {signal:controller.signal,credentials:'omit',cache:'no-cache',headers:github?{'Accept':'application/vnd.github+json'}:{'Accept':'application/json'}});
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
  async function fetchGitHub() {
    if (ghBusy || Date.now()<ghNext || Date.now()<ghBlock) return;
    ghBusy = true; ghNext = Date.now()+PERIOD;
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
          const item = {name:r.name,stars:r.stargazers_count,forks:r.forks_count,language:typeof r.language==='string'?r.language:null};
          if (!repoOK(item)) throw new Error('Invalid repository item');
          repos.set(item.name,item);
        }
        if (list.length<100) break;
      }
      const sorted = [...repos.values()];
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
      else { badge('ghstatus','GITHUB UNAVAILABLE',false); document.getElementById('ghmessage').textContent='Public GitHub API temporarily unavailable. The CodeQuest link is preserved; no statistics or activity are invented. Retrying automatically.'; }
    } finally { ghBusy=false; }
  }
  async function fetchLeetCode() {
    if (!LC.endpoint || lcBusy || Date.now()<lcNext) return;
    lcBusy=true; lcNext=Date.now()+PERIOD;
    try {
      const url = new URL(LC.endpoint, location.href);
      if (!['https:','http:'].includes(url.protocol) || url.username || url.password) throw new Error('Invalid feed URL');
      const response=await get(url.href);
      if (!leetcodeValid(response)) throw new Error('Invalid LeetCode feed');
      lcSnapshot={username:response.username,easy:response.easy,medium:response.medium,hard:response.hard,avail:response.avail??null,asOf:response.asOf??null,fetchedAt:Date.now()};
      save(lcKey,lcSnapshot); showLeetCode(lcSnapshot);
    } catch {
      if (lcSnapshot) showLeetCode(lcSnapshot,true,true);
      else document.getElementById('lcmeta').textContent='Authorized feed unavailable; retaining your original manual counts. Retrying automatically.';
    } finally {lcBusy=false;}
  }
  const cachedGH=read(ghKey);
  if (githubValid(cachedGH)) {ghSnapshot=cachedGH; showGitHub(cachedGH,true); ghNext=Math.min(Date.now()+PERIOD,cachedGH.fetchedAt+PERIOD);}
  if (LC.endpoint) {
    const cachedLC=read(lcKey);
    if (leetcodeValid(cachedLC) && integer(cachedLC.fetchedAt)) {lcSnapshot=cachedLC;showLeetCode(cachedLC,true);lcNext=Math.min(Date.now()+PERIOD,cachedLC.fetchedAt+PERIOD);}
    else document.getElementById('lcmeta').textContent='Connecting to the configured authorized data feed; manual counts shown until the first successful update.';
  } else document.getElementById('lcmeta').textContent='Automatic LeetCode updates require an authorized data feed. Your original manual counts are preserved.';
  function tick(){if(!document.hidden){fetchGitHub();fetchLeetCode();}}
  tick();setInterval(tick,60000);document.addEventListener('visibilitychange',tick);window.addEventListener('online',tick);
})();
