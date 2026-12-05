/* every quiz game: make(level) returns a question; o = [label, spoken name, isCorrect] */
const span=a=>a.map(x=>`<span>${x}</span>`).join('');
const nums=(n,count,max=20)=>some([...Array(max+1).keys()],count,n).map(x=>[x,'',x===n]);
const opts=(list,a,count,f)=>some(list,count,a).map(x=>[...f(x),x===a]);
const quiz=(tab,i,t,make)=>({tab,i,t,make});
const GAMES={
 letters:quiz('read','🔤','Letter Sounds',l=>{const a=pick(ABC);return l<3?{q:`Which picture starts with ${a[0]}?`,show:a[0],o:opts(ABC,a,l+1,x=>[x[1],x[2]])}:{q:`What letter does ${a[2]} start with?`,show:a[1],o:opts(ABC,a,4,x=>[x[0],''])}}),
 smallbig:quiz('read','🔡','Big and Small',l=>{const a=pick(ABC);return{q:`Find the small letter for ${a[0]}.`,show:a[0],o:opts(ABC,a,l+2,x=>[x[0].toLowerCase(),''])}}),
 rhyme:quiz('read','🎵','Rhyme Time',l=>{const a=pick(RHYME);return{q:`Which word rhymes with ${a[0]}?`,show:a[0],o:opts(RHYME,a,l+1,x=>[x[1],''])}}),
 sight:quiz('read','👀','Word Finder',l=>{const a=pick(SIGHT);return{q:`Tap the word ${a}.`,show:'👂',o:opts(SIGHT,a,l+1,x=>[x,''])}}),
 spell:quiz('read','🧱','Missing Letter',l=>{const a=pick(SPELL),w=a[1],i=l<2?0:rnd(w.length),c=w[i];return{q:`Which letter completes ${w.toLowerCase()}?`,show:`${a[0]} <b>${w.slice(0,i)}_${w.slice(i+1)}</b>`,o:some([...'ABCDEFGHIKMNOPRSTUW'],l+2,c).map(x=>[x,'',x===c])}}),
 opposite:quiz('read','↔️','Opposites',l=>{const a=pick(OPP);return{q:`What is the opposite of ${a[0]}?`,show:a[0],o:opts(OPP,a,l+1,x=>[x[1],''])}}),
 count:quiz('math','🔢','Count It',l=>{const n=1+rnd([5,10,15][l-1]);return{q:'How many can you count?',show:span(Array(n).fill(pick(THINGS))),o:nums(n,l+1,16).filter(x=>x)}}),
 add:quiz('math','➕','Put Together',l=>{const m=[3,5,9][l-1],a=1+rnd(m),b=1+rnd(m),e=pick(THINGS);return{q:`${a} and ${b} more makes?`,show:span([e.repeat(a),'<b>+</b>',e.repeat(b)]),o:nums(a+b,l+1)}}),
 takeaway:quiz('math','➖','Take Away',l=>{const a=2+rnd([4,6,8][l-1]),b=1+rnd(a-1),e=pick(THINGS);return{q:`${a} take away ${b} leaves?`,show:span(Array(a).fill(e)),o:nums(a-b,l+1,10)}}),
 compare:quiz('math','⚖️','Which Is More',l=>{const m=[5,8,12][l-1],v=mix([...Array(m).keys()].map(x=>x+1)).slice(0,2),more=Math.random()<.5,w=more?Math.max(...v):Math.min(...v),e=pick(THINGS);return{q:`Which group has ${more?'more':'less'}?`,show:'⚖️',o:v.map(n=>[`<small>${e.repeat(n)}</small>`,`group of ${n}`,n===w])}}),
 missing:quiz('math','🚂','Missing Number',l=>{const step=l<3?1:2,s=1+rnd(l<2?5:10),q=[0,1,2,3].map(i=>s+i*step),i=l<2?3:rnd(4),n=q[i];return{q:'Which number is missing?',show:q.map((x,j)=>j===i?'❓':x).join('  '),o:nums(n,l+1)}}),
 shapes:quiz('math','🔺','Shapes & Colours',l=>{const a=pick(SHAPES);return{q:`Tap the ${a[1]}.`,show:'👀',o:opts(SHAPES,a,l+2,x=>[x[0],x[1]])}}),
 clock:quiz('math','🕒','Tell the Time',l=>{const h=1+rnd(12),all=[...Array(12).keys()].map(x=>x+1);return{q:'What time does the clock show?',show:String.fromCodePoint(0x1F550+h-1),o:some(all,l+1,h).map(x=>[`${x}:00`,'',x===h])}}),
 pattern:quiz('think','🧩','What Comes Next',l=>{const p=mix(THINGS).slice(0,3),u=[[0,1],[0,0,1],[0,1,2]][l-1],seq=[...Array(u.length*2+1)].map((_,i)=>p[u[i%u.length]]),n=p[u[seq.length%u.length]];return{q:'What comes next?',show:seq.join(' ')+' ❓',o:mix(p).map(x=>[x,'',x===n])}}),
 oddone:quiz('think','🕵️','Odd One Out',l=>{const f=Math.random()<.5,main=mix(f?FRUIT:VEG).slice(0,l+1),odd=pick(f?VEG:FRUIT);return{q:'Which one does not belong?',show:'🔍',o:mix([...main,odd]).map(x=>[x,'',x===odd])}}),
 sorting:quiz('think','🧺','Fruit or Veggie',l=>{const f=Math.random()<.5,a=pick(f?FRUIT:VEG),other=mix(f?VEG:FRUIT).slice(0,l);return{q:`Tap the ${f?'fruit':'vegetable'}.`,show:'🧺',o:mix([a,...other]).map(x=>[x,'',x===a])}}),
 days:quiz('think','📅','Days of the Week',l=>{const i=rnd(7),back=l>2&&Math.random()<.5,n=DAYS[(i+(back?6:1))%7];return{q:`Which day comes ${back?'before':'after'} ${DAYS[i]}?`,show:'📅',o:some(DAYS,l+1,n).map(x=>[x,'',x===n])}}),
 homes:quiz('world','🏡','Animal Homes',l=>{const a=pick(HOMES);return{q:`Where does the ${a[1]} live?`,show:a[0],o:opts(HOMES,a,l+1,x=>[x[2],x[3]])}}),
 sounds:quiz('world','🔊','Who Says That',l=>{const a=pick(SOUNDS);return{q:`Who says ${a[2]}?`,show:'👂',o:opts(SOUNDS,a,l+1,x=>[x[0],x[1]])}}),
 body:quiz('world','🖐️','My Body',l=>{const a=pick(BODY);return{q:`What do we use to ${a[2]}?`,show:'🤔',o:opts(BODY,a,l+1,x=>[x[0],x[1]])}}),
 helpers:quiz('world','🧑‍🚒','Our Helpers',l=>{const a=pick(HELP);return{q:`Who ${a[2]}?`,show:'🏘️',o:opts(HELP,a,l+1,x=>[x[0],x[1]])}}),
 travel:quiz('world','🚀','Road Water Sky',()=>{const a=pick(RIDE);return{q:`Where does the ${a[1]} go?`,show:a[0],o:[['🛣️','road'],['🌊','water'],['☁️','sky']].map(x=>[...x,x[1]===a[2]])}}),
 feelings:quiz('heart','💛','Feelings',l=>{const a=pick(FEEL);return{q:`${a[2]} How do you feel?`,show:'💭',o:opts(FEEL,a,l+1,x=>[x[0],x[1]])}})
};
