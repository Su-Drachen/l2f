(() => {
  "use strict";
  const scenes = window.AlbumScenes || (window.AlbumScenes = {});
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  scenes[4] = function instant(root, api) {
    const state = api.state;
    state.cameraStep ??= 0;
    const camera = `
      <span class="ph-camera" aria-hidden="true">
        <i class="ph-strap"></i>
        <i class="ph-dial"></i>
        <span class="ph-leather"></span>
        <i class="ph-flash"></i><span class="ph-brand">INSTANT</span><i class="ph-finder"></i>
        <i class="ph-stripe"></i><i class="ph-lens"></i><i class="ph-shutter"></i>
        <i class="ph-exit"></i>
      </span>`;
    let developing;
    const front = `
      <span class="ph-front">
        <span class="ph-photo"><span class="ph-bath">正在显影</span></span>
        <span class="ph-inscription">我们俩</span>
      </span>`;

    // Pulling the paper out rebuilds its cover, but the same exposure keeps developing.
    function develop(slot, retry) {
      const bath = slot.querySelector(".ph-bath");
      bath.textContent = "正在显影";
      slot.classList.remove("ph-stalled");
      retry.hidden = true;
      developing ??= api.image(1);
      developing.then(image => {
        if (!slot.isConnected) return;
        image.alt = "我们的合照";
        image.draggable = false;
        slot.replaceChildren(image);
      }, () => {
        if (!slot.isConnected) return;
        developing = null;
        slot.classList.add("ph-stalled");
        bath.textContent = "相纸还没显影";
        retry.hidden = false;
      });
    }

    function render(keyboard = false) {
      const step = state.cameraStep;
      const extracted = step >= 2;
      root.innerHTML = `
        <section class="ph-scene ph-instant" data-step="${step}" aria-label="补上那张合照">
          ${extracted ? `
            <button type="button" class="ph-print" data-print>
              <span class="ph-turn">
                ${front}
                <span class="ph-back">
                  <span class="ph-quote">「还不是怪你没发合照嘛」</span>
                  <span class="ph-answer">这回我先发。</span>
                  <img src="sprig.webp" alt="" draggable="false">
                </span>
              </span>
            </button>` : `
            <header class="ph-title">
              <h2 class="scene-heading">补上那张合照</h2>
              <p>「感觉我们下次得发合照了呀」</p>
            </header>
            <div class="ph-kit">
              ${!step ? `
                <button type="button" class="ph-body" data-shutter aria-label="按下快门，拍一张合照">${camera}</button>` : `
                <div class="ph-body">${camera}</div>
                <div class="ph-guide">
                  <button type="button" data-print class="ph-feed" aria-label="抽出合照">${front}</button>
                </div>`}
            </div>`}
          <p class="ph-hint" role="status"><span></span>
            <button type="button" class="ph-retry" hidden>重新显影</button>
          </p>
        </section>`;

      const hint = root.querySelector(".ph-hint span");
      const button = root.querySelector("button");
      if (step) {
        const slot = root.querySelector(".ph-photo");
        const retry = root.querySelector(".ph-retry");
        const sprig = root.querySelector(".ph-back img");
        if (sprig) sprig.onerror = () => { sprig.hidden = true; };
        retry.onclick = () => {
          button.focus({preventScroll:true});
          develop(slot, retry);
        };
        develop(slot, retry);
      }
      if (keyboard) button.focus({preventScroll:true});
      if (!step) {
        hint.textContent = "按下红色快门";
        button.onclick = event => {
          api.sound("peg");
          state.cameraStep = 1;
          render(event.detail === 0);
        };
      } else if (!extracted) {
        hint.textContent = "轻点相纸，或向下抽出";
        function take(keyboard) {
          api.sound("paper");
          const from = button.getBoundingClientRect();
          state.cameraStep = 2;
          render(keyboard);
          const print = root.querySelector(".ph-print");
          if (reduced.matches || !print.animate) return;
          const to = print.getBoundingClientRect();
          const x = from.left + from.width / 2 - to.left - to.width / 2;
          const y = from.top + from.height / 2 - to.top - to.height / 2;
          print.animate([
            {transform:`translate(${x}px,${y}px) scale(${from.width/to.width})`},
            {transform:"rotate(-1.8deg)"}
          ], {duration:650,easing:"cubic-bezier(.2,.75,.17,1)"});
        }
        let startY = null;
        button.onpointerdown = event => {
          if (event.button !== 0 || !event.isPrimary) return;
          startY = event.clientY;
          button.setPointerCapture(event.pointerId);
        };
        button.onpointermove = event => {
          if (startY === null || !event.isPrimary) return;
          button.style.setProperty("--ph-pull", Math.max(0, Math.min(72, event.clientY - startY)) + "px");
        };
        button.onlostpointercapture = () => {
          startY = null;
          button.style.removeProperty("--ph-pull");
        };
        button.onpointerup = event => {
          if (startY !== null && event.isPrimary && event.clientY - startY > 20) take(false);
        };
        button.onclick = event => take(event.detail === 0);
      } else {
        function face() {
          const flipped = Boolean(state.flipped);
          button.classList.toggle("ph-reverse", flipped);
          button.setAttribute("aria-label", flipped ? "还不是怪你没发合照嘛。这回我先发。翻回相片正面" : "我们的合照，轻点翻到背面");
          hint.textContent = flipped ? "再看一眼合照" : "翻到背面，有句话想说";
        }
        button.onclick = () => {
          api.sound("paper");
          state.flipped = !state.flipped;
          state.cameraStep = 3;
          face();
          api.done();
        };
        face();
      }
    }
    render();
    if (state.cameraStep === 3) api.done();
  };

  scenes[5] = function negatives(root, api) {
    const photos = [2,3,4,5,6];
    const lines = {
      1: ["10 月 3 日", "人家心里也在想你捏"],
      4: ["11 月 8 日", "嘿嘿，人家也想你了呢"]
    };
    const number = value => String(value).padStart(2, "0");
    root.innerHTML = `
      <section class="ph-scene ph-film">
        <h2 class="scene-heading">生活的底片</h2>
        <div class="ph-negative">
          <div class="ph-gate ph-empty" tabindex="0" role="group" aria-label="日常胶片，可左右滑动或用方向键切换">
            <div class="ph-leader" aria-hidden="true"></div>
            <div class="ph-strip">
              ${photos.map(() => '<span class="ph-frame" aria-hidden="true"></span>').join("")}
            </div>
          </div>
          <div class="ph-edge"><span>35 MM</span><output></output></div>
        </div>
        <div class="ph-controls">
          <button type="button" data-prev aria-label="上一张胶片"></button>
          <div class="ph-caption" aria-live="polite"></div>
          <button type="button" data-next aria-label="下一张胶片"></button>
        </div>
      </section>`;
    const gate = root.querySelector(".ph-gate");
    const strip = gate.querySelector(".ph-strip");
    const prev = root.querySelector("[data-prev]");
    const next = root.querySelector("[data-next]");
    const output = root.querySelector("output");
    const caption = root.querySelector(".ph-caption");
    const leader = gate.querySelector(".ph-leader");
    const frames = [...strip.children];
    const loading = new Set();
    let drag = null;
    let current = -1;
    let projected = -1;
    let queuedFrame;
    api.leave(() => clearTimeout(queuedFrame));
    const last = photos.length - 1;

    function project(i) {
      // Never scroll across an empty intermediate frame on a fast swipe or an End key.
      strip.classList.toggle("ph-jump", projected < 0 || Math.abs(i - projected) > 1);
      projected = i;
      gate.classList.remove("ph-empty", "ph-working");
      strip.style.setProperty("--ph-frame", -i*100 + "%");
      frames.forEach((slide, n) => slide.setAttribute("aria-hidden", String(n !== i)));
      output.textContent = number(i+1) + " / " + number(photos.length);
      const line = lines[i];
      caption.innerHTML = line
        ? `<span><small>${line[0]}</small>「${line[1]}」</span>`
        : `<span class="ph-guide-text">${!i ? "向左滑动胶片" : "左右滑动胶片"}</span>`;
      if (i < last) load(i + 1);
    }

    // The requested frame may be several swipes ahead of the one in the gate.
    // A late response may fill a slot but can never change the current selection.
    function load(i) {
      if (loading.has(i) || frames[i].firstChild) return;
      loading.add(i);
      api.image(photos[i]).then(image => {
        loading.delete(i);
        if (!api.active()) return;
        image.alt = "日常照片 " + (i+1);
        image.draggable = false;
        frames[i].append(image);
        if (current === i) project(i);
      }, () => {
        loading.delete(i);
        if (!api.active() || current !== i) return;
        gate.classList.remove("ph-working");
        caption.innerHTML = `<button class="ph-retry" type="button">重试第 ${number(i+1)} 张</button>`;
        caption.querySelector("button").onclick = () => {
          gate.focus({preventScroll:true});
          request(i);
        };
      });
    }

    function request(i) {
      clearTimeout(queuedFrame);
      if (frames[i].firstChild) return project(i);
      if (projected === -1) {
        leader.textContent = number(i+1);
        output.textContent = number(i+1) + " / " + number(photos.length);
      }
      gate.classList.add("ph-working");
      caption.innerHTML = `<span class="ph-guide-text ph-pending">第 ${number(i+1)} 张正在显影</span>`;
      // A quick series of swipes should spend bandwidth on the destination frame.
      if(projected<0 || loading.has(i)) load(i);
      else queuedFrame=setTimeout(()=>load(i),100);
    }

    function show(target) {
      const i = Math.min(last, Math.max(0, target));
      drag = null;
      strip.classList.remove("ph-dragging");
      strip.style.removeProperty("--ph-drag");
      if (current === i) return;
      if (current >= 0) api.sound("peg");
      current = api.state.frame = i;
      prev.disabled = i === 0;
      next.disabled = i === last;
      if (i === last) api.state.end = true;
      if (api.state.end) api.done();
      request(i);
    }
    show(api.state.frame || 0);
    prev.onclick = () => show(current-1);
    next.onclick = () => show(current+1);
    root.onkeydown = event => {
      const go = {ArrowLeft:current-1, ArrowRight:current+1, Home:0, End:last};
      if (typeof go[event.key] !== "number") return;
      event.preventDefault();
      event.stopPropagation();
      show(go[event.key]);
    };
    // A trackpad gesture can produce many inertial events. Advance only once per swipe.
    let lastWheel = -Infinity;
    gate.onwheel = event => {
      if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      if (event.timeStamp - lastWheel > 170) show(current + Math.sign(event.deltaX));
      lastWheel = event.timeStamp;
    };
    gate.onpointerdown = event => {
      if (event.button !== 0 || !event.isPrimary) return;
      drag = {x:event.clientX,id:event.pointerId};
      gate.setPointerCapture(event.pointerId);
      strip.classList.add("ph-dragging");
    };
    gate.onpointermove = event => {
      if (drag?.id !== event.pointerId) return;
      let delta = event.clientX - drag.x;
      if (projected !== current || !frames[current - Math.sign(delta)]?.firstChild) delta = 0;
      const width = gate.clientWidth;
      strip.style.setProperty("--ph-drag", Math.max(-width, Math.min(width, delta)) + "px");
    };
    gate.onpointerup = event => {
      if (drag?.id !== event.pointerId) return;
      const delta = drag.x - event.clientX;
      show(current + (Math.abs(delta) > Math.min(46, gate.clientWidth * .13) ? Math.sign(delta) : 0));
    };
    gate.onlostpointercapture = () => { if (drag) show(current); };
  };
})();
