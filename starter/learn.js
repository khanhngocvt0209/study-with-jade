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
const correctAudio=i=>'<div class="audiobox"><audio controls preload="metadata" aria-label="British pronunciation" src="audio/'+i+'.mp3"></audio><label>Speed <select id="speed">'+[.65,.75,.85,1,1.25].map(s=>'<option value="'+s+'">'+s+'×</option>').join('')+'</select></label></div>';
let course,idx,lesson,base;
function show(html){
 get('audio')?.pause();
 main.innerHTML='<div class="switch">'+[['home','Starters'],['vocab','Vocabulary'],['grammar','Grammar'],['scores','Scores']].map(([h,t])=>'<a class="'+(course===h?'on':'')+'" href="#'+h+'">'+t+'</a>').join('')+'</div>'+html;
 const a=get('audio');
 if(a){const s=get('#speed');s.value=String(progress.speed||1);s.onchange=()=>{a.defaultPlaybackRate=a.playbackRate=Number(s.value);progress.speed=Number(s.value);save()};s.onchange()}
}
function banner(title,tag){return '<section class="sky"><div><p>NPL · STARTERS</p><h1>'+title+'</h1><strong>'+tag+'</strong></div>'+bunny+'</section>'}
function tile(h,no,title,detail){return '<a href="#'+h+'" class="tile topic"><span class="icon-tile">'+no+'</span><h3>'+title+'</h3><p>'+detail+'</p></a>'}
function home(){
 show(banner('Ready to play?','Pick your next activity.')+'<div class="cards">'+tile('vocab','Aa','Vocabulary','15 topics · Learn, listen & spell')+tile('grammar','G','Grammar','7 units · 70 questions')+tile('scores','<svg width="26" height="26" viewBox="0 0 24 24" fill="white"><path d="M12 2l3 6.4 7 1-5 5 1.2 7L12 18l-6.2 3.4 1.2-7-5-5 7-1Z"/></svg>','My scores','Practise your mistakes again.')+'</div>')
}
function menu(){
 const vocab=course==='vocab';
 show(banner(vocab?'Vocabulary':'Grammar',vocab?'15 topics · Pick a set.':'7 units · Learn and try.')+'<div class="cards">'+(vocab?words:rules).map((x,i)=>tile(course+'-'+i,i+1,vocab?x[0]:x.title,vocab?x[2].length+' cards':'Unit '+(i+1)+' · 10 questions')).join('')+'</div>')
}
function title(){return course==='vocab'?lesson[0]:'Unit '+(idx+1)+' · '+lesson.title}
function lessonHome(){
 const v=course==='vocab';
 show('<section class="panel focusbox"><span class="tag">'+(v?'Topic '+(idx+1):'Grammar')+'</span><h2>'+title()+'</h2>'+
 (v?'<p class="info">'+lesson[2].length+' flashcards · Listen and turn each card.</p>':'<div class="rule">'+lesson.rule+'<b>'+lesson.example+'</b></div>')+
 '<div class="actions">'+(v?btn(base+'-cards','Flashcards','cream')+btn(base+'-meaning','Choose the word','')+btn(base+'-listen','Listen & choose','')+btn(base+'-spell','Spelling',''):btn(base+'-quiz','Start practice','cream'))+'</div>'+
 '<div class="pagemap">'+btn(base+'-pages',v?'Picture list · IPA & examples':'Open grammar pages')+'</div></section>')
}
function study(){
 const pages=course==='vocab'?lesson[1].map(n=>'v'+n):Array.from({length:lesson.n},(_,i)=>'g'+(idx+1)+'-'+(i+1));
 let n=0;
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
  show('<section class="panel focusbox"><div class="progress-head">'+btn(base,'All modes')+'<span>'+(i+1)+' / '+items.length+'</span></div><h2>'+title()+'</h2><button class="flash" aria-label="Turn card"><strong>'+word+'</strong><small>Tap for meaning</small></button>'+correctAudio(id)+'<div class="actions"><button id="prev" class="btn secondary">Back</button><button class="btn cream" id="shuffle">Shuffle</button><button id="next" class="btn">Next</button></div></section>');
  get('.flash').onclick=()=>{const flip=get('.flash').classList.toggle('flipped');get('.flash strong').textContent=flip?vn:word;get('.flash small').textContent=flip?word:'Tap for meaning'};
  get('#prev').onclick=()=>{i=(i+items.length-1)%items.length;render()};
  get('#next').onclick=()=>{i=(i+1)%items.length;render()};
  get('#shuffle').onclick=()=>{i=0;items=shuffle(items);render()}
 }render()
}
const names={meaning:'Choose the word',listen:'Listen & choose',spell:'Spelling',quiz:'Grammar practice'};
function exercise(mode,prior){
 const key=base+'-'+mode,grammar=mode==='quiz',listen=mode==='listen',bank=grammar?lesson.q:lesson[2];
 const list=prior||shuffle(bank.map((_,i)=>i)).slice(0,10),misses=[];
 let i=0;
 function ask(){
  const [q,a,...rest]=bank[list[i]];
  const expected=grammar?a.split('/'): [q], correct=expected[0];
  const prompt=grammar?q:listen?'Listen and choose the word.':mode==='spell'?'Write in English · '+a:a;
  const choices=grammar?(rest.length?[correct,...rest]:[]):mode==='spell'?[]:[q,...shuffle(bank.filter(row=>row[1]!==a&&row[0]!==q)).slice(0,2).map(row=>row[0])];
  let choice='',answered=false,heard=!listen;
  show('<section class="panel focusbox">'+btn(base,'All modes')+'<h2>'+title()+'</h2><div class="progress-head"><span>'+names[mode]+'</span><span>'+(i+1)+' / '+list.length+'</span></div><div class="meter"><span style="width:'+100*(i+1)/list.length+'%"></span></div><p class="question">'+prompt+'</p>'+
   (listen||mode==='spell'?correctAudio(rest[0]):'')+'<form>'+(choices.length?'<div class="options">'+shuffle(choices).map(w=>'<button type="button" class="option" aria-pressed="false">'+w+'</button>').join('')+'</div>':'<input class="input" spellcheck="false" autocomplete="off" aria-label="Your answer" placeholder="Type your answer">')+'<div class="actions"><button id="check" class="btn" disabled>Check answer</button></div></form><div role="status" id="feedback"></div><div class="actions"><button id="next" class="btn" hidden>'+(i===list.length-1?'Finish':'Next')+'</button></div></section>');
  const check=get('#check');
  function sync(){check.disabled=!heard||answered||!choice.trim()}
  if(listen)get('audio').onplaying=()=>{heard=true;sync()};
  if(!choices.length)get('input').oninput=e=>{choice=e.target.value;sync()};
  const opts=[...main.querySelectorAll('.option')];
  for(const b of opts)b.onclick=()=>{choice=b.textContent;opts.forEach(x=>x.setAttribute('aria-pressed',x===b));sync()};
  get('form').onsubmit=e=>{
   e.preventDefault();if(check.disabled||answered)return;answered=true;
   const ok=expected.some(v=>norm(v)===norm(choice));
   if(!ok)misses.push(list[i]);
   opts.forEach(b=>{b.disabled=true;if(b.textContent===correct)b.classList.add('good');else if(b.textContent===choice)b.classList.add('bad')});
   if(get('input'))get('input').disabled=true;
   const box=get('#feedback');box.className='feedback'+(ok?' correct':'');box.innerHTML='<strong>'+(ok?'Well done! ':'Try again later. ')+correct+'</strong><p>'+(grammar?lesson.rule:q+' · '+a)+'</p>';
   check.hidden=true;get('#next').hidden=false;get('#next').focus()
  };
  get('#next').onclick=()=>{if(++i<list.length){ask();return}
   const score=list.length-misses.length;
   const before=progress[key]||{};
   progress[key]={best:prior?before.best:Math.max(before.best||0,score),total:prior?before.total:list.length,misses,title:title()+' · '+names[mode]};save();
   show('<section class="panel focusbox"><h2>'+title()+'</h2><div class="score-big">'+score+' / '+list.length+'</div><div class="actions">'+(misses.length?'<button class="btn cream" id="retry">Retry missed</button>':'')+'<button id="again" class="btn">Play again</button>'+btn(base,'All modes')+'</div></section>');
   if(misses.length)get('#retry').onclick=()=>exercise(mode,misses);
   get('#again').onclick=()=>exercise(mode)
  }
 }ask()
}
function scores(){
 const keys=Object.keys(progress).filter(k=>/^(vocab|grammar)-\d+-(quiz|listen|spell|meaning)$/.test(k));
 show('<section class="panel"><h2>My scores</h2><p>Best scores and the latest missed questions on this browser.</p>'+(!keys.length?'<p class="rule">Finish an activity to see your scores here.</p>':'')+'<div class="cards">'+keys.map(k=>{const r=progress[k],a=document.createElement('a');a.href='#'+k+(r.misses.length?'-retry':'');a.className='tile';a.textContent=r.title+' · '+r.best+' / '+r.total+(r.misses.length?' · Retry '+r.misses.length:' · Play again');return a.outerHTML}).join('')+'</div></section>')
}
function route(){
 const [c,k,m,r]=location.hash.slice(1).split('-');
 course=c||'home';idx=Number(k);base=course+'-'+idx;
 if(course==='scores')scores();
 else if(['grammar','vocab'].includes(course)){
  lesson=(course==='grammar'?rules:words)[idx];
  if(!lesson)menu();
  else if(m==='pages')study();
  else if(m==='cards'&&course==='vocab')cards();
  else if(course==='grammar'?m==='quiz':['listen','meaning','spell'].includes(m))exercise(m,r==='retry'?progress[base+'-'+m]?.misses?.length?progress[base+'-'+m].misses:null:null);
  else lessonHome()
 }else{course='home';home()}
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',route);route()
