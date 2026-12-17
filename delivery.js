(() => {
  "use strict";
  const body = document.body;
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
  const connection = navigator.connection;
  let slow = Boolean(connection?.saveData || /2g|3g/.test(connection?.effectiveType) ||
    connection?.downlink < 1.8 || connection?.rtt > 360);
  const images = new Map();
  const attempts = new Map();
  const originals = new Set();
  function photo(id, useOriginal = originals.has(id), attempt = 0) {
    const path = "photos/" + id + (useOriginal ? ".jpg" : ".webp");
    if (location.protocol === "file:") return path;
    const params = new URLSearchParams();
    if (id === 6) params.set("v", "23636dfe");
    if (attempt) params.set("retry", attempt);
    const query = params.toString();
    return query ? path + "?" + query : path;
  }

  // Real views share the preloader's image, including a request still in flight.
  function picture(url, priority) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.fetchPriority = priority;
      img.decoding = "async";
      const timer = setTimeout(() => {
        img.removeAttribute("src");
        finish(false);
      }, 16500);
      function finish(ok) {
        clearTimeout(timer);
        img.onload = img.onerror = null;
        if (ok && img.naturalWidth) resolve(img);
        else reject(new Error("照片暂时没有收到"));
      }
      img.onerror = () => finish(false);
      img.onload = () => {
        if (img.decode) img.decode().then(() => finish(true), () => finish(false));
        else finish(true);
      };
      img.src = url;
    });
  }
  function load(id, priority) {
    if (images.has(id)) return images.get(id);
    const start = performance.now();
    const attempt = attempts.get(id) || 0;
    const task = picture(photo(id, originals.has(id), attempt), priority).catch(async error => {
      if (originals.has(id) || !navigator.onLine || performance.now() - start > 10000) throw error;
      const img = await picture(photo(id, true, attempt), priority);
      originals.add(id);
      return img;
    }).then(img => {
      if (performance.now() - start > 1450) slow = true;
      seen.add(id);
      return img;
    }, err => {
      images.delete(id);
      attempts.set(id,attempt+1);
      throw err;
    });
    images.set(id, task);
    return task;
  }
  async function image(id) {
    const task = load(id,"high");
    const img = await task;
    // Hand ownership to the scene. Do not retain removed DOM subtrees or their listeners.
    if (images.get(id) === task) images.delete(id);
    return img.isConnected ? picture(photo(id),"high") : img;
  }

  // Replace the speculative queue on jumps. Visible photos never wait for the queue.
  const scenes = {
    1:[1], 2:[1,2,3], 7:[1,2,3,4,5,6], 4:[1,2,3,4,5,6],
    5:[2,3,4,5,6,7,8,9], 6:[7,8,9], 3:[7,8,9], 9:[], 10:[7,8,9]
  };
  let queue = [], busy = 0, entered = false, readyForPhotos = false;
  const seen = new Set();
  function pump() {
    if (document.hidden || !navigator.onLine || !readyForPhotos) return;
    while (busy < (slow ? 1 : 2) && queue.length) {
      const id = queue.shift();
      if (seen.has(id) || images.has(id)) continue;
      busy++;
      load(id, "low").catch(() => {}).finally(() => {
        busy--;
        pump();
      });
    }
  }
  function scene(id) {
    if (id !== 1 || body.dataset.view !== "outside") entered = true;
    if (entered) readyForPhotos = true;
    queue = [...(scenes[id] || [])];
    if (connection?.saveData) queue = queue.slice(0, 2);
    pump();
  }
  window.addEventListener("online", pump);
  document.addEventListener("visibilitychange", pump);

  function endIntro() {
    delete body.dataset.intro;
    delete body.dataset.skip;
  }
  async function open(reduced, control) {
    if (reduced) endIntro();
    const decor = Promise.allSettled(["sprig.webp","sound-kitten.webp"].map(src => picture(src,"high")));
    // Give a newly registered worker a short chance to record the player's own stream.
    const sound = Promise.race([control.catch(() => {}),pause(850)]).then(() => {
      if (!connection?.saveData) return window.postSound.prime();
    });
    decor.then(() => {
      readyForPhotos = true;
      if (!connection?.saveData) pump();
    });
    if (reduced) return;
    // Count the inline first frame towards the intro on a slow first navigation.
    const elapsed = performance.now();
    if (elapsed>2200) slow=true;
    const skip = setTimeout(()=>{
      if (body.dataset.intro==="waiting") body.dataset.skip="";
    },Math.max(0,2100-elapsed));
    await Promise.all([
      pause(Math.max(550, 1660 - elapsed)),
      Promise.race([Promise.allSettled([decor, sound]),pause(Math.max(950, 3300 - elapsed))])
    ]);
    clearTimeout(skip);
    if (!body.dataset.intro) return;
    body.dataset.intro = "welcome";
    await pause(1530);
    endIntro();
  }
  window.delivery = {open, endIntro, scene, photo, image, get slow(){return slow}};
})();
