
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={books:'Books & Courses',vocabulary:'Vocabulary by Topic',parts:'Practice by TOEIC Part',grammar:'Grammar Review'};
const icons={books:'▤',vocabulary:'✿',parts:'✧',grammar:'❀'};
export function setupToeicLibrary(db,{getSession,getProfile}){
 const root=document.createElement('section');root.id='toeicLearningLibrary';root.className='library-page';root.hidden=true;document.querySelector('.toeic-content').append(root);
 let modules=[],attempts=[],loaded=false,activeModule=null,currentQuestions=[],words=[],answers={},result=null,busy=false;

 const feature=document.createElement('div');feature.className='library-entry-tiles';feature.innerHTML=[
  ['books','Books & Courses','#f8d5df','▤'],
  ['vocabulary','Vocabulary by Topic','#d3e5a3','✿'],
  ['parts','Practice by TOEIC Part','#b7d9f0','✧'],
  ['grammar','Grammar Review','#fcf8c5','❀']
 ].map(([kind,title,color,symbol])=>'<a class="feature library-feature" href="#/toeic/library/'+kind+'" style="background:'+color+'"><span class="feature-top">TOEIC LIBRARY <span>↗</span></span><span class="symbol">'+symbol+'</span><b>'+title+'</b></a>').join('');
 document.querySelector('#features').prepend(feature);

 const user=()=>getSession()?.user?.id;
 const isTeacher=()=>getProfile()?.role==='teacher';
 const allowed=()=>Boolean(user()&&(isTeacher()||getProfile()?.approval_status==='approved'));
 const link=(...parts)=>'#/toeic/library/'+parts.filter(Boolean).join('/');
 const button=(target,title)=>'<a class="outline library-back" href="'+target+'">← '+title+'</a>';
 const header=(title,overline='TOEIC LEARNING LIBRARY')=>'<div class="library-heading"><p class="eyebrow">'+overline+'</p><h2>'+h(title)+'</h2><p>Independent learning · Small daily practice · Your progress saved.</p></div>';
 function category(){return new URLSearchParams(location.search).get('x')||'books'}
 async function sync(){if(!allowed()){loaded=false;modules=[];attempts=[];return}try{
  const [m,a]=await Promise.all([db.from('toeic_library_modules').select('id,slug,section,book_key,topic,part,title,summary,level,source_title,source_unit,status').order('created_at'),db.from('toeic_library_attempts').select('module_id,correct,total,submitted_at').order('submitted_at',{ascending:false}).limit(500)]);
  if(m.error)throw m.error;if(a.error)throw a.error;
  modules=m.data||[];attempts=a.data||[];loaded=true;
 }catch(e){console.error('Library load:',e);loaded=false;throw e}}
 const progress=id=>{const a=attempts.filter(x=>x.module_id===id);return a.length?'<span class="library-progress">Best '+Math.max(...a.map(x=>Math.round(100*x.correct/x.total)))+'% · '+a.length+' attempt'+(a.length!==1?'s':'')+'</span>':'<span class="library-progress">Not started</span>'};
 function bookLabel(book){return {barrons:"Barron's 600 Essential Words",tactics:'Tactics for TOEIC',collins:'Collins Skills for TOEIC'}[book]||book||'General TOEIC'}
 function modulesHtml(list){
  return '<div class="library-module-grid">'+list.map(x=>'<a class="library-module" href="'+link('lesson',x.slug)+'"><p class="library-category">'+h(x.source_unit||x.topic||'MINI PRACTICE')+(x.part?' · Part '+x.part:'')+'</p><h3>'+h(x.title)+'</h3><p>'+h(x.summary)+'</p><div class="library-module-footer">'+progress(x.id)+'<span aria-hidden="true">↗</span></div></a>').join('')+'</div>';
 }
 function categories(){
  return header('A little practice, every day.')+
   '<div class="library-main-categories">'+Object.entries(labels).map(([key,title],i)=>'<a class="library-category-tile" style="--tile-bg:'+['#f8d5df','#d3e5a3','#b7d9f0','#fcf8c5'][i]+'" href="'+link(key)+'"><span>0'+(i+1)+' · EXPLORE <b>↗</b></span><strong>'+icons[key]+'</strong><h3>'+title+'</h3><p>'+[ 'Exercises organized by source textbook.','Business vocabulary organized by topic.','Part 1 through Part 7 practice.','Word forms, verb patterns and agreement.'][i]+'</p></a>').join('')+'</div>'+
  '<div class="library-intro"><h3>Practice journal</h3><p>Every completed mini-quiz adds an attempt to your personal progress. TOEIC weekly reviews assigned specifically to My remain in a separate private area.</p></div>';
 }
 function collection(section,book,part){
  let rows=modules.filter(m=>m.section===section&&(section==='books'&&book?m.book_key===book:true)&&(section==='parts'&&part?Number(m.part)===Number(part):true));
  const base=link(section);
  let nav='';
  if(section==='books'){
   const kinds=['barrons','tactics','collins'];
   nav='<div class="library-filter-row">'+kinds.map(k=>'<a class="library-filter '+(k===book?'selected':'')+'" href="'+link('books',k)+'">'+h(bookLabel(k))+'</a>').join('')+'</div>';
  }
  if(section==='parts'){
   nav='<div class="library-filter-row">'+Array.from({length:7},(_,i)=>'<a class="library-filter '+(String(i+1)===String(part)?'selected':'')+'" href="'+link('parts',i+1)+'">Part '+(i+1)+'</a>').join('')+'</div>';
  }
  const specific=(section==='books'&&book?bookLabel(book):section==='parts'&&part?'TOEIC Part '+part:labels[section]||'Learning');
  return button(book||part?base:link(),'Back to '+(book||part?'category':'library'))+
   header(specific)+nav+(rows.length?modulesHtml(rows):'<p class="notice">No published exercises in this category yet. New material will be added without blocking the other books.</p>');
 }
 function wordCards(){
  if(!words.length)return '';
  return '<section class="vocabulary-study"><h3>Study the vocabulary</h3><p>Read the English word, recall the meaning, then expand each card to check.</p><div class="vocabulary-flashcards">'+words.map(w=>'<details class="vocabulary-flashcard"><summary><b>'+h(w.term)+'</b><small>'+h(w.part_of_speech)+'</small><span>Reveal meaning ↗</span></summary><div><strong>'+h(w.meaning_vi)+'</strong><p><em>'+h(w.example)+'</em></p></div></details>').join('')+'</div></section>';
 }
 function modulePage(module,questions){
  const breadcrumbs='<div class="library-breadcrumbs">'+button(link(module.section),labels[module.section])+'</div>';
  const count=questions.length;
  return breadcrumbs+header(module.title,'TOEIC / '+h(module.source_unit||module.topic||'PRACTICE'))+
  '<div class="library-lesson-meta"><span>'+h(module.source_title)+'</span><span>'+count+' questions</span><span>'+h(module.level)+'</span></div>'+
  '<p class="library-lesson-summary">'+h(module.summary)+'</p>'+wordCards()+
  (count?'<form id="toeicMiniQuiz" class="library-quiz">'+questions.map((q,i)=>'<fieldset class="library-question"><legend><span>Q'+(i+1)+'</span> '+h(q.prompt)+'</legend><div class="library-choices">'+q.choices.map((opt,j)=>'<label><input type="radio" name="'+h(q.id)+'" value="'+j+'" '+(answers[q.id]===j?'checked':'')+'><span>'+String.fromCharCode(65+j)+'. '+h(opt)+'</span></label>').join('')+'</div></fieldset>').join('')+
  '<button type="submit" class="cta">'+(isTeacher()?'Teacher preview (no submission)':'Submit & review answers')+'</button></form>':'<p class="notice">This lesson is being prepared.</p>')+
  (result?resultHtml(result,questions):'')+'<p id="libraryStatus" role="status"></p>';
 }
 function resultHtml(r,questions){
  return '<section class="library-results"><h3>Practice result: '+r.correct+' / '+r.total+'</h3><p>Each item includes a short explanation. Your attempt has been saved to your own profile.</p>'+r.results.map((item,i)=>{const q=questions.find(x=>x.id===item.id);return '<div class="library-result-row"><strong>Question '+(i+1)+' · '+(Number(item.selected)===item.correct?'Correct':'Review')+'</strong><p>'+h(q?.prompt||'')+'</p><p>Your choice: '+(item.selected===null?'Not answered':h(q?.choices?.[Number(item.selected)]||'—'))+'</p><p>Correct answer: '+h(q?.choices?.[item.correct]||'—')+'</p><p class="muted">'+h(item.explanation)+'</p></div>'}).join('')+'</section>';
 }
 async function openLesson(slug){
  const module=modules.find(x=>x.slug===slug);
  if(!module){root.innerHTML=header('Lesson unavailable')+'<p class="notice">This lesson has not been published.</p>';return}
  activeModule=module;answers={};result=null;busy=false;words=[];
  root.innerHTML=button(link(module.section),'Back to '+labels[module.section])+'<p class="notice">Loading questions...</p>';
  const q=await db.rpc('toeic_get_practice_questions',{p_module:module.id});
  if(q.error)throw q.error;
  currentQuestions=q.data||[];
  if(module.section==='vocabulary'){const w=await db.from('toeic_topic_words').select('term,part_of_speech,meaning_vi,example,sort_order').eq('module_id',module.id).order('sort_order');if(w.error)throw w.error;words=w.data||[]}
  drawLesson();
 }
 function drawLesson(){
  root.innerHTML=modulePage(activeModule,currentQuestions);
  const form=root.querySelector('#toeicMiniQuiz');
  form?.addEventListener('change',e=>{if(e.target.matches('input[type=radio]'))answers[e.target.name]=Number(e.target.value)});
  form?.addEventListener('submit',submit);
 }
 async function submit(e){
  e.preventDefault();
  if(busy||isTeacher())return;
  if(Object.keys(answers).length!==currentQuestions.length){root.querySelector('#libraryStatus').textContent='Please answer every question before submitting.';return}
  busy=true;const b=e.currentTarget.querySelector('button[type=submit]');b.disabled=true;
  try{const r=await db.rpc('toeic_submit_practice',{p_module:activeModule.id,p_answers:answers});if(r.error)throw r.error;result=r.data;attempts.unshift({module_id:activeModule.id,correct:result.correct,total:result.total,submitted_at:new Date().toISOString()});drawLesson();root.querySelector('.library-results')?.scrollIntoView({behavior:'smooth'})}catch(err){root.querySelector('#libraryStatus').textContent='Could not submit: '+err.message;b.disabled=false}finally{busy=false}
 }
 async function open(path){
  root.hidden=false;activeModule=null;currentQuestions=[];words=[];result=null;
  if(!allowed()){root.innerHTML=header('TOEIC Learning Library')+'<p class="notice">Sign in with your teacher-approved student account to access the shared practice library.</p>';return}
  root.innerHTML=header('TOEIC Learning Library')+'<p class="notice">Loading your practice library...</p>';
  try{
   if(!loaded)await sync();
   const parts=path||[];
   if(!parts.length){root.innerHTML=categories();return}
   if(parts[0]==='lesson'){await openLesson(parts[1]);return}
   if(!Object.keys(labels).includes(parts[0])){root.innerHTML=categories();return}
   root.innerHTML=collection(parts[0],parts[1],parts[0]==='parts'?parts[1]:null);
   // Part overview is unfiltered unless a part number is chosen.
  }catch(e){root.innerHTML=header('Learning Library')+'<p class="notice">Unable to open lessons: '+h(e.message)+'</p>'}
 }
 return {open,sync,hide(){root.hidden=true},invalidate(){loaded=false}};
}
