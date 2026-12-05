const bug='<svg class="bug" viewBox="0 0 100 100" role="img" aria-label="Pip the firefly"><circle cx="50" cy="72" r="24" fill="#ffc83d"/><ellipse cx="27" cy="52" rx="22" ry="13" fill="#fff" opacity=".85" transform="rotate(28 27 52)"/><ellipse cx="73" cy="52" rx="22" ry="13" fill="#fff" opacity=".85" transform="rotate(-28 73 52)"/><circle cx="50" cy="40" r="23" fill="#147d6f"/><circle cx="42" cy="37" r="6" fill="#fff"/><circle cx="58" cy="37" r="6" fill="#fff"/><circle cx="43" cy="38" r="3" fill="#173b45"/><circle cx="57" cy="38" r="3" fill="#173b45"/><path d="M41 49q9 8 18 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M40 20L32 7M60 20l8-13" stroke="#147d6f" stroke-width="4" stroke-linecap="round"/></svg>';


const ABC=[['A','🍎','apple'],['B','⚽','ball'],['C','🐱','cat'],['D','🐶','dog'],['E','🥚','egg'],['F','🐟','fish'],['G','🍇','grapes'],['H','🏠','house'],['K','🪁','kite'],['L','🦁','lion'],['M','🥭','mango'],['P','🦜','parrot'],['R','🌈','rainbow'],['S','☀️','sun'],['T','🐯','tiger'],['U','☂️','umbrella']];
const THINGS=['🍎','🐞','🌼','⭐','🐟','🎈','🍌','🐢'];
const SHAPES=[['🔴','red circle'],['🔵','blue circle'],['🟢','green circle'],['🟡','yellow circle'],['🟥','red square'],['🟦','blue square'],['🟩','green square'],['🔺','red triangle'],['⭐','star'],['❤️','heart']];
const FEEL=[['😀','happy','You got a new balloon.'],['😢','sad','Your ice cream fell down.'],['😠','angry','Someone broke your tower.'],['😨','scared','You heard a very loud noise.'],['😴','sleepy','It is late at night.'],['😲','surprised','A box popped open!']];
const RHYME=[['cat','hat'],['sun','bun'],['dog','log'],['pen','hen'],['cake','lake'],['bell','well'],['car','star'],['bee','tree']];
const SIGHT=['the','and','is','you','we','can','see','my','go','like','here','come','look','play','said','for'];
const SPELL=[['🐱','CAT'],['🐶','DOG'],['☀️','SUN'],['🚌','BUS'],['🐮','COW'],['🐜','ANT'],['🥚','EGG'],['🧢','CAP'],['🐷','PIG'],['🌳','TREE'],['🐟','FISH'],['⭐','STAR']];
const OPP=[['big','small'],['hot','cold'],['up','down'],['day','night'],['happy','sad'],['fast','slow'],['open','shut'],['full','empty']];
const HOMES=[['🐶','dog','🛖','kennel'],['🐦','bird','🪹','nest'],['🐟','fish','🌊','water'],['🐝','bee','🍯','hive'],['🐴','horse','🏚️','stable'],['🕷️','spider','🕸️','web']];
const SOUNDS=[['🐮','cow','moo'],['🐶','dog','woof'],['🐱','cat','meow'],['🦁','lion','roar'],['🐑','sheep','baa'],['🦆','duck','quack'],['🐸','frog','croak']];
const BODY=[['👁️','eyes','see'],['👂','ears','hear'],['👃','nose','smell'],['👅','tongue','taste'],['✋','hands','touch'],['🦵','legs','walk']];
const HELP=[['👩‍⚕️','doctor','helps you when you are ill'],['👩‍🏫','teacher','helps you learn at school'],['👨‍🚒','firefighter','puts out fires'],['👨‍🌾','farmer','grows our food'],['👮','police officer','helps keep people safe'],['👨‍🍳','cook','makes tasty food']];
const FRUIT=['🍎','🍌','🥭','🍇','🍉','🍊'], VEG=['🥕','🥦','🍆','🌽','🥔','🧅'];
const RIDE=[['🚗','car','road'],['🚂','train','road'],['🚲','bicycle','road'],['⛵','boat','water'],['🚢','ship','water'],['✈️','aeroplane','sky'],['🚁','helicopter','sky']];
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const STORIES={
 glow:{t:'Pip Finds a Glow',i:'✨',p:[['🌙','Pip the firefly woke up when the moon came out.'],['😟','But tonight, Pip’s light would not glow.'],['🐢','Tara the turtle said, “Take one slow breath with me.”'],['✨','Blink! Pip’s light came back, warm and bright.']],q:['Who helped Pip?','🐢','Tara','🦁','Lion','🐟','Fish']},
 mango:{t:'The Big Mango',i:'🥭',p:[['🥭','Meena saw a big mango on the tree.'],['🙆‍♀️','She jumped and jumped, but it was too high.'],['👦','Her friend Ravi brought a small stool.'],['😋','They got the mango and shared it.']],q:['What did Ravi bring?','🪑','a stool','🎈','a balloon','📕','a book']},
 rain:{t:'A Rainy Day',i:'🌧️',p:[['🌧️','It was raining in the morning.'],['☂️','Anu took her yellow umbrella.'],['🐸','She saw a little frog near the gate.'],['🌈','Soon the rain stopped and a rainbow came.']],q:['What did Anu take?','☂️','umbrella','⚽','ball','🍌','banana']},
 seed:{t:'The Tiny Seed',i:'🌱',p:[['🌰','Arjun put a tiny seed in the soil.'],['💧','He gave it water every day.'],['☀️','The warm sun helped it too.'],['🌻','One day, a tall sunflower smiled at him.']],q:['What grew from the seed?','🌻','sunflower','🌵','cactus','🍄','mushroom']}
};
