/* hands-on activities */
function trace(){
 const set='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';let i=0;
 (function draw(){
  const c=set[i];screen(`<h2 class="prompt">Trace ${c} with your finger</h2><canvas width="420" height="420" aria-label="Tracing board for ${c}"></canvas><p class="msg" aria-live="polite"></p><div class="row"><button class="primary" id="clr">Wipe</button><button class="primary" id="chk">I'm done</button><button class="primary" id="nx">Next</button></div>`);
  const cv=$('canvas'),x=cv.getContext('2d'),font="bold 330px Andika, Verdana, sans-serif";let down=false,paint=[],got=false;
  const guide=()=>{x.clearRect(0,0,420,420);x.font=font;x.textAlign='center';x.textBaseline='middle';x.fillStyle='rgba(128,150,155,.35)';x.fillText(c,210,225)};
  guide();say('Trace '+c,$('.prompt'));
  const pos=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)*420/b.width,(e.clientY-b.top)*420/b.height]};
  cv.onpointerdown=e=>{down=true;cv.setPointerCapture(e.pointerId);const p=pos(e);x.beginPath();x.moveTo(...p);paint.push(p)};
  cv.onpointermove=e=>{if(!down)return;const p=pos(e);x.lineTo(...p);x.strokeStyle='#e8a317';x.lineWidth=28;x.lineCap=x.lineJoin='round';x.stroke();paint.push(p)};
  cv.onpointerup=cv.onpointercancel=()=>down=false;
  $('#clr').onclick=()=>{paint=[];guide()};
  $('#chk').onclick=()=>{
   const m=document.createElement('canvas');m.width=m.height=420;const y=m.getContext('2d');y.font=font;y.textAlign='center';y.textBaseline='middle';y.fillText(c,210,225);
   const d=y.getImageData(0,0,420,420).data,on=paint.filter(p=>d[((p[1]|0)*420+(p[0]|0))*4+3]>0).length;
   let tot=0,cov=0;for(let a=0;a<420;a+=10)for(let b=0;b<420;b+=10)if(d[(b*420+a)*4+3]>0){tot++;if(paint.some(p=>Math.hypot(p[0]-a,p[1]-b)<30))cov++}
   const good=paint.length>5&&cov/tot>.6&&on/paint.length>.6;
   if(!got)record('trace',good);
   if(good&&!got){got=true;star()}
   const t=good?'Lovely tracing!':'Nearly there. Follow the grey shape.';say(t,$('.msg'));flush()};
  $('#nx').onclick=()=>{i=(i+1)%set.length;go(draw)};
 })();
}
function memory(){
 const k=skill('memory'),pairs=[4,6,8][k.lv-1],cards=mix(mix(THINGS).slice(0,pairs).flatMap(e=>[e,e]));let open=[],left=pairs,miss=0;
 screen(`<h2 class="prompt">Find the matching pairs</h2><div class="mem">${cards.map((_,i)=>`<button class="choice" data-i="${i}" aria-label="Hidden card">🍃</button>`).join('')}</div><p class="msg" aria-live="polite"></p>`);
 const here=$('.stage');say('Find the matching pairs',$('.prompt'));
 app.querySelectorAll('.choice').forEach(b=>b.onclick=()=>{
  if(open.length===2||open.includes(b)||b.classList.contains('right'))return;
  b.textContent=cards[b.dataset.i];b.removeAttribute('aria-label');open.push(b);if(open.length<2)return;
  const[a,c]=open;
  if(a.textContent===c.textContent){a.classList.add('right');c.classList.add('right');open=[];star();const last=left===1;say('A pair!',$('.msg'),last?()=>setTimeout(()=>{if(here.isConnected)done(memory)},900):null);
   if(!--left){const good=miss<=pairs;if(good)k.lv=Math.min(3,k.lv+1);record('memory',good,false);flush()}}
  else{miss++;setTimeout(()=>{a.textContent=c.textContent='🍃';open=[]},900)}
 });
}
function story(id){
 const T=STORIES[id];let i=0;
 (function page(){
  if(i<T.p.length){const text=T.p[i][1];screen(`<div class="show" style="font-size:6rem;min-height:180px">${T.p[i][0]}</div><p class="prompt story"></p><p class="msg" aria-live="polite"></p><div class="row"><button class="primary" id="rd">🔊 Read to me</button><button class="primary" id="me">👆 My turn</button><button class="primary" id="nx">Turn page</button></div>`);
   const el=$('.story'),read=()=>{delete el.dataset.busy;$('.msg').textContent='';say(text,el)};read();$('#rd').onclick=read;
   $('#me').onclick=()=>{stop();el.dataset.busy=1;const list=words(el,text),times=[];let n=0;$('.msg').textContent='Read and tap the yellow word.';light(el,list[0]);
    list.forEach((w,j)=>w.onclick=()=>{if(j!==n)return;times.push(Date.now());n++;stop();light(el,list[n]);utter(clean(w.textContent),pace()[0],()=>{});
     if(n===list.length){const gaps=times.slice(1).map((t,k)=>t-times[k]).filter(g=>g<8000).sort((x,y)=>x-y);
      if(gaps.length>2){const m=gaps[gaps.length>>1];S.wordMs=Math.round(S.wordMs?(S.wordMs+m)/2:m);queue.wordMs=S.wordMs}
      list.forEach(x=>x.onclick=()=>{stop();light(el,x);utter(clean(x.textContent),pace()[0],()=>x.classList.remove('on'))});$('.msg').textContent='Well done! You read the page.';star();flush()}})};
   $('#nx').onclick=()=>{i++;go(page)};return}
  const [q,...c]=T.q,o=mix([0,2,4].map(j=>[c[j],c[j+1],j===0]));
  screen(`<h2 class="prompt"></h2><div class="choices">${o.map((x,j)=>`<button class="choice" data-i="${j}">${x[0]}<small>${x[1]}</small></button>`).join('')}</div><p class="msg" aria-live="polite"></p>`);say(q,$('.prompt'));let first=true,won=false;
  app.querySelectorAll('.choice').forEach(b=>b.onclick=()=>{if(won)return;const ok=o[b.dataset.i][2];if(first){record('story',ok);first=false}
   if(ok){won=true;star();b.classList.add('right');flush()}else b.classList.add('wrong');say(ok?'Yes! Very good.':'Good try. Try one more time.',$('.msg'))});
 })();
}
function calm(){screen('<h2 class="prompt">Breathe with the light</h2><div class="breath"></div>');say('Breathe in as the light grows. Breathe out as it shrinks.')}
function balloons(){
 screen('<h2 class="prompt"></h2><div class="sky"></div><p class="msg" aria-live="polite"></p>');
 const here=$('.stage'),sky=$('.sky'),set=[...'ABCDEFGH12345'];let target,got=0,first=true;
 const next=()=>{target=pick(set);first=true;say(`Pop the balloon ${target}`,$('.prompt'))};next();
 const t=setInterval(()=>{if(!here.isConnected)return clearInterval(t);if(over()){clearInterval(t);return rest()}
  const c=Math.random()<.4?target:pick(set),b=document.createElement('button');b.className='balloon';b.textContent=c;b.style.left=`calc(${Math.random()*100}% - ${Math.random()*82}px)`;
  b.style.left=Math.max(0,Math.random()*(sky.clientWidth-82))+'px';b.style.animationDuration=(8-skill('balloons').lv)+'s';b.onanimationend=()=>b.remove();
  b.onclick=()=>{const ok=b.textContent===target;if(first){record('balloons',ok);first=false}
   if(ok){b.remove();star();if(++got===8){clearInterval(t);flush();return done(balloons)}next()}else{b.style.opacity=.4;$('.msg').textContent='Look for '+target}};sky.append(b)},1100);
}
function catcher(){
 screen('<h2 class="prompt"></h2><div class="holes">'+'<button aria-label="empty leaf">🍃</button>'.repeat(9)+'</div><p class="msg" aria-live="polite"></p>');
 const here=$('.stage'),h=[...app.querySelectorAll('.holes button')];let at=-1,got=0;say('Catch ten fireflies',$('.prompt'));
 const move=()=>{if(at>=0){h[at].textContent='🍃';h[at].ariaLabel='empty leaf'}at=(at+1+rnd(8))%9;h[at].textContent='✨';h[at].ariaLabel='firefly'};move();
 const t=setInterval(()=>{if(!here.isConnected)return clearInterval(t);if(over()){clearInterval(t);return rest()}move()},1600);
 h.forEach((b,i)=>b.onclick=()=>{if(i!==at||got>=10)return;got++;star();$('.msg').textContent=got+' caught';move();if(got===10){clearInterval(t);flush();done(catcher)}});
}
function draw(){
 const C=['#173b45','#c93f6b','#e8a317','#147d6f','#2f6fd0','#7b4bb7','#ffffff'];
 screen(`<h2 class="prompt">Draw anything you like</h2><canvas class="paint" width="640" height="480" aria-label="Drawing board"></canvas><div class="row">${C.map((c,i)=>`<button class="swatch" style="background:${c}" aria-label="${['dark','pink','yellow','green','blue','purple','eraser'][i]}" aria-pressed="${i===0}"></button>`).join('')}</div><div class="row"><button class="primary" id="clr">Clear</button></div>`);
 const cv=$('canvas'),x=cv.getContext('2d');let col=C[0],down=false;
 const pos=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)*640/cv.clientWidth,(e.clientY-b.top)*480/cv.clientHeight]};
 cv.onpointerdown=e=>{down=true;cv.setPointerCapture(e.pointerId);x.beginPath();x.moveTo(...pos(e))};
 cv.onpointermove=e=>{if(!down)return;x.lineTo(...pos(e));x.strokeStyle=col;x.lineWidth=col==='#ffffff'?40:12;x.lineCap=x.lineJoin='round';x.stroke()};
 cv.onpointerup=cv.onpointercancel=()=>down=false;
 app.querySelectorAll('.swatch').forEach((b,i)=>b.onclick=()=>{col=C[i];app.querySelectorAll('.swatch').forEach(s=>s.setAttribute('aria-pressed',s===b))});
 $('#clr').onclick=()=>x.clearRect(0,0,640,480);
}
let audio;
function piano(){
 const N=[['Sa',261.6],['Re',293.7],['Ga',329.6],['Ma',349.2],['Pa',392],['Dha',440],['Ni',493.9],['Sa',523.3]],C=['#ff8a80','#ffb74d','#ffe066','#aed581','#4dd0c4','#81b4f5','#b39ddb','#f48fb1'];
 screen(`<h2 class="prompt">Play Sa Re Ga Ma</h2><div class="keys">${N.map((n,i)=>`<button style="background:${C[i]}">${n[0]}</button>`).join('')}</div>`);
 app.querySelectorAll('.keys button').forEach((b,i)=>b.onclick=()=>{if(!S.sound)return;audio=audio||new AudioContext();const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.type='triangle';o.frequency.value=N[i][1];g.gain.setValueAtTime(.3,t);g.gain.exponentialRampToValueAtTime(.001,t+.8);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.8)});
}
