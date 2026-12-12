import {createAdminInspector} from './student-admin.js';
const safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const day=d=>d?new Date(d+'T12:00:00').toLocaleDateString('en-GB'):'Date not recorded';
export function setupTeacherStudio(supabase,{getSession,getProfile}){
  const root=document.createElement('section');root.id='teacherStudio';root.className='teacher-studio';root.hidden=true;
  const toeic=document.querySelector('#toeic');document.querySelector('.toeic-content').appendChild(root);
  const nav=document.createElement('button');nav.id='teacherBtn';nav.className='outline';nav.textContent='Teacher Center';nav.hidden=true;document.querySelector('#profileBtn').before(nav);
  const feature=document.createElement('button');feature.id='teacherFeature';feature.className='feature';feature.style.background='#d3e5a3';feature.innerHTML='<span class="feature-top">TEACHER ONLY <span>↗</span></span><span class="symbol">✎</span><b>Teacher Center</b>';feature.hidden=true;document.querySelector('#features').append(feature);
  const permit=()=>!!getSession()&&getProfile()?.role==='teacher';
  const inspector=createAdminInspector(supabase,{getSession,isTeacher:permit});
  const assert=()=>{if(!permit())throw Error('Teacher access required')};
  async function read(t,q='*'){assert();const r=await supabase.from(t).select(q);if(r.error)throw r.error;return r.data||[]}
  let roster=[],tests=[],accounts=[],lessons=[],registered=[];
  async function refresh(){assert();const [a,b,c,d]=await Promise.all([read('pending_students'),read('pending_test_records'),read('profiles'),read('lessons')]);roster=a;tests=b;accounts=c.filter(p=>p.role==='student');lessons=d;const r=await supabase.rpc('teacher_registered_accounts');if(r.error)throw r.error;registered=r.data||[];}
  const counts=()=>'<div class="dash-grid"><div class="metric"><small>LEARNER PROFILES</small><strong>'+roster.length+'</strong><p>Teacher-managed profiles</p></div><div class="metric"><small>REGISTERED STUDENTS</small><strong>'+accounts.length+'</strong><p>Accounts eligible for linking</p></div><div class="metric"><small>HISTORICAL TESTS</small><strong>'+tests.length+'</strong><p>Provisional records</p></div></div>';
  const rosterHtml=()=>roster.map(p=>{const t=tests.filter(x=>x.pending_student_id===p.id);const opts=accounts.map(a=>'<option value="'+safe(a.id)+'" '+(p.linked_student_id===a.id?'selected':'')+'>'+safe(a.display_name)+'</option>').join('');return '<article class="record"><div class="statrow"><h4>'+safe(p.display_name)+'</h4><span>Placement: '+(p.baseline_score??'—')+'/990</span><span>'+(p.linked_student_id?'Account issued':p.invitation_email?'Invitation sent':'No student account')+'</span></div><p class="muted">'+safe(p.notes)+'</p><button type="button" class="outline" data-inspect="'+safe(p.id)+'">View student as admin</button><div class="teacher-actions">'+(p.linked_student_id?
 '<p class="notice">Student account: '+safe(p.invitation_email||'linked')+'. The learner can sign in and set a private password.</p>':
 '<form class="teacher-invite-form" data-invite-roster="'+safe(p.id)+'"><label>Student email <input type="email" name="email" value="'+safe(p.invitation_email||'')+'" placeholder="learner@example.com" autocomplete="email" required></label><button class="cta" type="submit">Issue account & send invitation</button></form>')+'</div><details><summary>Historical tests ('+t.length+')</summary>'+t.map(x=>'<div class="record"><strong>'+safe(x.title)+'</strong> · '+x.correct+'/'+x.total+' ('+(100*x.correct/x.total).toFixed(1)+'%)<p class="muted">'+safe(x.source)+'</p></div>').join('')+'<form class="form-inline test-add" data-student="'+safe(p.id)+'"><label>Test title<input name="title" required maxlength="130"></label><label>Correct<input name="correct" type="number" required min="0"></label><label>Total<input name="total" type="number" required min="1"></label><label>Test date<input name="taken_at" type="date"></label><label>Source<input name="source" placeholder="Textbook, test ID" maxlength="200" required></label><button class="cta">Add verified test result</button></form></details></article>'}).join('');
  const accountRosterHtml=()=>'<section class="teacher-account-review"><h3>Registered accounts & approvals</h3><p class="muted">Check student email and identity before approving. Linking transfers historical data and specialist tests only to the correct account.</p>'+ (registered.length?registered.map(a=>{
  const openRoster=roster.filter(x=>!x.linked_student_id);
  const opts=openRoster.map(x=>'<option value="'+safe(x.id)+'">'+safe(x.display_name)+'</option>').join('');
  const status=safe(a.approval_status);
  return '<article class="record"><div class="statrow"><h4>'+safe(a.display_name)+'</h4><span class="status-pill">'+status+'</span></div><p class="muted">'+safe(a.email)+'</p><p class="muted">Joined: '+safe(a.registered_at?.slice(0,10)||'—')+' · '+(a.linked_roster_id?'Linked to verified roster':'Not linked to a student profile')+'</p><div class="teacher-actions">'+(a.linked_roster_id?'<span>Identity linked</span>':'<label>Assign to existing student<select data-assign-account="'+safe(a.id)+'"><option value="">Select verified learner</option>'+opts+'</select></label><button type="button" class="cta" data-approve-account="'+safe(a.id)+'">Verify & link</button>')+'<button type="button" class="outline" data-status-account="'+safe(a.id)+'" data-status-value="'+(a.approval_status==='suspended'?'approved':'suspended')+'">'+(a.approval_status==='suspended'?'Restore access':'Suspend access')+'</button></div></article>';
}).join(''):'<p class="muted">No learner accounts have registered yet.</p>')+'</section>';
  const journalPreviewHtml=()=>'<details class="teacher-student-preview"><summary>Preview learner submission form (read-only)</summary><p class="notice">Student path: TOEIC → Daily Study Journal. Teacher cannot submit on behalf of the learner.</p><div class="journal-form-grid"><label>Study date<input type="date" disabled></label><label>Studied / Off<select disabled><option>Studied</option><option>Off (reason required)</option></select></label><label>Goals<textarea disabled></textarea></label><label>Planned & actual time<input disabled placeholder="60 / 80 minutes"></label><label>Completed work<textarea disabled></textarea></label><label>Learning content<textarea disabled></textarea></label><label>Results and mistakes<textarea disabled></textarea></label><label>Resources & reflections<textarea disabled></textarea></label><label>Upload handwritten notes<input type="file" disabled></label><label>Upload worksheets<input type="file" disabled></label></div></details>';
  const lessonsHtml=()=>lessons.map(x=>'<article class="record"><h4>'+safe(x.title)+'</h4><p>Lesson '+(x.lesson_number??'—')+' · '+safe(x.skill)+' · '+(x.published?'Published':'Draft')+'</p></article>').join('');
  function draw(){
    root.innerHTML='<div class="detail-head"><div><p class="eyebrow">FOR JADE ONLY</p><h2>Teacher Center</h2><a class="cta" href="#/toeic/assignments">Upload test & assign to students ↗</a></div><button class="outline" id="teacherClose">Close ×</button></div>'+counts()+journalPreviewHtml()+
    '<details class="record" id="vqaTeacherPlan" data-vqa-plan="lesson-3"><summary>VQA Lesson 3 · Giáo án 90 phút</summary><p><a href="/toeic/vqa/lesson-3">Open the student lesson ↗</a></p><div data-plan-content aria-live="polite"></div></details>'+
    '<details class="record" data-vqa-plan="lesson-4"><summary>VQA Lesson 4 · Giáo án 90 phút</summary><p><a href="/toeic/vqa/lesson-4">Open the student lesson ↗</a></p><div data-plan-content aria-live="polite"></div></details>'+
    '<div class="teacher-columns"><div><h3>Student roster</h3><p class="muted">Students may sign up themselves, or the teacher can invite them. The teacher reviews registration requests and links each account to its correct learner profile.</p>'+rosterHtml()+
    '<details><summary>+ Add student profile</summary><form id="newStudent" class="form-inline"><label>Student name<input name="display_name" maxlength="120" required></label><label>Placement score (optional)<input name="baseline_score" type="number" min="0" max="990"></label><label class="full">Teacher notes<textarea name="notes" rows="2"></textarea></label><button class="cta">Create learner profile</button></form></details></div><div><h3>Learning content</h3>'+lessonsHtml()+'<details open><summary>+ Create TOEIC lesson</summary><form id="newLesson" class="form-inline"><label>Lesson title<input name="title" maxlength="160" required></label><label>Lesson number<input name="lesson_number" type="number" min="1"></label><label>Skill<input name="skill" placeholder="Grammar / Listening" required></label><label>Lesson date<input name="lesson_date" type="date"></label><label class="full">Overview<textarea name="summary" rows="3"></textarea></label><label class="full"><input type="checkbox" name="published"> Publish to assigned students</label><button class="cta">Save lesson</button></form></details>'+
    '<details><summary>Assign published lesson</summary><form id="assignLesson" class="form-inline"><label>Lesson<select name="lesson_id" required>'+lessons.map(l=>'<option value="'+safe(l.id)+'">'+safe(l.title)+'</option>').join('')+'</select></label><label>Student account<select name="student_id" required>'+accounts.map(a=>'<option value="'+safe(a.id)+'">'+safe(a.display_name)+'</option>').join('')+'</select></label><button class="cta">Assign lesson</button></form></details></div></div><p id="teacherMessage" role="status"></p>';
    for (const planPanel of root.querySelectorAll('[data-vqa-plan]')) {
      const planContent = planPanel.querySelector('[data-plan-content]');
      planPanel.addEventListener('toggle', async () => {
        if (!planPanel.open || planContent.dataset.state || !permit()) return;
        planContent.dataset.state = 'loading';
        planContent.textContent = 'Loading lesson plan…';
        const { data, error } = await supabase.from('vqa_teacher_plans')
          .select('content').eq('slug', planPanel.dataset.vqaPlan).maybeSingle();
        if (!permit() || !planPanel.isConnected) return;
        if (error || !data) {
          delete planContent.dataset.state;
          planContent.textContent = 'Unable to load the lesson plan. Close and reopen this section to retry.';
          return;
        }
        planContent.dataset.state = 'ready';
        planContent.innerHTML = data.content;
      });
    }
    root.querySelector('#teacherClose').onclick=()=>{location.hash='#/toeic'};
    root.querySelectorAll('[data-approve-account]').forEach(button=>button.onclick=async()=>{
      const id=button.dataset.approveAccount,select=root.querySelector('[data-assign-account="'+id+'"]');
      if(!select?.value){root.querySelector('#teacherMessage').textContent='Choose the verified student roster entry first.';return}
      const account=registered.find(x=>x.id===id),learner=roster.find(x=>x.id===select.value);
      if(!confirm('Link '+account?.email+' to '+learner?.display_name+'? This attaches private historical data and cannot be reversed from the website.'))return;
      button.disabled=true;
      const res=await supabase.rpc('teacher_link_registered_account',{p_pending_id:select.value,p_user_id:id});
      if(res.error){root.querySelector('#teacherMessage').textContent=res.error.message;button.disabled=false;return}
      await refresh();draw();root.querySelector('#teacherMessage').textContent='Student verified and linked successfully.';
    });
    root.querySelectorAll('[data-status-account]').forEach(button=>button.onclick=async()=>{
      const next=button.dataset.statusValue,account=registered.find(x=>x.id===button.dataset.statusAccount);
      if(!confirm((next==='suspended'?'Suspend':'Restore')+' access for '+account?.email+'?'))return;
      button.disabled=true;
      const r=await supabase.rpc('teacher_set_account_status',{p_user_id:button.dataset.statusAccount,p_status:next});
      if(r.error){root.querySelector('#teacherMessage').textContent=r.error.message;button.disabled=false;return}
      await refresh();draw();root.querySelector('#teacherMessage').textContent='Account status updated.';
    });

    root.querySelector('#newStudent').onsubmit=async e=>{e.preventDefault();await run(async()=>{const f=new FormData(e.target);const baseline=f.get('baseline_score');const r=await supabase.from('pending_students').insert({display_name:f.get('display_name').trim(),baseline_score:baseline?Number(baseline):null,notes:f.get('notes').trim(),created_by:getSession().user.id});if(r.error)throw r.error;})};
    root.querySelector('#newLesson').onsubmit=async e=>{e.preventDefault();await run(async()=>{const f=new FormData(e.target);const r=await supabase.from('lessons').insert({title:f.get('title').trim(),lesson_number:f.get('lesson_number')?Number(f.get('lesson_number')):null,skill:f.get('skill').trim(),lesson_date:f.get('lesson_date')||null,summary:f.get('summary').trim(),published:f.has('published'),created_by:getSession().user.id});if(r.error)throw r.error;})};
    root.querySelector('#assignLesson').onsubmit=async e=>{e.preventDefault();await run(async()=>{const f=new FormData(e.target);const r=await supabase.from('lesson_assignments').insert({lesson_id:f.get('lesson_id'),student_id:f.get('student_id')});if(r.error)throw r.error;})};
    root.querySelectorAll('.test-add').forEach(form=>form.onsubmit=async e=>{e.preventDefault();await run(async()=>{const f=new FormData(form);if(Number(f.get('correct'))>Number(f.get('total')))throw Error('Correct answers cannot exceed total');const r=await supabase.from('pending_test_records').insert({pending_student_id:form.dataset.student,title:f.get('title').trim(),correct:Number(f.get('correct')),total:Number(f.get('total')),taken_at:f.get('taken_at')||null,source:f.get('source').trim()});if(r.error)throw r.error;const row=roster.find(x=>x.id===form.dataset.student);if(row?.linked_student_id){const sync=await supabase.rpc('sync_pending_student_history',{pending_id:row.id});if(sync.error)throw sync.error}})});
    root.querySelectorAll('.teacher-invite-form').forEach(form=>form.onsubmit=async event=>{
      event.preventDefault();
      if(!permit())return;
      const email=form.elements.email.value.trim().toLowerCase(),pending_id=form.dataset.inviteRoster;
      if(!email||!confirm('Issue a learner account and send an invitation to '+email+'?'))return;
      const button=form.querySelector('button');button.disabled=true;
      const result=await supabase.functions.invoke('jade-invite-student',{body:{pending_id,email}});
      button.disabled=false;
      const message=root.querySelector('#teacherMessage');
      if(result.error||result.data?.error){message.textContent='Invitation failed: '+(result.data?.error||result.error.message);return}
      try{await refresh();draw();root.querySelector('#teacherMessage').textContent='Invitation sent to '+email+'. Student account linked. The learner sets their password privately via the invitation link.'}
      catch(e){message.textContent='Invitation sent, but dashboard refresh failed: '+e.message}
    });
  }
  async function run(action){const out=root.querySelector('#teacherMessage');out.textContent='Saving...';try{assert();await action();await refresh();draw();root.querySelector('#teacherMessage').textContent='Saved successfully.'}catch(e){out.textContent='Unable to save: '+e.message}}
  async function open(){if(!permit())return;root.hidden=false;root.innerHTML='<p class="notice">Loading teacher dashboard...</p>';root.scrollIntoView({behavior:'smooth'});try{await refresh();draw()}catch(e){root.innerHTML='<p class="notice">Unable to load Teacher Center: '+safe(e.message)+'</p>'}}
  nav.onclick=()=>location.hash='#/toeic/teacher';feature.onclick=()=>location.hash='#/toeic/teacher';
  return{sync(){const yes=permit();nav.hidden=!yes;feature.hidden=!yes;if(!yes){root.hidden=true;root.querySelector('#vqaTeacherPlan')?.remove()}},open};
}
