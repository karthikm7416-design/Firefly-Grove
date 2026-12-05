/* helpers and read-along voice */
const $=s=>document.querySelector(s), app=$('#app');
let S={sound:true,pace:'slow',voice:'',wordMs:0,stars:0,skills:{}};
const rnd=n=>Math.floor(Math.random()*n), pick=a=>a[rnd(a.length)];
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const some=(a,n,must)=>mix([must,...mix(a.filter(x=>x!==must)).slice(0,n-1)]);
const PACE={vslow:[.6,1100],slow:[.7,600],medium:[.85,200]};
function pace(){if(S.pace!=='auto')return PACE[S.pace]||PACE.slow;const g=Math.min(2000,Math.max(150,(S.wordMs||1300)-600));return[g>800?.6:g>350?.72:.85,g]}
const synth=window.speechSynthesis;
const voices=()=>synth?synth.getVoices().filter(v=>/^en/i.test(v.lang)):[];
const isIN=v=>/en[-_]IN/i.test(v.lang);
const voice=()=>voices().find(v=>v.name===S.voice)||voices().find(isIN);
let run=0,timer;
function stop(){run++;clearTimeout(timer);if(synth)synth.cancel()}
function utter(word,rate,end){
 let over=false;const fin=()=>{if(!over){over=true;clearTimeout(timer);end()}};
 if(!S.sound||!synth){timer=setTimeout(fin,450/rate);return}
 const u=new SpeechSynthesisUtterance(word),v=voice();u.lang=v?v.lang:'en-IN';if(v)u.voice=v;u.rate=rate;u.pitch=1.05;
 u.onend=u.onerror=fin;timer=setTimeout(fin,1500+word.length*200);synth.speak(u);
}
function words(el,t){
 el.textContent='';return t.split(/\s+/).map(w=>{const b=document.createElement('button');b.type='button';b.className='w';b.textContent=w;
  b.onclick=()=>{if(el.dataset.busy)return;stop();light(el,b);utter(clean(w),pace()[0],()=>b.classList.remove('on'))};el.append(b,' ');return b});
}
const clean=w=>w.replace(/[“”".,!?]/g,'')||w;
const light=(el,b)=>{document.querySelectorAll('.w.on').forEach(x=>x.classList.remove('on'));if(b)b.classList.add('on')};
/* speaks one word at a time so the highlighted word always matches the sound */
function say(t,el,then){
 el=el||$('#cap');stop();if(!el)return;const me=run,list=words(el,t),[rate,gap]=pace();let i=0;
 (function next(){if(me!==run||!el.isConnected)return;
  if(i>=list.length){light(el);if(then)then();return}
  const b=list[i++];light(el,b);utter(clean(b.textContent),rate,()=>{if(me===run)timer=setTimeout(next,gap)})})();
}
