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
    const bytes = encoded instanceof Blob ? null : Uint8Array.from(atob(encoded), character => character.charCodeAt(0));
    const url = URL.createObjectURL(encoded instanceof Blob ? encoded : new Blob([bytes], { type: 'audio/mpeg' }));
    const current = { url };
    playback = current;
    vocabularyAudio.src = url;
    vocabularyAudio.onended = () => { if (playback === current) status.textContent=''; };
    const failed = () => {
      if (playback !== current) return;
      stop();
      status.textContent = 'Audio could not play. Tap the speaker to try again.';
    };
    vocabularyAudio.onerror = failed;
    status.textContent = 'Playing audio…';
    VqaPractice.showPlayer(vocabularyAudio);
    vocabularyAudio.play().catch(failed);
  }

  function stop() {
    const previous = playback;
    playback = null;
    if (previous?.source) previous.source.stop();
    if (previous?.url) {
      vocabularyAudio.pause();
      const dock=vocabularyAudio.closest('.vqa-dock'); if(dock)dock.hidden=true;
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

      const hz=buffer.sampleRate;
      const samples=buffer.getChannelData(0).subarray(Math.floor(start*hz),Math.ceil(end*hz));
      const pcm=new DataView(new ArrayBuffer(44+samples.length*2));
      const write=(off,str)=>[...str].forEach((c,i)=>pcm.setUint8(off+i,c.charCodeAt(0)));
      write(0,'RIFF');write(8,'WAVEfmt ');write(36,'data');
      for(const [off,v] of [[4,36+samples.length*2],[16,16],[24,hz],[28,2*hz],[40,2*samples.length]])pcm.setUint32(off,v,true);
      for(const [off,v] of [[20,1],[22,1],[32,2],[34,16]])pcm.setUint16(off,v,true);
      samples.forEach((sample,i)=>pcm.setInt16(44+i*2,Math.max(-1,Math.min(1,sample))*32767,true));
      playVocabulary(new Blob([pcm],{type:'audio/wav'}));
    } catch {
      if (playback !== current) return;
      playback = null;
      status.textContent = 'Audio could not play. Tap the speaker to try again.';
    }
  }

  window.vqaVoice = { play, stop };
})();
