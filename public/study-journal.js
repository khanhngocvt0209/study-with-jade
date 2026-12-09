const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const localDate=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const displayDate=s=>new Date(s+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'2-digit',month:'short'});
const bucket='jade-student-notes';
const extTypes={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','application/pdf':'pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document':'docx'};
export function setupDailyJournal(supabase,{getSession,getProfile}){
 const root=document.createElement('section');root.className='journal-shell';root.id='dailyJournal';root.hidden=true;document.querySelector('.toeic-content').append(root);
 const btn=document.createElement('button');btn.className='feature';btn.id='dailyJournalFeature';btn.style.background='#abd79e';btn.hidden=true;btn.innerHTML='<span class="feature-top">DAILY LEARNING <span>↗</span></span><span class="symbol">✎</span><b>Daily Study Journal</b>';document.querySelector('#features').prepend(btn);
 let entries=[],attachments=[],selected=localDate(new Date()),selectedMonth=localDate(new Date()).slice(0,7),busy=false,studentId=null;
 const show=()=>{root.hidden=false;root.scrollIntoView({behavior:'smooth',block:'start'})};
 const rowsFor=(id)=>attachments.filter(a=>a.entry_id===id);
 const monthDays=()=>{const [year,month]=selectedMonth.split('-').map(Number);return Array.from({length:new Date(year,month,0).getDate()},(_,i)=>selectedMonth+'-'+String(i+1).padStart(2,'0'))};
 const entryFor=(d)=>entries.find(e=>e.study_date===d);
 function overview(){
  const all=monthDays(),recent=all.filter(d=>d<=localDate(new Date())),studied=recent.filter(d=>entryFor(d)?.status==='studied').length,off=recent.filter(d=>entryFor(d)?.status==='off').length,missing=recent.length-studied-off,minutes=recent.reduce((s,d)=>s+(entryFor(d)?.status==='studied'?Number(entryFor(d).actual_minutes||0):0),0);
  return '<div class="journal-month-switch"><label>Monthly tracker <input type="month" id="journalMonth" value="'+selectedMonth+'"></label><small>'+missing+' days without a submission</small></div><div class="dash-grid journal-metrics"><div class="metric"><small>STUDY DAYS / MONTH</small><strong>'+studied+'</strong></div><div class="metric"><small>OFF DAYS / MONTH</small><strong>'+off+'</strong></div><div class="metric"><small>HOURS RECORDED</small><strong>'+(minutes/60).toFixed(1)+'</strong></div></div><p class="muted">Days without a submission remain “Missing”, not automatically “Off”. Choose Off and give a reason for each rest day.</p><div class="journal-calendar">'+all.map(d=>{const r=entryFor(d);return '<button type="button" class="journal-day '+(r?.status||(d>localDate(new Date())?'upcoming':'missing'))+(d===selected?' selected':'')+'" data-day="'+d+'"><small>'+esc(displayDate(d))+'</small><b>'+(r?.status==='studied'?'Studied':r?.status==='off'?'Off':d>localDate(new Date())?'Upcoming':'Missing')+'</b></button>'}).join('')+'</div>';
 }
 function optionsStatus(v){return '<div class="journal-status-row"><label><input type="radio" name="status" value="studied" '+(v!=='off'?'checked':'')+'> Studied</label><label><input type="radio" name="status" value="off" '+(v==='off'?'checked':'')+'> Off / Rest day</label></div>'}
 const input=(name,title,val,opts={})=>'<label>'+title+'<input name="'+name+'" type="'+(opts.type||'text')+'" value="'+esc(val??'')+'" '+(opts.min!==undefined?'min="'+opts.min+'" ':'')+(opts.max!==undefined?'max="'+opts.max+'" ':'')+(opts.placeholder?'placeholder="'+esc(opts.placeholder)+'"':'')+'></label>';
 const textarea=(name,title,val,placeholder)=>'<label class="journal-field-wide">'+title+'<textarea name="'+name+'" rows="3" placeholder="'+esc(placeholder||'')+'">'+esc(val||'')+'</textarea></label>';
 function form(){
  const e=entryFor(selected)||{},a=rowsFor(e.id),isOff=e.status==='off';
  return '<div class="journal-editor"><div class="journal-form-title"><h3>'+esc(displayDate(selected))+'</h3><p class="muted">One record per day · Edit and save anytime</p></div><div class="journal-teacher-comment" '+(!e.teacher_feedback?'hidden':'')+'><strong>Teacher feedback:</strong> '+esc(e.teacher_feedback||'')+'</div><form id="dailyJournalForm">'+
  '<label class="journal-field-wide">Study date<input type="date" name="study_date" value="'+selected+'" required></label>'+optionsStatus(e.status)+
  '<div id="journalOffFields" '+(!isOff?'hidden':'')+'>'+textarea('off_reason','Reason for your off day *',e.off_reason,'Why were you unable to study today?')+'</div>'+
  '<div id="journalStudyFields" '+(isOff?'hidden':'')+'><details class="journal-step" open><summary>01 · Learning goals, completed work and results</summary><div class="journal-form-grid">'+
  textarea('objective','Learning goals / Mục tiêu',e.objective,'e.g. Tactics Part 4, Unit 11 and 18')+
  input('plan_minutes','Planned minutes',e.plan_minutes,{type:'number',min:0,max:1440})+
  input('actual_minutes','Actual minutes',e.actual_minutes,{type:'number',min:0,max:1440})+
  textarea('completed_work','Completed work / Đã hoàn thành',e.completed_work,'Books, units, exercises, test scores')+
  textarea('lesson_content','What did you learn? / Nội dung bài học *',e.lesson_content,'Vocabulary, grammar and listening skills covered')+
  textarea('learning_result','Results / Kết quả *',e.learning_result,'Score, accuracy, struggles, what improved')+
  textarea('self_reflection','Study notes / Ghi chú',e.self_reflection,'Mistakes, new words, issues to review')+
  textarea('extension_sources','Extra resources / Nguồn mở rộng',e.extension_sources,'Video, podcast, website URLs')+
  textarea('extension_check','Resources completed / Check',e.extension_check,'What did you watch or listen to?')+
  textarea('note','Additional note / Note',e.note,'Thoughts about supplementary materials')+
  '</div></details><details class="journal-step" open><summary>02 · Upload handwritten notes and worksheets</summary><div class="journal-upload"><strong>Handwritten notes / Ảnh ghi chép</strong><p class="muted">At least one handwritten note is required for each studied day. You may add worksheets and lesson materials separately. Up to 5 files in total (JPG/PNG/WEBP/PDF/DOCX, 10 MB each). Files are private to you and your teacher.</p><input type="file" id="journalFiles" name="files" accept=".pdf,.docx,image/jpeg,image/png,image/webp" multiple><p><strong>Additional materials / Bài tập & học liệu</strong></p><input type="file" id="journalMaterials" accept=".pdf,.docx,image/jpeg,image/png,image/webp" multiple><div id="journalExistingFiles">'+attachmentList(a)+'</div></div></details></div>'+
  '<div class="journal-form-actions"><button class="cta" id="journalSave" type="submit">Save daily journal</button><span id="journalStatus" role="status"></span></div></form></div>';
 }
 function attachmentList(items){return items.length?'<div class="journal-attachments">'+items.map(a=>'<div class="journal-attachment"><span>📎 '+(a.attachment_kind==='study_material'?'Study material: ':'Handwritten note: ')+esc(a.display_name)+' ('+(a.file_size/1048576).toFixed(1)+' MB)</span><div><button type="button" class="outline" data-preview-attachment="'+esc(a.storage_path)+'">View</button><button type="button" class="outline" data-delete-attachment="'+esc(a.id)+'">Remove</button></div></div>').join('')+'</div>':'<p class="muted">No handwritten notes or study materials uploaded yet.</p>'}
 function history(){
  return '<div class="journal-history"><h3>Submission history</h3>'+ (entries.length?entries.map(e=>'<button type="button" data-day="'+e.study_date+'" class="journal-history-row"><span>'+esc(displayDate(e.study_date))+'</span><b>'+(e.status==='studied'?'Studied':'Off')+'</b><span>'+ (e.status==='off'?esc(e.off_reason):esc((e.completed_work||e.lesson_content).slice(0,95)))+'</span><small>'+(e.status==='studied'?(rowsFor(e.id).length+' files'):'Reason submitted')+'</small></button>').join(''):'<p class="muted">No daily journal submissions yet.</p>')+'</div>';
 }
 function render(){
  if(!studentId){root.hidden=true;return}
  root.innerHTML='<div class="detail-head"><div><p class="eyebrow">MY LEARNING RECORD</p><h2>Daily Study Journal ✿</h2><p class="muted">Log each study day, or mark Off and explain why.</p><p class="muted">Write down the vocabulary and mistakes you learned. These notes inform your next personal practice set; uploaded scans are not read automatically.</p><a class="outline" href="#/toeic/my-practice">Create My Practice ↗</a></div><button class="outline" id="journalClose">Close ×</button></div>'+overview()+form()+history();
  root.querySelector('#journalClose').onclick=()=>{root.hidden=true};
  root.querySelector('#journalMonth').onchange=ev=>{selectedMonth=ev.target.value;selected=selectedMonth+'-01';render()};
  root.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{selected=b.dataset.day;render()});
  root.querySelectorAll('[name=status]').forEach(r=>r.onchange=()=>toggleStatus());
  root.querySelector('#dailyJournalForm [name=study_date]').onchange=e=>{selected=e.target.value;selectedMonth=selected.slice(0,7);render()};
  root.querySelector('#dailyJournalForm').onsubmit=save;
  root.querySelectorAll('[data-preview-attachment]').forEach(b=>b.onclick=()=>openFile(b.dataset.previewAttachment));
  root.querySelectorAll('[data-delete-attachment]').forEach(b=>b.onclick=()=>removeFile(b.dataset.deleteAttachment));
 }
 function toggleStatus(){
  const isOff=root.querySelector('[name=status]:checked')?.value==='off';
  root.querySelector('#journalOffFields').hidden=!isOff;
  root.querySelector('#journalStudyFields').hidden=isOff;
 }
 async function load(){
  if(!studentId)return;
  const [a,b]=await Promise.all([
    supabase.from('daily_study_entries').select('*').eq('student_id',studentId).order('study_date',{ascending:false}).limit(365),
    supabase.from('daily_study_attachments').select('*').eq('student_id',studentId).order('created_at',{ascending:false}).limit(500)
  ]);
  if(a.error||b.error)throw (a.error||b.error);
  entries=a.data||[];attachments=b.data||[];
 }
 async function open(){if(!studentId){root.hidden=false;root.innerHTML=getProfile()?.role==='teacher'?'<p class="notice">To review uploaded notes, go to Teacher Center → choose a student → View student as admin → Daily Study Journal. A read-only preview of the learner submission form is available in Teacher Center.</p><a class="outline" href="#/toeic/teacher">Open Teacher Center</a>':'<p class="notice">The Daily Study Journal opens after your teacher approves and links your student account.</p>';return}root.hidden=false;root.innerHTML='<p class="notice">Loading journal...</p>';show();try{await load();render()}catch(e){root.innerHTML='<p class="notice">Cannot load journal: '+esc(e.message)+'</p>'}}
 async function save(event){
  event.preventDefault();
  if(busy)return;
  const form=event.currentTarget,f=new FormData(form),status=String(f.get('status')||'studied');
  const text=k=>String(f.get(k)||'').trim();
  const notes=root.querySelector('#journalFiles'),materials=root.querySelector('#journalMaterials');const files=[...(notes.files||[])].map(file=>({file,kind:'handwritten_note'})).concat([...(materials.files||[])].map(file=>({file,kind:'study_material'})));
  const prior=entryFor(selected),existing=prior?rowsFor(prior.id):[];
  if(status==='off'&&text('off_reason').length<3){root.querySelector('#journalStatus').textContent='Please enter an Off reason (at least 3 characters).';return}
  if(status==='off'&&existing.length){root.querySelector('#journalStatus').textContent='Remove all existing attachments before changing a study day to Off.';return}
  if(status==='studied'&&(!text('lesson_content')||!text('learning_result'))){root.querySelector('#journalStatus').textContent='Please fill out lesson content and results.';return}
  if(status==='studied'&&!files.some(x=>x.kind==='handwritten_note')&&!existing.some(x=>x.attachment_kind==='handwritten_note')){root.querySelector('#journalStatus').textContent='Please attach a handwritten note (photo or PDF).';return}
  if(files.length>5||files.length+existing.length>5){root.querySelector('#journalStatus').textContent='Maximum 5 files per day.';return}
  if(files.some(({file})=>!extTypes[file.type]||file.size>10485760||file.size===0)){root.querySelector('#journalStatus').textContent='Only JPG/PNG/WEBP/PDF/DOCX/DOCX up to 10 MB each are accepted.';return}
  if(status==='off'&&files.length){root.querySelector('#journalStatus').textContent='Off days do not accept handwritten notes.';return}
  const numeric=k=>text(k)===''?null:Number(text(k));
  const payload={student_id:studentId,study_date:selected,status,off_reason:status==='off'?text('off_reason'):'',
  objective:status==='studied'?text('objective'):'',plan_minutes:status==='studied'?numeric('plan_minutes'):null,
  actual_minutes:status==='studied'?numeric('actual_minutes'):null,
  completed_work:status==='studied'?text('completed_work'):'',
  lesson_content:status==='studied'?text('lesson_content'):'',
  learning_result:status==='studied'?text('learning_result'):'',
  self_reflection:status==='studied'?text('self_reflection'):'',
  extension_sources:status==='studied'?text('extension_sources'):'',
  extension_check:status==='studied'?text('extension_check'):'',
  note:status==='studied'?text('note'):''};
  busy=true;const b=root.querySelector('#journalSave'),notice=root.querySelector('#journalStatus');b.disabled=true;notice.textContent='Saving entry...';
  let failed=false;
  try{
   let record;
   if(prior){
    const a=await supabase.from('daily_study_entries').update(payload).eq('id',prior.id).eq('student_id',studentId).select('id').single();
    if(a.error)throw a.error;record=a.data;
   }else{
    const a=await supabase.from('daily_study_entries').insert(payload).select('id').single();
    if(a.error)throw a.error;record=a.data;
   }
   const errors=[];
   for(const {file,kind} of files){
     const ext=extTypes[file.type];const path=studentId+'/'+selected+'/'+crypto.randomUUID()+'.'+ext;
     const a=await supabase.storage.from(bucket).upload(path,file,{contentType:file.type,upsert:false});
     if(a.error){errors.push(file.name+': '+a.error.message);continue}
     const db=await supabase.from('daily_study_attachments').insert({entry_id:record.id,student_id:studentId,storage_path:path,display_name:file.name.slice(0,180),file_type:file.type,file_size:file.size,attachment_kind:kind});
     if(db.error){errors.push(file.name+': '+db.error.message);await supabase.storage.from(bucket).remove([path])}
   }
   await load();render();
   root.querySelector('#journalStatus').textContent=errors.length?'Entry saved but file upload failed: '+errors.join('; '):'Daily journal submitted successfully.';
  }catch(e){notice.textContent='Save failed: '+e.message;failed=true}
  finally{busy=false;if(failed&&b)b.disabled=false}
 }
 async function openFile(path){
  const a=await supabase.storage.from(bucket).createSignedUrl(path,60);
  if(a.error){alert('Cannot open note: '+a.error.message);return}
  window.open(a.data.signedUrl,'_blank','noopener,noreferrer');
 }
 async function removeFile(id){
  if(!confirm('Remove this handwritten note permanently?'))return;
  const a=attachments.find(x=>x.id===id);if(!a||a.student_id!==studentId)return;
  const rem=await supabase.storage.from(bucket).remove([a.storage_path]);
  if(rem.error){alert(rem.error.message);return}
  const db=await supabase.from('daily_study_attachments').delete().eq('id',id).eq('student_id',studentId);
  if(db.error){alert('File removed but record deletion failed: '+db.error.message);return}
  await load();render();
 }
 btn.onclick=()=>{location.hash='#/toeic/journal'};
 return {async sync(){studentId=getProfile()?.role==='student'&&getProfile()?.approval_status==='approved'?(getSession()?.user?.id||null):null;btn.hidden=!studentId;if(!studentId){root.hidden=true;entries=[];attachments=[]}},open};
}
