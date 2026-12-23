function artGallery(i=0){
 const group=i?art.pre[i]:[...art.pre[0].slice(32),...art.pre[0].slice(0,32)];
 frame(heading('Picture words','Say the word first. Tap a picture to check.')+
 '<div class="actions">'+reviewUnits.map((u,j)=>'<a class="btn '+(i===j?'cream':'secondary')+'" href="#gallery'+j+'">'+unitLabel(u)+'</a>').join('')+'</div>'+
 '<div class="actions"><a class="btn cream" href="#cards'+i+'">Flashcards</a><a class="btn" href="#say'+i+'">Speaking cards</a><a class="btn" href="#look'+i+'">Look & choose</a><a class="btn secondary" href="#gap'+i+'">Missing letters</a><button class="btn secondary" id="showWords">Show all words</button></div>'+
 '<div class="artGrid">'+group.map(([word,vn,k])=>'<button aria-expanded="false"><img loading="lazy" src="'+artSrc(k)+'" alt="Picture '+(group.findIndex(r=>r[2]===k)+1)+'"><span class="revealLabel">Tap to check</span><strong>'+escape(word)+'</strong><small>'+escape(vn)+'</small></button>').join('')+'</div>');
 const cards=all('.artGrid button');
 for(const b of cards)b.onclick=()=>b.setAttribute('aria-expanded',b.getAttribute('aria-expanded')!=='true');
 by('#showWords').onclick=()=>{const reveal=cards.some(b=>b.getAttribute('aria-expanded')==='false');cards.forEach(b=>b.setAttribute('aria-expanded',reveal));by('#showWords').textContent=reveal?'Hide all words':'Show all words'}
}
for(const [i,bank] of art.pre.entries()){
 catalog['look'+i]={title:'Look & choose · '+unitLabel(reviewUnits[i]),get items(){
  const rows=shuffled(bank).filter((x,j,a)=>a.findIndex(y=>y[0]===x[0])===j);
  return rows.slice(0,10).map(x=>{
   const choices=[x];
   const category=y=>art.nums[y[0]]!==undefined?0:art.pre[0].slice(21,32).some(z=>z[2]===y[2])?1:2;
   const pool=i===0?rows.filter(y=>category(y)===category(x)):rows;
   for(const y of pool)if(choices.every(z=>differentWord(z,y))){choices.push(y);if(choices.length===3)break}
   return {prompt:'Which word or phrase matches?',mode:'Look and choose',answer:x[0],options:choices.map(r=>r[0]),artKey:x[2],tip:x[0]+' · '+x[1]}
  })
 }}
}
function listeningPictures(q,o){
 if(q.prompt==='Choose the odd one out.')return illustrated(o,'pickArt');
 if(!q.audio?.startsWith('sounds/')||q.panels)return '';
 const dict={hands:'hand',legs:'leg',arms:'arm',cars:'car',flowers:'flower',students:'pupil',cakes:'cake',boats:'boat',robots:'robot',kites:'kite',park:'park scene',sea:'sea scene',bus:'red bus',painting:'painting a picture',orange:q.options.includes('Apple')?'orange fruit':'orange',reading:'reading a book'};
 const key=w=>dict[w.toLowerCase()]||w.toLowerCase();
 if(!q.options.every(w=>!(/^[A-Z]{2,}$/.test(w))&&hasArt(key(w))))return '';
 return illustrated(key(o),'pickArt').repeat(/^(Hands|Legs|Arms|Cars|Flowers|Students|Cakes|Boats|Robots|Kites)$/.test(o)?2:1)
}
const ynScenes=[
 ['ruler','pen','apple','dog','kite','teddy bear','book','box','ear','foot'],
 ['football','fishing','playing the piano','swimming','riding a bike','tennis','drawing pictures','apple','reading stories','hockey'],
 ['cat with tail','two eyed monster','long eared rabbit','bird standing on two legs','clown with red nose','snake with no wings','robot with exactly two arms','doll with brown eyes','monster with big feet','robot with eyes and no mouth'],
 ['pen and book in bag','dog in box','book on desk','shoe under chair','teacher and kids','two pens in pencil case','apple and banana on table','two birds in tree','computer on desk','clock on wall'],
 Array.from({length:10},(_,i)=>'scene'+i)
];
function sceneFor(q){
 const [,g,i]=q.promptAudio.match(/q(\d)(\d)$/);
 const pic=ynScenes[g][i];
 return g==='1'?preference(pic,i%2===0):pictureGroup(pic)
}
function preference(pic,happy){
  return '<div class="miniArt">'+illustrated(pic)+'<svg viewBox="0 0 64 64" role="img" aria-label="'+(happy?'Like':'Dislike')+'"><circle cx="32" cy="32" r="30" fill="#ffdc50"/><path d="M20 23v3M44 23v3M17 '+(happy?'37Q32 56 47 37':'47Q32 28 47 47')+'" fill="none" stroke="#633b20" stroke-width="5" stroke-linecap="round"/></svg></div>'
 }
function picturePrompt(q){
 if(q.mode==='Read the clue')return q.answer==='thirteen'?'11, 12, ___, 14':q.answer==='feet'?'One foot, two ___.':'Look at the picture. Which word matches?';
 if(q.prompt.startsWith('Choose the question.'))return 'Which question matches the picture?';
 return q.prompt.replace(/ [(][✓✗][)]$/,'')
}
function visualPrompt(q){
 if(q.artKey)return illustrated(q.artKey);
 if(q.gap)return illustrated(q.answer==='mouse'?'computer mouse':q.answer==='painting'?'painting a picture':q.answer);
 if(q.promptAudio?.startsWith('voice/q'))return sceneFor(q);
 if(q.pics||q.audio||q.panels||q.text)return '';
 const p=q.prompt.toLowerCase();
 if(p.startsWith('choose the question.'))return q.answer.startsWith('Are')?pictureGroup('pen',2):illustrated('rubber');
 if(p.startsWith('have the robots'))return pictureGroup('no arms',2);
 if(p.startsWith('fix the answer')&&!p.includes('do you'))return p.includes('rulers')?pictureGroup('ruler',2):illustrated(p.includes('apple')?'banana':'ruler');
 if(p.includes('three kites'))return pictureGroup('kite',3);
 if(p.includes('one kite'))return illustrated('kite');
 if(p.startsWith('it’s ___ eye'))return illustrated('eye');
 if(p.startsWith('the robot has')||p.startsWith('has the robot'))return illustrated('robot with exactly two arms');
 if(p.startsWith('fix the word')||p.includes('spell')||p.includes('___')||p.includes('i use')||p.includes('i am a fruit')||p.includes('i play music')||p.includes('i kick')||p.includes('i ride')||p.includes('where can i put')){
  return illustrated(q.answer==='painting'?'painting a picture':q.answer);
 }
 if(p.includes('do you like')||p.includes('can you play')){
  const k=['football','badminton','tennis','hockey','reading stories','flying a kite','making cakes','drawing animals','riding a bike','flying kites','singing songs'].find(s=>p.includes(s));
  return preference(k==='flying kites'?'flying a kite':k,q.answer.startsWith('Yes'))
 }
 return ''
}
function talkArt(c){
 const icons={name:'happy me',spell:'alphabet',how:'happy me',hockey:'hockey',love:'singing',music:'listening to music',sit:'sitting',tennis:'table tennis',play8:'basketball',park9:'jumping in the park',guitar:'playing the guitar',listen:'listening to music',fishing:'fishing with Dad',swim:'swimming in the sea',sing:'singing',plus9:'flying a kite'};
 if(c.id==='age')return illustrated('six candles');
 if(art.nums && /^\d+$/.test(c.pic))return illustrated(Object.keys(art.nums).find(k=>art.nums[k]===c.pic));
 if(['blue','red','pink'].includes(c.pic))return illustrated(c.pic);
 if(icons[c.id])return illustrated(icons[c.id]);
 if(c.q.includes('touch your nose'))return illustrated('touch nose');
 if(c.q.includes('touch your ear'))return illustrated('touch ear');
 if(c.pic==='CAT')return illustrated('cat');
 return ''
}
