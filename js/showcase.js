'use strict';
// A transparent, conservative first pass. No model, tokens or private data.
// Read public repository metadata, the README and names of files only.
const selection=(()=>{
  const key=name=>name.toLowerCase().replace(/[^a-z0-9]/g,'');
  const builtIn=/^(?:codequest|fitverse(?:3d)?|(?:surya)?portfolio(?:v?\d+)?(?:sync)?|suryaprabhathreddy)$/;
  const excluded=/(?:calculator|memorygame|tictactoe|rockpaperscissors|todolist|todoapp|helloworld|practice|tutorial|sudoku|weatherapp|stopwatch|snakegame|guessnumber|numberguess|basiccrud|landingpage|leetcode(?:solutions)?$|^dsa$|minigame)/;
  function policy(r){
    if(typeof r?.name!=='string'||!Array.isArray(r.topics))return 'skip';
    const cleaned=key(r.name);
    if(!cleaned||r.fork||r.archived||r.template||r.topics.includes('portfolio-hide')||
       builtIn.test(cleaned)||excluded.test(cleaned)||r.topics.some(t=>['tutorial','beginner','practice','exercise'].includes(t)))return 'skip';
    if(r.topics.includes('portfolio-featured'))return 'pick';
    return r.size>=45 && r.branch && r.language?'check':'skip';
  }
  function evaluate(paths,readme){
    const files=paths.filter(p=>!/(^|\/)(dist|vendor|node_modules|coverage|build|out|fixtures|venv|.venv|public|generated|target|__pycache__)\//i.test(p)&&!/\.min\./i.test(p));
    const code=files.filter(f=>/\.(?:[cm]?[jt]sx?|vue|svelte|py|java|cs|go|cpp|rs|kt|rb|php|sql|swift|dart|scala|ipynb)$/i.test(f));
    const docs=readme.replace(/!\[[^\]]*\]\([^)]+\)/g,'').replace(/\s+/g,' ').trim();
    const has=re=>files.some(f=>re.test(f));
    const client=has(/(^|\/)(client|components|pages|frontend|views|screens|app)\/|\.(vue|svelte|jsx|tsx)$/i);
    const server=has(/(^|\/)(api|backend|services?|controllers?|server|routes?|workers?|resolvers?|middleware|handlers?)(\/|\.)/i);
    const storage=has(/(schema\.prisma|\.sql$|\b(db|database|migrations?|repositories|entities)\/|models?\.py)/i);
    const tests=has(/(^|[._/])(tests?|specs?|__tests__|e2e|playwright|cypress)([._/]|$)/i);
    const ops=has(/(dockerfile|docker-compose|\.github\/workflows|\/terraform\/|wrangler\.toml)/i);
    const math=has(/(^|[./_-])(train|inference|embeddings|predict|pipeline|renderer|shader|engine|optimizer|parser|compiler|reconciliation|algorithms|model_training|matching|training|processing)([./_-]|$)|\.(glsl|wgsl|vert|frag|ipynb)$/i);
    const scope=[client,server,storage,tests,ops,math].filter(Boolean).length;
    const useful=/\b(architecture|features|workflow|problem|overview|usage|how it works|design|purpose)\b/i.test(docs)&&/\b(install|run|quickstart|setup|started|build|demo|deploy|usage)\b/i.test(docs);
    const strength=scope*2+(tests?2:0)+(math?2:0)+(code.length>=24?2:0)+(docs.length>=1400?1:0);
    const featured=code.length>=10&&docs.length>=640&&useful&&scope>=3&&strength>=8&&(server||storage||math);
    const lead=readme.split(/\n/).map(l=>l.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/[*_`]/g,'').trim()).find(l=>/^[a-z0-9]/i.test(l)&&l.length>=54&&!l.includes('http'));
    return {featured,strength,summary:(lead||'').slice(0,200)};
  }
  return {policy,evaluate};
})();
let selected=[],featureIndex=0;
function showSelection(repos){
  const previous=selected[featureIndex]?.name;
  selected=repos.filter(r=>selection.policy(r)==='pick'||(selection.policy(r)==='check'&&r.review?.featured===true))
    .sort((a,b)=>(b.review?.strength||100)-(a.review?.strength||100));
  if(!selected.length&&!$('#extra').hidden)chooseProject($('#codeTab'));
  $('#extraTab').hidden=!selected.length;
  if(!selected.length)return;
  featureIndex=Math.max(0,selected.findIndex(r=>r.name===previous));
  renderFeature();
}
function renderFeature(){
  const item=selected[featureIndex];if(!item)return;
  const headline=item.name.split(/[-_]+/g).join(' ');
  $('#featureName').textContent=headline;
  $('#featureName').classList.toggle('long',headline.length>17);
  const copy=cleanDescription(item.description||item.review?.summary)||'Explore this project and its source code on GitHub.';
  $('#featureDescription').textContent=copy.length>155?copy.slice(0,152).replace(/\s+\S*$/,'')+'…':copy;
  $('#featureStack').textContent=[item.language,...item.topics.filter(t=>!t.startsWith('portfolio-')).slice(0,3)].filter(Boolean).join(' · ');
  $('#featureLink').href=item.url;
  $('#featureNext').hidden=selected.length<2;
  const c=$('#featureGraphic'),g=c.getContext('2d');if(!g)return;
  g.clearRect(0,0,900,900);g.save();g.translate(450,450);
  const k=[...item.name].reduce((n,s)=>n+s.charCodeAt(0),0);
  g.globalCompositeOperation='lighter';g.lineWidth=1.6;
  for(let i=0;i<145;i++){
    g.rotate(.018);
    g.strokeStyle='hsla('+(184+(k%40)+i*.18)+',90%,64%,.47)';
    g.beginPath();for(let j=0;j<=120;j++){
      const t=j/120*Math.PI*2,r=260+75*Math.sin(t*(3+k%4)+.034*i);
      g.lineTo(r*Math.sin(t),r*Math.cos(t)*.68);
    }
    g.stroke();
  }
  g.restore();
}
$('#featureNext').onclick=()=>{if(!selected.length)return;featureIndex=(featureIndex+1)%selected.length;renderFeature();audio.cue('panel')};
