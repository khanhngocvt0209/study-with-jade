'use strict';

window.VqaPractice = (() => {
  const rates = [0.65, 0.75, 0.85, 0.9, 1, 1.15, 1.25, 1.5];
  const speedKey = 'vqa-audio-rate';
  let rate = 1;
  try {
    const previous = Number(localStorage.getItem(speedKey));
    if (rates.includes(previous)) rate = previous;
  } catch {}

  function setRate(audio) {
    audio.defaultPlaybackRate = rate;
    audio.playbackRate = rate;
  }
  // Local object URLs allow scrubbing even when a host ignores Range requests.
  const clips = new Map();
  async function prepare(audio) {
    const src=audio.src;
    if(!src || !/^https?:/.test(src) || new URL(src).origin!==location.origin)return;
    if(!clips.has(src)){
      clips.set(src,fetch(src).then(async response=>{
        if(!response.ok || response.headers.get('content-type')?.includes('text/html')) throw Error('Unavailable');
        return URL.createObjectURL(await response.blob());
      }));
    }
    try {
      const local = await clips.get(src);
      if(audio.src!==src || !audio.isConnected)return;
      function apply(){
        if(audio.src!==src || !audio.isConnected)return;
        const time=audio.ended?0:audio.currentTime;
        audio.src=local;
        if(time)audio.currentTime=time;
        setRate(audio);
      }
      if(audio.paused)apply();
      else if(!audio.seekable.length || audio.seekable.end(0)===0)audio.addEventListener('pause',apply,{once:true});
    } catch { clips.delete(src); }
  }
  const near='IntersectionObserver' in window?new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting)prepare(entry.target);
  },{rootMargin:'500px'}):null;
  function controls(audio) {
    if (audio.closest('.vqa-player') || !audio.controls) return;
    const bar = document.createElement('div');
    bar.className = 'vqa-player';
    const select = document.createElement('select');
    select.setAttribute('aria-label', 'Tốc độ nghe');
    rates.forEach(n => select.add(new Option(n + '×', n, false, n === rate)));
    select.addEventListener('change', event => {
      event.stopPropagation();
      rate = Number(select.value);
      try { localStorage.setItem(speedKey, String(rate)); } catch {}
      document.querySelectorAll('.vqa-player select').forEach(s => { s.value = String(rate); });
      document.querySelectorAll('.vqa-player audio').forEach(setRate);
    });
    audio.before(bar);
    bar.append(audio, select);
    if(audio.closest('.vqa-dock')) { setRate(audio);return; }
    if(near)near.observe(audio);
    else prepare(audio);
    new MutationObserver(()=>{if(audio.getClientRects().length)prepare(audio);}).observe(audio,{attributes:true,attributeFilter:['src']});
    setRate(audio);
  }

  let dock;
  function showPlayer(audio) {
    if (!dock) {
      dock = document.createElement('div');
      dock.className = 'vqa-dock';
      document.body.append(dock);
    }
    if (dock.querySelector('audio') !== audio) {
      dock.querySelector('audio')?.pause();
      const close = document.createElement('button');
      close.type = 'button';
      close.textContent = 'Đóng';
      close.onclick = () => {
        audio.pause();
        dock.hidden = true;
      };
      audio.hidden = false;
      audio.controls = true;
      dock.replaceChildren(audio, close);
      controls(audio);
    }
    dock.hidden = false;
    setRate(audio);
  }
  async function playClip(audio){
    showPlayer(audio);
    const src=audio.src;
    await prepare(audio);
    if(audio.isConnected && !dock.hidden && (audio.src===src || audio.src===await clips.get(src)))return audio.play();
  }
  function mount() {
    document.querySelectorAll('audio[controls]').forEach(controls);
    new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node.nodeType !== 1 || node.closest('.vqa-player')) continue;
          if (node.matches('audio[controls]')) controls(node);
          else node.querySelectorAll('audio[controls]').forEach(controls);
        }
      }
    }).observe(document.body, {childList:true,subtree:true});
  }
  document.addEventListener('DOMContentLoaded', mount);
  document.addEventListener('play', event => {
    if (!(event.target instanceof HTMLAudioElement)) return;
    document.querySelectorAll('audio').forEach(el => {
      if (el !== event.target && !el.paused) el.pause();
    });
  },true);
  document.addEventListener('loadedmetadata', event => {
    if (event.target.closest?.('.vqa-player')) setRate(event.target);
  }, true);

  function mark(row, right) {
    row.classList.toggle('vqa-correct', right === true);
    row.classList.toggle('vqa-wrong', right === false);
  }
  return {mark, showPlayer, playClip};
})();
