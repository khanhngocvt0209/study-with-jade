const gapWords=[
 'apple:quả táo|yellow:màu vàng|kite:con diều|elephant:con voi|purple:màu tím|robot:người máy|seven:số bảy|orange:màu cam|boat:con thuyền|twelve:số mười hai',
 'head:đầu|mouth:miệng|nose:mũi|hand:bàn tay|feet:đôi bàn chân|ear:tai|hair:tóc|tail:đuôi|monkey:con khỉ|tiger:con hổ',
 'ruler:thước kẻ|teacher:giáo viên|pencil:bút chì|rubber:cục tẩy|computer:máy tính|board:bảng|book:quyển sách|mouse:chuột máy tính|keyboard:bàn phím|paper:giấy',
 'football:bóng đá|basketball:bóng rổ|badminton:cầu lông|tennis:quần vợt|hockey:khúc côn cầu|baseball:bóng chày|walk:đi bộ|run:chạy|kick the ball:đá bóng|ride a bike:đạp xe',
 'playing the piano:chơi đàn dương cầm|playing the guitar:chơi đàn ghi-ta|singing songs:hát các bài hát|listening to music:nghe nhạc|painting:vẽ tranh bằng màu|drawing pictures:vẽ tranh|making cakes:làm bánh|reading stories:đọc truyện|playing board games:chơi trò chơi trên bàn|fishing:câu cá'
];
const speechSets=lessonVoice.sets;
function maskWord(word){
 const letters=shuffled([...word].map((c,i)=>/[a-z]/i.test(c)&&i>0?i:-1).filter(i=>i>=0));
 const gaps=letters.slice(0,Math.min(3,Math.ceil(letters.length/4))).sort((a,b)=>a-b);
 return {prompt:[...word].map((c,i)=>gaps.includes(i)?'_':c).join(''),accepts:[gaps.map(i=>word[i]).join(''),gaps.map(i=>word[i]).join(' ')]};
}
function blend(prefix){
 return reviewUnits.flatMap((_,i)=>shuffled(catalog[prefix+i].items).slice(0,2))
}
for(const [i,unit] of reviewUnits.entries()){
 catalog['gap'+i]={title:'Missing letters · '+unitLabel(unit),items:gapWords[i].split('|').map(x=>{
  const [answer,clue]=x.split(':');
  return {prompt:answer,answer,clue,tip:answer+' · '+clue,gap:true,mode:'Write the word or the missing letters'}
 })};
 const group=speechSets[i];
 catalog['yn'+i]={title:group.name+' …?',items:group.rows.map(([prompt,clue,n],j)=>({
  prompt,clue,answer:group.answers[n],mode:'Read the clue. Choose the short answer.',
  options:[...group.answers,...speechSets[[1,0,3,4,3][i]].answers],
  promptAudio:'voice/q'+i+j,tip:group.name+' …? → '+group.answers.join(' / ')
 }))};
}
for(const [prefix,title] of [['yn','Yes / No'],['gap','Missing letters']]){
 catalog[prefix+'mix']={title:title+' · Mix',get items(){return blend(prefix)}}
}
function practiceMenu(kind){
 const voice=kind==='echo',gap=kind==='gap';
 const labels=gap?reviewUnits.map(unitLabel):speechSets.map(s=>s.name+' …?');
 frame(heading(gap?'Missing letters':voice?'Listen & repeat':'Yes / No questions',
 gap?'Read the clue. Type the missing letters or the whole word.':voice?'Listen to each line. Say it aloud in the pause.':'Read each clue and choose the correct short answer.')+
 '<div class="cards">'+[...labels,'Mix'].map((label,i)=>{
  const id=kind+(i===5?'mix':i);
  return tile(id,voice?'speak':gap?'vocab':'grammar',label,i===5?'Two from each group':gap?unitBank[i][1]:speechSets[i].answers.join(' / '),
   voice?'10 dialogues':results[id]===undefined?'10 questions':'Best '+results[id]+' / 10')
 }).join('')+(!gap?'<div class="actions"><a class="btn secondary" href="#'+(voice?'yn':'echo')+'">'+(voice?'Yes / No questions':'Listen & repeat')+'</a><a class="btn secondary" href="#grammar">Picture quiz</a></div>':''))
}
function echoLesson(id){
 const rows=fresh(id,catalog[id.replace('echo','yn')].items);
 let i=0;
 function card(){
  const q=rows[i],group=Number(q.promptAudio.at(-2)),a=speechSets[group].answers.indexOf(q.answer);
  frame('<a class="return" href="#echo">All dialogues</a><section class="panel echo"><div class="progress-head"><strong>Listen &amp; repeat</strong><span>'+(i+1)+' / 10</span></div>'+
   '<h2 class="prompt">'+escape(q.prompt)+'</h2>'+audioControls(q.promptAudio,'Question')+
   '<h2 class="prompt">'+escape(q.answer)+'</h2>'+audioControls('voice/a'+group+a,'Short answer')+
   '<p id="cue" role="status">Listen. Then say each line.</p><div class="actions"><button class="btn cream" id="repeat">Listen &amp; repeat</button><button class="btn secondary" id="prev" '+(!i?'disabled':'')+'>Back</button><button class="btn" id="next">'+(i===9?'Finish':'Next')+'</button></div></section>');
  bindAudio();
  const clips=all('audio'),cue=by('#cue'),button=by('#repeat');
  let timer,active=false;
  function stop(){
   clearTimeout(timer);active=false;button.textContent='Listen & repeat';
   for(const c of clips){c.onended=null;c.pause()}
  }
  audioResources.push(stop);
  function play(j){
   const c=clips[j];c.currentTime=0;cue.textContent='Listen…';
   c.onended=()=>{cue.textContent='Your turn!';timer=setTimeout(()=>{
    if(!active)return;
    if(j===0)play(1);else{stop();cue.textContent='Well done!'}
   },Math.max(2600,c.duration*1200+900))};
   c.play().catch(()=>{stop();cue.textContent='Tap play to listen again.'});
  }
  button.disabled=true;
  for(const c of clips){
   c.addEventListener('loadedmetadata',()=>button.disabled=!clips.every(x=>x.readyState>=1));
   c.closest('.npl-audio').addEventListener('pointerdown',()=>{if(active){stop();cue.textContent='Listen to one line.'}})
  }
  button.onclick=()=>{if(active){stop();cue.textContent='Ready?';return}stop();active=true;button.textContent='Stop';play(0)};
  by('#prev').onclick=()=>{if(i){i--;card()}};
  by('#next').onclick=()=>{if(++i<rows.length)card();else frame(heading('Well done!','10 dialogues practised.')+'<div class="actions"><a class="btn" href="#echo">All dialogues</a><a class="btn secondary" href="#'+id.replace('echo','yn')+'">Try the quiz</a></div>')};
 }
 card()
}
