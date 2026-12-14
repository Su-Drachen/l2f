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
      cancelAnimationFrame(fade);
      music.volume = slider.valueAsNumber / 100;
      displayVolume();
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
  const embeddedTracks = !music.canPlayType("audio/mpeg") && music.canPlayType('audio/ogg; codecs="vorbis"')
    ? [oggTrack, mp3Track] : [mp3Track, oggTrack];
  const tracks = embeddedTracks;
  function trackURL(track) {
    return track.url || track.path;
  }
  let sourceIndex = -1;
  let requestId = 0;
  let starting = false;
  let wanted = false;
  let retryIndex = 0;
  const songStart = 15;
  let initialPlayPending = true;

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
    if (!automatic) initialPlayPending = false;

    wanted = starting = true;
    clearPlaybackHelp();
    syncMusicSwitch();
    const failures = [];
    for (let i = first; i < tracks.length; i++) {
      let timer;
      try {
        if (sourceIndex !== i || music.error || !music.hasAttribute("src")) {
          sourceIndex = i;
          music.onloadedmetadata = () => {
            if (sourceIndex === i && music.currentTime < resumeAt) music.currentTime = resumeAt;
          };
          music.src = trackURL(tracks[i]);
          music.load();
        }
        if (music.ended || music.currentTime < songStart) {
          // Before metadata loads, currentTime sets the default playback start.
          // Engines that require metadata also get the seek in loadedmetadata.
          try { music.currentTime = Math.max(songStart, resumeAt); } catch {}
        }
        // Keep play() synchronous with a gesture when the browser requires one.
        const playback = music.play();
        const timeout = new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error("启动超时")), 6000);
        });
        await Promise.race([playback, timeout]);
        if (run !== requestId) return;
        initialPlayPending = false;
        starting = false;
        syncMusicSwitch();
        return;
      } catch (error) {
        if (run !== requestId) return;
        if (error.name === "NotAllowedError") {
          wanted = starting = false;
          retryIndex = i;
          if (automatic) {
            initialPlayPending = true;
            syncMusicSwitch();
            return;
          }
          playbackHelp("浏览器阻止了声音。请允许此页面播放声音，再点「重新播放」。");
          return;
        }
        const reason = music.error ? "媒体错误 " + music.error.code : error.message === "启动超时" ? error.message : error.name;
        failures.push(tracks[i].name + "：" + reason);
      } finally {
        clearTimeout(timer);
      }
    }
    initialPlayPending = wanted = starting = false;
    music.pause();
    retryIndex = 0;
    playbackHelp("音轨未能打开（" + failures.join("；") + "）。");
  }
  for (const event of ["volumechange", "pause", "seeked"]) {
    music.addEventListener(event, syncMusicSwitch);
  }
  music.addEventListener("playing", () => {
    clearPlaybackHelp();
    syncMusicSwitch();
  });
  music.addEventListener("error", () => {
    if (wanted && !starting) {
      if (sourceIndex + 1 < tracks.length) startPlayback(sourceIndex + 1, Math.max(songStart, music.currentTime || 0));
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
    cancelAnimationFrame(fade);
    const firstPlayClick = initialPlayPending && music.paused;
    initialPlayPending = false;
    if (!firstPlayClick && (starting || (!music.paused && !silent))) {
      ++requestId;
      wanted = starting = false;
      music.pause();
      syncMusicSwitch();
      return;
    }
    if (silent) {
      music.muted = false;
      if (canSetVolume && music.volume === 0) {
        baseLevel = music.volume = audibleLevel / 100;
        displayVolume();
        try { localStorage.setItem(storageKey, String(audibleLevel)); } catch {}
      }
    }
    startPlayback(music.error || sourceIndex < 0 ? 0 : sourceIndex);
  };

  // Sound is unlocked only by a deliberate visit, never by scrolling or opening the menu.
  let context, baseLevel = canSetVolume ? initialLevel / 100 : 1;
  slider.addEventListener("input", () => {baseLevel = slider.valueAsNumber/100});
  function unlock() {
    if (initialPlayPending && baseLevel>0) startPlayback(0,songStart,true);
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
  function dim(quiet){
    cancelAnimationFrame(fade);
    if(!canSetVolume || !music.volume)return;
    if(!wanted){music.volume=baseLevel;return}
    const start=performance.now(),from=music.volume,to=baseLevel*(quiet ? .26 : 1);
    function ramp(now) {
      const t=Math.min(1,Math.max(0,(now-start)/1350));
      music.volume=from+(to-from)*t;
      if(t<1)fade=requestAnimationFrame(ramp);
    }
    fade=requestAnimationFrame(ramp);
  }
  window.postSound={unlock,effect,dim};
  syncMusicSwitch();
})();
