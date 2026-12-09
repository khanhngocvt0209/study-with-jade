const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bucket='jade-assessments';
const allowed={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','application/pdf':'pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document':'docx'};
const formatDate=s=>s?new Date(s).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'}):'No deadline';
const allFiles=files=>[...(files||[])];
export function setupAssignmentCenter(db,{getSession,getProfile}){
 const root=document.createElement('section');root.id='assignmentCenter';root.className='assignment-center';root.hidden=true;document.querySelector('.toeic-content').append(root);
 const feature=document.createElement('button');feature.id='assignmentsFeature';feature.className='feature';feature.style.background='#b7d9f0';feature.hidden=true;feature.innerHTML='<span class="feature-top">ASSIGNMENTS <span>↗</span></span><span class="symbol">✉</span><b>My Assignments <small id="assignmentFeatureCount"></small></b>';document.querySelector('#features').prepend(feature);
 const bell=document.createElement('button');bell.id='assignmentBell';bell.className='outline assignment-bell';bell.hidden=true;bell.innerHTML='✉ Assignments <span class="assignment-count" hidden>0</span>';document.querySelector('#accountBtn').before(bell);
 let state={tasks:[],assignments:[],files:[],submissions:[],students:[],unread:0};
 let loading=false,currentTask=null,routeOpen=false,interval=null;
 const teacher=()=>getProfile()?.role==='teacher';
 const approved=()=>teacher()||getProfile()?.approval_status==='approved';
 const uid=()=>getSession()?.user?.id;
 const message=(text,kind='')=>{const element=root.querySelector('#assignmentStatus');if(element){element.textContent=text;element.dataset.kind=kind}};
 const notice=()=>state.assignments.filter(x=>!x.seen_at&&!state.submissions.some(s=>s.assignment_id===x.id)).length;
 const setBadge=()=>{const n=teacher()?state.submissions.filter(s=>!s.reviewed_at).length:notice();state.unread=n;
  const span=bell.querySelector('.assignment-count');span.textContent=n;span.hidden=!n;
  const tile=document.querySelector('#assignmentFeatureCount');if(tile)tile.textContent=n?'· '+n+' new':'';
  bell.setAttribute('aria-label',n?n+' assignments awaiting attention':'My assignments');
  bell.hidden=!uid()||!approved();feature.hidden=!uid()||!approved();
 };
 const assignedStudents=taskId=>state.assignments.filter(x=>x.task_id===taskId).map(x=>({assignment:x,student:state.students.find(p=>p.id===x.student_id)}));
 const questionFiles=id=>state.files.filter(f=>f.task_id===id&&f.file_role==='question');
 const answerFiles=id=>state.files.filter(f=>f.assignment_id===id&&f.file_role==='answer');
 const submission=id=>state.submissions.find(x=>x.assignment_id===id);
 const checked=files=>files.length<=6&&files.every(f=>f.size>0&&f.size<=20971520&&allowed[f.type]);
 async function query(table,columns='*'){const r=await db.from(table).select(columns).limit(800);if(r.error)throw r.error;return r.data||[]}
 async function load(){
  if(!uid()||!approved()){state={tasks:[],assignments:[],files:[],submissions:[],students:[],unread:0};setBadge();return}
  const [tasks,assignments,files,submissions,students]=await Promise.all([
   query('teacher_tasks'),query('assigned_tasks'),query('task_files'),query('task_submissions'),
   teacher()?query('profiles','id,display_name,role,approval_status'):Promise.resolve([])
  ]);
  state={tasks,assignments,files,submissions,students:students.filter(s=>s.role==='student'&&s.approval_status==='approved'),unread:0};setBadge();
 }
 async function sync(){try{await load();if(routeOpen&&!teacher()&&!currentTask&&!loading)render()}catch(e){console.warn('Assignments sync failed:',e.message);if(routeOpen)root.innerHTML=header()+'<p class="notice">Unable to load assignments: '+esc(e.message)+'</p>'}}
 const header=()=>'<div class="detail-head"><div><p class="eyebrow">STUDY WITH JADE / TOEIC</p><h2>'+(teacher()?'Assignment Studio':'My Assignments')+'</h2><p class="muted">'+(teacher()?'Upload new questions and assign them to approved students.':'Your teacher’s assignments and feedback appear here.')+'</p></div><a href="#/toeic" class="outline">Close ×</a></div>';
 function fileLinks(files){
   return files.length?'<div class="assignment-file-list">'+files.map(f=>'<button class="outline" data-file="'+esc(f.storage_path)+'" type="button">'+(f.file_role==='question'?'File: ':'Answer: ')+esc(f.filename)+'</button>').join('')+'</div>':'<p class="muted">No file attached.</p>';
 }
 function teacherForm(){
  return '<section class="assignment-panel"><h3>Publish a new assignment</h3><p class="muted">Upload PDF, Word document or image(s), then assign to one or more verified student accounts. Each assigned learner receives an in-site notification.</p><form id="newAssignmentForm">'+
  '<div class="assignment-form-grid"><label>Assignment title *<input name="title" maxlength="160" required placeholder="Weekly TOEIC Review – Unit 11"></label>'+
  '<label>Due date (optional)<input name="due" type="datetime-local"></label>'+
  '<label class="full">Instructions / questions *<textarea name="instructions" rows="5" maxlength="16000" required placeholder="Instructions for the learner; paste questions or explain the task."></textarea></label>'+
  '<label class="full">Upload test papers / questions (PDF, DOCX, images)<input name="questions" type="file" accept=".pdf,.docx,image/jpeg,image/png,image/webp" multiple></label>'+
  '<fieldset class="full"><legend>Assign to student accounts *</legend><div class="assignment-learner-list">'+state.students.map(s=>'<label><input type="checkbox" name="students" value="'+esc(s.id)+'"> '+esc(s.display_name)+'</label>').join('')+'</div>'+
   (!state.students.length?'<p class="notice">No approved student accounts yet. Approve and link students in Teacher Center before assigning work.</p>':'')+'</fieldset></div>'+
  '<button type="submit" class="cta" '+(!state.students.length?'disabled':'')+'>Publish & notify students</button></form></section>';
 }
 function teacherList(){
  return '<section class="assignment-panel"><h3>Issued assignments</h3>'+
  (state.tasks.length?[...state.tasks].sort((a,b)=>b.created_at.localeCompare(a.created_at)).map(t=>{
    const people=assignedStudents(t.id);
    return '<article class="assignment-card"><h4>'+esc(t.title)+'</h4><p class="muted">Created '+formatDate(t.created_at)+' · Due '+formatDate(t.due_at)+'</p><p class="assignment-instructions">'+esc(t.instructions)+'</p>'+fileLinks(questionFiles(t.id))+
    '<details><summary>Assigned students ('+people.length+')</summary><div class="assignment-review-list">'+people.map(({assignment:a,student:s})=>{
      const result=submission(a.id);
      return '<div class="assignment-student-review"><strong>'+esc(s?.display_name||'Student')+'</strong> · '+(result?'Submitted '+formatDate(result.submitted_at):a.seen_at?'Opened':'Not yet opened')+
       (result?'<p>'+esc(result.answer_text)+'</p>'+fileLinks(answerFiles(a.id))+
       '<form class="assignment-feedback-form" data-feedback-id="'+esc(result.id)+'"><label>Grade (%) <input name="grade" type="number" min="0" max="100" step="0.01" value="'+esc(result.grade_percent??'')+'"></label><label>Teacher feedback<textarea name="feedback" rows="2">'+esc(result.teacher_feedback)+'</textarea></label><button class="outline">Save feedback</button></form>':'')+
      '</div>';
    }).join('')+'</div></details></article>';
   }).join(''):'<p class="muted">No assignments created yet.</p>')+'</section>';
 }
 function studentList(){
  const ordered=[...state.assignments].sort((a,b)=>b.assigned_at.localeCompare(a.assigned_at));
  return '<section class="assignment-panel">'+(state.unread?'<p class="assignment-new-notice">✉ You have '+state.unread+' new assignment'+(state.unread!==1?'s':'')+' from your teacher.</p>':'')+
  '<h3>Assigned to you</h3>'+(ordered.length?ordered.map(a=>{
   const task=state.tasks.find(x=>x.id===a.task_id),sub=submission(a.id);if(!task)return '';
   return '<article class="assignment-card"><div class="assignment-card-top"><div><small>'+(!a.seen_at&&!sub?'NEW ASSIGNMENT':sub?'SUBMITTED':'IN PROGRESS')+'</small><h4>'+esc(task.title)+'</h4><p class="muted">Assigned '+formatDate(a.assigned_at)+' · Due '+formatDate(task.due_at)+'</p></div><button type="button" data-open-assignment="'+esc(a.id)+'" class="cta">'+(sub?'Review submission':'Open assignment')+'</button></div></article>';
  }).join(''):'<p class="muted">Your teacher has not assigned any new work yet.</p>')+'</section>';
 }
 function detail(){
  const a=state.assignments.find(x=>x.id===currentTask),task=state.tasks.find(t=>t.id===a?.task_id);if(!a||!task)return '<p class="notice">Assignment not available.</p>';
  const sub=submission(a.id);
  return '<section class="assignment-panel"><button type="button" class="outline" id="assignmentBack">← Back to assignments</button><h3>'+esc(task.title)+'</h3><p class="muted">Due: '+formatDate(task.due_at)+'</p><div class="assignment-instructions">'+esc(task.instructions).replace(/\n/g,'<br>')+'</div><h4>Teacher’s test files</h4>'+fileLinks(questionFiles(task.id))+
  (sub?'<div class="assignment-done"><strong>Your work was submitted on '+formatDate(sub.submitted_at)+'</strong><p>'+esc(sub.answer_text)+'</p>'+fileLinks(answerFiles(a.id))+
    '<p><strong>Grade:</strong> '+(sub.grade_percent===null?'Awaiting review':esc(sub.grade_percent)+'%')+'</p><p><strong>Teacher feedback:</strong> '+esc(sub.teacher_feedback||'Awaiting review')+'</p></div>':
  '<form id="assignmentSubmitForm"><label>Your answers / comments<textarea name="answer" rows="6" placeholder="Write your answers here, or upload completed exercises as a file."></textarea></label>'+
  '<label>Upload your completed work (photo, PDF or DOCX)<input name="files" type="file" accept=".pdf,.docx,image/jpeg,image/png,image/webp" multiple></label><p class="muted">Up to 6 files, 20 MB each. You must type an answer or upload at least one completed file.</p><button class="cta" type="submit">Submit completed assignment</button></form>')+'</section>';
 }
 function render(){
  root.hidden=false;root.innerHTML=header()+'<p id="assignmentStatus" role="status"></p>'+(teacher()?teacherForm()+teacherList():currentTask?detail():studentList());
  root.querySelector('#newAssignmentForm')?.addEventListener('submit',createTask);
  root.querySelectorAll('[data-file]').forEach(b=>b.onclick=()=>openFile(b.dataset.file));
  root.querySelectorAll('[data-open-assignment]').forEach(b=>b.onclick=()=>openStudentTask(b.dataset.openAssignment));
  root.querySelectorAll('.assignment-feedback-form').forEach(form=>form.onsubmit=saveFeedback);
  root.querySelector('#assignmentBack')?.addEventListener('click',()=>{currentTask=null;render()});
  root.querySelector('#assignmentSubmitForm')?.addEventListener('submit',submitTask);
 }
 async function upload(file,role,taskId,assignmentId){
  const ext=allowed[file.type];if(!ext)throw Error('Unsupported file: '+file.name);
  const path=role==='question'?'questions/'+taskId+'/'+crypto.randomUUID()+'.'+ext:'answers/'+uid()+'/'+assignmentId+'/'+crypto.randomUUID()+'.'+ext;
  const storage=await db.storage.from(bucket).upload(path,file,{contentType:file.type,upsert:false});
  if(storage.error)throw storage.error;
  const data={task_id:taskId,assignment_id:role==='answer'?assignmentId:null,storage_path:path,filename:file.name.slice(0,180),mime_type:file.type,size_bytes:file.size,file_role:role,uploaded_by:uid()};
  const q=await db.from('task_files').insert(data);
  if(q.error){await db.storage.from(bucket).remove([path]);throw q.error}
 }
 async function openFile(path){
  const tab=window.open('about:blank','_blank');
  if(tab){tab.opener=null;tab.document.title='Opening file…';tab.document.body.textContent='Opening private attachment…'}
  const url=await db.storage.from(bucket).createSignedUrl(path,90);
  if(url.error){if(tab)tab.close();message('Could not open file: '+url.error.message,'error');return}
  if(tab){tab.location.replace(url.data.signedUrl)}
  else {const a=document.createElement('a');a.href=url.data.signedUrl;a.target='_blank';a.rel='noopener noreferrer';a.click()}
 }
 async function createTask(event){
  event.preventDefault();if(loading||!teacher())return;
  const form=event.currentTarget,f=new FormData(form);
  const ids=f.getAll('students').map(String),title=String(f.get('title')||'').trim(),instructions=String(f.get('instructions')||'').trim();
  const files=allFiles(form.elements.questions.files);
  if(!ids.length||!title||!instructions){message('Enter title, instructions and select at least one student.','error');return}
  if(!checked(files)){message('Upload up to 6 PDF, DOCX, JPG, PNG or WEBP files (20 MB each).','error');return}
  loading=true;form.querySelector('button[type=submit]').disabled=true;message('Creating assignment...');
  try{
    const q=await db.from('teacher_tasks').insert({title,instructions,due_at:f.get('due')?new Date(String(f.get('due'))).toISOString():null,created_by:uid()}).select('id').single();
    if(q.error)throw q.error;
    const taskId=q.data.id;
    for(const file of files)await upload(file,'question',taskId,null);
    const assigned=await db.from('assigned_tasks').insert(ids.map(student_id=>({task_id:taskId,student_id}))).select('id');
    if(assigned.error)throw assigned.error;
    await load();render();message('Published and assigned to '+ids.length+' student(s). They will see a new assignment notification when signed in.','success');
  }catch(e){message('Assignment not fully published: '+e.message+'. If files were uploaded, check the issued assignments before retrying.','error');loading=false;form.querySelector('button[type=submit]').disabled=false;return}
  loading=false;
 }
 async function openStudentTask(id){
  if(teacher())return;
  currentTask=id;
  const a=state.assignments.find(x=>x.id===id);if(a&&!a.seen_at){
    const r=await db.from('assigned_tasks').update({seen_at:new Date().toISOString()}).eq('id',id).eq('student_id',uid()).select('id');
    if(!r.error){a.seen_at=new Date().toISOString();setBadge()}
  }
  render();
 }
 async function submitTask(event){
  event.preventDefault();if(loading||teacher())return;
  const form=event.currentTarget,answer=form.elements.answer.value.trim(),files=allFiles(form.elements.files.files);
  const a=state.assignments.find(x=>x.id===currentTask);
  if(!a)return;
  if(!answer&&!files.length){message('Write an answer or attach at least one completed file.','error');return}
  if(!checked(files)){message('Each file must be an image, PDF or DOCX up to 20 MB; max 6 files.','error');return}
  if(!confirm('Submit your completed assignment? You cannot edit it after submission.'))return;
  loading=true;form.querySelector('button[type=submit]').disabled=true;
  try{
   message('Uploading files...');
   for(const file of files)await upload(file,'answer',a.task_id,a.id);
   const r=await db.from('task_submissions').insert({assignment_id:a.id,student_id:uid(),answer_text:answer}).select('id').single();
   if(r.error)throw r.error;
   await load();render();message('Your assignment has been submitted. Your teacher can now view it.','success');
  }catch(e){message('Submission failed: '+e.message+'. Uploaded files remain attached to this assignment. Retry submitting.','error');form.querySelector('button[type=submit]').disabled=false}
  finally{loading=false}
 }
 async function saveFeedback(event){
  event.preventDefault();if(!teacher())return;
  const form=event.currentTarget,raw=form.elements.grade.value,grade=raw===''?null:Number(raw);
  const r=await db.rpc('grade_task_submission',{p_submission:form.dataset.feedbackId,p_feedback:form.elements.feedback.value,p_grade:grade});
  if(r.error){message(r.error.message,'error');return}
  await load();render();message('Teacher feedback saved.','success');
 }
 async function open(){
  routeOpen=true;currentTask=null;root.hidden=false;
  root.innerHTML=header()+'<p class="notice">Loading assigned work...</p>';
  if(!uid()){root.innerHTML=header()+'<p class="notice">Sign in to view your assignments.</p>';return}
  if(!approved()){root.innerHTML=header()+'<p class="notice">Your account must be approved by your teacher before assignments are available.</p>';return}
  try{await load();render()}catch(e){root.innerHTML=header()+'<p class="notice">'+esc(e.message)+'</p>'}
 }
 bell.onclick=()=>{location.hash='#/toeic/assignments';if(location.hash==='#/toeic/assignments')void open()};
 feature.onclick=()=>{location.hash='#/toeic/assignments';if(location.hash==='#/toeic/assignments')void open()};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&uid())void sync()});
 interval=setInterval(()=>{if(uid()&&!document.hidden)void sync()},60000);
 return {open,sync,hide(){routeOpen=false;root.hidden=true},unread:()=>state.unread};
}
