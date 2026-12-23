'use strict';
const main=document.getElementById('schoolmain');
const get=s=>main.querySelector(s);
function shuffle(list){
 const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a
}
const store='npl-starters-v1';
let progress={};
try{progress=JSON.parse(localStorage.getItem(store))||{}}catch{}
function save(){try{localStorage.setItem(store,JSON.stringify(progress))}catch{}}
function norm(s){return s.trim().toLowerCase().replaceAll('’',"'").replace(/[.!?]$/,'').replace(/\s+/g,' ')}
const bunny='<div class="bun" aria-hidden="true"><i></i><i></i><b></b><em></em><u></u><span></span></div>';
const btn=(h,t,c='secondary')=>'<a class="btn '+c+'" href="#'+h+'">'+t+'</a>';
const correctAudio=i=>'<div class="audiobox"><audio controls preload="metadata" aria-label="British pronunciation" src="audio/'+i+'.mp3"></audio><label>Speed <select id="speed">'+[.8,.9,1,1.1,1.25].map(s=>'<option value="'+s+'">'+s+'×</option>').join('')+'</select></label></div>';
let course,idx,lesson,base;
function show(html){
 get('audio')?.pause();
 main.innerHTML='<div class="switch">'+[['home','Starters'],['vocab','Vocabulary'],['pictures','Picture quiz'],['grammar','Grammar'],['scores','Scores']].map(([h,t])=>'<a class="'+(course===h?'on':'')+'" href="#'+h+'">'+t+'</a>').join('')+'</div>'+html;
 const a=get('audio');
 if(a){const s=get('#speed');s.value=String([.8,.9,1,1.1,1.25].includes(progress.speed)?progress.speed:1);a.preservesPitch=true;s.onchange=()=>{a.defaultPlaybackRate=a.playbackRate=Number(s.value);progress.speed=Number(s.value);save()};s.onchange()}
}
function banner(title,tag){return '<section class="sky"><div><p>NPL · STARTERS</p><h1>'+title+'</h1><strong>'+tag+'</strong></div>'+bunny+'</section>'}
function tile(h,no,title,detail){return '<a href="#'+h+'" class="tile topic"><span class="icon-tile">'+no+'</span><h3>'+title+'</h3><p>'+detail+'</p></a>'}
function home(){
 show(banner('Ready to play?','Pick your next activity.')+'<div class="cards">'+tile('vocab','Aa','Vocabulary','15 topics · Learn, spell & fill gaps')+tile('pictures','Aa','Look & choose','15 picture games · See it and say it')+tile('grammar','G','Grammar','33 checks · 7 unit reviews')+tile('scores','<svg width="26" height="26" viewBox="0 0 24 24" fill="white"><path d="M12 2l3 6.4 7 1-5 5 1.2 7L12 18l-6.2 3.4 1.2-7-5-5 7-1Z"/></svg>','My scores','Practise your mistakes again.')+'</div>')
}
function pictureMenu(){
 show(banner('Look & choose','Choose a topic. Say the word, then tap your answer.')+'<div class="cards">'+words.map(([name,,items],i)=>tile('vocab-'+i+'-look',i+1,name,Math.min(10,items.length)+' questions')).join('')+'</div>')
}
function menu(){
 const vocab=course==='vocab';
 show(banner(vocab?'Vocabulary':'Grammar',vocab?'15 topics · Pick a set.':'7 units · Learn and try.')+'<div class="cards">'+(vocab?words:rules).map((x,i)=>tile(course+'-'+i,i+1,vocab?x[0]:x.title,vocab?x[2].length+' cards':'Unit '+(i+1)+' · '+completed(i)+'/'+parts[i].length+' parts passed')).join('')+'</div>')
}
function title(){return course==='vocab'?lesson[0]:'Unit '+(idx+1)+' · '+lesson.title}
function lessonHome(){
 if(course==="grammar")return unitSteps();
 const v=course==='vocab';
 show('<section class="panel focusbox"><span class="tag">'+(v?'Topic '+(idx+1):'Grammar')+'</span><h2>'+title()+'</h2>'+
 (v?'<p class="info">'+lesson[2].length+' flashcards · Listen and turn each card.</p>':'<div class="rule">'+lesson.rule+'<b>'+lesson.example+'</b></div>')+
 '<div class="actions">'+(v?btn(base+'-cards','Flashcards','cream')+btn(base+'-look','Look & choose','')+btn(base+'-meaning','Choose the picture','')+btn(base+'-listen','Listen & choose','')+btn(base+'-spell','Spelling','')+btn(base+'-gap','Missing letters','cream'):btn(base+'-quiz','Start practice','cream'))+'</div>'+
 '<div class="pagemap">'+btn(base+'-pages',v?'Picture list · IPA & examples':'Open grammar pages')+'</div></section>')
}
function study(page){
 const pages=course==='vocab'?lesson[1].map(n=>'v'+n):Array.from({length:lesson.n},(_,i)=>'g'+(idx+1)+'-'+(i+1));
 let n=Number.isInteger(+page)&&page>=1&&page<=pages.length?+page-1:0;
 show('<section class="panel">'+btn(base,'Back to practice')+'<h2>'+title()+'</h2><div class="actions"><button id="prev" class="btn secondary">Back</button><select aria-label="Page">'+pages.map((p,i)=>'<option value="'+i+'">Page '+(i+1)+' / '+pages.length+'</option>').join('')+'</select><button id="next" class="btn">Next</button><button class="btn cream" id="zoom">Zoom</button></div><div class="reader"><img class="paper" alt="Lesson reference"></div></section>');
 function update(){get('.paper').src='ref/'+pages[n]+'.webp';get('select').value=n;get('#prev').disabled=n===0;get('#next').disabled=n===pages.length-1;get('.reader').scrollTo(0,0)}
 get('select').onchange=e=>{n=Number(e.target.value);update()};
 get('#prev').onclick=()=>{--n;update()};get('#next').onclick=()=>{++n;update()};
 get('#zoom').onclick=e=>{e.target.textContent=get('.reader').classList.toggle('zoom')?'Fit':'Zoom'};
 get('.paper').onclick=()=>get('#zoom').click();update()
}
function cards(){
 let items=lesson[2],i=0;
 function render(){
  const [word,vn,id]=items[i];
  show('<section class="panel focusbox"><div class="progress-head">'+btn(base,'All modes')+'<span>'+(i+1)+' / '+items.length+'</span></div><h2>'+title()+'</h2><button class="flash" aria-label="Turn card">'+illustrated(art.star[idx][lesson[2].indexOf(items[i])][2])+'<strong>Say it!</strong><small>Tap for the word</small></button>'+correctAudio(id)+'<div class="actions"><button id="prev" class="btn secondary">Back</button><button class="btn cream" id="shuffle">Shuffle</button><button id="next" class="btn">Next</button></div></section>');
  get('.flash').onclick=()=>{const flip=get('.flash').classList.toggle('flipped');get('.flash strong').textContent=flip?word:'Say it!';get('.flash small').textContent=flip?vn:'Tap for the word'};
  get('#prev').onclick=()=>{i=(i+items.length-1)%items.length;render()};
  get('#next').onclick=()=>{i=(i+1)%items.length;render()};
  get('#shuffle').onclick=()=>{i=0;items=shuffle(items);render()}
 }render()
}
const names={look:'Look & choose',gap:'Missing letters',meaning:'Choose the picture',listen:'Listen & choose',spell:'Spelling',quiz:'Grammar practice'};
function missing(word){
 const chars=[...word],ix=chars.map((c,i)=>/[A-Za-z]/.test(c)?i:-1).filter(i=>i>=0);
 const pool=ix.length>2?ix.slice(1):ix;
 const holes=shuffle(pool).slice(0,Math.max(1,Math.min(4,Math.floor(ix.length/3)))).sort((a,b)=>a-b);
 return {mask:chars.map((c,i)=>holes.includes(i)?'_':c).join(''),letters:holes.map(i=>chars[i]).join('')};
}
function grammarScene(q,skill,n){
 const tables={
 '1-quiz':[null,null,null,null,null,'banana',null,'pen','book','cat'],
 '2-quiz':[null,null,null,null,'house','book','ball','book:9',null,'cat:2'],
 '3-quiz':['orange fruit','robot','egg','blue umbrella','old bike','elephant','pencil','uniform boy','clock','ice cream'],
 '4-quiz':['book:2','box:3','bus:4','baby:2','boy:3','child:2','sheep:5','mice','teeth','feet'],
 '5-quiz':['swimming','teacher','red kite','boys without hats','green pencil:2',null,'happy me','dad','happy girls','house'],
 '6-quiz':['six candles','girl','blue sneakers','school','red kite','pencil:2','boys without hats',null,'ready boy',null],
 '7-quiz':['red ball','car','cat with tail:2','book','dog','boy biking','empty hands',null,'eyes','spider'],
 '5-part1':['happy me','girl','jumping','swimming','book'],
 '5-part2':['boys without hats','sleeping cats','kids reading','tennis',null],
 '6-part1':['hungry boy','white rabbit','boys without hats','happy girls','boy home'],
 '6-part2':['kids reading',null,'happy me',null,null],
 '6-part3':[null,'kids reading','uniform boy',null,'blue sneakers'],
 '6-part4':['boys without hats',null,'yellow bag','ready boy',null],
 '6-part5':['pen:2','six candles','happy me','black kitten','blue ball:2'],
 '1-part3':['mouse',null,'kite','pencil','window'],
 '1-part4':['bag','chair','school','ruler','clock'],
 '2-part5':['chair:2','pencil','apple:3','kite:3',null],
 '3-part1':['dog','hat:2','egg','tree','onion'],
 '3-part2':['ant','pen','umbrella','ant','elephant'],
 '3-part3':['apple','angry lion','egg','old car','orange fruit'],
 '3-part4':['unicorn',null,'hat','bag','boy'],
 '4-part1':['pen:3','cat','dog:5','book:2','chair:2'],
 '4-part2':['bus:2','fox:3','watch:4','brush:2','box:2'],
 '4-part3':['toy:2','baby:3','monkey:2','story:2','boy:2'],
 '4-part4':['woman:2','child:3','feet','mice','teeth'],
 '4-part5':['sheep:5','tomato:3','photo:2','potatoes','piano:2'],
 '4-part6':['duck:3','child:3','mouse','feet','ball'],
 '5-part3':['dad singing','girl','green ball','running','drawing animals'],
 '5-part4':['football','robot','basketball','grandmother','teacher:2'],
 '7-part1':['bike','bird','book:2','bag','pen'],
 '7-part2':['kite','cat','tail',null,null],
 '7-part3':[null,null,'fish',null,null],
 '7-part4':['dog','robot','bike:2','pen','book:2'],
 '7-part5':['car','empty hands','ball','cat with tail','boys without hats']
 };
 const tag=tables[(idx+1)+'-'+(skill?.id||'quiz')]?.[n];
 if(!tag)return '';
 const [k,count]=tag.split(':');
 return pictureGroup(k,Number(count||1))
}
function exercise(mode,prior){
 const part=course==='grammar'?parts[idx].find(p=>p.id===mode):null;
 const label=part?part.name:names[mode];
 const key=base+'-'+mode,grammar=!!part||mode==='quiz',listen=mode==='listen',bank=part?part.q:grammar?lesson.q:lesson[2];
 const list=prior||shuffle(bank.map((_,i)=>i)).slice(0,10),misses=[];
 if((mode==='gap'||mode==='look')&&!prior&&list.length>1){
  try{if(Number(sessionStorage.getItem(key+'-first')??-1)===list[0])[list[0],list[1]]=[list[1],list[0]];
  sessionStorage.setItem(key+'-first',list[0])}catch{}
 }
 let i=0;
 function ask(){
  let [q,a,...rest]=bank[list[i]];
  const short=grammar&&q.match(/\? (Yes|No), ___/);
  if(short){
   q=q.slice(0,short.index+1).replace('Write the short answer. ','').replace('Are they your pens?', 'Are they pens?');
   const subject=a.split(' ')[0];
   const verb=/^Have/.test(q)?'have':/^Has/.test(q)?'has':subject==='I'?'am':subject==='they'?'are':'is';
   const yes='Yes, '+subject+' '+verb+'.',no='No, '+subject+' '+(verb==='am'?'am not':verb+'n’t')+'.';
   const positive=short[1]==='Yes';
   a=positive?yes:no;
   rest=[positive?no:yes,...rest.slice(0,1).map(x=>short[1]+', '+x+'.')];
  }
  if(grammar&&idx===0&&mode==='quiz'&&list[i]>=7)q=['P _ N','B O _ K','Put the letters in order. T – A – C.'][list[i]-7];
  const images=mode==='meaning'||listen;
  const gap=mode==='gap'?missing(q):null;
  const expected=gap?[q,gap.letters,[...gap.letters].join(' ')]:grammar?a.split('/'): [q], correct=expected[0];
  const look=mode==='look',pic=grammar?'':art.star[idx][list[i]][2];
  const prompt=look?'Look and choose.':gap?'<span style="letter-spacing:.12em;overflow-wrap:anywhere">'+gap.mask+'</span>':grammar?q:listen?'Listen and choose the picture.':mode==='spell'?'Look, listen and write the word.':q;
  const choices=gap?[]:grammar?(rest.length?[correct,...rest]:[]):mode==='spell'?[]:[q,...shuffle(bank.filter(row=>row[1]!==a&&row[0]!==q)).slice(0,2).map(row=>row[0])];
  if(look||listen||mode==="meaning"){
   const candidates=[art.star[idx][list[i]]];
   for(const row of shuffle(art.star[idx])){
    if(candidates.every(x=>differentWord(x,row)))candidates.push(row);
    if(candidates.length===3)break;
   }
   choices.splice(0,choices.length,...candidates.map(x=>x[0]));
  }
  let choice='',answered=false,heard=!listen;
  show('<section class="panel focusbox">'+(look?btn('pictures','All topics'):btn(base,grammar?'Unit progress':'All modes'))+'<h2>'+title()+'</h2><div class="progress-head"><span>'+label+'</span><span>'+(i+1)+' / '+list.length+'</span></div><div class="meter"><span style="width:'+100*(i+1)/list.length+'%"></span></div><p class="question">'+prompt+'</p>'+(grammar?grammarScene(q,part,list[i]):images?'':illustrated(pic))+
   (listen||mode==='spell'?correctAudio(rest[0]):'')+'<form>'+(choices.length?'<div class="options">'+shuffle(choices).map((w,j)=>'<button type="button" class="option" data-index="'+choices.indexOf(w)+'" aria-pressed="false">'+(images?'<span aria-label="Picture '+(j+1)+'">'+illustrated(art.star[idx].find(x=>x[0]===w)[2],'pictureAnswer')+'</span>':w)+'</button>').join('')+'</div>':'<input class="input" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Your answer" placeholder="'+(gap?'Missing letters or full word':'Type your answer')+'" >')+'<div class="actions"><button id="check" class="btn" disabled>Check answer</button></div></form><div role="status" id="feedback"></div><div class="actions"><button id="next" class="btn" hidden>'+(i===list.length-1?'Finish':'Next')+'</button></div></section>');
  const check=get('#check');
  function sync(){check.disabled=!heard||answered||!choice.trim()}
  if(listen)get('audio').onplaying=()=>{heard=true;sync()};
  if(!choices.length)get('input').oninput=e=>{choice=e.target.value;sync()};
  const opts=[...main.querySelectorAll('.option')];
  for(const b of opts)b.onclick=()=>{choice=choices[b.dataset.index];opts.forEach(x=>x.setAttribute('aria-pressed',x===b));sync()};
  get('form').onsubmit=e=>{
   e.preventDefault();if(check.disabled||answered)return;answered=true;
   const exact=part&&idx===0&&mode==='part1';
   const ok=expected.some(v=>exact?v===choice.trim():norm(v)===norm(choice));
   if(!ok)misses.push(list[i]);
   opts.forEach(b=>{b.disabled=true;if(choices[b.dataset.index]===correct)b.classList.add('good');else if(choices[b.dataset.index]===choice)b.classList.add('bad')});
   if(get('input'))get('input').disabled=true;
   const box=get('#feedback');box.className='feedback'+(ok?' correct':'');box.innerHTML='<strong>'+(ok?'Well done! ':'Try again later. ')+correct+'</strong><p>'+(part?part.note:grammar?lesson.rule:q+' · '+a)+'</p>';
   check.hidden=true;get('#next').hidden=false;get('#next').focus()
  };
  get('#next').onclick=()=>{if(++i<list.length){ask();window.scrollTo(0,0);return}
   const score=list.length-misses.length;
   const before=progress[key]||{};
   progress[key]={last:prior?before.last:score,best:prior?before.best:Math.max(before.best||0,score),total:prior?before.total:list.length,misses,title:title()+' · '+label};save();
   if(part)reportPart(part,score,prior,misses);
   else show('<section class="panel focusbox"><h2>'+title()+'</h2><div class="score-big">'+score+' / '+list.length+'</div><div class="actions">'+(misses.length?'<button class="btn cream" id="retry">Retry missed</button>':'')+'<button id="again" class="btn">Play again</button>'+btn(base,grammar?'Unit progress':'All modes')+'</div></section>');
   if(misses.length)get('#retry').onclick=()=>{exercise(mode,misses);window.scrollTo(0,0)};
   get('#again').onclick=()=>{exercise(mode);window.scrollTo(0,0)}
  }
 }ask()
}
function scores(){
 const keys=Object.keys(progress).filter(k=>/^(vocab|grammar)-\d+-(part[1-6]|quiz|listen|spell|meaning)$/.test(k));
 show('<section class="panel"><h2>My scores</h2><p>Best scores and the latest missed questions on this browser.</p>'+(!keys.length?'<p class="rule">Finish an activity to see your scores here.</p>':'')+'<div class="cards">'+keys.map(k=>{const r=progress[k],a=document.createElement('a');a.href='#'+k+(r.misses.length?'-retry':'');a.className='tile';a.textContent=r.title+' · '+(k.includes('-part')?'Latest '+r.last+' / '+r.total+' · Best ':'')+r.best+' / '+r.total+(r.misses.length?' · Retry '+r.misses.length:' · Play again');return a.outerHTML}).join('')+'</div></section>')
}
function route(){
 const [c,k,m,r]=location.hash.slice(1).split('-');
 course=c||'home';idx=Number(k);base=course+'-'+idx;
 if(course==='pictures')pictureMenu();else if(course==='scores')scores();
 else if(['grammar','vocab'].includes(course)){
  lesson=(course==='grammar'?rules:words)[idx];
  if(!lesson)menu();
  else if(m==='pages')study(r);
  else if(m==='cards'&&course==='vocab')cards();
  else if(course==='grammar'?(m==='quiz'||parts[idx].some(p=>p.id===m)):['listen','meaning','spell','gap','look'].includes(m))exercise(m,r==='retry'?progress[base+'-'+m]?.misses?.length?progress[base+'-'+m].misses:null:null);
  else lessonHome()
 }else{course='home';home()}
 window.scrollTo(0,0)
}
// Each skill has its own stable id, book page, teaching note, and five checks.
// Format: prompt | accepted answer(s) | optional distractors.
const parts=Array.from({length:7},()=>[]);
function skill(unit,id,page,name,note,sample,items){
 const q=items.trim().split('\n').map(line=>line.split('|'));
 if(q.length!==5||q.some(r=>!r[1]))throw Error('Check '+id);
 parts[unit-1].push({id:'part'+id,page,name,note,sample,q})
}
skill(1,1,2,'Big and small letters','A capital letter and a small letter can look different. Match the pair.','D → d · R → r',`
Which small letter goes with B?|b|d|p
Find the capital letter for q.|Q|O|P
Which pair matches?|F f|G j|H n
Write the small letter for M.|m
Write the capital letter for t.|T`)
skill(1,2,3,'Alphabet order','Follow the letters from A to Z. Check the letter before and after the gap.','D, E, F',`
G, H, ___, J|I|K|L
What comes after P?|Q|O|R
What comes before V?|U|W|T
Write the missing letter. M, ___, O|N
Write the missing letter. W, X, ___, Z|Y`)
skill(1,3,4,'First letters','Look at the first letter of each word. Find another word that starts with it.','dog → desk',`
Which starts with the same letter as mouse?|milk|nose|house
Which word starts with S?|sun|cat|fish
Which starts like kite?|king|cat|bike
Write the first letter of pencil.|p
Write the first letter of window.|w`)
skill(1,4,7,'Spelling','Say each letter in order. Check the middle and the end of the word.','pen → P–E–N',`
Which word is B–A–G?|bag|big|bat
Which word is C–H–A–I–R?|chair|hair|car
Which is correct?|school|shcool|scool
Write the word. R–U–L–E–R|ruler
Write the word. C–L–O–C–K|clock`)
skill(2,1,3,'Numbers 0–20','Learn the numbers from zero to twelve, then practise the teen numbers.','0 = zero · 16 = sixteen',`
Which is nine?|9|6|19
Which is 11?|eleven|seven|twelve
Which is fourteen?|14|4|40
Write 7 in words.|seven
Write 18 in words.|eighteen`)
skill(2,2,5,'Tens and ones','Read the tens first. Add a hyphen before the ones.','32 = thirty-two',`
Which is twenty-eight?|28|82|18
Which is 60?|sixty|sixteen|six
Which is ninety-five?|95|59|90
Write 41 in words.|forty-one
Write 100 in words.|one hundred/a hundred`)
skill(2,3,8,'Teen or ten?','Teen numbers end in -teen. The tens from 20 to 90 end in -ty.','16 = sixteen · 60 = sixty',`
Which is thirteen?|13|30|3
Which is fifty?|50|15|5
Which is eighty?|80|18|8
Write seventy in digits.|70
Write nineteen in digits.|19`)
skill(2,4,11,'Phone numbers and prices','Read phone digits one by one. For a price, look at the number and the money sign.','zero, six, one → 061 · $8 → eight dollars',`
Phone: five, zero, nine|509|590|905
House number forty-two|42|24|14
Which is nine euros?|€9|$9|€19
Write the digits. Zero, three, seven, two.|0372
How many dollars? $12. Write the number in words.|twelve`)
skill(2,5,18,'How many?','Use there is for one and there are for two or more. Ask How many with a plural noun.','How many cats? There is one cat.',`
There ___ two chairs.|are|is|am
There ___ one pencil.|is|are|am
How many ___ are there?|apples|apple|an apple
Write is or are. There ___ three kites.|are
Write is or are. There ___ a red bus.|is`)
skill(3,1,2,'One thing','Use a or an before one countable thing. Do not put a or an before a plural noun.','a pencil · two pencils',`
Which is correct?|a dog|a dogs|an dogs
Choose the correct phrase for 2 hats.|two hats|a two hats|an hats
Which means one?|an egg|eggs|two eggs
Add a or an. I can see ___ tree.|a
Add a or an. She has ___ onion.|an`)
skill(3,2,4,'Vowel sounds','Use an before a vowel sound. Say the first sound aloud.','an orange · an old box',`
It is ___ ant.|an|a
She has ___ pen.|a|an
Tom has ___ umbrella.|an|a
Write a or an. It’s ___ insect.|an
Write a or an. I have ___ elephant toy.|an`)
skill(3,3,5,'The next word','Listen to the word right after the gap. A colour or a describing word can change your answer.','an apple → a green apple',`
I have ___ red apple.|a|an
Look at ___ angry lion!|an|a
This is ___ small egg.|a|an
Write a or an. It is ___ old car.|an
Write a or an. It’s ___ big orange.|a`)
skill(3,4,6,'Sound or spelling?','Listen to the first sound. The u in uniform sounds like you. The h in hour is silent.','a uniform · an hour',`
It’s ___ unicorn.|a|an
We have ___ hour.|an|a
She has ___ hat.|a|an
Write a or an. It’s ___ useful bag.|a
Write a or an. He is ___ honest boy.|an`)
skill(4,1,2,'One or more?','Add -s to most nouns when there is more than one.','one kite → two kites',`
pen → three ___|pens|pen|penes
cats → one ___|cat|cats|cates
dog → five ___|dogs|dog|doges
Write the plural of book.|books
Write the plural of chair.|chairs`)
skill(4,2,4,'Add -es','Words ending in s, x, ch or sh usually take -es.','one dish → two dishes',`
bus → two ___|buses|buss|bus
fox → three ___|foxes|foxs|fox
watch → four ___|watches|watchs|watch
Write the plural of brush.|brushes
Write the plural of box.|boxes`)
skill(4,3,5,'Words ending in y','After a vowel, keep y and add -s. After a consonant, change y to -ies.','key → keys · city → cities',`
toy → two ___|toys|toies|toyes
baby → three ___|babies|babys|babyes
monkey → two ___|monkeys|monkeies|monkies
Write the plural of story.|stories
Write the plural of boy.|boys`)
skill(4,4,7,'Irregular plurals','Some words change inside. Learn each pair together.','one man → two men',`
woman → two ___|women|womans|woman
child → three ___|children|childs|childrens
Two shoes for two ___|feet|foots|foot
Write the plural of mouse.|mice
Write the plural of tooth.|teeth`)
skill(4,5,8,'Special plurals','Some words stay the same. Some words ending in o take -es.','one sheep → two sheep · potato → potatoes',`
sheep → five ___|sheep|sheeps|sheepes
tomato → three ___|tomatoes|tomatos|tomato
photo → two ___|photos|photoes|photo
Write the plural of potato.|potatoes
Write the plural of piano.|pianos`)
skill(4,6,9,'Counting things','Use How many with the plural. Use a singular noun after one.','How many boxes? One box.',`
How many ___ can you see?|ducks|duck|a duck
How many ___ are in the room?|children|child|childs
There is one ___.|mouse|mice|mouses
Finish with the right form of foot. I have two ___.|feet
Finish with the right form of ball. There is one ___.|ball`)
skill(5,1,3,'I and you','I means the speaker. You means the person or people the speaker talks to.','I am Kim. Are you Sam?',`
My name is Tom. ___ am seven.|I|You|He
Hello, Lucy! Are ___ ready?|you|I|she
Look at me! ___ can jump.|I|You|They
Write I or you. Ben, can ___ swim?|you
Write I or you. This is my book. ___ like it.|I`)
skill(5,2,4,'We and they','Use we for a group that includes you. Use they for other people or things.','Dad and I → we · my friends → they',`
My friend and I are here. ___ are ready.|We|They|He
Look at the cats. ___ are sleeping.|They|We|It
Tom and May are at school. ___ are reading.|They|We|She
Replace “my brother and I”. ___ like tennis.|We
Replace “the books”. ___ are blue.|They`)
skill(5,3,5,'He, she and it','Use he for a boy or man, she for a girl or woman and it for one thing.','my mum → she · a bag → it',`
My dad is happy. ___ is singing.|He|She|It
My sister is ten. ___ likes books.|She|He|They
The ball is new. ___ is green.|It|They|He
Replace “the boy”. ___ is running.|He
Replace “the girl”. ___ is drawing.|She`)
skill(5,4,6,'Choose a pronoun','Ask who is speaking and how many people or things there are.','one shoe → it · two shoes → they',`
My cousin and I play football. ___ love it.|We|They|I
This is a robot. ___ has two arms.|It|He|They
My brothers are tall. ___ play basketball.|They|He|We
Replace “my grandmother”. ___ likes tea.|She
Replace “the teachers”. ___ are smiling.|They`)
skill(6,1,1,'Am, is or are?','Use am with I, is with he, she or it, and are with we, you or they.','I am six. She is nine. We are friends.',`
I ___ hungry.|am|is|are
The rabbit ___ white.|is|are|am
You ___ my friend.|are|is|am
Write am, is or are. The girls ___ happy.|are
Write am, is or are. Ben ___ at home.|is`)
skill(6,2,1,'Short forms','Join the subject and the verb with an apostrophe.','I am → I’m · she is → she’s · they are → they’re',`
We are at school. → ___ at school.|We’re|We’s|We’m
He is six. → ___ six.|He’s|He’re|He’m
I am happy. → ___ happy.|I’m|I’s|I’re
Write the short form of “you are”.|you're
Write the short form of “it is”.|it's`)
skill(6,3,2,'Negative sentences','Put not after am, is or are. Use isn’t or aren’t for the short forms.','He is not cold. → He isn’t cold.',`
She ___ tired. Choose the negative form.|isn’t|aren’t|am not
We ___ at home. Choose the negative form.|aren’t|isn’t|am not
I ___ a teacher. Choose the negative form.|am not|isn’t|aren’t
Make it negative. The dog ___ big.|is not/isn't
Make it negative. My shoes ___ red.|are not/aren't`)
skill(6,4,3,'Make a question','Put am, is or are before the subject to ask a question.','It is blue. → Is it blue?',`
___ the boys happy?|Are|Is|Am
___ I late?|Am|Are|Is
___ your bag yellow?|Is|Are|Am
Put in order. ready / you / are / ?|Are you ready?
Put in order. she / is / here / ?|Is she here?`)
skill(6,5,3,'Short answers with be','Use the same form of be in the answer. Answer Are you with I am or I’m not.','Is it a kite? Yes, it is.',`
Are they pens? Yes, ___.|they are|it is|they do
Is she seven? No, ___.|she isn’t|she doesn’t|she aren’t
Are you happy? Yes, ___.|I am|you are|I do
Is the cat black? Yes, ___.|it is
Are the balls red? No, ___.|they aren't/they are not`)
skill(7,1,1,'Have or has?','Use have got with I, you, we and they. Use has got with he, she and it.','We have got a kite. Sam has got a ball.',`
You ___ got a bike.|have|has|are
The bird ___ got wings.|has|have|is
My friends ___ got books.|have|has|are
Write have or has. My mum ___ got a bag.|has
Write have or has. I ___ got a pen.|have`)
skill(7,2,1,'Short forms with got','Use ’ve got for have got and ’s got for has got.','I’ve got a dog. He’s got a hat.',`
She has got a kite. → ___ a kite.|She’s got|She’ve got|She got’s
We have got a cat. → ___ a cat.|We’ve got|We’s got|We’re got
It has got a tail. → ___ a tail.|It’s got|It’ve got|It’re got
Shorten “they have got”.|they've got
Shorten “he has got”.|he's got`)
skill(7,3,2,'Haven’t or hasn’t?','Use haven’t got or hasn’t got to say something is missing.','I haven’t got a pet. She hasn’t got a bike.',`
He ___ got a ruler. Choose the negative form.|hasn’t|haven’t|isn’t
We ___ got a TV. Choose the negative form.|haven’t|hasn’t|aren’t
The fish ___ got legs.|hasn’t|haven’t|isn’t
Make it negative. They ___ a dog.|haven't got/have not got
Make it negative. Tom ___ a red pen.|hasn't got/has not got`)
skill(7,4,2,'Questions with got','Start with Have or Has. Put the subject before got.','Has Ben got a ball?',`
___ you got a pet?|Have|Has|Are
___ the robot got arms?|Has|Have|Is
___ your friends got bikes?|Have|Has|Do
Put in order. a pen / she / got / has / ?|Has she got a pen?
Put in order. got / they / have / books / ?|Have they got books?`)
skill(7,5,3,'Short answers with have','Use have or has in the answer. Leave out got.','Has it got a tail? Yes, it has.',`
Have they got a car? Yes, ___.|they have|they are|they do
Has she got a book? No, ___.|she hasn’t|she isn’t|she haven’t
Have you got a ball? Yes, ___.|I have|I am|I do
Has the cat got a tail? Yes, ___.|it has
Have the boys got hats? No, ___.|they haven't/they have not`)
function completed(i){
 return parts[i].filter(p=>progress['grammar-'+i+'-'+p.id]?.last>=4).length
}
function unitSteps(){
 const list=parts[idx];
 const n=completed(idx);
 show('<section class="panel focusbox checks"><span class="tag">Unit '+(idx+1)+'</span><h2>'+lesson.title+'</h2><p>Try 5 questions in each part. Aim for 4 or 5.</p><div class="meter"><span style="width:'+100*n/list.length+'%"></span></div><p class="info">'+n+' of '+list.length+' parts passed · Latest full attempts</p>'+
 list.map((p,j)=>{
  const id=base+'-'+p.id,r=progress[id];
  return '<article class="step"><div class="stephead"><h3>'+(j+1)+'. '+p.name+'</h3><span class="status '+(!r?'':r.last>=4?'met':'revise')+'">'+(!r?'New':r.last+'/5 · '+(r.last>=4?'Passed':'Review'))+'</span></div><p>'+p.note+'</p><p class="example">'+p.sample+'</p><div class="buttons">'+btn(id,r?'Try all 5':'Start check','')+(r?.misses?.length?btn(id+'-retry','Retry '+r.misses.length):'')+btn(base+'-pages-'+p.page,'Book p. '+p.page)+'</div></article>'
 }).join('')+'<div class="endcheck"><h3>Unit review · 10 questions</h3><div class="buttons">'+btn(base+'-quiz','Start review','cream')+btn(base+'-pages','All pages')+'</div></div></section>')
}
function reportPart(part,score,retry,misses){
 const p=parts[idx],j=p.indexOf(part),key=base+'-'+part.id;
 const last=progress[key].last;
 const summary=retry?'Practice only · Full check: '+last+'/5':score>=4?'Passed!':'Let’s practise this part again.';
 const next=p[j+1];
 const errorList=misses.map(i=>'<li>'+part.q[i][0]+' <b>'+part.q[i][1].split('/')[0]+'</b></li>').join('');
 show('<section class="panel focusbox checks"><span class="tag">'+title()+'</span><h2>'+part.name+'</h2><div class="score-big">'+score+' / '+(retry?retry.length:5)+'</div><h3>'+summary+'</h3>'+(errorList?'<div class="rule">'+part.note+'<ol>'+errorList+'</ol></div>':'')+'<div class="buttons">'+(misses.length?'<button id="retry" class="btn cream">Retry missed</button>':'')+'<button id="again" class="btn secondary">Try all 5</button>'+btn(next?base+'-'+next.id:base+'-quiz',next?'Next part':'Unit review','')+btn(base,'Unit progress')+'</div></section>');
 window.scrollTo(0,0)
}

window.addEventListener('hashchange',route);route()
