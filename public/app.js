import {setupPersonalPractice} from './personal-practice.js';
import {setupToeicLibrary} from './toeic-library.js';
import {setupAssignmentCenter} from './assignments.js';
import {setupDailyJournal} from './study-journal.js';
import {setupWeeklyExam} from './weekly-exam.js';
import {setupTeacherStudio} from './teacher.js';
import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.95.3';
const supabase=createClient('https://eapgdtxwbmuahhxcxdvf.supabase.co','sb_publishable_KG-q9WRPnfA4C4Ze_q5MaQ_-U8ykekS');
const $=s=>document.querySelector(s);const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const features=[['My Lessons','✿','#f8d5df','lessons'],['Smart Review','✳','#d3e5a3','review'],['Test Center','☼','#b7d9f0','tests'],['Mistake Notebook','✎','#f8d5df','mistakes'],['Study Planner','❀','#fcf8c5','planner'],['Growth Journal','✿','#abd79e','reports'],['My Performance','✧','#c8eef1','performance']];
let session=null,profile=null,mode='login',data={};
const showStatus=(text)=>{$('#authStatus').textContent=text};
$('#features').innerHTML=features.map(([name,symbol,color,key],i)=>'<button class="feature" style="background:'+color+'" data-view="'+key+'"><span class="feature-top">COLLECTION '+String(i+1).padStart(2,'0')+' <span>↗</span></span><span class="symbol">'+symbol+'</span><b>'+name+'</b></button>').join('');
const pf=document.createElement('button');pf.id='privateFeature';pf.dataset.view='private';pf.className='feature';pf.hidden=true;pf.style.background='#f8d5df';pf.innerHTML='<span class="feature-top">JUST FOR YOU <span>↗</span></span><span class="symbol">✧</span><b>My TOEIC Archive</b>';$('#features').append(pf);
const teacherStudio=setupTeacherStudio(supabase,{getSession:()=>session,getProfile:()=>profile});
const weeklyExam=setupWeeklyExam(supabase,{getSession:()=>session,getProfile:()=>profile});
const dailyJournal=setupDailyJournal(supabase,{getSession:()=>session,getProfile:()=>profile});
const assignmentCenter=setupAssignmentCenter(supabase,{getSession:()=>session,getProfile:()=>profile});
const toeicLibrary=setupToeicLibrary(supabase,{getSession:()=>session,getProfile:()=>profile});
const personalPractice=setupPersonalPractice(supabase,{getSession:()=>session,getProfile:()=>profile});

function authOpen(){mode='login';$('#authTitle').textContent='Your learning space awaits';$('#authSubmit').textContent='Sign in';$('#switchAuth').textContent='Need an account? Sign up';showStatus('');$('#authDialog').showModal()}
$('#accountBtn').onclick=()=>session?supabase.auth.signOut():authOpen();
$('#switchAuth').onclick=()=>{mode=mode==='login'?'signup':'login';$('#authTitle').textContent=mode==='login'?'Your learning space awaits':'Create your learning account';$('#authSubmit').textContent=mode==='login'?'Sign in':'Sign up';$('#switchAuth').textContent=mode==='login'?'Need an account? Sign up':'Already have an account? Sign in';showStatus('')};
$('#profileBtn').onclick=()=>{location.hash='#/toeic/profile'};
$('#authForm').addEventListener('submit',async e=>{e.preventDefault();const email=$('#email').value.trim(),password=$('#password').value;$('#authSubmit').disabled=true;showStatus('Connecting...');try{const result=mode==='signup'?await supabase.auth.signUp({email,password}):await supabase.auth.signInWithPassword({email,password});if(result.error)throw result.error;showStatus(mode==='signup'?'Account created. Check your email, then wait for teacher approval.':'Signed in.');if(result.data.session)$('#authDialog').close()}catch(e){showStatus(e.message)}finally{$('#authSubmit').disabled=false}});
function recordCard(title,body,sub=''){return '<article class="record"><h4>'+escapeHtml(title)+'</h4><p>'+body+'</p>'+(sub?'<p class="muted">'+escapeHtml(sub)+'</p>':'')+'</article>'}
function empty(text){return '<div class="empty-card">'+escapeHtml(text)+'</div>'}
function date(s){return s?new Date(s+'T12:00:00').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}):'Date not recorded'}
function formatArchiveContent(c){
 if(!c)return '<p class="muted">No transcribed content.</p>';
 let r=c.text?'<p>'+escapeHtml(c.text).replace(/\n/g,'<br>')+'</p>':'';
 if(c.unit)r+='<p><strong>Unit:</strong> '+escapeHtml(c.unit)+'</p>';
 if(c.focus)r+='<p><strong>Focus:</strong> '+escapeHtml(c.focus)+'</p>';
 if(c.score)r+='<p><strong>Score:</strong> '+escapeHtml(c.score)+'</p>';
 if(Array.isArray(c.items))r+='<div class="archive-items">'+c.items.map(x=>'<div><strong>'+escapeHtml(x.term)+'</strong> — '+escapeHtml(x.meaning||'')+(x.example?'<p><em>'+escapeHtml(x.example)+'</em></p>':'')+'</div>').join('')+'</div>';
 if(Array.isArray(c.notes))r+='<ul>'+c.notes.map(x=>'<li>'+escapeHtml(x)+'</li>').join('')+'</ul>';
 if(Array.isArray(c.missed_items))r+='<div class="archive-items">'+c.missed_items.map(x=>'<p><b>Q'+escapeHtml(x.question)+'</b> '+escapeHtml(x.issue||'')+(x.correct?' → '+escapeHtml(x.correct):'')+'</p>').join('')+'</div>';
 return r;
}

function updateFocus(){
 const title=$('#focusTitle'),desc=$('#focusDescription'),action=$('#focusCta'),stat=$('#focusStat');
 if(!title||!desc||!action||!stat)return;
 if(!session||!profile){
  title.textContent='A little progress, every day.';
  desc.textContent='Explore the TOEIC Learning Library and sign in to save your learning journey.';
  action.href='#/toeic/library';action.innerHTML='Explore TOEIC library <span>↗</span>';
  stat.innerHTML='<strong>✿</strong><small>Your personal progress starts after sign in.</small>';
  return;
 }
 if(isTeacher()){
  title.textContent='Your teaching studio, organised.';
  desc.textContent='Review student submissions, publish assignments and follow each learner’s progress.';
  action.href='#/toeic/teacher';action.innerHTML='Open Teacher Center <span>↗</span>';
  stat.innerHTML='<strong>Teacher</strong><small>Student records and assignments are managed in Teacher Center.</small>';
  return;
 }
 if(profile.approval_status!=='approved'){
  title.textContent='Your learning space is almost ready.';
  desc.textContent='Your teacher needs to verify and link your account before personal study tools unlock.';
  action.href='#/toeic/profile';action.innerHTML='View my profile <span>↗</span>';
  stat.innerHTML='<strong>Pending</strong><small>Awaiting teacher approval.</small>';return;
 }
 const assigned=(data.lessons||[]).filter(x=>(data.assignments||[]).some(a=>a.lesson_id===x.id));
 const completed=new Set((data.logs||[]).filter(x=>x.activity==='Lesson completed'&&x.lesson_id).map(x=>x.lesson_id));
 const outstanding=assigned.filter(x=>!completed.has(x.id));
 if(outstanding.length){
  title.textContent='Continue with your assigned lessons.';
  desc.textContent=outstanding.length+' lesson'+(outstanding.length===1?'':'s')+' remaining. Pick up your next lesson or review recent mistakes.';
  action.href='#/toeic/lessons';action.innerHTML='View my lessons <span>↗</span>';
 }else{
  title.textContent='Build a little more confidence today.';
  desc.textContent='Create a short practice set in Vocabulary, Grammar or your chosen TOEIC Part.';
  action.href='#/toeic/my-practice';action.innerHTML='Create My Practice <span>↗</span>';
 }
 const tries=[...(data.personalAttempts||[]).filter(x=>x.submitted_at),...(data.weeklyAttempts||[])];
 const latest=tries.filter(x=>x.correct!=null&&x.total>0).sort((a,b)=>String(b.submitted_at||'').localeCompare(String(a.submitted_at||'')))[0];
 if(latest){
  stat.innerHTML='<strong>'+Math.round(100*latest.correct/latest.total)+'%</strong><small>Latest completed online practice: '+latest.correct+'/'+latest.total+' correct.</small>';
 }else{
  stat.innerHTML='<strong>'+completed.size+' / '+assigned.length+'</strong><small>Assigned lessons marked complete.</small>';
 }
}
const isTeacher=()=>profile?.role==='teacher';
async function query(table,columns='*',opts={}){let q=supabase.from(table).select(columns);if(opts.order)q=q.order(opts.order,{ascending:false});if(opts.limit)q=q.limit(opts.limit);const {data,error}=await q;if(error)throw error;return data||[]}
async function refresh(){if(!session){profile=null;data={};$('#accountBtn').textContent='Sign in';$('#profileBtn').hidden=true;$('#memberInfo').innerHTML='<span>✧</span> Sign in to see your personal lessons, test history and learning journal.';$('#dashboard').innerHTML=empty('Sign in to load your private progress.');$('#detail').hidden=true;updateFocus();const privateFeature=$('#privateFeature');if(privateFeature)privateFeature.hidden=true;teacherStudio.sync();weeklyExam.sync();dailyJournal.sync();assignmentCenter.sync();toeicLibrary.sync();personalPractice.sync();return}
try{const p=await supabase.from('profiles').select('*').eq('id',session.user.id).single();if(p.error)throw p.error;profile=p.data;$('#accountBtn').textContent='Sign out';$('#profileBtn').hidden=false;teacherStudio.sync();weeklyExam.sync();dailyJournal.sync();assignmentCenter.sync();toeicLibrary.sync();personalPractice.sync();$('#memberInfo').textContent='✿ Welcome, '+profile.display_name+' · '+(isTeacher()?'Teacher Studio':'Personal TOEIC Studio');
if(!isTeacher()&&profile.approval_status!=='approved'){
  $('#memberInfo').textContent='Account awaiting teacher approval · '+profile.display_name;
  $('#dashboard').innerHTML=empty('Your account is '+(profile.approval_status==='suspended'?'suspended':'pending approval')+'. The teacher must approve and link your profile before lessons, journals and tests unlock.');
  $('#privateFeature').hidden=true;teacherStudio.sync();weeklyExam.sync();dailyJournal.sync();assignmentCenter.sync();toeicLibrary.sync();personalPractice.sync();
  if(location.hash.includes('/profile'))render('profile');
  updateFocus();return;
}await Promise.all([['lessons','lessons'],['knowledge_items','knowledge'],['test_records','tests'],['mistake_records','mistakes'],['study_logs','logs'],['learning_reports','reports'],['weekly_exam_attempts','weeklyAttempts'],['toeic_personal_practice_sessions','personalAttempts']].map(async([t,k])=>{data[k]=await query(t,'*',{limit:500})}));data.assignments=await query('lesson_assignments','*',{limit:500});
data.privateAssets=await query('private_learning_assets','*',{limit:500});
const privateFeature=$('#privateFeature');if(privateFeature)privateFeature.hidden=isTeacher()||!data.privateAssets.length;
if(isTeacher()){
 const people=await query('profiles','id,role',{limit:500});
 const pending=await query('pending_students','id',{limit:500});
 $('#dashboard').innerHTML='<div class="metric"><small>STUDENT PROFILES</small><strong>'+pending.length+'</strong></div><div class="metric"><small>REGISTERED LEARNERS</small><strong>'+people.filter(p=>p.role==='student').length+'</strong></div><div class="metric"><small>CREATED LESSONS</small><strong>'+data.lessons.length+'</strong></div><div class="empty-card"><h3>Teacher Studio</h3><p>Open Teacher Center to manage the student roster, lessons, assignments and test records.</p></div>';
 updateFocus();return;
}
const lessons=data.lessons.filter(x=>isTeacher()||data.assignments.some(a=>a.lesson_id===x.id));const records=[...data.tests,...data.weeklyAttempts];const complete=new Set(data.logs.filter(x=>x.activity==='Lesson completed'&&x.lesson_id).map(x=>x.lesson_id));
$('#dashboard').innerHTML='<div class="metric"><small>STARTING SCORE</small><strong>'+(profile.baseline_score??'—')+'</strong><p class="muted">Official placement score / 990</p></div><div class="metric"><small>MY GOAL</small><strong>'+(profile.target_score===null?'—':profile.target_score+'+')+'</strong><p class="muted">Target TOEIC score</p></div><div class="metric"><small>MY LESSONS</small><strong>'+complete.size+' / '+lessons.length+'</strong><p class="muted">Completed / assigned</p></div><div class="metric"><small>RECORDED TESTS</small><strong>'+records.length+'</strong><p class="muted">Do not compare different test formats directly.</p></div><div class="metric"><small>KNOWLEDGE ENTRIES</small><strong>'+data.knowledge.length+'</strong><p class="muted">Available reference items</p></div><div class="metric"><small>MISTAKES TO REVIEW</small><strong>'+data.mistakes.filter(x=>!x.resolved).length+'</strong><p class="muted">Open review items</p></div>';
updateFocus();
}catch(err){$('#memberInfo').textContent='Unable to load your learning data: '+err.message;$('#dashboard').innerHTML=empty('Unable to load learning history; check your connection and permissions.');updateFocus()}}
function render(key){const title=key==='profile'?'My Profile':features.find(x=>x[3]===key)?.[0]||key;$('#detailTitle').textContent=title;$('#detail').hidden=false;let html='';
if(!session){html=empty('Please sign in to access your private learning content.');setDetail(html);return}
if(key==='profile'){const tests=data.tests||[];const lessons=data.lessons||[];const completed=new Set((data.logs||[]).filter(x=>x.activity==='Lesson completed'&&x.lesson_id).map(x=>x.lesson_id));html='<p class="notice">Your personal account information. Set your own TOEIC goal below. Placement scores and teacher roles are verified by the teacher.</p><div class="dash-grid"><div class="metric"><small>NAME</small><h3>'+escapeHtml(profile.display_name)+'</h3></div><div class="metric"><small>ACCOUNT ROLE</small><h3>'+escapeHtml(profile.role==='teacher'?'Teacher':'Student')+'</h3></div><div class="metric"><small>EMAIL</small><p style="overflow-wrap:anywhere">'+escapeHtml(session.user.email||'')+'</p></div><div class="metric"><small>BASELINE TOEIC</small><strong>'+(profile.baseline_score??'—')+'</strong></div><div class="metric"><small>TARGET TOEIC</small><strong>'+(profile.target_score??'—')+'</strong></div><div class="metric"><small>MY PROGRESS</small><strong>'+completed.size+' / '+lessons.length+'</strong><p>'+tests.length+' recorded tests</p></div></div><p class="muted" style="margin-top:18px">Profile created: '+date(profile.created_at?.slice(0,10))+'</p><form id="passwordSetupForm" class="form-inline" style="margin-top:20px"><label>Set or change password <input type="password" name="new_password" minlength="8" autocomplete="new-password" placeholder="At least 8 characters" required></label><label>Confirm password <input type="password" name="confirm_password" minlength="8" autocomplete="new-password" required></label><button class="cta">Save password</button></form><p id="passwordSetupStatus" role="status"></p><form id="targetForm" class="form-inline" style="margin-top:20px"><label>Set my TOEIC target (10–990, step 5)<input name="target" type="number" min="10" max="990" step="5" value="'+(profile.target_score??'')+'" placeholder="Your goal" required></label><button class="cta">Save my target</button></form><p id="targetStatus" role="status"></p>';}else if(key==='lessons'){const items=data.lessons.filter(x=>isTeacher()||data.assignments.some(a=>a.lesson_id===x.id)).sort((a,b)=>(a.lesson_number||0)-(b.lesson_number||0));html=items.length?items.map(x=>recordCard('Lesson '+(x.lesson_number||'—')+': '+x.title,'<span class="muted">'+escapeHtml(x.skill)+'</span><p>'+escapeHtml(x.summary)+'</p>',date(x.lesson_date))).join(''):empty('No assigned lessons yet. Your teacher will add them.');}
else if(key==='private'){const docs=(data.privateAssets||[]).filter(x=>x.published&&x.source_status==='verified');html=docs.length?docs.map(x=>'<article class="record"><details><summary><strong>'+escapeHtml(x.title)+'</strong> · '+escapeHtml(x.content_type)+'</summary><p class="muted">'+escapeHtml(x.source_name)+'</p>'+formatArchiveContent(x.content)+'</details></article>').join(''):empty('No private assigned TOEIC content is available yet.');}
else if(key==='knowledge'){html=data.knowledge.length?data.knowledge.map(x=>recordCard(x.term,'<b>'+escapeHtml(x.category)+'</b> · '+escapeHtml(x.meaning)+'<p><em>'+escapeHtml(x.example)+'</em></p>')).join(''):empty('The vocabulary and grammar bank is awaiting verified lesson materials.')}
else if(key==='tests'||key==='performance'){
const tests=[...data.tests].sort((a,b)=>(b.taken_at||'').localeCompare(a.taken_at||''));
const historical=tests.map(x=>recordCard(x.title,'<b>'+x.correct+'/'+x.total+' · '+(100*x.correct/x.total).toFixed(1)+'% correct</b><div class="progress"><i style="width:'+(100*x.correct/x.total)+'%"></i></div><p>'+escapeHtml(x.notes)+'</p>',date(x.taken_at)+' · '+x.category)).join('');
const personal=[...(data.personalAttempts||[])].filter(x=>x.submitted_at).sort((a,b)=>(b.submitted_at||'').localeCompare(a.submitted_at||'')).map(x=>recordCard('Personal Revision · '+(x.focus==='parts'?'Part '+x.part:x.focus),'<b>'+x.correct+'/'+x.total+' · '+(100*x.correct/x.total).toFixed(1)+'% correct</b><p>Individual revision set based on your selected skill and prior learning.</p>',date(x.submitted_at?.slice(0,10)))).join('');
const weekly=[...(data.weeklyAttempts||[])].sort((a,b)=>(b.submitted_at||'').localeCompare(a.submitted_at||'')).map(x=>recordCard('Weekly TOEIC Review · Units 11 & 18','<b>'+x.correct+'/'+x.total+' · '+(100*x.correct/x.total).toFixed(1)+'% correct</b><div class="progress"><i style="width:'+(100*x.correct/x.total)+'%"></i></div><p>Stored assessment · revisit explanations in Weekly TOEIC Test.</p>',date(x.submitted_at?.slice(0,10))+' · Weekly Targeted Review')).join('');
html=(historical||weekly||personal)?historical+weekly+personal:empty('No verified test results in your account yet.');
if(key==='performance')html='<p class="notice">Accuracy is specific to each test. Mini-test percentages are not TOEIC scaled scores.</p>'+html
}
else if(key==='mistakes'||key==='review'){let items=data.mistakes;if(key==='review')items=items.filter(x=>!x.resolved&&(!x.next_review||x.next_review<=new Date().toISOString().slice(0,10)));html=items.length?items.map(x=>recordCard(x.category,'<p>'+escapeHtml(x.question)+'</p><p><b>Your answer:</b> '+escapeHtml(x.selected_answer)+'</p><p><b>Correct answer:</b> '+escapeHtml(x.correct_answer)+'</p><p>'+escapeHtml(x.explanation)+'</p>',x.resolved?'Reviewed':'Next review: '+(x.next_review||'not scheduled'))).join(''):empty('No recorded mistakes due for review.')}
else if(key==='reports'){html=data.reports.length?data.reports.map(x=>recordCard(x.title,'<p>'+escapeHtml(x.body).replace(/\n/g,'<br>')+'</p>',x.report_type+' · '+date(x.period_start))).join(''):empty('Reports will appear after your teacher verifies and publishes them.')}
else if(key==='planner'){html='<p class="notice">Suggested 85-minute study session. Adjust to your daily schedule.</p>'+['Vocabulary review · 15 min','Listening Part 4 · 25 min','Grammar review · 20 min','Reading practice · 15 min','Mistake notebook · 10 min'].map(x=>recordCard(x,'')).join('')+'<h3>Log today’s practice</h3><form id="logForm" class="form-inline"><label>Activity<input name="activity" maxlength="80" required placeholder="Listening Part 4"></label><label>Minutes<input name="minutes" type="number" min="1" max="1440" required value="25"></label><label style="grid-column:1/-1">Notes<textarea name="notes" maxlength="500" rows="2"></textarea></label><button class="cta">Save study log</button></form><p id="logStatus" role="status"></p>';}
else if(key==='skills'){html='<p class="notice">Part 1–7 practice tests will be published after the questions, transcripts and answer keys are verified. No invented historical test content is presented here.</p>'+['Part 1 · Photographs','Part 2 · Question–Response','Part 3 · Conversations','Part 4 · Short Talks','Part 5 · Incomplete Sentences','Part 6 · Text Completion','Part 7 · Reading Comprehension'].map(x=>recordCard(x,'Practice materials: coming soon')).join('')}
if(isTeacher())html+='<div class="notice" style="margin-top:20px">Teacher account: verified learning records can be managed through the Supabase administrator workflow. Role assignment is restricted to a database administrator.</div>';setDetail(html);
if(key==='profile')$('#passwordSetupForm')?.addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget;const pass=form.elements.new_password.value;const second=form.elements.confirm_password.value;const status=$('#passwordSetupStatus');if(pass.length<8||pass!==second){status.textContent='Password must have at least 8 characters, and both entries must match.';return}const button=form.querySelector('button');button.disabled=true;const result=await supabase.auth.updateUser({password:pass});button.disabled=false;status.textContent=result.error?'Unable to save password: '+result.error.message:'Your password was saved. Use it for your next sign-in.';if(!result.error)form.reset()});
if(key==='profile')$('#targetForm')?.addEventListener('submit',async e=>{e.preventDefault();const input=e.target.elements.target;const n=Number(input.value);const out=$('#targetStatus');if(!Number.isInteger(n)||n<10||n>990||n%5!==0){out.textContent='Enter a score from 10 to 990 in steps of 5.';return}const btn=e.target.querySelector('button');btn.disabled=true;const r=await supabase.rpc('set_my_toeic_target',{new_target:n});btn.disabled=false;if(r.error){out.textContent=r.error.message;return}profile.target_score=n;out.textContent='Your goal has been saved.';await refresh()});if(key==='planner')$('#logForm')?.addEventListener('submit',async e=>{e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;const f=new FormData(e.target);const {error}=await supabase.from('study_logs').insert({student_id:session.user.id,activity:String(f.get('activity')).trim(),minutes:Number(f.get('minutes')),notes:String(f.get('notes')).trim()});$('#logStatus').textContent=error?'Save failed: '+error.message:'Saved to your private study journal.';b.disabled=false;if(!error)await refresh()})}
function setDetail(html){$('#detailBody').innerHTML='<div class="detail-content">'+html+'</div>'}
$('#features').addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)location.hash='#/toeic/'+b.dataset.view});
$('#moreToolsBtn').addEventListener('click',()=>{
 const grid=$('#features'),more=grid.classList.toggle('expanded');
 $('#moreToolsBtn').setAttribute('aria-expanded',String(more));
 $('#moreToolsBtn').innerHTML=more?'Show fewer tools <span>⌃</span>':'See more learning tools <span>⌄</span>';
});$('#closeDetail').onclick=()=>{location.hash='#/toeic'};

const subpageLabels={profile:'My Profile',lessons:'My Lessons',knowledge:'Knowledge Library',review:'Smart Review',skills:'Skills Practice',tests:'Test Center',mistakes:'Mistake Notebook',planner:'Study Planner',reports:'Growth Journal',performance:'My Performance',private:'My TOEIC Archive',journal:'Daily Study Journal',weekly:'Weekly TOEIC Test',assignments:'My Assignments',library:'TOEIC Learning Library','my-practice':'Create My Practice',teacher:'Teacher Center'};
async function applyRoute(){
  const path=(decodeURIComponent(location.hash.replace(/^#\/?/,'')||'home')).split('/').filter(Boolean);
  const section=path[0]||'home',slug=path[1]||'';
  const onToeic=section==='toeic';
  document.body.classList.remove('nav-open');
  const toggle=$('#navToggle');if(toggle){toggle.hidden=!onToeic;toggle.setAttribute('aria-expanded','false')}
  const focus=onToeic&&((slug==='weekly'&&!!path[2])||(slug==='library'&&path[2]==='lesson')||slug==='my-practice');
  document.body.dataset.studyMode=focus?'focus':'normal';
  const active=slug==='library'?path[2]==='lesson'?'books':path[2]||'books':slug||'dashboard';
  document.querySelectorAll('#toeicSidebar .side-link').forEach(a=>{
    const yes=a.dataset.nav===active;
    a.classList.toggle('active',yes);
    if(yes)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });

  document.body.dataset.page=onToeic?(slug?'toeic-subpage':'toeic'):'home';
  $('#home').hidden=onToeic;$('#toeic').hidden=!onToeic;
  $('#subpageBack').hidden=!slug;
  $('#subpageTrail').textContent=' / '+(slug==='library'?(path[2]==='lesson'?'Practice lesson':path[2]||'Learning Library'):(subpageLabels[slug]||'My learning'));
  const teacherSide=document.querySelector('#toeicSidebar .teacher-nav');if(teacherSide)teacherSide.hidden=!isTeacher();
  if(!onToeic){toeicLibrary.hide();personalPractice.hide();return}
  if(!slug){$('#detail').hidden=true;$('#teacherStudio')?.setAttribute('hidden','');$('#dailyJournal')?.setAttribute('hidden','');$('#weeklyExamStudio')?.setAttribute('hidden','');assignmentCenter.hide();toeicLibrary.hide();personalPractice.hide();window.scrollTo(0,0);return}
  assignmentCenter.hide();toeicLibrary.hide();personalPractice.hide();window.scrollTo(0,0);for(const id of ['detail','teacherStudio','dailyJournal','weeklyExamStudio','assignmentCenter','toeicLearningLibrary','personalPractice']){const node=document.getElementById(id);if(node)node.hidden=true}
  if(slug==='library'){await toeicLibrary.open(path.slice(2));return}
  if(slug==='my-practice'){await personalPractice.open();return}
  if(slug==='teacher'){if(isTeacher())await teacherStudio.open();else $('#memberInfo').textContent='Only your teacher can open Teacher Center.';return}
  if(slug==='journal'){await dailyJournal.open();return}
  if(slug==='assignments'){await assignmentCenter.open();return}
  if(slug==='weekly'){await weeklyExam.sync();if(path[2])await weeklyExam.open(path[2]);else weeklyExam.showList();return}
  render(slug);
}
$('#sidebarClose').addEventListener('click',()=>{
 document.body.classList.remove('nav-open');
 $('#navToggle').setAttribute('aria-expanded','false');
});
document.addEventListener('click',e=>{
 if(document.body.classList.contains('nav-open')&&!e.target.closest('#toeicSidebar')&&!e.target.closest('#navToggle')){
  document.body.classList.remove('nav-open');
  $('#navToggle').setAttribute('aria-expanded','false');
 }
});
$('#navToggle').addEventListener('click',()=>{
 const open=document.body.classList.toggle('nav-open');
 $('#navToggle').setAttribute('aria-expanded',String(open));
 $('#navToggle').setAttribute('aria-label',open?'Close TOEIC menu':'Open TOEIC menu');
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('nav-open')){document.body.classList.remove('nav-open');$('#navToggle').setAttribute('aria-expanded','false')}});
window.addEventListener('hashchange',()=>{void applyRoute()});
document.addEventListener('jade:openWeekly',e=>{location.hash='#/toeic/weekly/'+e.detail.examId;void weeklyExam.open(e.detail.examId)});
supabase.auth.onAuthStateChange((_event,s)=>{session=s;setTimeout(async()=>{await refresh();await applyRoute()},0)});
const initial=await supabase.auth.getSession();session=initial.data.session;await refresh();await applyRoute();
