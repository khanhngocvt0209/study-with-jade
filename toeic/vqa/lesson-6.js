'use strict';

(() => {
  const data = window.vqaLesson6;
  const key = 'vqa-lesson-6-speaking-v1';
  const $ = id => document.getElementById(id);
  const audioDir = './lesson-6-audio/';
  const playerMarkup = (file, label) => '<audio controls preload="none" src="' + audioDir + file +
    '.mp3" aria-label="' + escape(label) + '"></audio>';
  const escapes = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'};
  function escape(value) {
    return String(value).replace(/[&<>"']/g, ch => escapes[ch]);
  }

  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(key)) || {};
  } catch {}
  saved.quizzes ||= {};
  saved.notes ||= {};

  function storeProgress() {
    try {
      localStorage.setItem(key, JSON.stringify(saved));
    } catch {}
  }

  const links = [...document.querySelectorAll('.l5-tabs a')];
  const stages = [...document.querySelectorAll('[data-l5-stage]')];
  function activate(target) {
    document.querySelectorAll('audio').forEach(a=>a.pause());
    const active = stages.find(stage => '#' + stage.id === target) || stages[0];
    stages.forEach(stage => { stage.hidden = stage !== active; });
    links.forEach(link => {
      if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  links.forEach(link => link.addEventListener('click', () => activate(link.hash)));
  window.addEventListener('hashchange', () => activate(location.hash));
  activate(location.hash);

  const speakerIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M3 9h4l5-4v14l-5-4H3zM15.5 9a5 5 0 0 1 0 6M18.2 6.2a8.4 8.4 0 0 1 0 11.6"/></svg>';
  $('l5-vocab').innerHTML = data.vocab.map(([term, meaning, example, core], index) => (
    '<li><span class="l5-num">' + (index + 1) + '.</span><div>' +
    (core ? '<strong lang="en">' + escape(term) + '</strong>' : '<span lang="en">' + escape(term) + '</span>') +
    '<span class="l5-vi">' + escape(meaning) + '</span><span class="l5-example" lang="en">' +
    escape(example) + '</span></div><button class="l5-icon" type="button" data-vocab-index="' + index +
    '" aria-pressed="false" aria-label="Nghe ' + escape(term) + '">' + speakerIcon + '</button></li>'
  )).join('');

  const vocabPlayer = $('vocab-player');
  let vocabButton;
  $('l5-vocab').addEventListener('click', async event => {
    const button = event.target.closest('button[data-vocab-index]');
    if (!button) return;
    if (button === vocabButton && !vocabPlayer.paused) {
      vocabPlayer.pause();
      return;
    }
    if (vocabButton) vocabButton.setAttribute('aria-pressed', 'false');
    vocabButton = button;
    $('vocab-status').textContent = '';
    const name = String(Number(button.dataset.vocabIndex) + 1).padStart(2, '0');
    vocabPlayer.src = audioDir + 'vocab-' + name + '.mp3';
    
    try {
      await VqaPractice.playClip(vocabPlayer);
      if (button === vocabButton && !vocabPlayer.paused) button.setAttribute('aria-pressed', 'true');
    } catch (error) {
      if (button === vocabButton && error.name !== 'AbortError') {
        $('vocab-status').textContent = 'Chưa phát được âm thanh. Bấm biểu tượng loa để thử lại.';
      }
    }
  });
  for (const name of ['pause', 'ended']) {
    vocabPlayer.addEventListener(name, () => {
      if (vocabButton) vocabButton.setAttribute('aria-pressed', 'false');
    });
  }
  $('mail1').textContent=data.letters[0];
  $('mail2').textContent=data.letters[1];
  $('shadow').innerHTML=data.call.map(([who,line],i)=>
    '<div><p lang="en"><b>C0'+(i+1)+' · '+escape(who)+'</b> '+escape(line)+'</p>'+
    playerMarkup('C0'+(i+1),'Câu '+(i+1)+' · '+who)+'</div>').join('');
  document.querySelectorAll('[data-note]').forEach(input=>{
    const name=input.dataset.note;
    input.value=saved.notes[name]||'';
    input.addEventListener('input',()=>{saved.notes[name]=input.value;storeProgress()});
  });
  const homework=['hw','g2','B','r2'];
  function updateHome(){
    let finished=0,total=0;
    for(const id of homework){
      const score=saved.quizzes[id]?.score;
      if(Number.isInteger(score)){
        total+=score;
        finished++;
        $('score-'+id).textContent=score+'/10';
      } else $('score-'+id).textContent='— /10';
    }
    $('overall').textContent='Đã chấm '+finished+'/4 bài'+(finished?' · '+total+'/'+(10*finished)+' câu đúng':'');
  }
  function normal(s){
    return s.toLowerCase().trim().replace(/\s+/g,' ').replace(/[.!?]+$/,'');
  }
  function buildQuiz(id,questions){
    const form=$(id);
    const isListening=id==='A'||id==='B';
    const isText=id==='hw';
    const rows=questions.map(([question,...body],i)=>{
      const name=id+'-'+i;
      const prompt=isListening?id+String(i+1).padStart(2,'0'):(i+1)+'. '+escape(question);
      const options=body.slice(0,-2);
      return '<fieldset><legend lang="en">'+prompt+'</legend>'+
        (isListening?playerMarkup(prompt,'Câu nghe '+prompt):'')+
        (isText?'<input type="text" name="'+name+'" aria-label="Đáp án câu '+(i+1)+'" required maxlength="90" autocomplete="off" spellcheck="false">':
        '<div class="l5-options">'+options.map((s,j)=>'<label><input required type="radio" name="'+name+'" value="'+'ABCD'[j]+'"><span lang="en">'+'ABCD'[j]+(isListening?'':'. '+escape(s))+'</span></label>').join('')+'</div>')+
        '<p class="l5-feedback"></p></fieldset>';
    });
    form.innerHTML='<div class="questions">'+rows.join('')+'</div><div class="l5-actions"><button type="submit" class="l5-button primary">Chấm điểm</button>'+
      '<button type="button" class="l5-button" data-clear>Làm lại</button><output class="l5-score" aria-live="polite"></output></div>';
    const fields=[...form.querySelectorAll('fieldset')];
    const output=form.querySelector('output');
    const entries=fields.map((_,i)=>form.elements.namedItem(id+'-'+i));
    const values=()=>entries.map(el=>el.value);
    function clearFeedback(){
      output.textContent='';
      fields.forEach(row=>{
        VqaPractice.mark(row,null);
        row.querySelector('.l5-feedback').textContent='';
        row.querySelectorAll('.is-key').forEach(label=>label.classList.remove('is-key'));
      });
    }
    function show(answers){
      let points=0;
      fields.forEach((row,i)=>{
        const q=questions[i],answer=q.at(-2),why=q.at(-1);
        const ok=normal(answers[i])===normal(answer);
        VqaPractice.mark(row,ok);
        points+=Number(ok);
        const options=q.slice(1,-2);
        const letter='ABCD'.indexOf(answer);
        if(!isText)row.querySelectorAll('label')[letter].classList.add('is-key');
        const msg=(ok?'Đúng · ':'Sai · Đáp án ')+(isText?answer:answer+'. '+options[letter]);
        const script=isListening?'\n\nTranscript · '+q[0]+'\n'+options.map((s,j)=>'ABC'[j]+'. '+s).join('\n'):'';
        row.querySelector('.l5-feedback').textContent=msg+'\n'+why+script;
      });
      output.textContent=points+'/'+fields.length+' câu đúng · Xem giải thích dưới từng câu.';
      saved.quizzes[id]={answers,score:points};
      updateHome();
    }
    const previous=saved.quizzes[id];
    if(previous?.answers?.length===fields.length){
      entries.forEach((entry,i)=>{entry.value=previous.answers[i]||''});
      if(Number.isInteger(previous.score)&&values().every(v=>v.trim()))show(values());
    }
    form.addEventListener('input',event=>{
      if(!event.target.matches('input'))return;
      if(Number.isInteger(saved.quizzes[id]?.score))clearFeedback();
      saved.quizzes[id]={answers:values()};storeProgress();updateHome();
    });
    form.addEventListener('submit',event=>{
      event.preventDefault();
      const answers=values();
      const missing=answers.findIndex(a=>!normal(a));
      if(missing!==-1){output.textContent='Hoàn thành câu '+(missing+1)+' trước khi chấm.';fields[missing].querySelector('input').focus();return;}
      show(answers);storeProgress();
    });
    form.querySelector('[data-clear]').addEventListener('click',()=>{
      fields.forEach(f=>f.querySelectorAll('input').forEach(el=>{if(isText)el.value='';else el.checked=false;}));
      clearFeedback();delete saved.quizzes[id];storeProgress();updateHome();
      fields[0].scrollIntoView({block:'center'});
    });
  }
  Object.entries(data.sets).forEach(([id,qs])=>buildQuiz(id,qs));
  updateHome();
  document.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{
    if(!d.open)d.querySelectorAll('audio').forEach(a=>a.pause());
  }));
  const recordStart = $('record-start');
  const recordStop = $('record-stop');
  const recording = $('record-audio');
  const download = $('record-download');
  const status = $('record-status');
  const recordingKey = 'po-612';
  let recordingBlobUrl;
  let capture;
  let databasePromise;

  function database() {
    if (!databasePromise) {
      databasePromise = new Promise((resolve, reject) => {
        const request = indexedDB.open('vqa-lesson6-recordings', 1);
        request.onupgradeneeded = () => request.result.createObjectStore('speaking');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
        request.onblocked = () => reject(new Error('Recording storage unavailable'));
      });
    }
    return databasePromise;
  }

  function displayRecording(blob) {
    if (recordingBlobUrl) URL.revokeObjectURL(recordingBlobUrl);
    recordingBlobUrl = URL.createObjectURL(blob);
    recording.src = recordingBlobUrl;
    recording.hidden = false;
    download.href = recordingBlobUrl;
    download.download = 'VQA_Lesson_6_PO-612.' + (blob.type.includes('mp4') ? 'm4a' :
      blob.type.includes('ogg') ? 'ogg' : 'webm');
    download.hidden = false;
  }

  async function restoreRecording() {
    try {
      const db = await database();
      const request = db.transaction('speaking').objectStore('speaking').get(recordingKey);
      request.onsuccess = () => {
        if (request.result instanceof Blob && !capture && !recordingBlobUrl) {
          displayRecording(request.result);
          status.textContent = 'Bản thu đã lưu trên trình duyệt này.';
        }
      };
    } catch {}
  }

  async function saveRecording(blob) {
    const db = await database();
    await new Promise((resolve, reject) => {
      const transaction = db.transaction('speaking', 'readwrite');
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
      transaction.objectStore('speaking').put(blob, recordingKey);
    });
  }

  recordStart.addEventListener('click', async () => {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      status.textContent = 'Trình duyệt này chưa hỗ trợ thu âm trên trang. Bạn vẫn có thể thu bằng ứng dụng ghi âm trên máy.';
      return;
    }
    recordStart.disabled = true;
    status.textContent = 'Đang mở micrô…';
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({audio: true});
      const preferred = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(type =>
        MediaRecorder.isTypeSupported(type)
      );
      const recorder = preferred ? new MediaRecorder(stream, {mimeType: preferred}) : new MediaRecorder(stream);
      const chunks = [];
      const stopTracks = () => stream.getTracks().forEach(track => track.stop());
      recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      recorder.onerror = () => { status.textContent = 'Bản thu bị gián đoạn. Hãy thu lại.'; };
      recorder.onstop = async () => {
        stopTracks();
        capture = undefined;
        recordStop.disabled = true;
        try {
          const blob = new Blob(chunks, {type: recorder.mimeType || chunks[0]?.type || 'audio/webm'});
          if (!blob.size) {
            status.textContent = 'Chưa thu được tiếng. Hãy thử lại.';
            return;
          }
          displayRecording(blob);
          await saveRecording(blob);
          status.textContent = 'Bản thu đã lưu trên trình duyệt này. Bạn có thể nghe lại hoặc tải xuống.';
        } catch {
          status.textContent = 'Có thể nghe bản thu tại đây. Hãy tải xuống để giữ bản thu.';
        } finally {
          recordStart.disabled = false;
        }
      };
      capture = recorder;
      recorder.start();
      document.querySelectorAll('audio').forEach(audio => audio.pause());
      status.textContent = 'Đang thu âm…';
      recordStop.disabled = false;
    } catch {
      stream?.getTracks().forEach(track => track.stop());
      capture = undefined;
      status.textContent = 'Chưa mở được micrô. Hãy kiểm tra quyền micrô và thử lại.';
      recordStart.disabled = false;
    }
  });
  recordStop.addEventListener('click', () => {
    if (capture?.state === 'recording') {
      recordStop.disabled = true;
      status.textContent = 'Đang lưu bản thu…';
      capture.stop();
    }
  });
  restoreRecording();
})();
