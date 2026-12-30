const {cards:talkCards,plays:labs,tests:mockSets}=practiceData;
const modes=['drag','colour','match','write'];
const labels=['Drag','Colour','Match','Write'];
const labIcons=['mix','hello','names','vocab'];
const drawings={apple:'apple',kite:'kite',robot:'robot',book:'7-1',ruler:'7-2',pen:'7-3',rubber:'7-4',ear:'ear',eye:'eye',hand:'hand',football:'8-4',badminton:'8-6',cycling:'8-11',reading:'9-13',piano:'9-1',baking:'9-12',flying:'9-14'};
const paintBox={red:'#ff4d58',blue:'#398aff',yellow:'#ffdc35',green:'#41c986',pink:'#ff92ca',orange:'#ff9732',purple:'#a578f7',brown:'#a76a47'};
const outlines={
 apple:'M49 29C11 4 1 55 27 86Q36 96 50 88Q64 96 73 86C99 55 89 4 49 29Z',
 kite:'M50 5L87 34L50 84L13 34Z',
 star:'M50 5L63 34L95 37L70 59L77 91L50 74L23 91L30 59L5 37L37 34Z',
 ball:'M50 8A42 42 0 1 0 50.1 8Z',
 heart:'M50 90C34 75 6 57 6 32C6 10 35 3 50 24C65 3 94 10 94 32C94 57 66 75 50 90Z',
 boat:'M10 60H91L73 83H26ZM49 8V53H16ZM56 22V53H82Z',
 leaf:'M16 83Q-4 21 87 10Q91 99 16 83Z',
 flower:'M37 28C23 0 77 0 63 28C96 8 99 66 69 50C91 74 39 89 50 58C61 89 9 74 31 50C1 66 4 8 37 28Z',
 hat:'M21 62Q24 17 50 17T79 62C106 66 99 86 50 86S-6 66 21 62Z',
 box:'M10 29L53 11L90 29V74L48 92L10 74Z'
};
const detail={apple:'M49 28Q49 13 60 7M50 23Q29 23 30 8Q47 9 50 23',kite:'M50 5V84Q57 97 69 90M13 34H87',ball:'M8 50H92M50 8V92M22 19Q53 50 22 81M78 19Q47 50 78 81',leaf:'M8 91L73 25M38 61V42M48 51H67',flower:'M50 59V94M50 88L66 79',hat:'M21 62Q50 76 79 62M23 50Q50 64 77 50',box:'M10 29L48 48L90 29M48 48V92'};
function mini(k){return '<img src="'+asset(drawings[k]+'.webp')+'" alt="'+escape(k)+'">'}
function playLinks(){
 return '<div class="playlinks">'+modes.map((m,i)=>'<a href="#lab-'+m+'">'+glyph(labIcons[i])+'<span>'+labels[i]+'</span><small>'+(results['lab-'+m]===undefined?'20 tasks':results['lab-'+m]+' / 20')+'</small></a>').join('')+'</div>'
}
for(const [i,m] of modes.entries())catalog['lab-'+m]={title:'Listen & '+labels[i],items:labs.filter(x=>x.kind===m)};
const by=s=>main.querySelector(s);
const all=s=>[...main.querySelectorAll(s)];
function labRound(mode,items=catalog['lab-'+mode].items,retry=false){
 const key='lab-'+mode,missed=[];
 items=fresh(key+(retry?'-retry':''),items);
 let pos=0;
 function step(){
  const x=items[pos], [a,b,c,d]=x.args,idx=labs.indexOf(x);
  let heard=false,done=false,value='',drag='',place='',sel=0,paired=['',''],html='',answer='';
  const zones={on:'On',in:'In',beside:'Next to'};
  if(mode==='drag'){
   answer=a+' · '+zones[b];
   html='<p>Drag a picture, or tap it and then tap a place.</p><div class="tray">'+shuffled([a,...c.split(',')]).map(k=>'<button type="button" data-pick="'+k+'">'+mini(k)+'</button>').join('')+'</div><div class="boxzone">'+Object.entries(zones).map(([k,z])=>'<button type="button" class="slot" data-drop="'+k+'"><span>'+z+'</span><i></i></button>').join('')+'</div>';
  }else if(mode==='colour'){
   answer=b;
   html='<p>Pick a colour. Tap the picture.</p><button type="button" class="canvas" aria-label="Paint the '+a+'"><svg viewBox="0 0 100 100" stroke="#253e66" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path class="shape" fill="white" d="'+outlines[a]+'"/><path fill="none" d="'+(detail[a]||'')+'"/>'+(a==='flower'?'<circle cx="50" cy="41" r="12" fill="#ffe46c"/>':'')+'</svg></button><div class="palette">'+Object.entries(paintBox).map(([k,v])=>'<button type="button" aria-label="'+k+'" data-col="'+k+'" style="--paint:'+v+'"></button>').join('')+'</div>';
  }else if(mode==='match'){
   const names=a.split(','),pics=b.split(',');
   answer=names.map((n,i)=>n+' · '+pics[i]).join(' / ');
   html='<p>Tap a name, then tap its picture.</p><div class="pairnames">'+names.map((n,i)=>'<button type="button" data-name="'+i+'" aria-pressed="'+(i===0)+'">'+n+'<i></i></button>').join('')+'</div><div class="tray">'+shuffled(pics).map(k=>'<button type="button" data-mate="'+k+'">'+mini(k)+'</button>').join('')+'</div>';
  }else{
   answer=b;
   html='<label class="writebox">'+a+'<input id="word" class="input" autocomplete="off" spellcheck="false" maxlength="22" placeholder="Type here" '+(a==='Name'||a==='Letter'?'autocapitalize="words"':'')+'></label>';
  }
  frame('<a class="return" href="#listen">All listening</a><section class="panel task"><div class="progress-head"><span>'+catalog[key].title+'</span><span>'+(pos+1)+' / '+items.length+'</span></div><div class="meter"><span style="width:'+100*(pos+1)/items.length+'%"></span></div>'+audioControls('sounds/p'+idx,'Listen',true)+'<form id="task"><fieldset>'+html+'</fieldset><div class="actions"><button id="check" class="btn" disabled>Check answer</button><button type="button" id="next" class="btn" hidden>'+(pos+1===items.length?'Finish':'Next')+'</button></div></form><div id="feedback" role="status"></div></section>');
  const check=by('#check'),next=by('#next');
  function sync(){check.disabled=done||!heard||!value}
  bindAudio(()=>{heard=true;sync()});
  function mark(attr,k){for(const el of all('['+attr+']'))el.setAttribute('aria-pressed',el.getAttribute(attr)===String(k))}
  function pick(k){drag=k;place='';value='';mark('data-pick',k);all('.slot i').forEach(el=>el.replaceChildren());sync()}
  function drop(k){if(!drag||done)return;place=k;value=drag+' · '+zones[k];all('.slot i').forEach(el=>el.replaceChildren());by('[data-drop="'+k+'"] i').innerHTML=mini(drag);sync()}
  for(const el of all('[data-pick]')){
   el.onclick=()=>pick(el.dataset.pick);
   el.onpointerdown=e=>{
    if(done||e.button!==0)return;
    pick(el.dataset.pick); el.setPointerCapture(e.pointerId);
    const start=[e.clientX,e.clientY];
    el.onpointermove=ev=>{el.style.transform='translate('+(ev.clientX-start[0])+'px,'+(ev.clientY-start[1])+'px)';el.style.zIndex='4'};
    function reset(){el.style.transform='';el.style.zIndex='';el.onpointermove=null}
    el.onpointercancel=reset;
    el.onpointerup=ev=>{
     reset();const z=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-drop]');
     if(z){drop(z.dataset.drop);el.onclick=()=>{};setTimeout(()=>el.onclick=()=>pick(el.dataset.pick),400)}
    };
   };
  }
  for(const el of all('[data-drop]'))el.onclick=()=>drop(el.dataset.drop);
  for(const el of all('[data-col]'))el.onclick=()=>{sel=el.dataset.col;mark('data-col',sel);value='';by('.shape').setAttribute('fill','white');sync()};
  if(by('.canvas'))by('.canvas').onclick=()=>{if(sel){value=sel;by('.shape').setAttribute('fill',paintBox[value]);sync()}};
  for(const el of all('[data-name]'))el.onclick=()=>{sel=Number(el.dataset.name);mark('data-name',sel)};
  for(const el of all('[data-mate]'))el.onclick=()=>{
   const k=el.dataset.mate;
   if(paired[1-sel]===k)paired[1-sel]='';
   paired[sel]=k;
   all('.pairnames i').forEach((s,i)=>s.innerHTML=paired[i]?mini(paired[i]):'');
   sel=1-sel;mark('data-name',sel);
   value=paired.every(Boolean)?a.split(',').map((n,i)=>n+' · '+paired[i]).join(' / '):'';sync()
  };
  if(by('#word'))by('#word').oninput=e=>{value=e.target.value.trim();sync()};
  by('#task').onsubmit=e=>{
   e.preventDefault();if(check.disabled)return;
   done=true;by('fieldset').disabled=true;
   const ok=[answer,...(mode==='write'&&c?[c]:[])].some(v=>v.toLowerCase()===value.toLowerCase());
   if(!ok)missed.push(x);
   by('#feedback').className='feedback'+(ok?' correct':'');
   by('#feedback').innerHTML='<strong>'+(ok?'Well done!':'Answer: '+escape(answer))+'</strong><p>'+escape(x.script.replaceAll('|',' '))+'</p>';
   check.hidden=true;next.hidden=false;next.focus()
  };
  next.onclick=()=>{if(++pos<items.length){step();main.scrollIntoView();return}
   const score=items.length-missed.length;
   if(!retry)saveScore(key,score);
   frame('<section class="panel"><h2>'+catalog[key].title+'</h2><div class="score-big">'+score+' / '+items.length+'</div><div class="actions">'+(missed.length?'<button class="btn" id="again">Retry missed</button>':'')+'<button class="btn" id="full">Play again</button><a href="#listen" class="btn secondary">All listening</a></div></section>');
   if(by('#again'))by('#again').onclick=()=>labRound(mode,missed,true);
   by('#full').onclick=()=>labRound(mode);main.scrollIntoView()
  }
 }
 step()
}
function balancedCards(){
 const stacks=reviewUnits.map(u=>shuffled(talkCards.filter(c=>c.unit===u)));
 const order=[];
 while(stacks.every(s=>s.length)){
  const row=shuffled(stacks.map(s=>s.pop()));
  if(row[0].unit===order.at(-1)?.unit)row.push(row.shift());
  order.push(...row)
 }
 return [...fresh("random-first",order.slice(0,5),false),...order.slice(5)]
}
function talkHome(){
 frame('<section class="sky"><div><p>SPEAKING CARDS</p><h1>Let’s talk!</h1><strong>Look. Listen. Say it!</strong></div>'+bunny+'</section>'+
 '<div class="talkstart"><a href="#talk-random" class="btn cream">Random cards</a><span>110 cards · All 5 units in every set of 5</span></div>'+
 '<h2>Speaking tests</h2><div class="actions"><a class="btn" href="#talk-mix">Mix speaking tests</a><a class="btn cream" href="#shadow">Shadowing</a></div><div class="playlinks">'+mockSets.map((t,i)=>'<a href="#talk-test'+(i+1)+'">'+glyph('speak')+'Test 0'+(i+1)+'<small>12 cards</small></a>').join('')+'</div>'+
 '<h2>Choose a unit</h2><div class="cards sounds units">'+reviewUnits.map((u,i)=>'<a class="tile" href="#talk-unit'+u+'"><span class="icon-tile">'+glyph(listeningSets[i+3][2])+'</span><h3>'+unitLabel(u)+'</h3><p>'+escape(unitBank[i][1])+'</p><span class="meta">22 cards</span></a>').join('')+'</div><a class="btn secondary classic" href="#talk-original">Original 10 cards</a>')
}
function viewCard(c){
 if(c.pic==='me')return '<div class="person">'+bunny+'</div>';
 if(c.pic.startsWith('test')){
  const n=c.pic.endsWith('x2')?2:1;
  return '<div class="scenes">'+('<div class="scene"><img alt="Speaking picture" src="scenes/'+c.pic.slice(0,5)+'.jpg"></div>').repeat(n)+'</div>'
 }
 if(paintBox[c.pic])return '<span class="paint giant" style="background:'+paintBox[c.pic]+'"></span>';
 const [k,n]=c.pic.split('*');
 return drawings[k]?'<div class="flashpics">'+mini(k).repeat(Number(n)||1)+'</div>':'<strong class="bigtype">'+escape(k)+'</strong>'
}
function talking(mode,again){
 const test=mode.startsWith('test'),random=mode==='random';
 const queue=again?fresh(mode+'-redo',again):mode==='mixed'?mixDeck(mixedOptions):test?newTest(mode):random?balancedCards():fresh(mode,talkCards.filter(x=>x.unit===Number(mode.at(-1))));
 let i=0,hide=false,autoplay=false;
 const flag=new Set();
 function show(){
  const c=queue[i];
  const label=again?'Review · '+unitLabel(c.unit):mode==='mixed'?'Mix · '+unitLabel(c.unit):test?'Test 0'+mode.at(-1)+' · Part '+(i<4?'A':i<6?'B':'C'):unitLabel(c.unit);
  frame('<header class="talktools"><a class="return" href="#speak">All cards</a><label><input type="checkbox" id="auto" '+(autoplay?'checked':'')+'> Auto play</label><label><input id="blind" type="checkbox" '+(hide?'checked':'')+'> Hide text</label></header>'+
   '<section class="panel talking"><div class="progress-head"><strong>'+label+'</strong><span>'+(i+1)+' / '+queue.length+'</span></div><div class="meter"><span style="width:'+100*(i+1)/queue.length+'%"></span></div>'+
   '<div class="visual">'+viewCard(c)+'</div><h2 class="prompt" '+(hide?'hidden':'')+'>'+escape(c.q)+'</h2>'+
   audioControls('sounds/q'+c.id,'Hear the question')+
   '<div class="actions"><button class="btn secondary" id="prev" '+(!i?'disabled':'')+'>Back</button><button class="btn cream" id="flip">Show answer</button><button class="btn" id="forward">'+(i===queue.length-1?'Finish':random?'Next random card':'Next card')+'</button></div>'+
   '<div class="modelcard" hidden><small>Sample answer</small><h2>'+escape(c.a)+'</h2>'+audioControls('sounds/a'+c.id,'Hear the answer')+'</div>'+
   '<label class="flag"><input type="checkbox" '+(flag.has(c)?'checked':'')+'> Practise again</label></section>');
  if(mode==='mixed'){by('.talktools a').href='#talk-mix';by('.talktools a').textContent='Change mix'}
  const clip=by('audio');
  if(autoplay)clip.addEventListener('canplay',()=>{if(clip.isConnected)clip.play().catch(()=>{})},{once:true});
  bindAudio();
  by('#auto').onchange=e=>{autoplay=e.target.checked;if(autoplay)clip.play().catch(()=>{})};
  by('#blind').onchange=e=>{hide=e.target.checked;by('.prompt').hidden=hide};
  by('.flag input').onchange=e=>e.target.checked?flag.add(c):flag.delete(c);
  by('#flip').onclick=e=>{
   const m=by('.modelcard');
   m.hidden=!m.hidden;e.currentTarget.textContent=m.hidden?'Show answer':'Hide answer';
   if(m.hidden)m.querySelector('audio').pause();
   else m.scrollIntoView({block:'nearest'})
  };
  by('#prev').onclick=()=>{if(i){i--;show()}};
  by('#forward').onclick=()=>{
   if(++i<queue.length){show();return}
   frame('<section class="panel"><h2>Great speaking!</h2><p>'+queue.length+' cards reviewed · '+flag.size+' to practise again</p><div class="actions">'+(flag.size?'<button id="redo" class="btn">Practise marked cards</button>':'')+'<button class="btn cream" id="newdeck">Start again</button><a class="btn secondary" href="#speak">All cards</a></div></section>');
   if(flag.size)by('#redo').onclick=()=>talking(mode,[...flag]);
   by('#newdeck').onclick=()=>talking(mode);main.scrollIntoView()
  };
  main.scrollIntoView()
 }
 show()
}

// Keep cards and pictures together, including questions shared by two tests.
let mixedOptions={sets:[0,1,2,3],size:12};
function mixDeck({sets,size}){
 const pools=shuffled(sets).map(i=>shuffled(mockSets[i].map(id=>talkCards.find(c=>c.id===id))));
 const seen=new Set(),deck=[];
 while(pools.some(p=>p.length)){
  for(const pool of pools){
   while(pool.length){
    const c=pool.pop(),key=c.q+'|'+c.a;
    if(seen.has(key))continue;
    seen.add(key);deck.push(c);break
   }
  }
 }
 return fresh('mixed-speaking',deck.slice(0,size));
}
function mixSetup(){
 frame('<section class="panel echo"><a class="return" href="#speak">Speaking</a><h1>Mix speaking tests</h1><p>Choose your tests. Each question and answer pair appears once.</p><div class="actions">'+mockSets.map((_,i)=>'<label class="btn secondary"><input type="checkbox" name="source" value="'+i+'" '+(mixedOptions.sets.includes(i)?'checked':'')+'> Test 0'+(i+1)+'</label>').join('')+'</div><p><label>Questions <select id="amount">'+[6,12,18,48].map(n=>'<option value="'+n+'" '+(n===mixedOptions.size?'selected':'')+'>'+(n===48?'All':n)+'</option>').join('')+'</select></label></p><p role="status" id="available"></p><button class="btn" id="beginMix">Start mix</button></section>');
 function update(){
  const sets=Array.from(main.querySelectorAll('[name=source]:checked'),b=>Number(b.value));
  const size=Number(by('#amount').value);
  const total=new Set(sets.flatMap(i=>mockSets[i]).map(id=>{const c=talkCards.find(x=>x.id===id);return c.q+'|'+c.a})).size;
  by('#available').textContent=total?Math.min(total,size)+' of '+total+' different questions':'Choose at least one test.';
  by('#beginMix').disabled=!total;
  if(total)mixedOptions={sets,size}
 }
 main.querySelectorAll('[name=source],#amount').forEach(b=>b.onchange=update);
 update();by('#beginMix').onclick=()=>talking('mixed');
}
const shadowIds=["number","plus1","colour","these","count","letter","got","fingers","tail","face","have","ears2","read","boy","girl","group7","books","where","kick","bike","now","can","play8","fav","fly","kite","love","cakes","music","best"];
const shadowSpeech=["What number is it?","It’s twelve.","It's seventeen.","What colour is it?","It’s blue.","What are these?","They’re apples.","How many kites are there?","There are two kites.","What letter is this?","It’s G.","How many legs has the monster got?","It’s got two legs.","How many ears has it got?","It’s got two ears.","Has it got a tail?","Yes, it has.","Has the monster got two eyes?","No, it hasn’t. It’s got three eyes.","Have the monsters got three eyes each?","Yes, they have.","Have the monsters got long ears?","No, they haven’t.","What is she doing?","She’s reading a book.","What is the boy doing?","He’s painting a picture.","What is the girl doing?","What are they doing?","He’s painting and she’s reading.","How many books are there?","There are four books.","Where is the rubber?","It’s on the desk.","What is he doing?","He’s kicking the ball.","She’s riding a bike.","What are you doing?","I’m riding a bike.","Can you play football?","Yes, I can.","What sport can you play?","I can play basketball.","What is your favourite sport?","My favourite sport is badminton.","What is your hobby?","I like flying a kite.","Do you like flying a kite?","Yes, I do.","Do you love singing songs?","Do you enjoy making cakes?","No, I don’t.","What do you like doing?","I like listening to music.","What is your favourite hobby?","My favourite hobby is playing the piano."];
function shadowHome(){
 frame('<section class="sky"><div><p>AMERICAN ENGLISH</p><h1>Shadowing</h1><strong>Listen. Copy the voice. Try without words.</strong></div>'+bunny+'</section><div class="cards sounds units">'+[0,6,7,8,9,'mix'].map(u=>'<a class="tile" href="#shadow'+u+'"><span class="icon-tile">'+glyph('speak')+'</span><h3>'+(u==='mix'?'All units · Mix':unitLabel(u))+'</h3><span class="meta">'+(u==='mix'?30:6)+' dialogues</span></a>').join('')+'</div>')
}
function shadowRound(u){
 const rows=shadowIds.map(id=>talkCards.find(c=>c.id===id));
 const deck=u==='mix'?fresh('shadow-mix',rows):rows.filter(c=>c.unit===Number(u));
 let pos=0,hidden=false;
 function render(){
  const c=deck[pos];
  function line(t,label){return '<h2 class="prompt" '+(hidden?'hidden':'')+'>'+escape(t)+'</h2>'+audioControls('shadow/'+shadowSpeech.indexOf(t),label)}
  frame('<section class="panel echo"><div class="progress-head"><a class="return" href="#shadow">Shadowing · US</a><strong>'+unitLabel(c.unit)+' · '+(pos+1)+' / '+deck.length+'</strong></div><div class="visual">'+viewCard(c)+'</div><div class="actions"><button class="btn" id="repeat">Listen & repeat</button><label><input id="hideWords" type="checkbox" '+(hidden?'checked':'')+'> Hide text</label></div><p role="status" id="cue">Listen, then say each line.</p>'+line(c.q,'Question')+line(c.a,'Answer')+'<div class="actions"><button class="btn secondary" id="prev" '+(!pos?'disabled':'')+'>Back</button><button class="btn" id="next">'+(pos+1===deck.length?'Finish':'Next')+'</button></div></section>');
  const clips=[...main.querySelectorAll('audio')],btn=by('#repeat'),cue=by('#cue');
  let timer,run=0,active=false,expected=null;
  function stop(){
   run++;active=false;clearTimeout(timer);expected=null;
   clips.forEach(a=>{a.onended=null;a.pause()});btn.textContent='Listen & repeat';cue.textContent='Ready?'
  }
  btn.addEventListener('npl-stop',stop);
  // Keep the legacy echo player's build-time stop hook scoped to that player.
  audioResources.push(()=>stop());
  btn.disabled=true;
  for(const a of clips){
   a.addEventListener('loadedmetadata',()=>btn.disabled=!clips.every(x=>x.readyState>=1));
   a.addEventListener('play',()=>{if(active&&expected!==a){clearTimeout(timer);active=false;run++;clips.forEach(x=>x.onended=null);btn.textContent='Listen & repeat';cue.textContent='Listen to one line.'}});
   a.closest('.npl-audio').querySelectorAll('button,audio').forEach(x=>x.addEventListener('pointerdown',()=>{if(active)stop()}))
  }
  bindAudio();
  function play(i,token){
   if(token!==run||!btn.isConnected)return;
   const a=expected=clips[i];a.currentTime=0;cue.textContent=i?'Listen to the answer.':'Listen to the question.';
   a.onended=()=>{
    if(token!==run)return;
    expected=null;cue.textContent='Your turn!';
    timer=setTimeout(()=>{if(token!==run)return;if(!i)play(1,token);else{stop();cue.textContent='Well done!'}},Math.max(3000,a.duration*1200/a.playbackRate+700))
   };
   a.play().catch(()=>{if(token===run){stop();cue.textContent='Tap play to try again.'}})
  }
  btn.onclick=()=>{if(active)return stop();stop();active=true;btn.textContent='Stop';play(0,run)};
  by('#hideWords').onchange=e=>{hidden=e.target.checked;main.querySelectorAll('.prompt').forEach(h=>h.hidden=hidden)};
  by('#prev').onclick=()=>{if(pos){pos--;render()}};
  by('#next').onclick=()=>{if(++pos<deck.length)return render();
   frame('<section class="panel echo"><h2>Well done!</h2><p>'+deck.length+' dialogues reviewed.</p><div class="actions"><button id="againShadow" class="btn">Try again</button><a class="btn secondary" href="#shadow">All units</a></div></section>');
   by('#againShadow').onclick=()=>shadowRound(u)
  }
 }
 render()
}
