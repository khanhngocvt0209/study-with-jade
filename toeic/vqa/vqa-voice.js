(() => {
  const status = document.querySelector('#vqaVoiceStatus');
  const base = new URL('.', document.currentScript.src);
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  const recordings = new Map();
  let context;
  let playback = null;
  const vocabularyAudio = document.createElement('audio');
  vocabularyAudio.id = 'vqaVocabularyAudio';
  vocabularyAudio.preload = 'none';
  document.body.append(vocabularyAudio);

  function playVocabulary(encoded) {
    const bytes = Uint8Array.from(atob(encoded), character => character.charCodeAt(0));
    const url = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
    const current = { url };
    playback = current;
    vocabularyAudio.src = url;
    vocabularyAudio.onended = () => { if (playback === current) stop(); };
    const failed = () => {
      if (playback !== current) return;
      stop();
      status.textContent = 'Audio could not play. Tap the speaker to try again.';
    };
    vocabularyAudio.onerror = failed;
    status.textContent = 'Playing audio…';
    vocabularyAudio.play().catch(failed);
  }

  function stop() {
    const previous = playback;
    playback = null;
    if (previous?.source) previous.source.stop();
    if (previous?.url) {
      vocabularyAudio.pause();
      vocabularyAudio.removeAttribute('src');
      vocabularyAudio.load();
      URL.revokeObjectURL(previous.url);
    }
    status.textContent = '';
  }

  function loadRecording(group) {
    if (!recordings.has(group)) {
      const url = new URL(`vqa-en-gb-${group}.mp3`, base);
      const request = fetch(url).then(response => {
        if (!response.ok) throw Error('Recording request failed.');
        return response.arrayBuffer();
      }).then(bytes => context.decodeAudioData(bytes)).catch(error => {
        recordings.delete(group);
        throw error;
      });
      recordings.set(group, request);
    }
    return recordings.get(group);
  }

  async function play(text) {
    stop();
    const vocabularyClip = window.vqaVocabMp3?.[text];
    if (vocabularyClip) {
      playVocabulary(vocabularyClip);
      return;
    }
    const clip = window.vqaBritishVoice?.[text];
    if (!AudioContextClass || !clip) {
      status.textContent = 'Audio is unavailable. Reload this lesson and try again.';
      return;
    }

    const current = { source: null };
    playback = current;
    status.textContent = 'Loading audio…';
    try {
      context ||= new AudioContextClass();
      // Resume during the speaker click so mobile browsers can unlock audio.
      const resumed = context.state === 'running' ? Promise.resolve() : context.resume();
      const [group, start, end] = clip;
      const [buffer] = await Promise.all([loadRecording(group), resumed]);
      if (playback !== current) return;

      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(context.destination);
      source.onended = () => {
        if (playback !== current) return;
        playback = null;
        status.textContent = '';
      };
      source.start(0, start, end - start);
      current.source = source;
      status.textContent = 'Playing audio…';
    } catch {
      if (playback !== current) return;
      playback = null;
      status.textContent = 'Audio could not play. Tap the speaker to try again.';
    }
  }

  window.vqaVoice = { play, stop };
})();
