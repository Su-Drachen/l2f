(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  let fade = 0;
  const music = $("bg-music");
  const slider = $("music-volume");
  const volumePanel = $("volume-panel");
  const volumeToggle = $("volume-toggle");
  const storageKey = "l2f.music.volume";
  let initialLevel = 42;
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved !== null && /^(?:100|[1-9]?\d)$/.test(saved)) initialLevel = Number(saved);
  } catch { /* The page also works when the browser disables local storage. */ }
  let audibleLevel = initialLevel || 42;
  // Some embedded browsers give their system volume buttons sole control.
  let canSetVolume = false;
  try {
    music.volume = 0.5;
    canSetVolume = Math.abs(music.volume - 0.5) < 0.01;
  } catch { /* Show device controls guidance below. */ }
  let baseLevel = initialLevel / 100;
  let quiet = false;
  let fadingIn = false;
  const level = () => baseLevel * (quiet ? .26 : 1);
  function adjustLevel(duration = 0) {
    cancelAnimationFrame(fade);
    fade = 0;
    if (!canSetVolume) return;
    const target = level();
    if (!duration || music.paused || document.hidden) {
      music.volume = target;
      return;
    }
    const start = performance.now(), from = music.volume;
    function ramp(now) {
      const t = Math.min(1, Math.max(0, (now-start)/duration));
      music.volume = from + (target-from) * t;
      fade = t < 1 ? requestAnimationFrame(ramp) : 0;
    }
    fade = requestAnimationFrame(ramp);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && fade) adjustLevel();
  });
  function displayVolume() {
    const level = Math.round(music.volume * 100);
    if (level > 0) audibleLevel = level;
    slider.value = String(level);
    slider.setAttribute("aria-valuetext", level === 0 ? "静音" : level + "%");
    $("volume-value").textContent = level + "%";
  }
  if (canSetVolume) {
    music.volume = initialLevel / 100;
    displayVolume();
    slider.addEventListener("input", () => {
      fadingIn = false;
      baseLevel = music.volume = slider.valueAsNumber / 100;
      displayVolume();
      adjustLevel();
    });
    slider.addEventListener("change", () => {
      try { localStorage.setItem(storageKey, slider.value); } catch { /* Optional. */ }
    });
  } else {
    slider.hidden = true;
    $("volume-value").hidden = true;
    $("system-volume-hint").hidden = false;
  }
  function showVolume(open) {
    volumePanel.hidden = !open;
    volumeToggle.setAttribute("aria-expanded", String(open));
  }
  volumeToggle.onclick = event => {
    showVolume(volumePanel.hidden);
    if (!volumePanel.hidden && canSetVolume && event.detail === 0) slider.focus();
  };
  const volumeControl = volumeToggle.parentElement;
  document.addEventListener("pointerdown", event => {
    if (!volumePanel.hidden && !volumeControl.contains(event.target)) showVolume(false);
  });
  volumeControl.addEventListener("focusout", event => {
    if (event.relatedTarget && !volumeControl.contains(event.relatedTarget)) showVolume(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !volumePanel.hidden) {
      showVolume(false);
      volumeToggle.focus();
    }
  });
  const mp3Track = {name:"MP3", path:"发如雪.mp3", type:"audio/mpeg"};
  const oggTrack = {name:"Vorbis", path:"music.ogg", type:"audio/ogg"};
  const tracks = !music.canPlayType("audio/mpeg") && music.canPlayType('audio/ogg; codecs="vorbis"')
    ? [oggTrack, mp3Track] : [mp3Track, oggTrack];
  let sourceIndex = -1;
  let requestId = 0;
  let starting = false;
  let wanted = false;
  let retryIndex = 0;
  const songStart = 15;
  let initialPlayPending = true;
  let warmup;

  // Warm the real player. A second Audio or fetch would compete with its range requests.
  function selectTrack(index, at) {
    function seek() {
      if (music.ended || music.currentTime < at) {
        try { music.currentTime = at; } catch { /* Some engines need metadata first. */ }
      }
    }
    if (sourceIndex !== index || music.error || !music.hasAttribute("src")) {
      sourceIndex = index;
      music.onloadedmetadata = seek;
      music.preload = "auto";
      music.src = tracks[index].path;
    }
    seek();
  }
  function prime() {
    const ready = () => !music.error && !music.seeking && music.readyState >= 3 && music.currentTime >= songStart - .05;
    if (ready()) return Promise.resolve(true);
    if (!initialPlayPending || document.hidden || !baseLevel || music.muted || music.error) return Promise.resolve(false);
    if (warmup) return warmup;
    warmup = new Promise(resolve => {
      const events = ["canplay", "seeked", "playing", "error"];
      const timer = setTimeout(() => finish(false), 6000);
      function finish(value) {
        clearTimeout(timer);
        for (const event of events) music.removeEventListener(event, check);
        document.removeEventListener("visibilitychange", check);
        resolve(value);
      }
      function check() {
        if (music.error || document.hidden) finish(false);
        else if (ready()) finish(true);
      }
      for (const event of events) music.addEventListener(event, check);
      document.addEventListener("visibilitychange", check);
      try { selectTrack(0, songStart); check(); }
      catch { finish(false); }
    }).finally(() => { warmup = undefined; });
    return warmup;
  }

  function canFallback(index, error) {
    const code = music.error?.code;
    return navigator.onLine !== false && index + 1 < tracks.length &&
      Boolean(music.canPlayType(tracks[index+1].type)) &&
      (code === 3 || code === 4 || (!code && error?.name === "NotSupportedError"));
  }

  function syncMusicSwitch() {
    const on = !music.paused && !music.error;
    const silent = music.muted || (canSetVolume && music.volume === 0);
    const label = starting ? "正在打开…" : !on ? "播放音乐" : silent ? "打开声音" : "暂停音乐";
    $("melody").setAttribute("aria-pressed", String(on && !silent));
    $("melody").title = label + " · 发如雪";
    $("music-label").textContent = label;
    $("melody").setAttribute("aria-label", label+" · 发如雪");
  }
  function playbackHelp(message) {
    $("music-error").textContent = message;
    $("music-recovery").hidden = false;
    showVolume(true);
    syncMusicSwitch();
  }
  function clearPlaybackHelp() {
    if ($("music-recovery").hidden) return;
    $("music-recovery").hidden = true;
    showVolume(false);
  }
  async function startPlayback(first, resumeAt = Math.max(songStart, music.currentTime || 0), automatic = false) {
    const run = ++requestId;
    initialPlayPending = false;
    wanted = starting = true;
    if (canSetVolume && music.paused && baseLevel && !music.muted) {
      cancelAnimationFrame(fade);
      fade = 0;
      fadingIn = true;
      music.volume = level() * .05;
    }
    clearPlaybackHelp();
    syncMusicSwitch();
    const failures = [];
    for (let i = first; i < tracks.length; i++) {
      try {
        selectTrack(i, resumeAt);
        // Call play in the gesture. The intro timeout must never cancel a buffering stream.
        await music.play();
        if (run !== requestId) return;
        starting = false;
        syncMusicSwitch();
        return;
      } catch (error) {
        if (run !== requestId) return;
        if (error.name === "NotAllowedError") {
          wanted = starting = false;
          fadingIn = false;
          adjustLevel();
          retryIndex = i;
          if (automatic) {
            initialPlayPending = true;
            syncMusicSwitch();
            return;
          }
          playbackHelp("浏览器阻止了声音。请允许此页面播放声音，再点「重新播放」。");
          return;
        }
        const reason = music.error ? "媒体错误 " + music.error.code : error.name;
        failures.push(tracks[i].name + "：" + reason);
        if (!canFallback(i, error)) break;
      }
    }
    initialPlayPending = wanted = starting = false;
    music.pause();
    fadingIn = false;
    adjustLevel();
    retryIndex = 0;
    playbackHelp("音轨未能打开（" + failures.join("；") + "）。");
  }
  for (const event of ["volumechange", "pause", "seeked"]) {
    music.addEventListener(event, syncMusicSwitch);
  }
  music.addEventListener("playing", () => {
    if (fadingIn) {
      fadingIn = false;
      adjustLevel(1450);
    }
    clearPlaybackHelp();
    syncMusicSwitch();
  });
  music.addEventListener("error", () => {
    if (wanted && !starting) {
      if (canFallback(sourceIndex)) startPlayback(sourceIndex + 1, Math.max(songStart, music.currentTime || 0));
      else {
        wanted = false;
        retryIndex = 0;
        playbackHelp("播放中断（媒体错误 " + (music.error?.code || "未知") + "）。");
      }
    }
  });
  music.addEventListener("ended", () => {
    if (wanted) startPlayback(sourceIndex, songStart);
  });
  $("retry-music").onclick = () => { startPlayback(retryIndex); };
  $("melody").onclick = () => {
    const silent = music.muted || (canSetVolume && music.volume === 0);
    if (starting || (!music.paused && !silent)) {
      ++requestId;
      wanted = starting = false;
      music.pause();
      fadingIn = false;
      adjustLevel();
      syncMusicSwitch();
      return;
    }
    if (silent || !baseLevel) {
      music.muted = false;
      if (!canSetVolume) baseLevel = 1;
      if (canSetVolume && music.volume === 0) {
        baseLevel = music.volume = audibleLevel / 100;
        displayVolume();
        adjustLevel();
        try { localStorage.setItem(storageKey, String(audibleLevel)); } catch {}
      }
    }
    startPlayback(music.error || sourceIndex < 0 ? 0 : sourceIndex);
  };

  // Sound is unlocked only by a deliberate visit, never by scrolling or opening the menu.
  let context;
  function unlock() {
    if (initialPlayPending && baseLevel > 0 && !music.muted) startPlayback(canFallback(0) ? 1 : 0, songStart, true);
    const AudioEngine=window.AudioContext || window.webkitAudioContext;
    if (!AudioEngine) return;
    try {
      context ||= new AudioEngine();
      if(context.state==="suspended")context.resume().catch(()=>{});
    } catch { /* A silent visit is always supported. */ }
  }
  function effect(type) {
    if(!context || !wanted || music.muted || music.volume===0)return;
    const now=context.currentTime;
    const peg=type==="peg";
    const envelope=type==="seal";
    const duration=peg ? .055 : .38;
    const buffer=context.createBuffer(1,Math.ceil(duration*context.sampleRate),context.sampleRate);
    const samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++){
      const p=i/samples.length;
      const rustle=Math.sin(p*Math.PI)**2*(.55+.3*Math.cos(p*32)+.15*Math.cos(p*84));
      const crack=Math.exp(-p*65);
      samples[i]=(2*Math.random()-1)*(peg?Math.exp(-p*6):rustle+(envelope?crack:0));
    }
    const source=context.createBufferSource(), filter=context.createBiquadFilter(), gain=context.createGain();
    source.buffer=buffer;
    filter.type="bandpass";
    filter.frequency.setValueAtTime(peg?1350:900,now);
    filter.frequency.exponentialRampToValueAtTime(peg?630:3200,now+duration);
    gain.gain.value=music.volume*(peg ? .33 : .14);
    source.connect(filter).connect(gain).connect(context.destination);
    source.start();
  }
  function dim(enabled) {
    quiet = enabled;
    if (!fadingIn) adjustLevel(wanted ? 1350 : 0);
  }
  window.postSound={get track(){return tracks[Math.max(0,sourceIndex)].path},prime,unlock,effect,dim};
  syncMusicSwitch();
})();
