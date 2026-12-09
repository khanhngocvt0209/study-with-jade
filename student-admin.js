
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const d = v => v ? new Date(v).toLocaleDateString('en-GB') : 'Not dated';
export function createAdminInspector(supabase, {getSession, isTeacher, refreshTeacher}) {
  let host = null;
  let current = null;
  function ensureHost() {
    if (host?.isConnected) return host;
    const parent = document.querySelector('#teacherStudio');
    if (!parent) return null;
    host = document.createElement('section');
    host.id = 'studentInspector';
    host.className = 'detail';
    host.hidden = true;
    parent.appendChild(host);
    return host;
  }
  async function read(table, studentId, column = 'student_id') {
    if (!studentId) return [];
    const orderColumn = table === 'study_logs' ? 'logged_at' : table === 'weekly_exam_attempts' ? 'submitted_at' : table === 'pending_test_records' ? 'created_at' : 'created_at';
    const q = await supabase.from(table).select('*').eq(column, studentId).order(orderColumn, {ascending:false}).limit(300);
    if (q.error) throw q.error;
    return q.data ?? [];
  }
  const heading = (title, count) => '<h3>' + h(title) + ' <small>(' + count + ')</small></h3>';
  const block = (items, fn) => items.length ? items.map(fn).join('') : '<p class="muted">No records available.</p>';
  async function open(pendingId) {
    if (!isTeacher() || !getSession()) return;
    current = pendingId;
    ensureHost();
    host.hidden = false;
    host.innerHTML = '<p class="notice">Loading private learner view...</p>';
    host.scrollIntoView({behavior:'smooth',block:'start'});
    try {
      const r = await supabase.from('pending_students').select('*').eq('id',pendingId).single();
      if (r.error) throw r.error;
      const p = r.data;
      const student = p.linked_student_id;
      const [pending, tests, mistakes, logs, reports, materials, assignments, weekly, weeklyAttempts] = await Promise.all([
        read('pending_test_records',pendingId,'pending_student_id'),
        read('test_records',student),
        read('mistake_records',student),
        read('study_logs',student),
        read('learning_reports',student),
        read('private_learning_assets',pendingId,'pending_student_id'),
        student ? supabase.from('lesson_assignments').select('lesson_id,lessons(title,lesson_number)').eq('student_id',student).then(x=>{if(x.error)throw x.error;return x.data??[]}) : Promise.resolve([]),
        read('weekly_exams',pendingId,'pending_student_id'),
        read('weekly_exam_attempts',student)
      ]);
      if (current !== pendingId) return;
      const totals = pending.map(x=> x.total>0 ? x.correct/x.total*100 : null).filter(x=>x!==null);
      const avg = totals.length ? (totals.reduce((a,b)=>a+b,0)/totals.length).toFixed(1)+'%' : '—';
      const uniqueBySource = new Set(tests.map(x=>x.source_pending_test_id).filter(Boolean));
      const realTests = tests.filter(x=>!x.source_pending_test_id);
      host.innerHTML =
        '<div class="detail-head"><div><p class="eyebrow">ADMIN READ-ONLY STUDENT VIEW</p><h2>'+h(p.display_name)+'</h2></div><button id="inspectorClose" class="outline">Close ×</button></div>'+
        '<p class="notice">You are viewing student records as an administrator, not signing in as the learner. No learner password or session is accessible. This area is never shown to other students.</p>'+
        '<div class="dash-grid"><div class="metric"><small>PLACEMENT</small><strong>'+h(p.baseline_score??'—')+'</strong><p>/990</p></div>'+
        '<div class="metric"><small>TEST HISTORY</small><strong>'+(pending.length+realTests.length)+'</strong><p>'+h(avg)+' historical average (different formats; not TOEIC score)</p></div>'+
        '<div class="metric"><small>ACCOUNT STATUS</small><strong style="font-size:2rem">'+(student?'Linked':'Pending')+'</strong><p>'+(student?'Student-owned history is visible.':'Learner must register before assigned content can be accessed.')+'</p></div></div>'+
        '<div class="teacher-columns"><section>'+heading('Legacy test archive',pending.length)+
        block(pending,x=>'<article class="record"><strong>'+h(x.title)+'</strong> · '+x.correct+'/'+x.total+' ('+(100*x.correct/x.total).toFixed(1)+'%)<p class="muted">'+h(x.source)+' · '+d(x.taken_at)+'</p>'+(uniqueBySource.has(x.id)?'<small>Synced to linked learner</small>':'<small>Pending learner sync</small>')+'</article>')+
        heading('Live test results',realTests.length+weeklyAttempts.length)+block(realTests,x=>'<article class="record"><strong>'+h(x.title)+'</strong> · '+x.correct+'/'+x.total+'</article>')+block(weeklyAttempts,x=>'<article class="record"><strong>Weekly TOEIC Review</strong> · '+x.correct+'/'+x.total+' ('+(100*x.correct/x.total).toFixed(1)+'%) · '+d(x.submitted_at)+'</article>')+
        heading('Error patterns',mistakes.length)+block(mistakes,x=>'<article class="record"><b>'+h(x.category)+'</b><p>'+h(x.question)+'</p><small>'+h(x.explanation)+'</small></article>')+
        heading('Study logs',logs.length)+block(logs,x=>'<article class="record"><strong>'+h(x.activity)+'</strong> · '+x.minutes+' min <small>'+d(x.logged_at)+'</small></article>')+'</section>'+
        '<section>'+heading('Assigned lessons',assignments.length)+block(assignments,x=>'<article class="record">'+h(x.lessons?.title||'Lesson')+'</article>')+
        heading('Teacher reports',reports.length)+block(reports,x=>'<article class="record"><strong>'+h(x.title)+'</strong><p>'+h(x.body)+'</p></article>')+
        heading('My personalised weekly tests',weekly.length)+block(weekly,x=>'<article class="record"><strong>'+h(x.title)+'</strong><p>'+h(x.status==='published'?'Published exclusively to learner':'Teacher draft')+'</p><button class="outline" type="button" data-weekly-preview="'+h(x.id)+'">Preview 42-question test</button> '+(student&&x.status==='draft'?'<button type="button" class="cta" data-weekly-publish="'+h(x.id)+'">Publish only for this learner</button>':'')+'</article>')+
        heading('Private TOEIC material',materials.length)+
        block(materials,x=>'<article class="record"><strong>'+h(x.title)+'</strong><p>'+h(x.content_type)+' · '+h(x.source_status)+' · '+(x.published?'Published to one learner':'Teacher draft')+'</p><small>'+h(x.source_name)+'</small></article>')+
        '<details><summary>Add private learning material for this learner only</summary><form id="privateMaterialForm" class="form-inline"><label>Title<input name="title" required maxlength="180"></label><label>Material type<select name="type"><option value="review">Review</option><option value="lesson">Lesson</option><option value="exercise">Exercise</option><option value="test">Test</option><option value="vocabulary">Vocabulary</option><option value="transcript">Transcript</option><option value="report">Report</option></select></label><label class="full">Source reference<input name="source" required placeholder="Exact test/lesson name and date"></label><label class="full">Content from verified source<textarea name="text" rows="6" required placeholder="Paste source text, questions or transcript here"></textarea></label><label class="full"><input type="checkbox" name="verified"> I checked this text against the original source</label><label class="full"><input type="checkbox" name="publish" '+(!student?'disabled':'')+'> Publish exclusively to linked learner</label><button class="cta">Save private material</button></form><p id="materialStatus" role="status"></p></details>'+
        '</section></div>';
      host.querySelector('#inspectorClose').onclick=()=>{host.hidden=true;current=null};
      host.querySelectorAll('[data-weekly-preview]').forEach(btn=>btn.onclick=()=>document.dispatchEvent(new CustomEvent('jade:openWeekly',{detail:{examId:btn.dataset.weeklyPreview}})));
      host.querySelectorAll('[data-weekly-publish]').forEach(btn=>btn.onclick=async()=>{
        if(!student || !isTeacher())return;
        if(!confirm('Publish this TOEIC assessment exclusively to '+p.display_name+'?'))return;
        btn.disabled=true;
        const response=await supabase.from('weekly_exams').update({status:'published',student_id:student}).eq('id',btn.dataset.weeklyPublish).eq('pending_student_id',pendingId).select('id');
        if(response.error||!response.data?.length){alert('Unable to publish: '+(response.error?.message||'No record changed'));btn.disabled=false;return}
        await open(pendingId);
      });
      host.querySelector('#privateMaterialForm').addEventListener('submit',async e=>{
        e.preventDefault();
        const f = new FormData(e.target), status=host.querySelector('#materialStatus');
        const verified=f.has('verified'),publish=f.has('publish');
        if(publish && (!student||!verified)){status.textContent='You can publish only after verifying the original and linking the student account.';return}
        const btn=e.target.querySelector('button');btn.disabled=true;status.textContent='Saving...';
        const {error}=await supabase.from('private_learning_assets').insert({
          pending_student_id:pendingId,student_id:student,title:String(f.get('title')).trim(),
          content_type:f.get('type'),content:{text:String(f.get('text'))},
          source_name:String(f.get('source')).trim(),
          source_status:verified?'verified':'awaiting_original',
          published:publish,created_by:getSession().user.id
        });
        btn.disabled=false;
        if(error)status.textContent=error.message;
        else await open(pendingId);
      });
    } catch(e) { host.innerHTML='<p class="notice">Unable to open student view: '+h(e.message)+'</p>'; }
  }
  function bind() {
    const parent=document.querySelector('#teacherStudio');
    if(!parent || parent.dataset.inspectorBound==='yes')return;
    parent.dataset.inspectorBound='yes';
    parent.addEventListener('click',event=>{
      const b=event.target.closest('[data-inspect]');
      if(b && isTeacher())open(b.dataset.inspect);
    });
  }
  bind();
  return {open,bind};
}
