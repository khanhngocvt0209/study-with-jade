const artSrc=key=>'/npl/review/pix/'+art.ids[art.alias[key]||key]+'.webp';
const hasArt=k=>Object.hasOwn(art.ids,art.alias[k]||k);
function illustrated(k,cls='artPic'){
 if(!hasArt(k))return '';
 return '<img class="'+cls+'" src="'+artSrc(k)+'" alt="Picture clue" decoding="async">'
}
function pictureGroup(k,n=1){
 return '<div class="artGroup count'+n+'">'+illustrated(k).repeat(n)+'</div>'
}
function optionalHint(s){
 return '<details class="artHint"><summary>Hint</summary><p>'+s+'</p></details>'
}
const sameScene=[
 ['man','dad','father','daddy'],['mum','mummy','mother','woman'],['grandma','grandmother'],['grandfather','grandpa'],
 ['children','child','cousin','son','daughter','brother','sister','grandson','granddaughter','grandson','baby'],
 ['drink','drinking','water'],['supper','dinner','food','breakfast','lunch'],['TV','television'],
 ['house','at home','home'],['room','living room','hall'],['play','playing games','playing','playing board games'],
 ['swimming','swimming in the sea','swim'],['jumping','jumping in the park'],['reading stories','reading books','reading a book'],
 ['singing','singing songs'],['making a cake','making cakes'],['fishing','fishing with Dad'],['ride','ride a horse','ride a bike'],
 ['near','next to','at'],['ear','ears'],['leg','foot'],['head','face','hair'],['eye','eyes'],['photo','picture','painting'],
 ['glass','glasses'],['angry','sad'],['new','clean'],['going','at home'],['alphabet','letter'],['table','desk'],
 ['big','small','tall','short','thin','long','fat'],['meat','chicken','fish'],['jacket','coat'],['handbag','bag'],
 ['shoe','shoes'],['spider','animal'],['pond','lake'],['drawing pictures','painting'],['hobby','sport','doing sport'],
 ['hockey','tennis','table tennis','badminton'],['kick','playing football','football','kick the ball'],['jeans','trousers'],
 ['apple juice','orange juice','juice','lemonade','soda'],['lemon','lime'],['like','love','want'],['bread','breakfast','sandwich']
];
function differentWord(a,b){
 return a[2]!==b[2]&&a[0]!==b[0]&&a[1]!==b[1]&&!sameScene.some(s=>s.includes(a[0])&&s.includes(b[0]))
}

const cardPrefs={
 read(k,f){try{return localStorage.getItem('npl-card-'+k)||f}catch{return f}},
 set(k,v){try{localStorage.setItem('npl-card-'+k,v)}catch{}}
};
let chimeContext;
function answerTone(ok){
 if(typeof ok!=='boolean'||cardPrefs.read('sound','on')==='off')return;
 try{
  const ctx=chimeContext??=new (window.AudioContext||window.webkitAudioContext)();
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  const notes=ok?[523.25,659.25,783.99]:[392,293.66];
  notes.forEach((f,i)=>{
   const start=ctx.currentTime+.015+i*.105,osc=ctx.createOscillator(),amp=ctx.createGain();
   osc.frequency.value=f;
   amp.gain.setValueAtTime(0,start);
   amp.gain.linearRampToValueAtTime(.075,start+.016);
   amp.gain.exponentialRampToValueAtTime(.0001,start+.22);
   osc.connect(amp).connect(ctx.destination);osc.start(start);osc.stop(start+.23);
  })
 }catch{}
}
function soundSwitch(root){
 if(!root.querySelector('form,.worksheet-check'))return;
 const b=document.createElement('button');
 b.type='button';b.className='chimeSwitch';
 const sync=()=>{const on=cardPrefs.read('sound','on')==='on';b.textContent='Sound '+(on?'on':'off');b.setAttribute('aria-pressed',on);b.title='Correct and incorrect answer sounds'};
 b.onclick=()=>{cardPrefs.set('sound',b.getAttribute('aria-pressed')==='true'?'off':'on');sync();if(b.getAttribute('aria-pressed')==='true')answerTone(true)};
 sync();root.querySelector('.topline,.switch')?.append(b)
}
function wordMeaning(word,vn){
 if(!/^\d+$/.test(vn))return vn;
 const d='không một hai ba bốn năm sáu bảy tám chín'.split(' '),n=Number(vn);
 if(n<10)return d[n];
 if(n===100)return 'một trăm';
 const u=n%10;
 return (n<20?'mười':d[Math.floor(n/10)]+' mươi')+(u?' '+(u===5?'lăm':u===1&&n>20?'mốt':d[u]):'')
}
function wordDeck(root,render,rows,topic,back,speaking,uk){
 let stack=rows.slice(),i=0,first=cardPrefs.read('first','image'),speed=Number(cardPrefs.read('rate','1'));
 render('<section class="panel wordDeck"><div class="progress-head"><a class="btn secondary" href="#'+back+'">'+topic+'</a><span id="place"></span></div>'+
 '<div class="deckBar"><button id="studyMode">Flashcards</button><button id="sayMode">Speaking cards</button></div>'+
 '<div class="deckBar" id="faceOrder"><button id="imageFirst">Picture first</button><button id="wordFirst">Word first</button></div>'+
 '<button type="button" id="wordCard" class="wordCard"></button>'+
 '<div class="deckBar"><button id="speakWord" class="btn"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/></svg> Listen · '+(uk?'UK':'US')+'</button><select id="cardRate" aria-label="Playback speed">'+[.8,.9,1,1.1,1.25].map(n=>'<option value="'+n+'">'+n+'×</option>').join('')+'</select></div>'+
 '<div id="deckTip" role="status"></div><div class="actions"><button class="btn secondary" id="prev">Back</button><button class="btn cream" id="shuffle">Shuffle</button><button class="btn" id="next">Next</button></div></section>');
 const el=id=>root.querySelector('#'+id),card=el('wordCard'),clip=document.createElement('audio');
 clip.preload='auto';clip.preservesPitch=true;root.querySelector('.wordDeck').append(clip);
 el('cardRate').value=String(speed);
 el('cardRate').onchange=e=>{speed=Number(e.target.value);cardPrefs.set('rate',String(speed));clip.defaultPlaybackRate=clip.playbackRate=speed};
 const hint=()=>speaking?'Say it, then tap to turn the card.':'Tap the card to hear the word.';
 function play(){
  clip.pause();clip.currentTime=0;clip.playbackRate=speed;
  el('deckTip').textContent=hint();
  clip.play().catch(e=>{if(e.name!=='AbortError'&&card.isConnected)el('deckTip').textContent='Tap Listen to try again.'})
 }
 function draw(){
  clip.pause();
  const [word,vn,key,id]=stack[i],ipa=uk?art.ipa[word]:art.us[word][1];
  clip.src=uk?'audio/'+id+'.mp3':'/npl/review/voice/card'+art.us[word][0]+'.mp3';
  clip.defaultPlaybackRate=clip.playbackRate=speed;
  const picture=illustrated(key,'deckImg'),info='<strong>'+word+'</strong><span class="phonetic">/'+ipa+'/</span><small lang="vi">'+wordMeaning(word,vn)+'</small>';
  let face=first;
  function turn(){
   card.innerHTML=speaking?(face==='image'?picture:info):picture+info;
   card.classList.toggle('onlyFace',speaking);
   card.setAttribute('aria-label',speaking&&face==='image'?'Turn picture card':word+', '+wordMeaning(word,vn)+(speaking?', turn card':', listen'));
  }
  turn();card.onclick=()=>{if(!speaking)return play();face=face==='image'?'word':'image';turn()};
  el('place').textContent=(i+1)+' / '+stack.length;
  el('faceOrder').hidden=!speaking;
  el('deckTip').textContent=hint();
  for(const [k,on] of Object.entries({studyMode:!speaking,sayMode:speaking,imageFirst:first==='image',wordFirst:first==='word'}))el(k).setAttribute('aria-pressed',on)
 }
 el('speakWord').onclick=play;
 el('studyMode').onclick=()=>{speaking=false;draw()};
 el('sayMode').onclick=()=>{speaking=true;draw()};
 for(const f of ['image','word'])el(f+'First').onclick=()=>{first=f;cardPrefs.set('first',f);draw()};
 el('prev').onclick=()=>{i=(i+stack.length-1)%stack.length;draw()};
 el('next').onclick=()=>{i=(i+1)%stack.length;draw()};
 el('shuffle').onclick=()=>{for(let n=stack.length-1;n>0;n--){const j=Math.floor(Math.random()*(n+1));[stack[n],stack[j]]=[stack[j],stack[n]]}i=0;draw()};
 draw()
}
