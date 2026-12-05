/* API, accounts, tabs, quiz engine, progress */
const today=()=>new Date().toLocaleDateString('en-CA');
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
async function api(path,body,method){
 const r=await fetch('/api/'+path,body===undefined&&!method?{}:{method:method||'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body||{})});
 const d=await r.json().catch(()=>({}));
 if(!r.ok){const e=new Error(d.error||'Something went wrong');e.status=r.status;throw e}return d;
}
let kids=[],tab='read',playing=false;
const empty=()=>({stars:0,seconds:0,wordMs:0,attempts:[]});
let queue=empty(),sending=Promise.resolve();
/* progress is queued, then saved to the database; failures are kept and retried */
function flush(){
 sending=sending.then(async()=>{
  if(!S.id||!(queue.stars||queue.seconds||queue.wordMs||queue.attempts.length))return;
  const q=queue,id=S.id;queue=empty();
  const part={...q,stars:Math.min(q.stars,500),seconds:Math.min(q.seconds,3600),attempts:q.attempts.slice(0,200),day:today()};
  try{await api(`children/${id}/sync`,part)}
  catch(e){if(id===S.id){queue.stars+=q.stars;queue.seconds+=q.seconds;queue.wordMs=queue.wordMs||q.wordMs;queue.attempts=q.attempts.concat(queue.attempts)}if(e.status===401)auth()}
 });return sending;
}
const skill=id=>S.skills[id]||(S.skills[id]={lv:1,ok:0,tries:0,run:0});
function record(id,ok,adapt=true){
 const k=skill(id);k.tries++;if(ok)k.ok++;
 if(adapt){k.run=ok?Math.max(k.run,0)+1:Math.min(k.run,0)-1;if(k.run>=3){if(k.lv<3)k.lv++;k.run=0}if(k.run<=-2){if(k.lv>1)k.lv--;k.run=0}}
 queue.attempts.push({game:id,ok:!!ok,lv:k.lv,run:k.run});
}
function star(){S.stars++;queue.stars++;const e=$('#stars');if(e)e.textContent='✨ '+S.stars}
const over=()=>S.limit>0&&S.secs>=S.limit*60;
function go(fn){if(over())return rest();playing=true;fn()}
function screen(html){stop();app.innerHTML=`<div class="bar"><button class="pill" id="home">⬅️ Back</button><span class="pill" id="stars">✨ ${S.stars}</span></div><section class="stage">${html}<div id="cap"></div></section>`;$('#home').onclick=home;scrollTo(0,0)}
const TABS=[['read','📚','Reading'],['math','🔢','Maths'],['think','🧠','Thinking'],['world','🌍','My World'],['create','🎨','Create'],['play','🎈','Play'],['story','📖','Stories'],['heart','💛','Feelings'],['stars','🏆','My Stars']];
const ACT={trace:['create','✏️','Trace It',trace],draw:['create','🖍️','Drawing Board',draw],piano:['create','🎹','Music Keys',piano],balloons:['play','🎈','Balloon Pop',balloons],catcher:['play','✨','Firefly Catch',catcher],memory:['play','🃏','Find Pairs',memory],calm:['heart','🫧','Calm Corner',calm]};
const title=id=>GAMES[id]?.t||ACT[id]?.[2]||(id==='story'?'Story questions':id);
function home(){
 stop();playing=false;flush();if(over())return rest();
 const tiles=[...Object.entries(GAMES).filter(([,g])=>g.tab===tab).map(([id,g])=>[id,g.i,g.t]),...Object.entries(ACT).filter(([,a])=>a[0]===tab).map(([id,a])=>[id,a[1],a[2]]),...(tab==='story'?Object.entries(STORIES).map(([id,s])=>['s:'+id,s.i,s.t]):[])];
 app.innerHTML=`<div class="bar"><button class="pill" id="who">${esc(S.avatar)} ${esc(S.name)}</button><span class="pill" id="stars">✨ ${S.stars}</span><button class="pill" id="snd">${S.sound?'🔊':'🔇'}<span class="sr"> Voice</span></button><button class="pill" id="par">👪 Grown-ups</button></div>
 <div class="hero">${bug}<div><h1>Hi ${esc(S.name)}!</h1><p>Pick a tab, then pick a game.</p></div></div>
 <nav class="tabs" role="tablist">${TABS.map(t=>`<button class="tab" role="tab" data-t="${t[0]}" aria-selected="${t[0]===tab}"><span>${t[1]}</span>${t[2]}</button>`).join('')}</nav>
 ${tab==='stars'?starsView():`<div class="grid">${tiles.map(t=>`<button class="tile" data-g="${t[0]}"><span class="i">${t[1]}</span><b>${t[2]}</b></button>`).join('')}</div>`}<div id="cap"></div>`;
 const nav=$('.tabs'),sel=$('.tab[aria-selected=true]');nav.scrollLeft=sel.offsetLeft-nav.offsetLeft-100;
 app.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{tab=b.dataset.t;home();say(TABS.find(t=>t[0]===tab)[2])});
 app.querySelectorAll('.tile').forEach(b=>b.onclick=()=>go(()=>{const id=b.dataset.g;if(id.startsWith('s:'))story(id.slice(2));else if(GAMES[id])play(id,0);else ACT[id][3]()}));
 $('#snd').onclick=()=>{S.sound=!S.sound;home();say('Voice on')};
 $('#par').onclick=gate;$('#who').onclick=async()=>{await flush();load()};
}
function starsView(){
 const played=Object.keys(S.skills).length,B=[['🌱','First star',S.stars>=1],['⭐','25 stars',S.stars>=25],['🏅','100 stars',S.stars>=100],['🏆','500 stars',S.stars>=500],['🧭','Tried 5 games',played>=5],['🚀','Tried 15 games',played>=15]];
 return`<div class="jar"><h2>My firefly jar</h2><div class="flies">${'<i class="fly"></i>'.repeat(S.stars%50)}</div><p>${Math.floor(S.stars/50)} full jars</p></div><div class="grid" style="margin-top:12px">${B.map(b=>`<div class="tile" style="opacity:${b[2]?1:.35}"><span class="i">${b[0]}</span><b>${b[1]}</b><small>${b[2]?'Won':'Not yet'}</small></div>`).join('')}</div>`;
}
function play(id,n){
 if(n>=5){flush();return done(()=>play(id,0))}
 if(over())return rest();
 const g=GAMES[id],r=g.make(skill(id).lv);let first=true,locked=false;
 screen(`<div class="dots">${[0,1,2,3,4].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</div><h2 class="prompt"></h2><div class="show">${r.show}</div><div class="choices">${r.o.map((o,i)=>`<button class="choice ${String(o[0]).length>2&&/^[\w ':]+$/.test(o[0])?'text':''}" data-i="${i}" ${o[1]?`aria-label="${o[1]}"`:''}>${o[0]}${g.tab==='heart'?`<small>${o[1]}</small>`:''}</button>`).join('')}</div><p class="msg" aria-live="polite"></p><div class="row"><button class="primary" id="again">🔁 Hear again</button></div>`);
 const here=$('.stage'),q=()=>say(r.q,$('.prompt'));q();$('#again').onclick=()=>{if(!locked)q()};
 app.querySelectorAll('.choice').forEach(b=>b.onclick=()=>{
  if(locked)return;const o=r.o[b.dataset.i];if(first){record(id,o[2]);first=false}
  if(o[2]){locked=true;star();b.classList.add('right');say(pick(['Very good!','Well done!','Super!']),$('.msg'),()=>setTimeout(()=>{if(here.isConnected)play(id,n+1)},900))}
  else{b.classList.add('wrong');b.disabled=true;say('Good try. Try one more time.',$('.msg'))}
 });
}
function done(again){screen(`${bug}<h2 class="prompt"></h2><div class="row"><button class="primary" id="re">Play again</button></div>`);$('#re').onclick=()=>go(again);say('All done! You kept trying.',$('.prompt'))}
function rest(){stop();playing=false;flush();app.innerHTML=`<section class="stage">${bug}<h1>Pip is resting now</h1><p>Play time is finished for today.</p><div class="row"><button class="pill" id="p">👪 Grown-ups</button><button class="pill" id="w">Change child</button></div><div id="cap"></div></section>`;$('#p').onclick=gate;$('#w').onclick=load;say('Pip is resting now.')}
function form(heading,fields,button,submit,extra=''){
 stop();playing=false;app.innerHTML=`<section class="stage auth">${bug}<h1>${heading}</h1><form class="panel">${fields}<p class="msg" role="alert"></p><div class="row"><button class="primary">${button}</button></div></form>${extra}</section>`;
 $('form').onsubmit=async e=>{e.preventDefault();try{await submit(Object.fromEntries(new FormData(e.target)))}catch(x){$('.msg').textContent=x.message}};
}
const field=(name,label,type,more='')=>`<label class="field">${label}<input name="${name}" id="${name}" type="${type}" required ${more}></label>`;
function auth(register){
 S.id=0;queue=empty();
 form(register?'Create a parent account':'Parent sign in',field('email','Email','email','autocomplete="email"')+field('password','Password (8 or more characters)','password','minlength="8"'),register?'Create account':'Sign in',
  async d=>{await api(register?'register':'login',d);await load()},`<div class="row"><button class="pill" id="sw">${register?'I already have an account':'New here? Create account'}</button></div>`);
 $('#sw').onclick=()=>auth(!register);
}
async function load(){
 stop();playing=false;S.id=0;queue=empty();
 try{kids=(await api('children?day='+today())).children}catch(e){if(e.status===401)return auth();app.innerHTML='<p>Cannot reach the server. Check that it is running, then reload.</p>';return}
 if(!kids.length)return addChild();
 app.innerHTML=`<section class="stage">${bug}<h1>Who is playing?</h1><div class="grid" style="margin-top:14px">${kids.map(k=>`<button class="tile" data-id="${k.id}"><span class="i">${esc(k.avatar)}</span><b>${esc(k.name)}</b><small>✨ ${k.stars}</small></button>`).join('')}</div><div class="row"><button class="pill" id="out">Sign out</button></div></section>`;
 app.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{choose(+b.dataset.id);home()});
 $('#out').onclick=()=>gate(async()=>{await api('logout',{});auth()});
}
function choose(id){const k=kids.find(k=>k.id===id);S={...k,sound:S.sound,voice:localVoice(),day:today()};queue=empty()}
function localVoice(){try{return localStorage.getItem('voice')||''}catch(e){return''}}
function addChild(){
 form('Add your child',field('name','Nickname','text','maxlength="16"')+`<label class="field">Picture<select name="avatar" id="avatar">${['🐯','🐘','🦚','🐼','🦊','🐰'].map(a=>`<option>${a}</option>`).join('')}</select></label>`,'Save',async d=>{await api('children',d);await load()});
}
function gate(then){
 const next=typeof then==='function'?then:parents;
 form('For grown-ups',field('password','Account password','password','autocomplete="current-password"'),'Open',async d=>{await api('unlock',d);await next()},'<div class="row"><button class="pill" id="back">Back</button></div>');
 $('#back').onclick=()=>S.id?home():load();
}
async function parents(){
 await flush();const id=S.id;kids=(await api('children?day='+today())).children;
 if(!id)return load();
 choose(id);stop();playing=false;
 const tried=Object.entries(S.skills),weak=[...tried].sort((a,b)=>a[1].ok/a[1].tries-b[1].ok/b[1].tries)[0],max=Math.max(1,...S.history.map(h=>h.answers));
 app.innerHTML=`<section><div class="bar"><button class="pill" id="close">⬅️ Close and lock</button></div><h2 id="h"></h2>
 <div class="panel"><b>Played today: ${Math.floor(S.secs/60)} min</b><p>${weak?'Practise together: '+esc(title(weak[0])):'Results appear after the first game.'}</p>
 <h3>Answers, last 7 days played</h3><div class="chart">${S.history.map(h=>`<div><span>${h.correct}/${h.answers}</span><i style="height:${h.answers/max*75}%"></i><span>${esc(h.day.slice(5))}</span></div>`).join('')}</div>
 ${tried.map(([g,k])=>`<div class="skill"><span>${esc(title(g))} (level ${k.lv})</span><span>${k.ok} of ${k.tries}</span><meter min="0" max="1" value="${k.ok/k.tries}"></meter></div>`).join('')}</div>
 <div class="panel"><h3>Settings</h3><label>Nickname <input id="nm" maxlength="16"></label>
 <label>Daily limit <select id="lim">${[10,15,20,30,45,60,0].map(m=>`<option value="${m}">${m?m+' minutes':'No limit'}</option>`).join('')}</select></label>
 <label>Reading speed <select id="pc"><option value="auto">Match my child</option><option value="vslow">Very slow</option><option value="slow">Slow</option><option value="medium">Medium</option></select></label>
 <label>Voice <select id="vc"><option value="">Indian English (automatic)</option></select></label><p id="vn"></p>
 <div class="row"><button class="primary" id="sv">Save settings</button><button class="pill" id="test">Test voice</button></div><p class="msg" role="status"></p><div id="try"></div></div>
 <div class="panel"><div class="row"><button class="pill" id="add">Add child</button><button class="pill" id="more">Reset today's timer</button><button class="pill" id="wipe">Erase progress</button><button class="pill" id="del">Remove child</button></div></div></section>`;
 $('#h').textContent=`${S.name}'s progress`;$('#nm').value=S.name;$('#lim').value=S.limit;$('#pc').value=S.pace;
 fillVoices();$('#vc').onchange=e=>{S.voice=e.target.value;try{localStorage.setItem('voice',S.voice)}catch(x){}};
 const safe=fn=>async()=>{try{await fn()}catch(e){if(e.status===403)return gate();$('.msg').textContent=e.message}};
 $('#sv').onclick=safe(async()=>{const d={name:$('#nm').value,limit:+$('#lim').value,pace:$('#pc').value};await api('children/'+id,d);Object.assign(S,d);$('.msg').textContent='Saved'});
 $('#test').onclick=()=>{S.pace=$('#pc').value;say('Hello! Let us read together.',$('#try'))};
 $('#close').onclick=safe(async()=>{await api('lock',{});home()});
 $('#add').onclick=addChild;
 $('#more').onclick=safe(async()=>{await api(`children/${id}/reset-day`,{day:today()});await parents()});
 const twice=(b,fn)=>{let sure=false;$(b).onclick=safe(async()=>{if(!sure){sure=true;$(b).textContent='Tap again to confirm';return}await fn()})};
 twice('#wipe',async()=>{await api(`children/${id}/reset`,{});await parents()});
 twice('#del',async()=>{await api('children/'+id,{},'DELETE');await load()});
}
function fillVoices(){
 const sel=$('#vc');if(!sel)return;sel.length=1;voices().sort((a,b)=>isIN(b)-isIN(a)).forEach(v=>sel.add(new Option(`${v.name} (${v.lang})`,v.name)));
 sel.value=voices().some(v=>v.name===S.voice)?S.voice:'';
 $('#vn').textContent=voices().some(isIN)?'An Indian English voice is available.':'No Indian English voice found on this device. Install "English (India)" in text-to-speech settings.';
}
if(synth)synth.onvoiceschanged=fillVoices;
/* play-time clock: counts only while a child is on a play screen */
setInterval(()=>{if(!S.id)return;if(S.day!==today()){S.day=today();S.secs=0}if(playing&&!document.hidden){S.secs++;queue.seconds++;if(queue.seconds>=10)flush();if(over())rest()}},1000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
load();
