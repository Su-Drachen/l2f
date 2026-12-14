(() => {
  "use strict";

  const scenes = window.AlbumScenes || (window.AlbumScenes = {});
  const wallPhotos = [
    { number: 7, label: "第一张照片" },
    { number: 8, label: "第二张照片" },
    { number: 9, label: "第三张照片" }
  ];

  const giftBow = `<svg class="fn-gift-bow" viewBox="0 0 76 45" aria-hidden="true" focusable="false">
    <g stroke="#d9a870" stroke-linejoin="round" stroke-width="1.1">
      <path fill="#873741" d="M36 21C20 19 2 24 1 14C0 3 11 0 17 4C25 8 31 15 38 19C43 10 59 -1 68 4C76 9 72 19 65 20Q52 22 41 21L56 34L46 32L44 40L36 24Q30 37 21 43L22 35L13 35Q26 29 32 21Z"/>
      <path d="M6 15Q16 7 33 19Q13 16 6 15ZM43 19Q57 9 68 10Q59 17 43 19Z" fill="#582830" stroke="#b16a54"/>
      <path d="M34 17Q39 15 42 18L40 24Q36 25 32 21Z" fill="#9b5049"/>
    </g></svg>`;
  const bookCover = window.AlbumBook = `<i aria-hidden="true"></i>${giftBow}<span>以后可以<br>慢慢了解</span>`;

  function pineGarland() {
    const cuttings = Array.from({length: 27}, (_, i) => {
      const t = i / 26;
      const y = 11 + 24 * Math.sin(Math.PI * t);
      const direction = i < 13 ? -1 : 1;
      return `<use href="#fn-fir-cutting" transform="translate(${Math.round(800 * t)} ${y.toFixed(1)}) scale(${direction} 1) rotate(${(i % 3 - 1) * 6})"/>`;
    }).join("");
    return `<div class="fn-holiday-garland" aria-hidden="true">
      <svg class="fn-fir-chain" viewBox="0 0 800 68" preserveAspectRatio="none" focusable="false">
        <defs><g id="fn-fir-cutting" stroke-linecap="round" fill="none">
          <path stroke="#304a36" stroke-width="4.5" d="M-4 2Q12 -2 29 -9M6 1L16 11"/>
          <path stroke="#597650" stroke-width="2.2" d="M1 1L5 -10M4 0L12 -13M8 -2L18 -14M12 -3L24 -14M17 -5L29 -13M4 1L16 10M10 -2L24 6M16 -5L30 1M22 -7L34 -5"/>
          <path stroke="#94a076" stroke-width="1.05" d="M-1 1L3 -6M6 -1L11 -10M14 -4L23 -11M12 -3L23 3M23 -7L31 -8"/>
          <path stroke="#a28c5e" stroke-width=".75" d="M-2 2L29 -10"/>
        </g></defs>
        <path d="M0 11Q400 63 800 11" fill="none" stroke="#445d41" stroke-width="6"/>${cuttings}
        <path d="M0 13C110 8 115 57 204 35S300 56 399 37S496 56 596 35S704 32 800 11" fill="none" stroke="#c5a46d" stroke-width="1.25"/>
        <path d="M356 34Q388 23 400 1Q412 23 444 34" fill="none" stroke="#d9bd82" stroke-width="1.3"/>
      </svg>
      <i class="fn-bauble"></i><i class="fn-bauble"></i><i class="fn-bauble"></i><i class="fn-bauble"></i>
      <div class="fn-star-lamp"><svg viewBox="0 0 48 49" focusable="false">
        <path class="fn-star-enamel" d="M24 2L30 16L46 18L34 29L37 45L24 37L10 45L13 29L2 18L18 16Z"/>
        <path d="M24 4L24 25L45 18M24 25L36 43M24 25L11 43M24 25L4 18" fill="none" stroke="currentColor" stroke-width="1.1"/>
        <circle cx="24" cy="25" r="2" fill="currentColor"/>
      </svg></div></div>`;
  }

  function rememberFocus(root, selector) {
    const element = root.querySelector(selector);
    if (element) element.focus({ preventScroll: true });
  }

  scenes[9] = function lightWall(root, api) {
    const state = api.state;
    if (!Array.isArray(state.hung)) state.hung = [];
    root.innerHTML = `
      <div class="fn-scene fn-wall-scene">
        <header class="fn-intro">
          <h2 class="scene-heading">灯下的我们</h2>
          <p class="hint fn-wall-hint"><span></span>
            <button class="fn-retry" type="button" hidden>重新显影</button>
          </p>
        </header>
        <div class="fn-line-stage">
          <div class="fn-rope" aria-hidden="true"></div>
          ${pineGarland()}
          <div class="fn-hanging"></div>
        </div>
        <div class="fn-shelf"></div>
        <span class="fn-readout" role="status" aria-live="polite"></span>
      </div>`;
    const wall = root.querySelector(".fn-hanging");
    const shelf = root.querySelector(".fn-shelf");
    const hint = root.querySelector(".fn-wall-hint span");
    const retry = root.querySelector(".fn-retry");
    const live = root.querySelector(".fn-readout");
    const failed = new Set();
    // Each print keeps its own face as it moves from the shelf to the string.
    const faces = new Map(wallPhotos.map(({number}, i) => {
      const face = document.createElement("span");
      face.className = "fn-photo-face";
      face.innerHTML = `<span class="fn-backmark" aria-hidden="true">0${i+1}</span>`;
      return [number, face];
    }));

    function updateHint() {
      const complete = state.hung.length === wallPhotos.length;
      retry.hidden = failed.size === 0;
      hint.textContent = failed.size
        ? complete ? "空夹子留给下次。" : "背面也能挂。"
        : complete ? "还剩一个夹子，留给下次见面。" : "把照片挂上去，灯就亮了。";
    }

    function reveal(photo) {
      const face = faces.get(photo.number);
      api.image(photo.number).then(image => {
        if (!api.active()) return;
        image.alt = photo.label;
        image.draggable = false;
        face.replaceChildren(image);
        if (!api.reduced && face.animate) {
          face.animate([
            {transform:"perspective(420px) rotateY(-70deg)",opacity:.25},
            {transform:"perspective(420px) rotateY(0deg)",opacity:1}
          ], {duration:460, easing:"ease-out"});
        }
      }, () => {
        if (!api.active()) return;
        failed.add(photo.number);
        updateHint();
      });
    }
    retry.onclick = () => {
      rememberFocus(root, ".fn-shelf button");
      for (const photo of wallPhotos) if (failed.delete(photo.number)) reveal(photo);
      updateHint();
    };

    function hang(number, keyboard = false) {
      if (state.hung.includes(number)) return;
      api.sound("peg");
      state.hung.push(number);
      paint(number);
      live.textContent = state.hung.length < wallPhotos.length
        ? `已挂好 ${state.hung.length} 张，共三张。`
        : "三张照片挂好了，中央的星灯也亮了。请翻开下一幕的纪念册。";
      if (keyboard) rememberFocus(root, state.hung.length === wallPhotos.length ? ".fn-open-book" : ".fn-loose-photo");
    }

    function paint(last) {
      const complete = state.hung.length === wallPhotos.length;
      wall.parentElement.classList.toggle("fn-star-lit", complete);
      updateHint();
      wall.innerHTML = wallPhotos.map((photo, index) => {
        const isHung = state.hung.includes(photo.number);
        return `
          <div class="fn-clip-slot ${isHung ? "fn-lit" : ""}" style="--fn-tilt:${[-6, 4, -3][index]}deg">
            <i class="fn-bulb" aria-hidden="true"></i>
            <i class="fn-peg" aria-hidden="true"></i>
            ${isHung ? `<div class="fn-print fn-hung-photo ${last === photo.number ? "fn-just-hung" : ""}" data-photo="${photo.number}"></div>` : ""}
          </div>`;
      }).join("") + `<div class="fn-clip-slot fn-future ${complete ? "fn-lit" : ""}">
        <i class="fn-bulb" aria-hidden="true"></i><i class="fn-peg" aria-hidden="true"></i>
      </div>`;
      for (const print of wall.querySelectorAll(".fn-hung-photo")) {
        print.append(faces.get(Number(print.dataset.photo)));
      }

      if (complete) {
        shelf.innerHTML = `<button class="fn-closed-book fn-open-book" type="button" aria-label="拆开纪念册，翻到今天">${bookCover}</button>`;
        api.done();
        shelf.querySelector(".fn-open-book").addEventListener("click", () => api.next());
        return;
      }
      shelf.innerHTML = wallPhotos.filter(photo => !state.hung.includes(photo.number)).map(photo => `
        <button class="fn-print fn-loose-photo" type="button" data-photo="${photo.number}" aria-label="挂起${photo.label}"></button>`).join("");
      shelf.querySelectorAll("button").forEach(button => {
        const number = Number(button.dataset.photo);
        button.append(faces.get(number));
        let startX, startY, moved = false, rejectClick = false;
        function clearDrag() {
          button.classList.remove("fn-dragging");
          button.style.removeProperty("--fn-dx");
          button.style.removeProperty("--fn-dy");
          wall.classList.remove("fn-drop-ready");
          startX = startY = undefined;
        }
        button.addEventListener("pointerdown", event => {
          if (event.button !== 0 || !event.isPrimary) return;
          startX = event.clientX;
          startY = event.clientY;
          moved = rejectClick = false;
          button.setPointerCapture(event.pointerId);
        });
        button.addEventListener("pointermove", event => {
          if (startX === undefined) return;
          const dx = event.clientX - startX, dy = event.clientY - startY;
          if (!moved && Math.hypot(dx, dy) < 6) return;
          moved = true;
          button.classList.add("fn-dragging");
          button.style.setProperty("--fn-dx", dx + "px");
          button.style.setProperty("--fn-dy", dy + "px");
          wall.classList.add("fn-drop-ready");
        });
        button.addEventListener("pointerup", event => {
          if (startX === undefined) return;
          const frame = wall.getBoundingClientRect();
          const onWall = event.clientX >= frame.left - 8 && event.clientX <= frame.right + 8 &&
            event.clientY >= frame.top - 32 && event.clientY <= frame.bottom + 15;
          rejectClick = moved;
          clearDrag();
          if (moved && onWall) hang(number);
        });
        button.addEventListener("pointercancel", () => { rejectClick = true; clearDrag(); });
        button.addEventListener("click", event => { if (!rejectClick || event.detail === 0) hang(number, event.detail === 0); });
      });
    }
    paint();
    wallPhotos.forEach(reveal);
  };
})();
