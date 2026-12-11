(() => {
  const status = document.querySelector('#vqaVoiceStatus');
  const base = new URL('.', document.currentScript.src);
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  const recordings = new Map();
  let context;
  let playback = null;

  function stop() {
    const previous = playback;
    playback = null;
    if (previous?.source) previous.source.stop();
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
