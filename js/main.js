const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],NS="http://www.w3.org/2000/svg";
function el(t,a,p){const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p.append(e);return e}
// ---- owner data (manual). null = unavailable
// ---- audio: quiet, spacious
let ac,master,dl,on=false,rec=false,timer,nb;
function init(){ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=0;
 const lp=ac.createBiquadFilter();lp.type="lowpass";lp.frequency.value=2400;master.connect(lp).connect(ac.destination);
 dl=ac.createDelay(2);dl.delayTime.value=.6;const fb=ac.createGain();fb.gain.value=.4,dlp=ac.createBiquadFilter();dlp.frequency.value=1200;dl.connect(dlp);dlp.connect(fb);fb.connect(dl);dl.connect(master);
 const f=ac.createBiquadFilter();f.type="lowpass";f.frequency.value=360;const lfo=ac.createOscillator(),lg=ac.createGain();lfo.frequency.value=.05;lg.gain.value=120;lfo.connect(lg).connect(f.frequency);lfo.start();
 [55,82.4,110,164.8].forEach((fr,i)=>{const o=ac.createOscillator();o.type="sine";o.frequency.value=fr;o.detune.value=(i-1.5)*5;const g=ac.createGain();g.gain.value=.06/(1+i*.4);o.connect(g).connect(f);o.start()});
 f.connect(master);f.connect(dl)}
function tone(fr,dur,g,send,att=.01){if(!on||rec||!ac)return;const t=ac.currentTime,o=ac.createOscillator(),e=ac.createGain();o.type="sine";o.frequency.value=fr;e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(g,t+att);e.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(e);e.connect(master);if(send)e.connect(dl);o.start(t);o.stop(t+dur+.05)}
const hover=()=>tone(1400,.08,.01),click=()=>{tone(110,.45,.09,0,.005);tone(587,.7,.028,1,.01);tone(880,.9,.016,1,.01)};
function counterFx(D=1.4){if(!on||rec||!ac)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(520,t+D);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.035,t+D*.9);g.gain.exponentialRampToValueAtTime(.0001,t+D+.5);o.connect(g);g.connect(master);g.connect(dl);o.start(t);o.stop(t+D+.6);setTimeout(()=>{tone(659,1.6,.04,1,.02);setTimeout(()=>tone(988,2,.03,1,.02),130)},D*1000)}
function mkNoise(){nb=nb||(()=>{const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b})()}
function sweep(){if(!on||rec||!ac)return;mkNoise();const t=ac.currentTime,D=.45,s=ac.createBufferSource();s.buffer=nb;s.loop=true;const f=ac.createBiquadFilter();f.type="bandpass";f.Q.value=4;f.frequency.setValueAtTime(500,t);f.frequency.exponentialRampToValueAtTime(3200,t+D);
 const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+D*.8);g.gain.exponentialRampToValueAtTime(.0001,t+D+.08);s.connect(f).connect(g).connect(master);s.start(t);s.stop(t+D+.1);
 const o=ac.createOscillator(),og=ac.createGain();o.frequency.setValueAtTime(196,t);o.frequency.exponentialRampToValueAtTime(587,t+D);og.gain.setValueAtTime(.0001,t);og.gain.exponentialRampToValueAtTime(.03,t+D*.85);og.gain.exponentialRampToValueAtTime(.0001,t+D+.25);o.connect(og);og.connect(master);og.connect(dl);o.start(t);o.stop(t+D+.3);setTimeout(()=>tone(1174,.4,.018,1,.005),D*1000)}
function swell(){if(!on||rec||!ac)return;const t=ac.currentTime;nb=nb||(()=>{const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b})();
 const s=ac.createBufferSource();s.buffer=nb;s.loop=true;const f=ac.createBiquadFilter();f.type="lowpass";f.Q.value=2;f.frequency.setValueAtTime(150,t);f.frequency.exponentialRampToValueAtTime(900,t+.45);f.frequency.exponentialRampToValueAtTime(150,t+1);
 const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.42);g.gain.exponentialRampToValueAtTime(.0001,t+1);s.connect(f).connect(g).connect(master);s.start(t);s.stop(t+1.05);
 tone(48,1.2,.16,0,.4);setTimeout(()=>{tone(659,1.8,.04,1,.03);setTimeout(()=>tone(988,2.2,.028,1,.03),120)},470)}
function setSound(v){on=v&&!rec;if(on&&!ac)init();if(ac){ac.resume();const t=ac.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(master.gain.value,t);master.gain.linearRampToValueAtTime(on?.35:0,t+2)}
 clearInterval(timer);if(on){timer=setInterval(()=>{if(!document.hidden)tone([329.6,392,440,493.9,587.3][Math.random()*5|0],3.5,.05,1,.08)},7500);tone(220,2.5,.06,1,.4);tone(330,2.8,.05,1,.7)}
 $("#snd").textContent="♪ "+(on?"ON":"OFF");$("#snd").setAttribute("aria-pressed",on)}
$("#snd").onclick=()=>setSound(!on);
document.addEventListener("visibilitychange",()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
document.addEventListener("mouseover",e=>{const b=e.target.closest(".btn");if(b){if(!b.contains(e.relatedTarget))sweep()}else if(e.target.closest("#nav a,.rail button,#skw g"))hover()});
document.addEventListener("click",e=>{if(e.target.closest("a,button,#skw g"))click()});
document.addEventListener("mousemove",e=>{const b=e.target.closest(".btn");if(b){const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.08}px,${(e.clientY-r.top-r.height/2)*.15-2}px)`}$$(".btn").forEach(x=>{if(x!==b)x.style.transform=""})});
$("#mode").onclick=()=>{rec=!rec;document.body.classList.toggle("rec",rec);$("#mode").setAttribute("aria-pressed",rec);$("#mode").textContent=rec?"CINEMATIC":"RECRUITER";if(rec)setSound(false)};
// ---- router: one page at a time
const pages=$$("section");let curPg=null;
addEventListener("scroll",()=>{const h=document.documentElement;$("#prog").style.width=scrollY/Math.max(1,h.scrollHeight-innerHeight)*100+"%"},{passive:true});
function go(id,first){id=pages.some(p=>p.id===id)?id:"hero";if(id===curPg)return;
 const swap=()=>{pages.forEach(p=>p.classList.toggle("on",p.id===id));curPg=id;scrollTo(0,0);$$("#nav a").forEach(a=>a.classList.toggle("on",a.hash==="#"+id));dispatchEvent(new Event("resize"));if(id==="leetcode"&&!first)drawReactor()};
 if(first||matchMedia("(prefers-reduced-motion:reduce)").matches){swap();return}
 const w=$("#wipe");w.className="";void w.offsetWidth;w.className="go";swell();setTimeout(swap,470)}
addEventListener("hashchange",()=>go(location.hash.slice(1)));go(location.hash.slice(1),true);
// ---- skills constellation
const SK={"Languages":["C","C++","Java"],"Web":["JavaScript","React.js","HTML","CSS"],"Dev tools":["Git","GitHub","Vite","Visual Studio Code"],"CS fundamentals":["Data Structures & Algorithms","Object-Oriented Programming","Database Management Systems","Computer Networks"],"Creative":["DaVinci Resolve (foundational)"],"Interested in":["3D Modelling","Visual Effects","Motion Graphics"]};
const KS=Object.keys(SK);let sel=0;
function drawSk(){const S=$("#skw");S.innerHTML="";const cx=380,cy=250;
 el("circle",{cx,cy,r:205,fill:"none",stroke:"#ffffff18","stroke-dasharray":"2 7",style:`transform-origin:${cx}px ${cy}px;animation:spin 90s linear infinite`},S);
 el("circle",{cx,cy,r:150,fill:"#00bfff08",stroke:"#00bfff33"},S);
 el("circle",{cx,cy,r:150,fill:"none",stroke:"#80DFFF","stroke-dasharray":"50 893",style:`transform-origin:${cx}px ${cy}px;animation:spin 9s linear infinite`},S);
 const sk=SK[KS[sel]],y0=cy-(sk.length-1)*17+4;
 el("text",{x:cx,y:y0-44,"text-anchor":"middle",fill:"#00BFFF","font-size":11,"letter-spacing":3,"font-family":"JetBrains Mono,monospace"},S).textContent=KS[sel].toUpperCase();
 sk.forEach((s,i)=>{const g=el("g",{class:"sk",style:`animation-delay:${i*90}ms;cursor:default`},S);el("text",{x:cx,y:y0+i*34,"text-anchor":"middle",fill:"#F5F7FA","font-size":17,"font-weight":500,"font-family":"Space Grotesk,sans-serif"},g).textContent=s});
 KS.forEach((k,i)=>{const a=i/KS.length*6.283-1.57,x=cx+Math.cos(a)*205,y=cy+Math.sin(a)*205,g=el("g",{tabindex:0,role:"button","aria-label":k,"aria-pressed":i===sel},S);
  el("line",{x1:cx+Math.cos(a)*150,y1:cy+Math.sin(a)*150,x2:x,y2:y,stroke:i===sel?"#00BFFF":"#ffffff12"},S);
  el("circle",{cx:x,cy:y,r:i===sel?20:13,fill:i===sel?"#0066FF":"#080D19",stroke:"#00BFFF","stroke-width":1.5},g);
  el("text",{x,y:y+(Math.sin(a)<-.3?-32:Math.sin(a)>.3?42:-28),"text-anchor":"middle",fill:i===sel?"#fff":"#8a97ab","font-size":13,"font-family":"Space Grotesk,sans-serif","font-weight":500},g).textContent=k;
  g.onclick=()=>{sel=i;drawSk()};g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();sel=i;drawSk();$$("#skw g[role=button]")[i]?.focus()}}})}
drawSk();$("#plain").innerHTML=KS.map(k=>`<p><b>${k}:</b> ${SK[k].join(", ")}</p>`).join("");
// ---- projects exhibition
const BASE=[64,25,12,53,38,17,47];let A,I,J,CMP,ST,PL=null;
function dr(){$("#bars").innerHTML=A.map((v,k)=>`<i class="${CMP&&CMP.includes(k)?"c":""}${k>=A.length-I?" s":""}" style="height:${v/70*100}%">${v}</i>`).join("");$("#st").textContent=ST}
function dreset(){stopP();A=[...BASE];I=0;J=0;CMP=null;ST="Ready to compare adjacent elements.";dr()}
function stopP(){clearInterval(PL);PL=null;const p=$("#play");if(p)p.textContent="Play"}
function stp(){if(I>=A.length-1){ST="Sorted — array is in ascending order.";CMP=null;dr();stopP();return}
 CMP=[J,J+1];if(A[J]>A[J+1]){[A[J],A[J+1]]=[A[J+1],A[J]];ST=`Swapped ${A[J+1]} and ${A[J]}.`;tone(300+A[J]*5,.2,.03,1)}else{ST=`${A[J]} ≤ ${A[J+1]} — no swap.`;tone(500,.12,.02)}
 J++;if(J>=A.length-1-I){J=0;I++}dr()}
const PJ=[{n:"CodeQuest",ac:"#8b7cf6",h:()=>`<span class="tag ok">CONFIRMED · FROM RÉSUMÉ</span><h3 style="font-size:28px;margin:10px 0">CodeQuest — Interactive Computer Science Learning Platform</h3><p style="color:var(--dim);max-width:700px">Structured learning paths for programming fundamentals, DSA, OOP and core CS. Implemented per résumé: learning paths, interactive algorithm visualisations, concept explanations, coding examples and quizzes. <i>Planned (not confirmed built): step-by-step execution, memory visualisations, C++ and Java pathways.</i></p><div class="chips"><span class="chip">React.js</span><span class="chip">JavaScript</span><span class="chip">HTML</span><span class="chip">CSS</span><span class="chip">Vite</span></div><a class="btn" href="https://github.com/suryaprabhathreddy/CODE-QUEST" target="_blank" rel="noopener noreferrer">View Repository</a>
<div class="win" style="margin-top:18px"><div class="bar"><i></i><i></i><i></i><em>codequest / algorithm.cpp</em>⌘</div><pre><span class="c">// Bubble sort · interactive demo</span>
<span class="k">for</span> (<span class="n">int</span> i = 0; i &lt; n; i++) {
 <span class="k">for</span> (<span class="n">int</span> j = 0; j &lt; n-i-1; j++) {
  <span class="k">if</span> (a[j] &gt; a[j+1])
   swap(a[j], a[j+1]);
 }
}</pre><div id="bars" aria-label="Bubble sort demonstration"></div><div class="ctl"><button id="step">Step ▶</button><button id="play">Play</button><button id="rst">Reset</button></div><div id="st" aria-live="polite"></div></div><p class="stat" style="margin-top:8px">INTERACTIVE PORTFOLIO DEMO / NOT A PROJECT SCREENSHOT</p>`,after(){dreset();$("#step").onclick=stp;$("#rst").onclick=dreset;$("#play").onclick=()=>{if(PL)stopP();else{$("#play").textContent="Pause";PL=setInterval(stp,650)}}}},
{n:"Fit-Verse 3D",ac:"#00BFFF",h:()=>`<span class="tag">IN DEVELOPMENT — NOT COMPLETED</span><h3 style="font-size:28px;margin:10px 0">Fit-Verse 3D — AI-Powered Virtual Clothing Try-On Platform</h3><div class="grid two"><div><p style="color:var(--dim)">Aims to help online shoppers see clothing on personalised 3D avatars using body measurements and garment size information, to reduce size uncertainty. <b>Prototype work (résumé):</b> 360° avatar view, customisable measurements, multiple saved avatars, OCR size-chart extraction, measurement-based fit recommendations. <b>Planned:</b> male/female avatars, photo or measurement avatar creation, up to five saved avatars, product URL and screenshot input, garment visualisation. No fit-accuracy or returns claims are made.</p><div class="chips"><span class="chip">Python</span><span class="chip">JavaScript</span><span class="chip">HTML</span><span class="chip">CSS</span><span class="chip">WebGL</span><span class="chip">SQLite</span></div></div>
<svg viewBox="0 0 260 280" role="img" aria-label="Conceptual avatar with scan line"><g fill="none" stroke="#00BFFF" stroke-width="1.5"><ellipse cx="130" cy="42" rx="22" ry="26"/><path d="M82 100q48-30 96 0l10 80h-24v80h-24v-60h-20v60h-24v-80h-24z"/></g><g stroke="#80DFFF66" stroke-dasharray="3 4"><line x1="50" y1="100" x2="210" y2="100"/><line x1="50" y1="150" x2="210" y2="150"/><line x1="50" y1="200" x2="210" y2="200"/></g><g class="scan"><line x1="40" y1="40" x2="220" y2="40" stroke="#00BFFF" stroke-width="2"/><rect x="40" y="20" width="180" height="20" fill="#00BFFF22"/></g><text x="8" y="274" fill="#8a97ab" font-size="10" font-family="monospace">CONCEPTUAL ARTWORK</text></svg></div>`},
{n:"This Portfolio",ac:"#0066FF",h:()=>`<span class="tag ok">LIVE ON THIS PAGE</span><h3 style="font-size:28px;margin:10px 0">Surya — Beyond the Code</h3><p style="color:var(--dim);max-width:700px">A hands-on showcase of what this very page does. Only features that actually exist here are listed.</p><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr));margin-top:16px">${["Three.js WebGL energy core with fallback","Hand-built SVG data reactor","Procedural Web Audio (off by default)","Page-by-page cinematic transitions","Recruiter Mode + ⌘K palette","Reduced-motion support"].map((t,i)=>`<div class="panel"><div class="lbl">0${i+1}</div><p>${t}</p></div>`).join("")}</div>`}];
$(".rail").innerHTML=PJ.map((p,i)=>`<button role="tab" data-i="${i}"><b>0${i+1}</b><span>${p.n}</span></button>`).join("");
function showPj(i){stopP();$$(".rail button").forEach((b,k)=>{b.classList.toggle("on",k===i);b.setAttribute("aria-selected",k===i)});const s=$("#stage");s.style.cssText="--ac:"+PJ[i].ac;s.style.animation="none";void s.offsetWidth;s.style.animation="";s.innerHTML=PJ[i].h();PJ[i].after&&PJ[i].after()}
$$(".rail button").forEach(b=>b.onclick=()=>showPj(+b.dataset.i));showPj(0);
// ---- reactor
const R=$("#reactor");
function drawReactor(animate=true){R.innerHTML='<title id="rt">Reactor</title>';const d=el("defs",{},R);d.innerHTML='<radialGradient id="cg"><stop offset="0" stop-color="#0066FF" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>';
 el("circle",{cx:200,cy:200,r:95,fill:"url(#cg)"},R);const og=el("g",{id:"outer"},R);
 for(let i=0;i<120;i++){const a=i/120*6.2832,L=i%10?5:12;el("line",{x1:200+Math.cos(a)*185,y1:200+Math.sin(a)*185,x2:200+Math.cos(a)*(185-L),y2:200+Math.sin(a)*(185-L),stroke:i%10?"#0066FF88":"#80DFFF","stroke-width":1},og)}
 el("circle",{cx:200,cy:200,r:150,fill:"none",stroke:"#ffffff14","stroke-width":14},R);const t=LC.total,C=2*Math.PI*150;let off=0;
 [["easy","#2ee6a6"],["medium","#ffb020"],["hard","#ff3b5c"]].forEach(([k,c])=>{const len=(t?LC[k]/t:0)*C,e=el("circle",{cx:200,cy:200,r:150,fill:"none",stroke:c,"stroke-width":14,"stroke-dasharray":`${Math.max(len-2,0)} ${C}`,"stroke-dashoffset":-off,transform:"rotate(-90 200 200)",tabindex:0,"aria-label":`${k}: ${LC[k]} solved, ${(t?LC[k]/t*100:0).toFixed(1)}% of solved`},R);off+=len;
  const hi=()=>{$$("#reactor circle[stroke-width='14']").forEach(x=>x.style.opacity=x===e?1:.25);tone(700,.2,.025,1)},lo=()=>$$("#reactor circle").forEach(x=>x.style.opacity=1);e.onmouseenter=e.onfocus=hi;e.onmouseleave=e.onblur=lo});
 [["easy","#2ee6a6",125],["medium","#ffb020",110],["hard","#ff3b5c",95]].forEach(([k,c,r])=>{el("circle",{cx:200,cy:200,r,fill:"none",stroke:"#ffffff10","stroke-width":6},R);const A=LC.avail[k];if(A){const cc=2*Math.PI*r;el("circle",{cx:200,cy:200,r,fill:"none",stroke:c,"stroke-width":6,"stroke-linecap":"round","stroke-dasharray":`${LC[k]/A*cc} ${cc}`,transform:"rotate(-90 200 200)"},R)}});
 const tx=el("text",{x:200,y:208,"text-anchor":"middle",fill:"#F5F7FA","font-size":54,"font-weight":800,"font-family":"JetBrains Mono,monospace"},R);tx.textContent="0";
 el("text",{x:200,y:232,"text-anchor":"middle",fill:"#80DFFF","font-size":10,"letter-spacing":3,"font-family":"JetBrains Mono,monospace"},R).textContent="SOLVED · "+(LC.source==="live"?"SYNCED":LC.source==="cached"?"CACHED":"MANUAL");
 if(!animate){tx.textContent=t}else{counterFx();let lastV=-1,lastT=0;const st=performance.now();(function f(n){const p=Math.min((n-st)/1400,1),v=Math.round(t*(1-Math.pow(1-p,3)));tx.textContent=v;if(v!==lastV&&n-lastT>45&&p<1){tone(800+p*1400,.04,.012);lastT=n}lastV=v;if(p<1)requestAnimationFrame(f)})(st);}
 $("#lcnums").innerHTML=[["Easy",LC.easy,"#2ee6a6"],["Medium",LC.medium,"#ffb020"],["Hard",LC.hard,"#ff3b5c"]].map(([k,v,c])=>`<div class="stat" style="border-color:${c}">${k}<b>${v}</b>${(t?v/t*100:0).toFixed(1)}% of ${t}</div>`).join("")}
drawReactor();let rot=0;(function spin(){if(!rec&&!matchMedia("(prefers-reduced-motion:reduce)").matches){rot+=.08;const o=$("#outer");o&&o.setAttribute("transform",`rotate(${rot} 200 200)`)}requestAnimationFrame(spin)})();
R.parentElement.addEventListener("mousemove",e=>{if(rec)return;const b=R.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;R.style.transform=`perspective(700px) rotateY(${x*14}deg) rotateX(${-y*14}deg)`});
// ---- github nexus
function drawNexus(){const S=$("#nxs"),cx=380,cy=180;S.innerHTML="";[70,125,170].forEach(r=>el("circle",{cx,cy,r,fill:"none",stroke:"#00bfff22","stroke-dasharray":"3 6"},S));
 const extra=GH.repos.slice(1,6);
 [[200,70],[560,80],[140,250],[620,260],[470,310]].forEach(([x,y],i)=>{const repo=extra[i];el("line",{x1:cx,y1:cy,x2:x,y2:y,stroke:repo?"#00BFFF66":"#ffffff12","stroke-dasharray":"2 5"},S);if(!repo){el("circle",{cx:x,cy:y,r:9,fill:"none",stroke:"#ffffff30","stroke-dasharray":"2 3"},S);return}const a=el("a",{href:repo.url,target:"_blank",rel:"noopener noreferrer"},S);el("title",{},a).textContent=repo.name+(repo.language?" · "+repo.language:"")+(Number.isInteger(repo.stars)?" · "+repo.stars+" stars":"");el("circle",{cx:x,cy:y,r:13,fill:"#0066FF55",stroke:"#80DFFF","stroke-width":1.5},a);el("text",{x,y:y+29,"text-anchor":"middle",fill:"#fff","font-size":11,"font-family":"monospace"},a).textContent=repo.name.length>20?repo.name.slice(0,18)+"…":repo.name});
 el("text",{x:380,y:352,"text-anchor":"middle",fill:"#8a97ab","font-size":10,"font-family":"monospace"},S).textContent=GH.source?`SHOWING ${Math.min(GH.repos.length,6)} OF ${GH.repos.length} PUBLIC REPOS`:"DASHED NODES = OTHER PUBLIC REPOS, AWAITING GITHUB API";
 const r=GH.repos[0],ax=cx+Math.cos(-.6)*125,ay=cy+Math.sin(-.6)*125;if(r){el("line",{x1:cx,y1:cy,x2:ax,y2:ay,stroke:"#00BFFF","stroke-width":1.5},S);
 const a=el("a",{href:r.url,target:"_blank",rel:"noopener noreferrer"},S);el("circle",{cx:ax,cy:ay,r:24,fill:"#0066FF55",stroke:"#80DFFF","stroke-width":2},a).innerHTML='<animate attributeName="r" values="24;28;24" dur="3s" repeatCount="indefinite"/>';
 const tt=el("text",{x:ax,y:ay+44,"text-anchor":"middle",fill:"#fff","font-size":13,"font-weight":700,"font-family":"monospace"},a);tt.textContent=r.name.length>20?r.name.slice(0,18)+"…":r.name;}
 el("circle",{cx,cy,r:44,fill:"#080D19",stroke:"#00BFFF","stroke-width":2},S);el("circle",{cx,cy,r:44,fill:"none",stroke:"#80DFFF","stroke-width":1},S).innerHTML='<animate attributeName="r" values="44;70" dur="3s" repeatCount="indefinite"/><animate attributeName="opacity" values=".7;0" dur="3s" repeatCount="indefinite"/>';
 el("text",{x:cx,y:cy+4,"text-anchor":"middle",fill:"#fff","font-size":10,"font-family":"monospace"},S).textContent="@"+GH.user.slice(0,12)+"…";
 S.setAttribute("aria-label",`Repository network for ${GH.user}: ${GH.repos.slice(0,6).map(r=>r.name).join(", ")||"no public repositories"}`);
 $("#cells").style.gridTemplateColumns="repeat(26,1fr)";$("#cells").style.gridTemplateRows="repeat(7,1fr)";$("#cells").innerHTML=Array.from({length:182},(_,i)=>`<i style="animation-delay:${(i%26)*.12}s"></i>`).join("")}
drawNexus();
// badge tilt
$$(".bd").forEach(b=>{b.addEventListener("mousemove",e=>{const r=b.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;b.style.transform=`perspective(500px) rotateY(${x*35}deg) rotateX(${-y*35}deg) translateY(-8px)`});b.addEventListener("mouseleave",()=>b.style.transform="");b.addEventListener("mouseenter",()=>tone(880,.5,.03,1,.02))});
$("#copy").onclick=async()=>{const b=$("#copy"),sp=b.querySelector("span");let ok=true;try{await navigator.clipboard.writeText("suryaprabhathreddy2007@gmail.com")}catch(e){ok=false}sp.textContent=ok?"Copied":"Select & copy";b.classList.toggle("ok",ok);if(ok){tone(880,.6,.03,1);tone(1320,.8,.02,1)}setTimeout(()=>{sp.textContent="Copy";b.classList.remove("ok")},2000)};
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("on");setTimeout(()=>t.classList.remove("on"),2600)}

// palette
const CMDS=[...$$("#nav a").map(a=>["Go to "+a.textContent,()=>location.hash=a.hash]),["Open Résumé",()=>location.hash="resume"],["Toggle Recruiter Mode",()=>$("#mode").click()],["Toggle sound",()=>$("#snd").click()],["Open GitHub",()=>open("https://github.com/suryaprabhathreddy","_blank","noopener")],["Open LinkedIn",()=>open("https://www.linkedin.com/in/surya-c-6764213a3","_blank","noopener")],["Open LeetCode",()=>open("https://leetcode.com/u/surya__777/","_blank","noopener")]];
function pl(q=""){$("#pl").innerHTML="";CMDS.filter(c=>c[0].toLowerCase().includes(q.toLowerCase())).forEach(c=>{const b=document.createElement("button");b.textContent=c[0];b.onclick=()=>{pc();c[1]()};$("#pl").append(b)})}
function po(){$("#pal").classList.add("on");pl();$("#pi").value="";$("#pi").focus()}function pc(){$("#pal").classList.remove("on")}
$("#kb").onclick=po;$("#pi").oninput=e=>pl(e.target.value);$("#pal").onclick=e=>{if(e.target.id==="pal")pc()};
addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();po()}if(e.key==="Escape")pc();if(e.key==="Enter"&&document.activeElement===$("#pi")){const b=$("#pl button");b&&b.click()}});
// ---- 3D hero
(function(){const cv=$("#gl");let r;try{r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){}
 if(!r){cv.style.display="none";$("#fb").style.display="block";return}
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(45,1,.1,100);cam.position.z=7;r.setPixelRatio(Math.min(devicePixelRatio,1.5));const core=new THREE.Group();sc.add(core);
 core.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.2,2),new THREE.MeshStandardMaterial({color:0x10141c,metalness:1,roughness:.25,emissive:0x0044cc,emissiveIntensity:.35})));
 core.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.45,1),new THREE.MeshBasicMaterial({color:0x00bfff,wireframe:true,transparent:true,opacity:.25})));
 const inner=new THREE.Mesh(new THREE.SphereGeometry(.55,24,24),new THREE.MeshBasicMaterial({color:0x80dfff}));core.add(inner);
 const rings=[2,2.5,3].map((rad,i)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(rad,.025+.01*i,8,96),new THREE.MeshStandardMaterial({color:0x889,metalness:1,roughness:.3,emissive:0x0066ff,emissiveIntensity:.8}));t.rotation.set(i*1.1,i*.6,0);core.add(t);return t});
 const N=matchMedia("(max-width:800px)").matches?250:700,pos=new Float32Array(N*3);for(let i=0;i<N*3;i++)pos[i]=(Math.random()-.5)*16;
 const pg=new THREE.BufferGeometry();pg.setAttribute("position",new THREE.BufferAttribute(pos,3));const pts=new THREE.Points(pg,new THREE.PointsMaterial({color:0x80dfff,size:.025,transparent:true,opacity:.7}));sc.add(pts);
 sc.add(new THREE.AmbientLight(0x223355,1));const L1=new THREE.PointLight(0x00bfff,3,30);L1.position.set(4,3,4);sc.add(L1);const L2=new THREE.PointLight(0x0066ff,2,30);L2.position.set(-4,-2,3);sc.add(L2);
 let mx=0,my=0,vis=true;addEventListener("mousemove",e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});new IntersectionObserver(e=>vis=e[0].isIntersecting).observe($("#hero"));
 function rs(){const h=$("#hero");if(!h.clientWidth)return;r.setSize(h.clientWidth,h.clientHeight,false);cam.aspect=h.clientWidth/h.clientHeight;cam.position.x=h.clientWidth>800?-1.8:0;cam.updateProjectionMatrix()}rs();addEventListener("resize",rs);
 const red=matchMedia("(prefers-reduced-motion:reduce)").matches;let t=0;
 (function loop(){requestAnimationFrame(loop);if(!vis||rec||document.hidden)return;if(!red)t+=.01;core.rotation.y=t*.4+mx*.6;core.rotation.x=my*.4;rings.forEach((g,i)=>g.rotation.z=t*(i+1)*.5);pts.rotation.y=t*.03;inner.scale.setScalar(1+Math.sin(t*3)*.06);r.render(sc,cam)})()})();
