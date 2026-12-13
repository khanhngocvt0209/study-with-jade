'use strict';
const questions = window.vqaSpeakingQuestions;
const ui = Object.fromEntries(Array.from(document.querySelectorAll('[id]'), element => [element.id, element]));
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const storageKey = 'vqa-speaking-review-v1';
let saved = {};
try { saved = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
let index = 0;
let attempt;
let playingUrl;
let detectedText = '';
let confidence = null;
let voiceIssue = '';

function normalise(input) {
  let text = input.toLowerCase().replace(/[’']/g, ' ').replace(/\ba\.?\s*m\.?\b\.?/g, ' am ').replace(/\bp\.?\s*m\.?\b\.?/g, ' pm ');
  text = text.replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const numbers = [
    [/\bthree hundred\b/g, '300'], [/\btwo hundred\b/g, '200'], [/\bone hundred\b/g, '100'],
    [/\bthree (?:one five|fifteen)\b/g, '315'], [/\bthree (?:one six|sixteen)\b/g, '316'],
    [/\bdecember (?:the )?(?:twenty first|twenty one|21st)\b/g, 'december 21'],
    [/\b(?:twenty first|twenty one|21st) (?:of )?december\b/g, '21 december'],
    [/\beleven\b/g, '11']
  ];
  for (const [pattern, value] of numbers) text = text.replace(pattern, value);
  return text;
}

function score(text, question) {
  const answer = normalise(text);
  const marks = question.rubric.map(([label, rule]) => ({label, met: new RegExp(rule, 'i').test(answer)}));
  return {marks, score: Math.round(10 * marks.filter(mark => mark.met).length / marks.length)};
}

function showResult(result, clarity) {
  ui.results.hidden = false;
  ui.score.textContent = 'Content check: ' + result.score + '/10';
  ui.rubric.replaceChildren(...result.marks.map(({label, met}) => {
    const row = document.createElement('li');
    row.textContent = (met ? 'Found: ' : 'Check or add: ') + label;
    return row;
  }));
  ui.clarity.textContent = clarity;
  ui.tip.textContent = questions[index].tip;
}

function clearRecording() {
  if (playingUrl) URL.revokeObjectURL(playingUrl);
  playingUrl = null;
  ui.playback.pause();
  ui.playback.removeAttribute('src');
  ui.playback.hidden = true;
}

function render() {
  const q = questions[index];
  ui.question.value = index;
  ui.position.textContent = 'Question ' + (index + 1) + ' of ' + questions.length + ' · Lesson ' + q.lesson;
  ui.prompt.textContent = q.prompt;
  ui.follow.hidden = !q.follow;
  ui.follow.textContent = q.follow;
  ui.orders.hidden = index < 8;
  ui.sample.textContent = q.model;
  ui.model.open = false;
  ui.status.textContent = '';
  ui.source.textContent = Recognition ? '' : 'Speech recognition is unavailable in this browser. You can still record, replay and type what you said for content feedback.';
  detectedText = '';
  confidence = null;
  voiceIssue = '';
  clearRecording();
  ui.transcript.value = saved[index]?.text || '';
  ui.results.hidden = true;
  if (saved[index]) showResult(score(saved[index].text, q), 'Saved content check. Listen to the focus words and compare with a new recording.');
  setControls(false);
}

function setControls(busy) {
  ui.start.disabled = busy;
  ui.stop.disabled = !busy;
  ui.question.disabled = busy;
  ui.previous.disabled = busy || index === 0;
  ui.next.disabled = busy || index === questions.length - 1;
  ui.recognise.disabled = busy || !Recognition;
  ui.grade.disabled = busy;
}

function finish(a) {
  if (a !== attempt || !a.doneRecording || !a.doneRecognition) return;
  clearTimeout(a.timer);
  clearTimeout(a.finishTimer);
  attempt = null;
  setControls(false);
  if (a.transcript) {
    detectedText = a.transcript.trim();
    confidence = a.confidence;
    ui.transcript.value = detectedText;
    if (detectedText) gradeAnswer();
  }
  ui.status.textContent = a.recordingError || (playingUrl ? 'Recording ready. Listen back or record again.' : 'No recording was captured.');
  if (a.recognitionError || (!a.transcript && a.recognition)) {
    voiceIssue = a.recognitionError || 'No speech could be transcribed.';
    ui.source.textContent = voiceIssue + ' You can enter what you said for a content check.';
  }
}

function stopAttempt(a) {
  if (a !== attempt || a.stopping) return;
  a.stopping = true;
  ui.stop.disabled = true;
  clearTimeout(a.timer);
  ui.status.textContent = 'Finishing…';
  if (a.recorder?.state === 'recording') a.recorder.stop();
  else if (!a.recorder) a.doneRecording = true;
  if (a.recognition && !a.doneRecognition) {
    try { a.recognition.stop(); } catch { a.doneRecognition = true; }
  }
  a.finishTimer = setTimeout(() => {
    if (!a.doneRecognition) {
      a.recognitionError = 'The browser did not return a transcript.';
      a.doneRecognition = true;
      a.recognition?.abort();
    }
    finish(a);
  }, 3600);
  finish(a);
}

async function startRecording() {
  if (attempt) return;
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    ui.status.textContent = 'Recording is unavailable here. Open this HTTPS page in a browser with microphone support.';
    return;
  }
  if (window.speechSynthesis) speechSynthesis.cancel();
  clearRecording();
  detectedText = '';
  confidence = null;
  voiceIssue = '';
  ui.transcript.value = '';
  ui.source.textContent = '';
  ui.results.hidden = true;
  const a = {doneRecording:false, doneRecognition:true, stopping:false, transcript:'', confidence:null};
  attempt = a;
  setControls(true);
  ui.status.textContent = 'Waiting for microphone permission…';
  const microphone = navigator.mediaDevices.getUserMedia({audio:true});
  if (Recognition && ui.recognise.checked) {
    try {
      const stt = new Recognition();
      a.recognition = stt;
      a.doneRecognition = false;
      stt.lang = 'en-GB';
      stt.continuous = true;
      stt.interimResults = true;
      stt.onresult = event => {
        const results = Array.from(event.results).map(item => ({text:item[0].transcript, confidence:item[0].confidence, final:item.isFinal}));
        a.transcript = results.map(item => item.text).join(' ').trim();
        const values = results.filter(item => item.final && item.confidence > 0);
        a.confidence = values.length ? values.reduce((sum, item) => sum + item.confidence, 0) / values.length : null;
      };
      stt.onerror = event => {
        if (event.error !== 'aborted') a.recognitionError = 'Speech recognition could not complete (' + event.error + ').';
        a.doneRecognition = true;
        if (a.stopping) finish(a);
      };
      stt.onend = () => {
        a.doneRecognition = true;
        if (a.stopping) finish(a);
      };
      stt.start();
    } catch {
      a.doneRecognition = true;
      a.recognitionError = 'Speech recognition could not start.';
    }
  }
  try {
    const stream = await microphone;
    if (attempt !== a || a.stopping) {
      stream.getTracks().forEach(track => track.stop());
      return;
    }
    a.stream = stream;
    const recorder = new MediaRecorder(stream);
    a.recorder = recorder;
    const chunks = [];
    recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
    recorder.onstop = () => {
      stream.getTracks().forEach(track => track.stop());
      if (chunks.length && a === attempt) {
        const blob = new Blob(chunks, {type:recorder.mimeType || chunks[0].type});
        playingUrl = URL.createObjectURL(blob);
        ui.playback.src = playingUrl;
        ui.playback.hidden = false;
      }
      a.doneRecording = true;
      finish(a);
    };
    recorder.onerror = () => {
      stream.getTracks().forEach(track => track.stop());
      a.recordingError = 'The recording could not be saved. Please retry.';
      a.doneRecording = true;
      stopAttempt(a);
    };
    recorder.start();
    ui.status.textContent = 'Recording… Speak now. Tap Stop when you finish.';
    a.timer = setTimeout(() => stopAttempt(a), 45000);
  } catch {
    a.recordingError = 'Microphone access failed or was denied. Check your browser permissions.';
    a.stream?.getTracks().forEach(track => track.stop());
    a.doneRecording = true;
    stopAttempt(a);
    finish(a);
  }
}

function gradeAnswer() {
  const text = ui.transcript.value.trim();
  if (!text) {
    ui.source.textContent = voiceIssue || 'Record with recognition, or type what you said to check your content.';
    return;
  }
  const q = questions[index];
  const fromSpeech = Boolean(detectedText) && text === detectedText;
  const missing = q.focus.filter(word => !normalise(text).includes(normalise(word)));
  let clarity = 'Use these pronunciation cues with your replay. This text entry gives a content score only.';
  if (fromSpeech) {
    clarity = missing.length
      ? 'If you said ' + missing.join(' or ') + ', compare your recording with the model. The recogniser did not pick up those forms.'
      : 'The recogniser picked up the focus words. Compare their stress and endings with your replay.';
    if (confidence !== null && confidence < .65) clarity = 'The recogniser was uncertain. Try a quieter room and say key words more clearly. ' + clarity;
    clarity += ' This is an intelligibility cue; it does not measure individual sounds.';
  }
  showResult(score(text, q), clarity);
  ui.source.textContent = fromSpeech ? 'Checked the browser transcript. You can correct the text and check content again.' : 'Checked the text you entered.';
  saved[index] = {text};
  try { localStorage.setItem(storageKey, JSON.stringify(saved)); } catch {}
}

function speak(text) {
  if (attempt) return;
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
    ui.status.textContent = 'Model playback is unavailable in this browser.';
    return;
  }
  ui.playback.pause();
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-GB';
  utterance.rate = .88;
  const british = speechSynthesis.getVoices().find(voice => /^en[-_]GB$/i.test(voice.lang));
  if (british) utterance.voice = british;
  utterance.onerror = () => { ui.status.textContent = 'The device could not play the model voice.'; };
  speechSynthesis.speak(utterance);
}

for (const [i, q] of questions.entries()) {
  const option = document.createElement('option');
  option.value = i;
  option.textContent = 'Question ' + (i + 1) + ' · Lesson ' + q.lesson;
  ui.question.append(option);
}
ui.question.addEventListener('change', () => { index = Number(ui.question.value); render(); });
ui.previous.addEventListener('click', () => { index -= 1; render(); });
ui.next.addEventListener('click', () => { index += 1; render(); });
ui.start.addEventListener('click', startRecording);
ui.stop.addEventListener('click', () => stopAttempt(attempt));
ui.grade.addEventListener('click', gradeAnswer);
ui.words.addEventListener('click', () => speak(questions[index].focus.join('. ')));
ui['say-model'].addEventListener('click', () => speak(questions[index].model.replaceAll('PO-', 'P O ')));
render();
