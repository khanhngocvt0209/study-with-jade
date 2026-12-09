const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const partNames={1:'Photographs',2:'Question–Response',3:'Conversations',4:'Short Talks',5:'Incomplete Sentences',6:'Text Completion',7:'Reading Comprehension'};
export function setupPersonalPractice(db,{getSession,getProfile}){
 const root=document.createElement('section');root.id='personalPractice';root.className='personal-practice';root.hidden=true;document.querySelector('.toeic-content').append(root);
 const tile=document.createElement('a');tile.href='#/toeic/my-practice';tile.className='feature';tile.id='personalPracticeTile';tile.style.background='#d3e5a3';
 tile.innerHTML='<span class="feature-top">PERSONALISED PRACTICE <span>↗</span></span><span class="symbol">✎</span><b>Create My Practice</b>';
 document.querySelector('#features').prepend(tile);
 let pending=null,answers={},result=null,busy=false,history=[];
 const isTeacher=()=>getProfile()?.role==='teacher';
 const allowed=()=>!!getSession()?.user?.id&&getProfile()?.role==='student'&&getProfile()?.approval_status==='approved';
 const header=()=>'<div class="detail-head"><div><p class="eyebrow">MY TOEIC REVIEW / JUST FOR YOU</p><h2>Create My Practice</h2><p>Build a fresh revision set from your learning history and the shared TOEIC question bank.</p></div><a class="outline" href="#/toeic">← TOEIC dashboard</a></div>';
 const empty=(s)=>'<p class="notice">'+h(s)+'</p>';
 function chooser(){
 return '<section class="practice-creator"><h3>What would you like to review?</h3><form id="personalPracticeForm"><div class="practice-choice-grid">'+
 [['vocabulary','Vocabulary','✿','Business and topic vocabulary'],['grammar','Grammar','▤','Verb patterns, word forms and more'],['parts','TOEIC Parts','✧','Target Parts 1–7']].map(([val,label,symbol,detail],i)=>'<label class="practice-type" style="background:'+['#f8d5df','#fcf8c5','#b7d9f0'][i]+'"><input type="radio" name="focus" value="'+val+'" '+(!i?'checked':'')+'><span>'+symbol+'</span><b>'+label+'</b><small>'+detail+'</small></label>').join('')+
 '</div><div class="practice-fields"><label id="personalPartBox" hidden>TOEIC Part<select name="part">'+Object.entries(partNames).map(([number,name])=>'<option value="'+number+'">Part '+number+' — '+h(name)+'</option>').join('')+'</select></label>'+
 '<label>Focus on (optional)<input name="topic" maxlength="80" placeholder="e.g. Contracts, word forms, Part 4"></label>'+
 '<label>Questions<select name="count"><option value="5">5 questions</option><option value="10" selected>10 questions</option><option value="15">15 questions</option></select></label></div>'+
 '<p class="practice-source">Recommendations use written daily journal content, teacher-approved text notes and unresolved mistake tags when available. Uploaded images/PDFs need text transcription before they can affect question selection.</p>'+
 '<button class="cta" type="submit">Generate my revision set ↗</button></form><p id="personalPracticeMessage" role="status"></p></section>';
 }
 function quiz(){
  if(!pending)return '';
  return '<section class="personal-quiz"><p class="eyebrow">GENERATED FROM YOUR STUDY HISTORY</p><h3>Ready for practice?</h3><p class="notice">'+h(pending.selection_note)+'</p><p>'+pending.items.length+' multiple-choice questions. Results are saved to your own account.</p>'+
   '<form id="personalQuizForm">'+pending.items.map((q,i)=>'<fieldset class="library-question"><legend><span>Q'+(i+1)+'</span> '+h(q.prompt)+'</legend><p class="muted">Source: '+h(q.source)+'</p><div class="library-choices">'+q.choices.map((choice,j)=>'<label><input type="radio" name="'+h(q.id)+'" value="'+j+'" '+(answers[q.id]===j?'checked':'')+'><span>'+String.fromCharCode(65+j)+'. '+h(choice)+'</span></label>').join('')+'</div></fieldset>').join('')+'<button type="submit" class="cta">Submit & check my answers</button></form><p id="personalPracticeMessage" role="status"></p></section>';
 }
 function review(){
 if(!pending||!result)return '';
 return '<section class="personal-result"><h3>'+result.correct+' / '+result.total+' correct</h3><p>Your progress has been recorded. Review the explanations and try another set when ready.</p>'+result.results.map((r,i)=>{
 const q=pending.items.find(x=>x.id===r.id);
 return '<div class="library-result-row"><strong>Question '+(i+1)+(String(r.selected)===String(r.correct)?' · Correct':' · Needs review')+'</strong><p>'+h(q?.prompt||'')+'</p><p>Your answer: '+h(q?.choices?.[Number(r.selected)]||'—')+'</p><p>Correct: '+h(q?.choices?.[r.correct]||'—')+'</p><p class="muted">'+h(r.explanation)+'</p></div>';
 }).join('')+'<button id="personalAgain" class="cta" type="button">Create another practice ↗</button></section>';
 }
 function historyHtml(){
  return '<section class="practice-history"><h3>My revision history</h3>'+(history.length?history.map(x=>'<div class="practice-history-row"><span>'+h((x.focus==='parts'?'Part '+x.part:x.focus).toUpperCase())+'</span><span>'+new Date(x.created_at).toLocaleDateString('en-GB')+'</span><strong>'+(x.submitted_at?x.correct+' / '+x.total:'Not submitted')+'</strong></div>').join(''):empty('No personal revision sessions yet.'))+'</section>';
 }
 function draw(){
  root.hidden=false;
  root.innerHTML=header()+(pending?(result?review():quiz()):chooser())+historyHtml();
  const f=root.querySelector('#personalPracticeForm');
  if(f){
   const toggle=()=>{const radio=f.querySelector('input[name=focus]:checked');f.querySelector('#personalPartBox').hidden=radio?.value!=='parts'};
   f.querySelectorAll('input[name=focus]').forEach(r=>r.addEventListener('change',toggle));toggle();
   f.addEventListener('submit',create);
  }
  const quizForm=root.querySelector('#personalQuizForm');
  quizForm?.addEventListener('change',e=>{if(e.target.matches('input[type=radio]'))answers[e.target.name]=Number(e.target.value)});
  quizForm?.addEventListener('submit',submit);
  root.querySelector('#personalAgain')?.addEventListener('click',()=>{pending=null;result=null;answers={};draw()});
 }
 async function loadHistory(){
  const r=await db.from('toeic_personal_practice_sessions').select('id,focus,part,topic,total,correct,created_at,submitted_at').order('created_at',{ascending:false}).limit(15);
  if(r.error)throw r.error;history=r.data||[];
 }
 async function open(){
  root.hidden=false;pending=null;result=null;answers={};
  if(!allowed()){root.innerHTML=header()+empty(isTeacher()?'Teacher accounts can preview the common TOEIC library. Personal practice is generated under each student’s own account.':'Sign in to your approved learner account to create personalised exercises.');return}
  root.innerHTML=header()+'<p class="notice">Loading your practice history...</p>';
  try{await loadHistory();draw()}catch(e){root.innerHTML=header()+empty('Unable to open your practice history: '+e.message)}
 }
 async function create(event){
  event.preventDefault();if(busy)return;
  const form=event.currentTarget;
  const focus=form.querySelector('[name=focus]:checked')?.value||'vocabulary';
  const part=focus==='parts'?Number(form.elements.part.value):null;
  const topic=form.elements.topic.value.trim(),count=Number(form.elements.count.value);
  const status=root.querySelector('#personalPracticeMessage');
  status.textContent='Selecting questions from your learning history...';
  busy=true;form.querySelector('button[type=submit]').disabled=true;
  try{
   const r=await db.rpc('toeic_create_personal_practice',{p_focus:focus,p_part:part,p_topic:topic,p_count:count});
   if(r.error)throw r.error;
   pending=r.data;answers={};result=null;
   await loadHistory();draw();
  }catch(e){status.textContent='Could not create practice: '+e.message;form.querySelector('button[type=submit]').disabled=false}finally{busy=false}
 }
 async function submit(event){
  event.preventDefault();if(busy||!pending)return;
  const status=root.querySelector('#personalPracticeMessage');
  if(Object.keys(answers).length!==pending.items.length){status.textContent='Answer every question first.';return}
  busy=true;event.currentTarget.querySelector('button[type=submit]').disabled=true;
  try{
    const r=await db.rpc('toeic_submit_personal_practice',{p_session:pending.session_id,p_answers:answers});
    if(r.error)throw r.error;
    result=r.data;await loadHistory();draw();
  }catch(e){status.textContent='Submission failed: '+e.message;root.querySelector('#personalQuizForm button[type=submit]').disabled=false}finally{busy=false}
 }
 return {open,hide(){root.hidden=true},sync(){tile.hidden=!allowed()}};
}
