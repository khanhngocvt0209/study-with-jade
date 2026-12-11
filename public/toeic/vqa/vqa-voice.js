(() => {
  const audio = document.querySelector('#vqaPhraseAudio');
  const status = document.querySelector('#vqaVoiceStatus');
  const base = new URL('.', document.currentScript.src);
  let playback = null;
  audio.addEventListener('timeupdate', () => {
    if (playback && audio.currentTime >= playback.end) audio.pause();
  });
  function play(text) {
    const clip = window.vqaBritishVoice[text];
    if (!clip) {
      status.textContent = 'Audio is unavailable for this phrase.';
      return;
    }
    audio.pause();
    status.textContent = '';
    const [group, start, end] = clip;
    const current = { end };
    playback = current;
    audio.src = new URL(`vqa-en-gb-${group}.mp3#t=${start},${end}`, base);
    audio.currentTime = start;
    audio.play().catch(() => {
      if (playback === current) status.textContent = 'Audio could not play. Tap the speaker to try again.';
    });
  }
  window.vqaVoice = {
    play,
    stop() {
      playback = null;
      audio.pause();
      status.textContent = '';
    },
  };
})();
