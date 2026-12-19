'use strict';

(() => {
  const data = window.vqaLesson5;
  const key = 'vqa-lesson-5-speaking-v1';
  const $ = id => document.getElementById(id);
  const audioDir = './lesson-5-audio/';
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
  const speed = $('audio-speed');
  if ([...speed.options].some(option => option.value === saved.speed)) speed.value = saved.speed;
  function applySpeed(audio) {
    if (audio.id === 'record-audio') return;
    const rate = Number(speed.value);
    audio.defaultPlaybackRate = rate;
    audio.playbackRate = rate;
  }
  speed.addEventListener('change', () => {
    saved.speed = speed.value;
    document.querySelectorAll('.vqa-l5 audio').forEach(applySpeed);
    storeProgress();
  });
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
    applySpeed(vocabPlayer);
    try {
      await vocabPlayer.play();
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
  document.addEventListener('play', event => {
    if (!(event.target instanceof HTMLAudioElement)) return;
    document.querySelectorAll('.vqa-l5 audio').forEach(audio => {
      if (audio !== event.target && !audio.paused) audio.pause();
    });
  }, true);
  document.addEventListener('loadedmetadata', event => {
    if (event.target instanceof HTMLAudioElement) applySpeed(event.target);
  }, true);

  $('model-note').textContent = data.note;
  $('model-dialogue').innerHTML = data.dialogue.map(([who, line]) =>
    '<p><b>' + escape(who) + '</b> · ' + escape(line) + '</p>'
  ).join('');
  $('shadow-lines').innerHTML = data.shadow.map((line, index) =>
    '<div><p lang="en">' + escape(line) + '</p>' +
    playerMarkup('shadow-' + (index + 1), 'Shadowing câu ' + (index + 1)) + '</div>'
  ).join('');
  $('practice-drills').innerHTML = data.drills.map(([title, cue, model, reason], index) =>
    '<article class="l5-card"><h3 lang="en">' + (index + 1) + '. ' + escape(title) + '</h3>' +
    '<p lang="en">' + escape(cue) + '</p><details><summary>Xem mẫu</summary><p lang="en">' +
    escape(model) + '</p><p>' + escape(reason) + '</p></details></article>'
  ).join('');
  $('homework-prompts').innerHTML = data.homeworkPrompts.map(prompt => '<li>' + escape(prompt) + '</li>').join('');
  $('homework-model').textContent = data.homeworkModel;

  document.querySelectorAll('[data-note]').forEach(input => {
    const field = input.dataset.note;
    input.value = saved.notes[field] || '';
    input.addEventListener('input', () => {
      saved.notes[field] = input.value;
      storeProgress();
    });
  });

  function makeQuiz(id, questions, listening = false) {
    const form = $(id);
    form.innerHTML = questions.map(([prompt, choices], index) => {
      const number = index + 1;
      const name = id + '-' + index;
      const legend = listening ? 'Câu ' + number : number + '. ' + escape(prompt);
      const audio = listening ? playerMarkup('part2-' + number, 'TOEIC Part 2 · Câu ' + number) : '';
      const buttons = choices.map((choice, choiceIndex) =>
        '<label><input name="' + name + '" type="radio" value="' + choiceIndex +
        '" required><span lang="en">' + 'ABCD'[choiceIndex] +
        (listening ? '' : '. ' + escape(choice)) + '</span></label>'
      ).join('');
      return '<fieldset><legend>' + legend + '</legend>' + audio + '<div class="l5-options">' + buttons +
        '</div><p class="l5-feedback"></p></fieldset>';
    }).join('') +
    '<div class="l5-actions"><button class="l5-button primary" type="submit">Chấm điểm</button>' +
    '<button class="l5-button" type="reset">Làm lại</button></div>' +
    '<output class="l5-score" aria-live="polite" tabindex="-1"></output>';
    if (listening) {
      const details = document.createElement('details');
      details.hidden = true;
      details.innerHTML = '<summary>Xem transcript</summary>' + questions.map(([question, choices], index) =>
        '<div lang="en"><p><b>' + (index + 1) + '. ' + escape(question) + '</b></p>' +
        '<p>' + choices.map((choice, k) => 'ABCD'[k] + '. ' + escape(choice)).join('<br>') + '</p></div>'
      ).join('');
      form.append(details);
    }

    const output = form.querySelector('output');
    const transcript = form.querySelector('details');
    const feedback = [...form.querySelectorAll('.l5-feedback')];
    const first = saved.quizzes[id];
    function getAnswers() {
      const values = new FormData(form);
      return questions.map((_, index) => values.get(id + '-' + index) || '');
    }
    function showGrade(answers) {
      let score = 0;
      questions.forEach(([, choices, right, why], index) => {
        const correct = Number(answers[index]) === right && answers[index] !== '';
        score += Number(correct);
        feedback[index].textContent = (correct ? 'Đúng. ' : 'Đáp án ' + 'ABCD'[right] + ' · ' + choices[right] + '. ') + why;
      });
      output.textContent = 'Kết quả: ' + score + '/' + questions.length;
      if (transcript) transcript.hidden = false;
    }
    function clearGrade() {
      output.textContent = '';
      feedback.forEach(p => { p.textContent = ''; });
      if (transcript) {
        transcript.open = false;
        transcript.hidden = true;
      }
    }
    if (Array.isArray(first?.answers) && first.answers.length === questions.length) {
      first.answers.forEach((answer, index) => {
        form.querySelectorAll('input[name="' + id + '-' + index + '"]').forEach(input => {
          input.checked = input.value === answer;
        });
      });
      if (first.graded) showGrade(getAnswers());
    }
    form.addEventListener('change', () => {
      saved.quizzes[id] = {answers: getAnswers(), graded: false};
      clearGrade();
      storeProgress();
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const answers = getAnswers();
      showGrade(answers);
      saved.quizzes[id] = {answers, graded: true};
      storeProgress();
      output.focus({preventScroll: true});
    });
    form.addEventListener('reset', () => {
      delete saved.quizzes[id];
      clearGrade();
      storeProgress();
    });
  }

  makeQuiz('vocab-quiz', data.vocabQuestions);
  makeQuiz('part2-quiz', data.part2, true);
  makeQuiz('part5-quiz', data.part5);
  makeQuiz('homework-quiz', data.homeworkQuestions);

  const recordStart = $('record-start');
  const recordStop = $('record-stop');
  const recording = $('record-audio');
  const download = $('record-download');
  const status = $('record-status');
  const recordingKey = 'po-538';
  let recordingBlobUrl;
  let capture;
  let databasePromise;

  function database() {
    if (!databasePromise) {
      databasePromise = new Promise((resolve, reject) => {
        const request = indexedDB.open('vqa-lesson5-recordings', 1);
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
    download.download = 'VQA_Lesson_5_PO-538.' + (blob.type.includes('mp4') ? 'm4a' :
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
      document.querySelectorAll('.vqa-l5 audio').forEach(audio => audio.pause());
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
