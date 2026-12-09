export function setupWeeklyExam(supabase,{getSession,getProfile}){
const root=document.createElement('section');root.id='weeklyExamStudio';root.className='weekly-exam-shell';root.hidden=true;document.querySelector('.toeic-content').append(root);
const launcher=document.createElement('button');launcher.id='weeklyExamLauncher';launcher.className='feature';launcher.style.background='#fcf8c5';launcher.hidden=true;launcher.innerHTML='<span class="feature-top">PERSONALISED REVIEW <span>↗</span></span><span class="symbol">✺</span><b>Weekly TOEIC Test</b>';document.querySelector('#features').append(launcher);
const clean=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const alphabet=['A','B','C','D'];const labels={3:'Conversations',4:'Short Talks',5:'Incomplete Sentences',6:'Text Completion'};
let exams=[],items=[],current=null,answers={},feedback=null,teacherKeys=null,section=3,playing=false,plays={},availableVoices=[],lastUser=null;
const teacher=()=>getProfile()?.role==='teacher';
const sid=()=>getSession()?.user?.id||null;
function makeVoiceList(){availableVoices=window.speechSynthesis?.getVoices()?.filter(x=>x.lang?.toLowerCase().startsWith('en'))||[];}
if('speechSynthesis' in window){makeVoiceList();window.speechSynthesis.addEventListener?.('voiceschanged',makeVoiceList);}
const voiceFor=who=>{const regex=who==='Woman'?/female|samantha|victoria|zira|aria|jenny|susan/i:/male|david|guy|mark|george/i;return availableVoices.find(v=>regex.test(v.name))||availableVoices[who==='Woman'?1:0]||null;};
const talkSegments=()=>{
let seen=new Set();return items.filter(i=>(i.part===3||i.part===4)&&i.talk_key&&!seen.has(i.talk_key)&&seen.add(i.talk_key)).map(i=>i);
};
const today=x=>x?new Date(x).toLocaleDateString('en-GB'):'';
const answered=()=>Object.keys(answers).filter(k=>alphabet.includes(answers[k])).length;
function renderHeader(){return '<div class="weekly-bar"><div><p class="eyebrow">STUDY WITH JADE / TOEIC</p><h2>Weekly TOEIC Review</h2><p class="muted">Units 11 & 18 · Error Recovery · 42 questions</p></div><button id="weeklyClose" class="outline">Close ×</button></div>';}
function showList(){
root.hidden=false;current=null;root.innerHTML=renderHeader()+'<p class="notice">A student can see only assessments assigned to their own account. Teacher previews do not create student attempts.</p><div class="weekly-catalog">'+exams.map(e=>'<button class="weekly-test-card" data-open-exam="'+clean(e.id)+'"><span class="eyebrow">'+(e.status==='published'?'ASSIGNED TEST':'TEACHER DRAFT')+'</span><h3>'+clean(e.title)+'</h3><p>'+clean(e.description)+'</p><span>Open assessment ↗</span></button>').join('')+'</div>';
root.querySelector('#weeklyClose').onclick=()=>{root.hidden=true};
root.querySelectorAll('[data-open-exam]').forEach(b=>b.onclick=()=>open(b.dataset.openExam));
root.scrollIntoView({behavior:'smooth',block:'start'});
}
async function load(){
if(!sid()||(getProfile()?.role==='student'&&getProfile()?.approval_status!=='approved')){launcher.hidden=true;exams=[];root.hidden=true;return}
const r=await supabase.from('weekly_exams').select('id,title,description,status,student_id').order('created_at',{ascending:false});
if(r.error){launcher.hidden=true;throw r.error}exams=r.data||[];launcher.hidden=!exams.length;
if(current&&!exams.some(x=>x.id===current.id)){root.hidden=true;current=null}
}
function getTitle(i){return i.part===3?'Part 3':i.part===4?'Part 4':i.part===5?'Part 5':'Part 6';}
function talkTitle(key){const list=talkSegments();const pos=list.findIndex(x=>x.talk_key===key);return 'Audio '+(pos+1)+' · Questions '+items.filter(x=>x.talk_key===key).map(x=>x.question_number).join('–');}
function cards(){
const active=items.filter(i=>i.part===section);
let previousTalk='';
let out='<div class="weekly-questions">';
for(const q of active){
 if((section===3||section===4)&&q.talk_key!==previousTalk){
   previousTalk=q.talk_key;const count=plays[q.talk_key]||0;
   out+='<div class="weekly-listening"><div><strong>'+clean(talkTitle(q.talk_key))+'</strong><p class="muted">Listen for the main idea, details, and paraphrases. Audio script stays hidden before submission.</p></div>'+
   '<div class="weekly-audio-controls"><button class="outline" data-play="'+clean(q.talk_key)+'" '+(feedback||count>=2||playing?'disabled':'')+'>▶ Play recording</button><span>'+count+'/2 listens used</span></div></div>';
 }
 if(section===6&&q.question_number===40){
  out+='<div class="weekly-passage"><p class="eyebrow">QUESTIONS 40–42 · EMAIL</p><pre>'+clean(q.talk_text)+'</pre></div>';
 }
 const detail=feedback?.details?.find(d=>Number(d.number)===q.question_number);
 out+='<article class="weekly-question" id="weekly-q-'+q.question_number+'"><p class="eyebrow">'+getTitle(q)+' · QUESTION '+q.question_number+'</p><h4>'+clean(q.prompt)+'</h4>'+
 '<div class="weekly-options">'+q.options.map((opt,j)=>{const letter=alphabet[j];const cls=feedback?(letter===detail?.correct?'is-correct':letter===answers[q.question_number]&&!detail?.isCorrect?'is-wrong':''):(answers[q.question_number]===letter?'is-selected':'');
 return '<label class="weekly-option '+cls+'"><input type="radio" name="q-'+q.question_number+'" value="'+letter+'" '+(answers[q.question_number]===letter?'checked':'')+' '+(feedback?'disabled':'')+'><b>'+letter+'</b><span>'+clean(opt)+'</span></label>';
 }).join('')+'</div>'+(detail?'<div class="weekly-explanation"><strong>'+(detail.isCorrect?'Correct':'Answer: '+clean(detail.correct))+'</strong><p>'+clean(detail.explanation)+'</p></div>':'')+'</article>';
}
out+='</div>';return out;
}
function nav(){
const n=[3,4,5,6].map(p=>{const qs=items.filter(x=>x.part===p),done=qs.filter(x=>answers[x.question_number]).length;return '<button type="button" data-part="'+p+'" class="'+(section===p?'active':'')+'">Part '+p+' <span>'+done+'/'+qs.length+'</span></button>'}).join('');
return '<div class="weekly-part-nav">'+n+'</div>';
}
function controls(){
return '<div class="weekly-footer"><div><strong>'+answered()+'/'+items.length+'</strong> questions answered'+(feedback?'<p class="muted">Assessment submitted · answers and explanations unlocked</p>':'<p class="muted">Review your answers before submitting.</p>')+'</div>'+
 (feedback?'<button id="reviewListening" class="cta">View listening scripts</button>':teacher()?'<button id="teacherPreview" class="cta">Show teacher answer key</button>':'<button id="submitWeekly" class="cta">Submit my test</button>')+'</div>';
}
function showExam(){
if(!current)return;
root.hidden=false;root.innerHTML=renderHeader()+
 '<div class="weekly-exam-info"><strong>'+(feedback?'Result: '+feedback.correct+'/'+feedback.total+' ('+(feedback.correct/feedback.total*100).toFixed(1)+'%)':clean(current.title))+'</strong><span>'+(feedback?'Saved to your private learning history':teacher()?'Teacher preview — no student score will be saved':'Assigned only to your account')+'</span></div>'+
 (teacher()?'<p class="notice">Teacher preview mode. The real student test can be published from Teacher Center after linking My’s verified account.</p>':'')+
 '<div class="weekly-review-progress"><div style="width:'+(answered()/Math.max(1,items.length)*100)+'%"></div></div>'+ (section===3||section===4?'<button id="voiceTrial" type="button" class="outline" '+(playing?'disabled':'')+' style="margin:6px 0 15px">Test audio voice (no test content)</button>':'') +nav()+cards()+controls()+'<p id="weeklyMessage" role="status"></p>';
 root.querySelector('#weeklyClose').onclick=showList;
 root.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>{section=Number(b.dataset.part);showExam()});
 root.querySelectorAll('input[type=radio]').forEach(el=>el.onchange=()=>{if(!feedback){answers[Number(el.name.slice(2))]=el.value;persist();showExam()}});
 root.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>play(b.dataset.play));
 root.querySelector('#voiceTrial')?.addEventListener('click',voiceTrial);
 root.querySelector('#submitWeekly')?.addEventListener('click',submit);
 root.querySelector('#teacherPreview')?.addEventListener('click',previewKeys);
 root.querySelector('#reviewListening')?.addEventListener('click',reviewScripts);
}
function persist(){if(current&&sid()){sessionStorage.setItem('jade-weekly-'+sid()+'-'+current.id,JSON.stringify({answers,plays}));}}
async function open(id){
let e=exams.find(x=>x.id===id);
if(!e){const found=await supabase.from('weekly_exams').select('id,title,description,status,student_id').eq('id',id).maybeSingle();if(found.error||!found.data){alert('This assessment is not available for your account.');return}e=found.data;exams.push(e)}
root.hidden=false;root.innerHTML=renderHeader()+'<div class="notice">Loading assessment...</div>';
const r=await supabase.from('weekly_exam_items').select('question_number,part,talk_key,talk_text,prompt,options').eq('exam_id',id).order('question_number',{ascending:true});
if(r.error){root.innerHTML=renderHeader()+'<p class="notice">'+clean(r.error.message)+'</p>';return}
if((r.data||[]).length!==42){root.innerHTML=renderHeader()+'<p class="notice">Assessment incomplete — not available.</p>';return}
items=r.data;current=e;section=3;teacherKeys=null;feedback=null;
let saved={};try{saved=JSON.parse(sessionStorage.getItem('jade-weekly-'+sid()+'-'+id)||'{}')}catch{}
answers=saved.answers||{};plays=saved.plays||{};
if(!teacher()){const res=await supabase.from('weekly_exam_attempts').select('result,submitted_answers').eq('exam_id',id).eq('student_id',sid()).maybeSingle();if(res.error){root.innerHTML=renderHeader()+'<p class="notice">'+clean(res.error.message)+'</p>';return}if(res.data){feedback=res.data.result;answers=res.data.submitted_answers||{};}}
showExam();root.scrollIntoView({behavior:'smooth',block:'start'});
}
function voiceTrial(){
if(!window.speechSynthesis||playing)return;const x=new SpeechSynthesisUtterance('Welcome to your TOEIC listening practice.');x.voice=voiceFor('Woman');x.rate=.8;window.speechSynthesis.cancel();window.speechSynthesis.speak(x);
}
async function say(line,rate){
return new Promise((resolve,reject)=>{
 const m=/^(Woman|Man):\s*/i.exec(line);const who=m?m[1]:'Narrator';const text=line.replace(/^(Woman|Man):\s*/i,'');
 const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=rate;u.pitch=who==='Woman'?1.03:.96;u.voice=voiceFor(who);
 u.onend=()=>resolve();u.onerror=(ev)=>reject(new Error('Audio playback failed: '+(ev.error||'voice error')));
 window.speechSynthesis.speak(u);
});
}
async function play(key){
if(!current||playing||feedback||teacher()===false&&(plays[key]||0)>=2)return;
if(!('speechSynthesis' in window)){alert('This browser does not support speech synthesis. Try Chrome or Edge.');return}
const talk=items.find(x=>x.talk_key===key)?.talk_text;if(!talk)return;
playing=true;window.speechSynthesis.cancel();showExam();
const out=root.querySelector('#weeklyMessage');if(out)out.textContent='Playing audio at 0.8×. Do not close this tab.';
try{
 for(const line of talk.split(/\n+/).map(s=>s.trim()).filter(Boolean)){
  await say(line,.8);
  await new Promise(r=>setTimeout(r,410));
 }
 if(!teacher()){plays[key]=(plays[key]||0)+1;persist()}
}catch(e){alert(e.message+'. This listening attempt was not deducted.')}
finally{playing=false;showExam()}
}
async function submit(){
if(teacher()||feedback||!current)return;
if(answered()!==42&&!confirm('You answered '+answered()+'/42 questions. Unanswered questions will be marked incorrect. Submit anyway?'))return;
if(!confirm('Submit this weekly test? You cannot change answers after submission.'))return;
const btn=root.querySelector('#submitWeekly');btn.disabled=true;
const out=root.querySelector('#weeklyMessage');out.textContent='Submitting and grading securely...';
const r=await supabase.rpc('submit_weekly_exam',{p_exam_id:current.id,p_answers:answers});
if(r.error){out.textContent='Could not submit: '+r.error.message;btn.disabled=false;return}
feedback=r.data;section=3;showExam();window.speechSynthesis?.cancel();

}
async function previewKeys(){
if(!teacher()||!current)return;
const r=await supabase.rpc('get_teacher_weekly_keys',{p_exam_id:current.id});
if(r.error){root.querySelector('#weeklyMessage').textContent=r.error.message;return}
teacherKeys=r.data||[];const region=root.querySelector('#weeklyMessage');
region.innerHTML='<h3>Teacher answer key · not visible to learners</h3>'+teacherKeys.map(x=>'<span class="weekly-keychip">'+x.number+'. '+clean(x.correct)+'</span>').join('')+'<p class="muted">The answer key is fetched through a teacher-only database function.</p>';
region.scrollIntoView({behavior:'smooth'});
}
function reviewScripts(){
const scripts=talkSegments();
const area=root.querySelector('#weeklyMessage');
area.innerHTML='<h3>Listening transcripts</h3>'+scripts.map(q=>'<details><summary>'+clean(talkTitle(q.talk_key))+'</summary><pre>'+clean(q.talk_text)+'</pre></details>').join('');
area.scrollIntoView({behavior:'smooth'});
}
launcher.onclick=()=>{location.hash='#/toeic/weekly'};
return {async sync(){try{await load()}catch(e){console.warn('Weekly review unavailable',e.message)}},open,showList};
}
