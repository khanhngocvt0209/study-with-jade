function replaceRequired(source, before, after) {
  const updated = source.replace(before, () => after);
  if (updated === source) throw new Error('NPL audio update could not find ' + before);
  return updated;
}

const playerCode = `function audioControls(key, label, listening = false) {
 const speeds = [0.5, 0.75, 0.9, 1, 1.25, 1.5, 2];
 return \`<div class="npl-audio"\${listening?' data-listening':''}><span class="npl-audio-label">\${escape(label)}</span>
  <audio controls preload="metadata" aria-label="\${escape(label)}" data-src="\${escape(asset(key+'.mp3'))}"></audio>
  <label>Speed <select class="audio-speed">\${speeds.map(speed=>\`<option value="\${speed}">\${speed}×</option>\`).join('')}</select></label>
  <p class="audio-status subtle" role="status"></p></div>\`;
}
let audioSpeed = 1;
let audioResources = [];
function clearAudioResources() {
 for (const release of audioResources) release();
 audioResources = [];
}
function bindAudio(onListen) {
 for (const controls of main.querySelectorAll('.npl-audio')) {
  const clip = controls.querySelector('audio');
  const speed = controls.querySelector('select');
  const status = controls.querySelector('.audio-status');
  speed.value = String(audioSpeed);
  clip.defaultPlaybackRate = audioSpeed;
  clip.playbackRate = audioSpeed;
  speed.addEventListener('change', () => {
   audioSpeed = Number(speed.value);
   clip.defaultPlaybackRate = audioSpeed;
   clip.playbackRate = audioSpeed;
  });
  clip.addEventListener('play', () => {
   if (player && player !== clip) player.pause();
   player = clip;
   status.textContent = '';
  });
  clip.addEventListener('playing', () => {
   if (onListen && controls.dataset.listening !== undefined) onListen();
  });
  const showError = () => {
   status.textContent = 'Audio couldn’t load. Try reloading the page.';
  };
  clip.addEventListener('error', showError);
  const src = clip.dataset.src;
  if (src.startsWith('data:')) {
   clip.src = src;
   continue;
  }
  // Fully load short clips so the timeline works on hosts without byte ranges.
  const request = new AbortController();
  let objectUrl;
  audioResources.push(() => {
   request.abort();
   if (objectUrl) URL.revokeObjectURL(objectUrl);
  });
  fetch(src, {signal:request.signal}).then(response => {
   if (!response.ok || !response.headers.get('content-type')?.startsWith('audio/')) {
    throw new Error('Audio unavailable');
   }
   return response.blob();
  }).then(blob => {
   if (request.signal.aborted) return;
   objectUrl = URL.createObjectURL(blob);
   clip.src = objectUrl;
  }).catch(() => {
   if (!request.signal.aborted) showError();
  });
 }
}
`;

export function addNplAudioControls(files) {
  let app = files['app.js'];
  app = replaceRequired(app, /function setupAudio\([\s\S]+?(?=function finishQuiz\()/, playerCode);
  app = replaceRequired(app, /function playPractice\([\s\S]+?(?=function startSpeaking\()/, '');
  app = replaceRequired(app, 'function frame(content){', 'function frame(content){\n stopSound();\n clearAudioResources();');
  app = replaceRequired(app, 'plays:0, playback:false, played:false', 'played:false');
  app = replaceRequired(app, 'plays:0,playback:false,played:false', 'played:false');
  app = replaceRequired(app, 'Listen up to two times per question. British English audio.', 'Listen and choose an answer. British English audio.');
  app = replaceRequired(app, /\$\{question\.promptAudio\?[^\n]+/, "${question.promptAudio?audioControls(question.promptAudio,'Question audio'):''}");
  app = replaceRequired(app, /\$\{question\.audio\?[^\n]+id="audio-count"[^\n]+/, "${question.audio?audioControls(question.audio,'Listening audio',true):''}");
  app = replaceRequired(app, '(question.audio&&(!quiz.played||quiz.playback))', '(question.audio&&!quiz.played)');
  app = replaceRequired(app, 'if(quiz.checked||quiz.playback) return;', 'if(quiz.checked) return;');
  app = replaceRequired(app, / if\(question\.audio\) setupAudio[^\n]+\n main\.querySelector\('#hear-prompt'\)[^\n]+/, ' bindAudio(()=>{quiz.played=true;updateCheck();});');
  app = replaceRequired(app, '<div class="actions"><button type="button" class="btn secondary" id="hear">Hear question</button>', "${audioControls('speak-q-'+track,'Question audio')}\n <div class=\"actions\">");
  app = replaceRequired(app, '<div class="actions"><button type="button" id="hear-model" class="btn secondary">Hear model</button></div>', "${audioControls('speak-a-'+track,'Model answer audio')}");
  app = replaceRequired(app, /\n <p class="subtle" id="speech-status" role="status"><\/p><\/section>`\);\n main\.querySelector\('#hear'\)[^\n]+/, '</section>`);\n bindAudio();');
  app = replaceRequired(app, / main\.querySelector\('#hear-model'\)[^\n]+\n/, '');
  files['app.js'] = app;
  files['style.css'] += `
.npl-audio{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:12px 0;max-width:620px}
.npl-audio-label{font-weight:850;flex-basis:100%}
.npl-audio audio{flex:1 1 240px;width:100%;min-width:0}
.npl-audio label{display:flex;align-items:center;gap:6px;font-weight:750}
.npl-audio select{min-height:40px;border:1px solid var(--border);border-radius:9px;background:white;color:var(--ink);padding:4px 8px}
.npl-audio .audio-status:empty{display:none}
.npl-audio .audio-status{flex-basis:100%;margin:0}
`;
  files['index.html'] = files['index.html']
    .replace(/(style\.css|app\.js)\?v=[^"]+/g, '$1?v=audio-1');
}
