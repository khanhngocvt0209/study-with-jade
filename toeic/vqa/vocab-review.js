'use strict';
(() => {
  const {banks,context} = window.vqaReviewData;
  const labels = {'1':'Lesson 1','2':'Lesson 2','3':'Lesson 3','4':'Lesson 4','5':'Lesson 5','6':'Lesson 6','part-1':'TOEIC Part 1'};
  const names = {quick:'Luyện nhanh',match:'Ghép từ với nghĩa',spell:'Nghe và gõ',context:'Điền cụm từ',missed:'Ôn mục sai'};
  const $ = id => document.getElementById(id);
  const requested = new URL(location.href).searchParams.get('lesson');
  let bank = Object.hasOwn(banks, requested) ? requested : '1';
  let state;
  let round;
  let audio;
  let audioUrl;
  const loading = new Map();
  let request = 0;
  const normal = value => value.trim().toLowerCase().replace(/\s+/gu,' ').replace(/[‘’]/g,"'");
  function random(items) {
    const result = [...items];
    for (let i=result.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [result[i],result[j]]=[result[j],result[i]];
    }
    return result;
  }
  function element(tag,text,className) {
    const node=document.createElement(tag);
    if (text) node.textContent=text;
    if (className) node.className=className;
    return node;
  }
  function button(text,action,primary=false) {
    const node=element('button',text,primary?'primary':'');
    node.type='button';
    node.addEventListener('click',action);
    return node;
  }
  function loadBank() {
    try { state=JSON.parse(localStorage.getItem('vqa-vocab-review-v1:'+bank)) || {}; } catch { state={}; }
    state.missed ||= [];
    round=null;
    stopAudio();
    $('exercise').hidden=true;
    $('lesson-label').textContent='VQA · '+labels[bank];
    $('bank').value=bank;
    $('back').href=bank==='part-1'?'./toeic-part-1#vocab':`./lesson-${bank}${['3','4'].includes(bank)?'#phrases':''}`;
    refreshSummary();
  }
  function save() {
    try { localStorage.setItem('vqa-vocab-review-v1:'+bank,JSON.stringify(state)); }
    catch { /* Practice remains available in this visit. */ }
    refreshSummary();
  }
  function refreshSummary() {
    $('missed').textContent='Ôn mục sai ('+state.missed.length+')';
    $('last-result').textContent=state.last? `Lượt gần nhất · ${names[state.last.mode]} · ${state.last.right}/${state.last.total}`:'Mỗi lượt chấm theo lần trả lời đầu tiên.';
  }
  function loadScript(path) {
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=path; script.onload=resolve; script.onerror=reject;
      document.head.append(script);
    });
  }
  function loadAudioSet() {
    if (bank==='part-1'||bank==='5'||bank==='6') return Promise.resolve();
    if (bank==='4') return window.l4Vocab?Promise.resolve():loadScript('./l4-vocab.js');
    if (bank==='3' ? window.vqaReviewLesson3Ready : window.vqaReviewBaseReady) return Promise.resolve();
    const base=window.vqaReviewBaseReady?Promise.resolve():Promise.all([1,2,3,4].map(i=>loadScript('./vqa-vocab-mp3-'+i+'.js'))).then(()=>{window.vqaReviewBaseReady=true;});
    return bank==='3'?base.then(()=>loadScript('./vqa-lesson3-v20.js')).then(()=>{window.vqaReviewLesson3Ready=true;}):base;
  }
  function stopAudio() {
    request++;
    if (audio) {audio.pause();const dock=audio.closest('.vqa-dock');if(dock)dock.hidden=true;audio=null;}
    if (audioUrl) {URL.revokeObjectURL(audioUrl);audioUrl=null;}
  }
  function playWord(word) {
    stopAudio();
    let url=word.clip;
    if (bank!=='part-1'&&bank!=='5'&&bank!=='6') {
      const clip=bank==='4'?window.l4Vocab?.[word.clip]:window.vqaVocabMp3?.[word.clip];
      if (!clip) { $('feedback').textContent='Chưa tải được âm thanh. Bạn có thể thử lại.';return; }
      const bytes=Uint8Array.from(atob(clip),c=>c.charCodeAt(0));
      audioUrl=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));
      url=audioUrl;
    }
    const id=request;
    audio=new Audio(url);
    VqaPractice.playClip(audio).catch(()=>{if(id===request)$('feedback').textContent='Âm thanh chưa phát được. Bấm Nghe lại để thử lại.';});
  }
  function record(word,kind,correct) {
    round.history.push({correct,word,kind});
    const i=state.missed.findIndex(item=>item.word===word.en&&item.kind===kind);
    if (!correct&&i===-1) state.missed.push({word:word.en,kind});
    if (correct&&i!==-1) state.missed.splice(i,1);
    if (correct) round.right++;
    round.answered++;
    save();
  }
  const byWord = (words,en) => words.find(word=>word.en===en);
  function start(mode) {
    stopAudio();
    const words=banks[bank];
    const definitions=context[bank];
    const items=kind=>random(words).map(word=>({kind,word}));
    const contexts=random(definitions).map(row=>({kind:'context',word:byWord(words,row[0]),row}));
    let queue;
    if (mode==='quick') {
      const pairs=items('match').slice(0,3);
      const used=new Set(pairs.map(item=>item.word.en));
      const applied=contexts.filter(item=>!used.has(item.word.en)).slice(0,4);
      for (const item of applied) used.add(item.word.en);
      queue=[{kind:'pairs',items:pairs},...items('spell').filter(item=>!used.has(item.word.en)).slice(0,3),...applied];
    } else if (mode==='match') queue=[{kind:'pairs',items:items('match').slice(0,10)}];
    else if (mode==='context') queue=contexts.slice(0,10);
    else if (mode==='spell') queue=items('spell').slice(0,10);
    else {
      queue=state.missed.map(({kind,word})=>({kind,word:byWord(words,word),row:definitions.find(row=>row[0]===word)})).filter(item=>item.word&&(item.kind!=='context'||item.row));
    }
    if(mode==='missed' && queue.length){
      const missed=queue.slice(0,10);
      const rest=items('meaning').filter(item=>!missed.some(m=>m.word.en===item.word.en));
      queue=missed.concat(rest.slice(0,10-missed.length));
    }
    round={history:[],mode,queue,index:0,right:0,answered:0,total:queue.reduce((sum,item)=>sum+(item.items?.length||1),0)};
    $('exercise').hidden=false;
    render(true);
    $('exercise').scrollIntoView({block:'start'});
  }
  function next() {
    stopAudio();
    round.index++;
    render(true);
  }
  function render(focus=false) {
    const item=round.queue[round.index];
    VqaPractice.mark($('feedback'),null);
    $('task').replaceChildren();
    $('controls').replaceChildren();
    $('feedback').textContent='';
    $('progress').textContent=round.answered+' / '+round.total+' câu đã làm';
    if (!item) {
      $('round-title').textContent=round.total?`Kết quả: ${round.right}/${round.total}`:'Chưa có mục nào cần ôn';
      if (round.total) {
        const list=element('ol','');
        round.history.forEach(({word,correct,kind})=>{
          const line=element('li',(correct?'Đúng · ':'Cần ôn · ')+word.en+' — '+word.vi);
          if(kind==='context'){
            const q=context[bank].find(row=>row[0]===word.en);
            if(q)line.append(element('p',q[1].replace(/_{2,}/,q[2])));
          }
          VqaPractice.mark(line,correct);
          list.append(line);
        });
        $('task').append(list);
        state.last={mode:round.mode,right:round.right,total:round.total};
        save();
        $('task').append(element('p',state.missed.length?`Còn ${state.missed.length} mục luyện sai để làm lại.`:'Bạn đã xử lý hết các mục sai của bộ từ này.'));
      }
      $('controls').append(button('Luyện lại',()=>start(round.mode),true));
      if (state.missed.length&&round.mode!=='missed') $('controls').append(button('Ôn mục sai',()=>start('missed')));
    } else {
      $('round-title').textContent=item.kind==='pairs'?'Chạm từ, rồi chạm nghĩa':item.kind==='spell'?'Nghe và gõ từ hoặc cụm từ':item.kind==='context'?'Chọn cụm phù hợp':'Chọn nghĩa tiếng Việt';
      if (item.kind==='pairs') renderPairs(item.items);
      else if (item.kind==='spell') renderSpell(item);
      else renderChoices(item);
    }
    if(focus) $('round-title').focus({preventScroll:true});
  }
  function showAnswer(item,correct,message) {
    record(item.word,item.kind,correct);
    $('progress').textContent=round.answered+' / '+round.total+' câu đã làm';
    VqaPractice.mark($('feedback'),correct);
    $('feedback').textContent=message+' '+item.word.en+' — '+item.word.vi+(item.row?' · '+item.row[1].replace(/_{2,}/,item.row[2]):'');
    $('controls').replaceChildren(button('Tiếp tục',next,true));
  }
  function renderChoices(item) {
    const row=item.row;
    const cue=element('p',row?row[1]:item.word.en);
    cue.lang='en';
    $('task').append(cue);
    if (row?.[4]) {
      const photo=element('img');
      photo.src=row[4];photo.alt='Ảnh tình huống để luyện từ vựng';
      $('task').append(photo);
    }
    const correct=row?row[2]:item.word.vi;
    const wrong=row?row[3]:random([...new Set(banks[bank].map(x=>x.vi))].filter(vi=>vi!==correct)).slice(0,3);
    const choices=element('div','','choices');
    for(const option of random([correct,...wrong])) {
      const choice=button(option,()=>{
        for(const b of choices.children)b.disabled=true;
        VqaPractice.mark(choice,option===correct);showAnswer(item,option===correct,option===correct?'Đúng.':'Đáp án: '+correct+'.');
      });
      choice.lang=row?'en':'vi';
      choices.append(choice);
    }
    $('task').append(choices);
  }
  function renderSpell(item) {
    const play=button('🔊 Nghe',()=>{});
    play.disabled=true;
    const form=element('form');
    const label=element('label','Gõ câu trả lời');
    label.htmlFor='spelling';
    const input=element('input');
    Object.assign(input,{id:'spelling',lang:'en',autocomplete:'off',autocapitalize:'none',spellcheck:false,required:true});
    const submit=element('button','Kiểm tra','primary');
    submit.type='submit';
    const skip=button('Xem đáp án',()=>check(false));
    let checked = false;
    const retry=button('Gõ lại',()=>{
      input.disabled=submit.disabled=false;
      input.value='';
      input.focus();
    });
    function check(tryAnswer) {
      const value=normal(input.value);
      const expected=normal(item.word.en);
      const correct=tryAnswer&&value===expected;
      let point=0;
      while(point<value.length&&point<expected.length&&value[point]===expected[point])point++;
      input.disabled=submit.disabled=skip.disabled=true;
      const clue=tryAnswer&&!correct?` Khác từ ký tự thứ ${point+1}.`:'';
      const message=correct?'Đúng chính tả.':'Đáp án: '+item.word.en+'.'+clue;
      if (checked) {VqaPractice.mark($('feedback'),correct);$('feedback').textContent=message+' '+item.word.vi;}
      else showAnswer(item,correct,message);
      checked=true;
      retry.hidden=correct;
      if(!retry.isConnected) $('controls').append(retry);
    }
    form.addEventListener('submit',event=>{event.preventDefault();if(!submit.disabled&&normal(input.value))check(true);});
    form.append(label,input,submit);
    $('task').append(play,form,skip);
    const audioBank=bank;
    function prepareAudio() {
      play.disabled=true;
      play.textContent='Đang tải audio…';
      if(!loading.has(audioBank)){
        loading.set(audioBank,loadAudioSet().catch(error=>{loading.delete(audioBank);throw error;}));
      }
      loading.get(audioBank).then(()=>{
        play.textContent='🔊 Nghe';
        play.disabled=false;
      }).catch(()=>{
        play.textContent='Tải lại audio';
        play.disabled=false;
      });
    }
    play.addEventListener('click',()=>{
      if(loading.has(audioBank))playWord(item.word);
      else prepareAudio();
    });
    prepareAudio();
  }
  function renderPairs(items) {
    const wrap=element('div','','pair-grid');
    const left=element('div','','pair-column');
    const right=element('div','','pair-column');
    const selected=[null,null];
    const done=new Set();
    const attempted=new Set();
    function select(side,item,node) {
      selected[side]?.node.setAttribute('aria-pressed','false');
      selected[side]={item,node};
      node.setAttribute('aria-pressed','true');
      if (!selected[0]||!selected[1])return;
      const [a,b]=selected;
      const correct=a.item===b.item;
      if (!attempted.has(a.item)) {
        record(a.item.word,'match',correct);
        attempted.add(a.item);
      }
      a.node.setAttribute('aria-pressed','false');
      b.node.setAttribute('aria-pressed','false');
      if (correct) {
        a.node.disabled=b.node.disabled=true;
        done.add(a.item);
      }
      [a.node,b.node,$('feedback')].forEach(node=>VqaPractice.mark(node,correct));
      $('feedback').textContent=(correct?'Đúng. ':'Chọn lại. ')+a.item.word.en+' — '+a.item.word.vi;
      $('progress').textContent=round.answered+' / '+round.total+' câu đã làm';
      selected.fill(null);
      if(done.size===items.length)$('controls').append(button('Tiếp tục',next,true));
    }
    for(const side of [0,1]){
      const column=side?right:left;
      column.append(element('p',side?'Tiếng Việt':'English'));
      for(const item of side?random(items):items){
        const b=button(side?item.word.vi:item.word.en,()=>select(side,item,b));
        b.lang=side?'vi':'en';
        b.setAttribute('aria-pressed','false');
        column.append(b);
      }
    }
    wrap.append(left,right);
    $('task').append(wrap);
  }
  for(const [id,label] of Object.entries(labels)){
    const option=element('option',label);
    option.value=id;
    $('bank').append(option);
  }
  $('bank').addEventListener('change',()=>{
    bank=$('bank').value;
    const url=new URL(location.href);
    url.searchParams.set('lesson',bank);
    history.replaceState(null,'',url);
    loadBank();
  });
  for(const btn of document.querySelectorAll('[data-mode]')) btn.addEventListener('click',()=>start(btn.dataset.mode));
  loadBank();
})();
