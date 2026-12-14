(() => {
  "use strict";
  const scenes = window.AlbumScenes = window.AlbumScenes || {};
  const glyphs = {
    star: '<path d="m12 2 2.9 6.1 6.8 1-4.9 4.8 1.2 6.8-6-3.2-6 3.2 1.2-6.8-4.9-4.8 6.8-1Z"/>',
    game: '<path d="M8 7.2h8c2.7 0 4.7 2.3 5.2 5.2l.6 3.4c.5 2.6-2.2 4.1-4.1 2.3l-2.5-2.3H8.8l-2.5 2.3c-1.9 1.8-4.6.3-4.1-2.3l.6-3.4C3.3 9.5 5.3 7.2 8 7.2Z"/><path d="M7.4 10v4m-2-2h4m6.2-.9h.1m2.2 2.1h.1"/>',
    cup: '<path d="M4 9h13v5a6.5 6.5 0 0 1-13 0Zm13 .5h1.2a3.2 3.2 0 0 1 0 6.4H17M8 3.5v2m4-3v3M3 21h16"/>',
    camera: '<path d="M3 8h4l1.5-3h7L17 8h4v11H3Z"/><circle cx="12" cy="13.5" r="3.6"/>',
    spruce: '<path d="m12 2-4.3 6.1h2.5l-4.7 5.4h3.3l-4 4.8h14.4l-4-4.8h3.3l-4.7-5.4h2.5L12 2Zm0 16.5v3"/>',
    engine: '<path d="M2 18h19l-2.1-3.4H17v-4H8v4H6V8H3.3v7H2Zm8.5-7.5V6.8h5.2v3.7M3 6.2h3.4M10 5.4h6.4M1.5 22.6h21"/><circle cx="5.7" cy="19.4" r="1.6"/><circle cx="11.4" cy="19.4" r="1.6"/><circle cx="17.2" cy="19.4" r="1.6"/>',
    present: '<path d="M3 9h18v4H3Zm2 4v8h14v-8M12 9v12M12 9C6 9 4.3 5.6 6.2 3.9c1.8-1.6 4.5.6 5.8 5.1Zm0 0c6 0 7.7-3.4 5.8-5.1-1.8-1.6-4.5.6-5.8 5.1Z"/>'
  };
  function icon(name) {
    return '<svg class="mid-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + glyphs[name] + '</svg>';
  }
  function header(title, kicker) {
    return '<header class="mid-header"><p class="scene-kicker">' + kicker + '</p><h2 class="scene-heading">' + title + '</h2></header>';
  }
  const fruitNames = { berry: "草莓", cherry: "樱桃", blue: "蓝莓" };
  const fruitShape = (type) => `<i class="early-fruit early-fruit-${type}" aria-hidden="true"></i>`;

  function rememberFocus(root, selector, event) {
    if (event && event.detail === 0) root.querySelector(selector)?.focus();
  }

  // The cut edge and piped icing follow the same ellipse as the top of the sponge.
  function snowCake() {
    const icing = Array.from({length:23}, (_,i) => {
      const angle = 2 * Math.PI * i / 23;
      const x = 180 + Math.cos(angle) * 122;
      const y = 122 + Math.sin(angle) * 26;
      return `<use href="#ks-icing" x="${x}" y="${y}"/>`;
    }).join("");
    return `<svg class="ks-bakery" viewBox="0 0 360 252" aria-hidden="true">
      <defs>
        <linearGradient id="ks-crumb"><stop stop-color="#723c2b"/><stop offset=".19" stop-color="#b2673d"/><stop offset=".56" stop-color="#f0b474"/><stop offset=".86" stop-color="#a46042"/><stop offset="1" stop-color="#562b20"/></linearGradient>
        <linearGradient id="ks-cream"><stop stop-color="#bc8354"/><stop offset=".2" stop-color="#f4cca0"/><stop offset=".55" stop-color="#fff3d8"/><stop offset=".91" stop-color="#d4aa7a"/><stop offset="1" stop-color="#a9704c"/></linearGradient>
        <linearGradient id="ks-jam"><stop stop-color="#4a1c1e"/><stop offset=".32" stop-color="#a93229"/><stop offset=".68" stop-color="#bf4035"/><stop offset="1" stop-color="#4e1d19"/></linearGradient>
        <radialGradient id="ks-plate"><stop offset=".7" stop-color="#536c62"/><stop offset=".82" stop-color="#788579"/><stop offset=".9" stop-color="#203a39"/><stop offset=".95" stop-color="#426757"/><stop offset=".98" stop-color="#d5b16c"/><stop offset="1" stop-color="#714429"/></radialGradient>
        <radialGradient id="ks-frost"><stop stop-color="#fffaeb"/><stop offset=".8" stop-color="#f9e8ca"/><stop offset="1" stop-color="#eed6b1"/></radialGradient>
        <pattern id="ks-grain" width="18" height="13" patternUnits="userSpaceOnUse">
          <path d="M2 8h1m5-4h.5m2 6h.7m4-4h1m-13-5h.4" stroke="#56291a" stroke-linecap="round" stroke-width="1.4" opacity=".34"/>
          <path d="M6 9h1m6-6h1m2 8h1M1 4h1" stroke="#f4bf8e" stroke-linecap="round" opacity=".55"/>
        </pattern>
        <g id="ks-icing">
          <ellipse cy="1" rx="10" ry="4" fill="#9c6b3d" opacity=".3"/>
          <path d="M-10 0Q-9-4-5-5L0-12Q2-8 6-7Q11-5 10 0Q5 5-4 3Z" fill="url(#ks-cream)"/>
          <path d="M-7 0Q-5-4-2-6L0-11M1 1Q4-4 3-6" stroke="#fff0cf" stroke-width="1.7" fill="none"/>
        </g>
        <g id="ks-pine" stroke-linejoin="round">
          <path d="M-1-12V-1" stroke="#85543b" stroke-width="4"/>
          <path d="M0-64L-11-40L-6-42L-16-25L-8-27L-19-10Q0-5 19-10L9-27L16-24L6-42L11-40Z" fill="#2e5440" stroke="#b17d51" stroke-width="2.5"/>
          <path d="M-10-41L-4-54L-1-57L0-64L11-40Q5-45 3-45L1-43L-3-46Z M-15-24Q-1-32 15-25L7-32Q2-30 0-35L-4-31L-9-32Z M-18-10L-12-16L-7-15L-3-19L2-17L6-15L11-17L18-10Q3-13 0-11Q-3-13-18-10" fill="#fff0d0"/>
          <path d="M-5-38Q4-38 9-32M10-24Q6-19-11-20" stroke="#efbd74" stroke-width="1.2" fill="none"/>
          <circle cy="-65" r="2.7" fill="#ffd388"/><circle cy="-24" r="2" fill="#b43b2d"/><circle cx="-3" cy="-36" r="2.2" fill="#be4130"/>
        </g>
      </defs>
      <ellipse cx="180" cy="212" rx="167" ry="32" fill="#47372c"/>
      <ellipse cx="180" cy="208" rx="169" ry="32" fill="url(#ks-plate)"/>
      <ellipse cx="180" cy="205" rx="145" ry="26" fill="#172c29"/>
      <path d="M47 122H313V193C313 231 47 231 47 193Z" fill="url(#ks-crumb)"/>
      <path d="M47 122H313V193C313 231 47 231 47 193Z" fill="url(#ks-grain)"/>
      <path d="M47 148C47 187 313 187 313 148V172C313 211 47 211 47 172Z" fill="url(#ks-cream)"/>
      <path d="M47 154C47 193 313 193 313 154V164C313 203 47 203 47 164Z" fill="url(#ks-jam)"/>
      <path d="M47 122H313V133Q313 139 306 140V151Q301 158 298 151V144L277 151V160Q271 169 267 158V153Q244 158 217 158V170Q211 180 206 170V160Q172 161 132 158V166Q127 173 123 166V157L94 153V157Q89 165 84 156V151L65 145V151Q58 159 55 149V141Q44 134 47 122" fill="url(#ks-cream)"/>
      <ellipse cx="180" cy="122" rx="134" ry="31" fill="url(#ks-frost)"/>
      ${icing}
      <ellipse cx="119" cy="114" rx="39" ry="5" fill="#a47639" opacity=".28"/>
      <g stroke-linejoin="round">
        <path d="M87 77L113 54L143 77V113H87Z" fill="#b76b36" stroke="#eaaa68" stroke-width="3"/>
        <path d="M87 77L113 54L143 77V113H87Z" fill="url(#ks-grain)"/>
        <path d="M141 77L154 73V107L141 113" fill="#854627"/>
        <path d="M108 113V99A7 7 0 0 1 122 99V113M89 112H141M89 83V111M139 83V111" stroke="#ffe4bb" fill="#814123" stroke-width="2.7"/>
        <circle cx="118" cy="104" r="1.3" fill="#f5c179"/>
        <path d="M133 61V43H141V69" fill="#884425"/><path d="M132 43H142" stroke="#fff1d0" stroke-width="4" stroke-linecap="round"/>
        <path d="M82 78L112 47L128 49L159 76L146 82L113 56L82 83Z" fill="#7b3b21" stroke="#bd7341" stroke-width="2"/>
        <path d="M81 79L112 45L128 47L160 76L147 79L145 75L138 74L137 70L129 68L127 64L120 58L114 56L107 59L106 62L101 64L97 70L92 71L91 76Z" fill="#fff4d9"/>
        <g class="ks-lamps" stroke="#fce3b6" stroke-width="1.8"><path d="M94 87H104V99H94ZM126 87H136V99H126Z"/><circle cx="114" cy="75" r="5"/></g>
        <path d="M99 87V99M94 93H104M131 87V99M126 93H136" stroke="#a96737" stroke-width="1.5"/>
      </g>
      <use href="#ks-pine" x="236" y="111"/>
      <use href="#ks-pine" transform="translate(262 116) scale(.72)"/>
    </svg>`;
  }

  scenes[3] = function cake(root, api) {
    const s = api.state;
    s.cakeStep ??= 0;
    s.fruits ??= [];
    function render() {
      const step = s.cakeStep;
      const cakeLabels = ["挑几颗喜欢的水果放在雪地里。", "替姜饼小屋点一盏灯吧。", "闭上眼睛，许一个只有你知道的愿望。", "蜡烛吹灭了，小屋还为你亮着灯。"];
      const fruitBits = s.fruits.map((fruit, i) => `<span class="early-topping top-${i}">${fruitShape(fruit)}</span>`).join("");
      const tray = `<div class="early-fruit-tray" aria-label="挑选蛋糕上的水果">${Object.entries(fruitNames).map(([key, label]) =>
        `<button data-fruit="${key}" aria-pressed="${s.fruits.includes(key)}">${fruitShape(key)}<span>${label}</span></button>`).join("")}</div>`;
      const actions = ["插上蜡烛", "点亮蜡烛", "许好了，吹蜡烛"];
      root.innerHTML = `<section class="early-scene early-cake-scene stage-${step}">
        ${header("许一个愿望","圣诞夜 · 姜饼小屋")}
        <div class="early-cake-table" aria-hidden="true">
          <div class="early-cake-light"></div>
          ${snowCake()}
          ${step === 3 ? '<div class="early-wish-stars"><i></i><i></i><i></i></div>' : ''}
          ${step > 0 ? '<div class="early-candle"><i class="early-wick"></i>' + (step === 2 ? '<b class="early-flame"></b>' : step === 3 ? '<b class="early-smoke">∿</b>' : '') + '</div>' : ''}
          ${fruitBits}</div>
        <p class="hint early-stage-note" role="status">${cakeLabels[step]}</p>
        ${step === 0 ? tray : ""}
        ${step < 3 ? `<button class="action early-cake-action" data-cake-action ${step === 0 && !s.fruits.length ? 'disabled' : ''}>${actions[step]}</button>` : ''}
        </section>`;
      root.querySelectorAll("[data-fruit]").forEach(button => {
        button.onclick = (event) => {
          const k = button.dataset.fruit;
          s.fruits = s.fruits.includes(k) ? s.fruits.filter(v => v !== k) : [...s.fruits, k];
          render();
          rememberFocus(root, `[data-fruit="${k}"]`, event);
        };
      });
      const next = root.querySelector("[data-cake-action]");
      if (next) next.onclick = (event) => {
        api.sound(step===2?"paper":"peg");
        s.cakeStep++;
        render();
        rememberFocus(root, "[data-cake-action]", event);
      };
      if (step === 3) api.done();
    }
    render();
  };

  // A two-colour train engraving, printed along the bottom edge of the ticket.
  const railway = `<svg class="ks-railway" viewBox="0 0 384 65" aria-hidden="true">
    <defs>
      <pattern id="ks-hatching" width="3" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(36)">
        <path d="M1 0V4" stroke="currentColor" stroke-width="1.4"/>
      </pattern>
      <g id="ks-coach">
        <path d="M0 15H52V1H0ZM-1-2H53V0H-1"/><path d="M3 5H49" stroke="#f4e6c4" stroke-dasharray="4 2" stroke-width="6"/>
        <circle cx="9" cy="16" r="3"/><circle cx="43" cy="16" r="3"/>
      </g>
      <path id="ks-spruce" d="M0 0V-11L-6-10L-3-16L-5-16L-2-23H-4L.5-36L4-23H2L5-16H3L7-10L1-11V0Z"/>
    </defs>
    <g fill="currentColor">
      <circle cx="274" cy="20" r="15" fill="#a84939" opacity=".76"/>
      <path d="M0 25L30 12L56 19L78 8L119 30L161 18L187 30L208 22L241 30L279 21L303 26L345 8L359 17L384 5V64H0Z" opacity=".22"/>
      <path d="M0 31L52 16L79 28L121 17L194 32L228 23L263 34L311 17L344 29L384 15V65H0Z" fill="url(#ks-hatching)" opacity=".65"/>
      <path d="M0 54L45 38L110 47L164 39L208 47L272 44L330 32L384 36V65H0Z" opacity=".4"/>
      <path d="M0 51H384V53H0ZM5 56H380V57H5Z"/>
      <g class="ks-train">
        <use href="#ks-coach" x="53" y="32"/><use href="#ks-coach" x="108" y="32"/><use href="#ks-coach" x="163" y="32"/>
        <g transform="translate(219 25)">
          <path d="M-2 1H19V4H-2ZM0 5H17V10H44Q50 11 50 16V20H54L59 24H0Z"/>
          <path d="M4 6H13V13H4Z" fill="#e9d7b0"/>
          <path d="M35 12V5L32 1H43L41 6V12ZM22 11V6H28V11Z"/>
          <circle cx="9" cy="22" r="5"/><circle cx="26" cy="21" r="5"/><circle cx="42" cy="22" r="4"/>
          <path d="M8 21H42" stroke="#edd8ad" stroke-width="1.4"/>
          <path d="M37-1Q39-8 26-6Q21-14 11-11Q6-17-10-15Q-18-22-38-19Q-51-23-66-18Q-37-20-29-16Q-15-15-10-10Q11-13 16-7Q26-8 37-1" opacity=".6"/>
        </g>
      </g>
      <path d="M0 47Q23 39 49 51Q81 60 127 62H270Q309 59 348 37L384 31V65H0Z"/>
      <use href="#ks-spruce" transform="translate(9 57) scale(1.52)"/><use href="#ks-spruce" transform="translate(27 59) scale(1.27)"/>
      <use href="#ks-spruce" x="42" y="58"/><use href="#ks-spruce" x="49" y="62"/>
      <use href="#ks-spruce" x="321" y="56"/><use href="#ks-spruce" x="333" y="49"/>
      <use href="#ks-spruce" transform="translate(350 52) scale(1.2)"/><use href="#ks-spruce" transform="translate(367 56) scale(1.55)"/>
      <use href="#ks-spruce" x="379" y="43"/>
    </g>
  </svg>`;

  scenes[6] = function ticket(root, api) {
    root.innerHTML = `<section class="mid-scene mid-ticket-scene">
      ${header("给下次见面留张票","圣诞夜班列车")}
      <div class="mid-ticket-board">
        <div class="mid-ticket-main">
          <div class="mid-ticket-line mid-rail-heading"><span>两人同行</span><span>Nº 0923</span></div>
          <div class="mid-ticket-route">我这里 <span aria-hidden="true">⟶</span> 你那里</div>
          <p>「反正咱俩马上要见到啦」</p>
          <div class="mid-ticket-line"><span>不限车次</span><span>见面有效</span></div>
          ${railway}
        </div>
        <button type="button" class="mid-ticket-stub" aria-label="拼合右边的票根">
          <b>票根</b><em>0923</em><i aria-hidden="true"></i>
          <span class="mid-rail-seal" aria-hidden="true">${icon("engine")}<small>已检票</small></span>
        </button>
      </div>
      <div class="mid-ticket-promise" role="status"></div>
      <p class="hint mid-ticket-hint">轻点票根，或把它向左推。</p>
    </section>`;
    const board = root.querySelector(".mid-ticket-board");
    const stub = root.querySelector(".mid-ticket-stub");
    const hint = root.querySelector(".mid-ticket-hint");
    const promise = root.querySelector(".mid-ticket-promise");
    let start = null;
    function join() {
      start = null;
      if (!api.state.joined) api.sound("seal");
      api.state.joined = true;
      board.classList.add("mid-ticket-joined");
      stub.style.removeProperty("--mid-pull");
      stub.disabled = true;
      hint.hidden = true;
      promise.innerHTML = '<p>下次见面，一起去散个步吧。<br>走到哪儿算哪儿。</p>';
      api.done();
    }
    stub.addEventListener("pointerdown", e => {
      if (e.button !== 0) return;
      start = e.clientX;
      stub.setPointerCapture(e.pointerId);
    });
    stub.addEventListener("pointermove", e => {
      if (start === null) return;
      const shift = Math.max(0, start-e.clientX);
      stub.style.setProperty("--mid-pull", Math.min(shift, 40)+"px");
      if (shift >= 22) join();
    });
    const reset = () => {start=null; stub.style.removeProperty("--mid-pull");};
    stub.addEventListener("pointercancel", reset);
    stub.addEventListener("lostpointercapture", reset);
    stub.addEventListener("click", join);
    if (api.state.joined) join();
  };

  const phrases = ["哎呀", "嘿嘿真的嘛", "那这下更睡不着了捏"];
  function printSnowflake(ctx, x, y, radius, ink) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(1, radius * .075);
    ctx.lineCap = "round";
    for (let arm = 0; arm < 6; arm++) {
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(0, -radius);
      ctx.moveTo(-radius * .22, -radius * .72);
      ctx.lineTo(0, -radius * .48); ctx.lineTo(radius * .22, -radius * .72);
      ctx.stroke();
      ctx.rotate(Math.PI / 3);
    }
    ctx.restore();
  }
  function frost(ctx, pane, w, h) {
    // One dawn sky seen through three panes, each with a different ice pattern.
    let seed = 41 + pane;
    const rnd = () => ((seed = Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296;
    const sky = ctx.createLinearGradient(0,0,0,h);
    for (const [p,c] of [[0,"#82a7bf"],[.32,"#c4d9dd"],[.55,"#fce4c1"],[.74,"#b6cbd2"],[1,"#87a6bb"]]) sky.addColorStop(p,c);
    ctx.fillStyle = sky;
    ctx.fillRect(0,0,w,h);
    const sunX = w * (1.5 - pane), sunY = h * .52;
    const light = ctx.createRadialGradient(sunX,sunY,w*.06,sunX,sunY,w*.78);
    light.addColorStop(0,"#fffde3");light.addColorStop(.26,"#ffe7b4a1");light.addColorStop(1,"#ffe9be00");
    ctx.fillStyle = light;
    ctx.fillRect(0,0,w,h);
    for (let layer=0;layer<3;layer++) {
      ctx.fillStyle = ["#7998ae9c","#658da1bd","#32627b99"][layer];
      ctx.beginPath();ctx.moveTo(0,h);
      for (let x=0;x<=w;x+=2) {
        const z=x+pane*(w+35);
        const y=h*(.65+.1*layer)+Math.cos(z*.014+layer)*23+Math.cos(z*.028+layer*.9)*8+rnd()*5;
        ctx.lineTo(x,y);
        if (layer && rnd()<.32) {
          ctx.lineTo(x+3,y-rnd()*48-14); ctx.lineTo(x+6,y);
        }
      }
      ctx.lineTo(w,h);ctx.fill();
    }
    const haze = ctx.createRadialGradient(w*.5,h*.48,w*.2,w*.5,h*.5,w*.82);
    haze.addColorStop(0,"#deeff138");haze.addColorStop(.6,"#cee4ef5e");haze.addColorStop(1,"#f7fcf8d9");
    ctx.fillStyle=haze;ctx.fillRect(0,0,w,h);
    for (let j=0;j<32000;j++) {
      ctx.fillStyle=j%3 ? "#fffef33d" : "#40798f20";
      ctx.fillRect(rnd()*w,rnd()*h,1.7,1.7);
    }
    for (let j=0;j<38;j++) {
      const x=rnd()<.5 ? rnd()*w*.22 : w-rnd()*w*.22;
      ctx.save();ctx.translate(x,rnd()*h);ctx.rotate(rnd()*Math.PI);
      printSnowflake(ctx,0,0,6+rnd()*34,"#f0ffff84");
      ctx.restore();
    }
    printSnowflake(ctx,w*.5,h*.4,w*.147,"#fbffffe6");
    ctx.globalCompositeOperation="destination-out";
    ctx.strokeStyle="#000";ctx.lineCap="round";ctx.lineWidth=w*.4;
  }
  scenes[7] = function scratchCards(root, api) {
    const opened = api.state.opened || (api.state.opened = [false,false,false]);
    root.innerHTML = `<section class="mid-scene mid-scratch-scene">
      ${header("那天早上，没睡着","十月三日 · 08:42")}
      <div class="mid-cards">${phrases.map((_,i) => `
        <div class="mid-scratch-card">
          <button type="button" class="mid-scratch-face" aria-label="擦亮第 ${i+1} 扇窗">
            <span aria-hidden="true"></span><canvas aria-hidden="true"></canvas>
          </button>
        </div>`).join("")}
      </div>
      <p class="hint mid-scratch-hint">擦去三扇窗上的霜，也可以轻点。</p>
      <div class="mid-chat-return" aria-live="polite"></div>
    </section>`;
    const cards = [...root.querySelectorAll(".mid-scratch-face")];
    const chat = root.querySelector(".mid-chat-return");
    const hint = root.querySelector(".mid-scratch-hint");
    function complete() {
      if (!opened.every(Boolean)) return;
      hint.hidden = true;
      chat.innerHTML = '<p class="mid-msg mine"><small>我</small>人家一直在想你，睡不着了捏</p><p class="mid-msg"><small>你</small>哎呀</p><p class="mid-msg"><small>你</small>人家心里也在想你捏</p><p class="mid-msg mine"><small>我</small>嘿嘿真的嘛</p><p class="mid-msg mine"><small>我</small>那这下更睡不着了捏</p>';
      api.done();
    }
    cards.forEach((btn,i) => {
      const canvas = btn.querySelector("canvas");
      const label = btn.querySelector("span");
      label.textContent = phrases[i];
      function reveal() {
        if (!opened[i]) api.sound("paper");
        opened[i]=true;
        btn.classList.add("mid-scratched");
        btn.parentElement.classList.add("mid-house-lit");
        btn.setAttribute("aria-label", phrases[i]);
        btn.setAttribute("aria-disabled","true");
        complete();
      }
      if (opened[i]) {reveal(); return;}
      const w = canvas.width=264, h = canvas.height=440;
      const ctx = canvas.getContext("2d", {willReadFrequently:true});
      if (ctx) frost(ctx,i,w,h);
      let last=null, start=null, moved=false, activeId=null;
      let lastSample=0;
      const coords=e => {const b=canvas.getBoundingClientRect(); return {x:(e.clientX-b.left)*w/b.width,y:(e.clientY-b.top)*h/b.height};};
      function erase(p, force = false) {
        if (!last || opened[i] || !ctx) return;
        ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();
        last=p;
        const now=performance.now();
        if(!force && now-lastSample<55)return;
        lastSample=now;
        const rgba=ctx.getImageData(0,0,w,h).data;
        let clear=0, checked=0;
        for(let y=6;y<h;y+=12)for(let x=6;x<w;x+=12){
          if(rgba[4*(y*w+x)+3]<60)clear++;
          checked++;
        }
        if(clear/checked>=.18)reveal();
      }
      btn.addEventListener("pointerdown",e=>{
        if(opened[i]||activeId!==null||e.button!==0)return;
        btn.setPointerCapture(e.pointerId);activeId=e.pointerId;moved=false;start=last=coords(e);
      });
      btn.addEventListener("pointermove",e=>{
        if(activeId!==e.pointerId||!start||opened[i])return;
        const p=coords(e);if(Math.hypot(p.x-start.x,p.y-start.y)>6)moved=true;
        erase(p);
      });
      btn.addEventListener("pointerup", e => {
        if (activeId===e.pointerId && moved && last) erase(coords(e),true);
      });
      const release=()=>{activeId=null;last=null;start=null;};
      btn.addEventListener("pointercancel",release);
      btn.addEventListener("lostpointercapture",release);
      btn.addEventListener("click",e=>{if(!opened[i] && (e.detail===0||!moved))reveal();});
    });
  };

  const prizes = [
    {icon:"game",title:"陪你打游戏券",text:"你挑游戏，我陪你开一局。"},
    {icon:"cup",title:"一起喝点什么券",text:"找个靠窗的位置，把最近的事慢慢聊完。"},
    {icon:"camera",title:"再拍一张合照券",text:"下次见面，把我们两个都拍进去。"}
  ];
  const secretPrize = {grand:true,icon:"star",title:"自选心愿",text:""};
  const wishSegmenter=typeof Intl!=="undefined" && typeof Intl.Segmenter==="function" ? new Intl.Segmenter("zh",{granularity:"grapheme"}) : null;
  function wishCharacters(text) {
    if (wishSegmenter) return Array.from(wishSegmenter.segment(text),item=>item.segment);
    // Older browsers still keep joined emoji, flag pairs and combining marks together.
    return text.match(/(?:\r\n|[\u{1f1e6}-\u{1f1ff}]{2}|[\s\S])[\p{M}\u{1f3fb}-\u{1f3ff}\u{e0020}-\u{e007f}]*(?:\u200d.[\p{M}\u{1f3fb}-\u{1f3ff}\u{e0020}-\u{e007f}]*)*/gu) || [];
  }
  function wrapWish(ctx, text) {
    const lines=[];
    for (const paragraph of text.trim().split(/\r\n|[\r\n\u2028\u2029]/)) {
      if (!paragraph.trim()) {
        if (lines.length && lines[lines.length-1]!=="") lines.push("");
        continue;
      }
      let line="";
      for (const unit of wishCharacters(paragraph)) {
        const width=/^[，。！？、；：”」）》]$/.test(unit) ? 650 : 618;
        if (line && ctx.measureText(line+unit).width>width) {
          lines.push(line);
          line="";
        }
        line+=unit;
      }
      lines.push(line);
    }
    return lines;
  }
  function couponImage(prize) {
    const c=document.createElement("canvas");c.width=960;c.height=540;
    const ctx=c.getContext("2d");
    const wishFont='28px "Microsoft YaHei","PingFang SC","Segoe UI Emoji","Apple Color Emoji",sans-serif';
    let wishLines=[];
    if (prize.grand) {
      ctx.font=wishFont;
      wishLines=wrapWish(ctx,prize.text);
      if (wishLines.length>3) c.height+=(wishLines.length-3)*42;
    }
    ctx.fillStyle="#204335"; ctx.fillRect(0,0,c.width,c.height);
    for (let row=0;row<Math.ceil(c.height/120);row++) {
      for (let col=0;col<9;col++) printSnowflake(ctx, col*121+(row%2)*55, row*120, 24, "#617764");
    }
    if (prize.grand) {
      const paperHeight=c.height-96, bottom=c.height-48;
      const velvet=ctx.createLinearGradient(48,48,912,bottom);
      velvet.addColorStop(0,"#612632");velvet.addColorStop(.52,"#863846");velvet.addColorStop(1,"#56232e");
      ctx.fillStyle=velvet;ctx.fillRect(48,48,864,paperHeight);
      ctx.strokeStyle="#dfbf85";ctx.lineWidth=2;ctx.strokeRect(58,58,844,paperHeight-20);ctx.strokeRect(65,65,830,paperHeight-34);
      const foil=ctx.createLinearGradient(98,0,171,0);
      foil.addColorStop(0,"#b68b55");foil.addColorStop(.3,"#ecd098");foil.addColorStop(.57,"#f6dfae");foil.addColorStop(1,"#b58c58");
      ctx.fillStyle=foil;ctx.fillRect(98,48,73,paperHeight);
      ctx.strokeStyle="#a47e4b";ctx.lineWidth=1;
      for (const x of [103,166]) {ctx.beginPath();ctx.moveTo(x,48);ctx.lineTo(x,bottom);ctx.stroke();}
      for (const y of [98,163,c.height-164,c.height-99]) printSnowflake(ctx,134,y,13,"#a47c4e");
      // An embossed heart seal fastens the ribbon across the folded note.
      ctx.save();ctx.translate(0,(c.height-540)/2);
      ctx.beginPath();ctx.arc(134,270,42,0,Math.PI*2);ctx.fillStyle="#e7c78a";ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.arc(134,270,36,0,Math.PI*2);ctx.stroke();
      ctx.beginPath();ctx.moveTo(134,287);
      ctx.bezierCurveTo(98,264,125,244,134,260);
      ctx.bezierCurveTo(145,243,169,264,134,287);
      ctx.fillStyle="#79343e";ctx.fill();ctx.restore();
      const center=533;
      ctx.textAlign="center";ctx.fillStyle="#f1d292";ctx.font='23px "Microsoft YaHei",sans-serif';
      ctx.fillText("隐藏大奖",center,153);
      ctx.strokeStyle="#c9a575";ctx.beginPath();
      ctx.moveTo(center-110,145);ctx.lineTo(center-67,145);
      ctx.moveTo(center+67,145);ctx.lineTo(center+110,145);ctx.stroke();
      ctx.fillStyle="#ffedc4";ctx.font='bold 51px "Songti SC","SimSun",serif';
      ctx.fillText(prize.title,center,232,620);
      ctx.fillStyle="#fff0da";ctx.font=wishFont;
      const firstBaseline=320-Math.min(2,wishLines.length-1)*21;
      wishLines.forEach((line,i)=>ctx.fillText(line,center,firstBaseline+i*42,650));
      printSnowflake(ctx,center,c.height-127,14,"#dbba80");
      return c.toDataURL("image/png");
    }
    ctx.fillStyle="#f5e9cd";ctx.fillRect(48,48,864,444);
    ctx.strokeStyle="#ad8a58";ctx.lineWidth=2;ctx.strokeRect(63,63,834,414);
    ctx.strokeRect(70,70,820,400);
    ctx.fillStyle="#843c45";ctx.fillRect(100,48,66,444);
    ctx.fillStyle="#d4af74";ctx.fillRect(106,48,2,444);ctx.fillRect(158,48,2,444);
    for (let y=112;y<472;y+=80) printSnowflake(ctx,133,y,19,"#ebcd98");
    const center=526;
    ctx.textAlign="center";ctx.fillStyle="#795742";ctx.font="21px Georgia, serif";ctx.fillText("NOËL  /  ADMIT TWO",center,131);
    ctx.fillStyle="#853e46";ctx.font='24px "Microsoft YaHei", sans-serif';ctx.fillText("圣诞约会兑换券",center,179);
    ctx.fillStyle="#304639";ctx.font='bold 50px "Microsoft YaHei", sans-serif';ctx.fillText(prize.title,center,263,676);
    ctx.font='27px "Microsoft YaHei", sans-serif';ctx.fillText(prize.text,center,324,676);
    ctx.strokeStyle="#bda16b";ctx.beginPath();ctx.moveTo(432,370);ctx.lineTo(620,370);ctx.stroke();
    ctx.fillStyle="#67513e";ctx.font='22px "Microsoft YaHei", sans-serif';ctx.fillText("下次见面可用 · 两人同行",center,424);
    return c.toDataURL("image/png");
  }
  const wishRequests = new Map();
  const wishOutcomes = new Map();
  async function postWish(wishEndpoint, wish) {
    // The robot cannot acknowledge cross-origin browser requests or deduplicate them.
    // Record the attempt before posting, including an interrupted or timed-out attempt.
    let marker="";
    if (typeof crypto!=="undefined" && crypto.subtle) try {
      const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(wishEndpoint+"\n"+wish));
      marker="l2f.wish."+Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,"0")).join("");
    } catch { /* In-session duplicate protection still works without persistent markers. */ }
    function remember(result) {
      if (marker) try {sessionStorage.setItem(marker,result);} catch {}
      return result;
    }
    if (marker) try {
      const previous=sessionStorage.getItem(marker);
      if (previous==="submitted" || previous==="uncertain") return previous;
    } catch {}
    if (!navigator.onLine) return "offline";
    remember("uncertain");
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),16000);
    try {
      const response=await fetch(wishEndpoint,{
        method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=UTF-8"},
        body:JSON.stringify({msgtype:"text",text:{content:"纪念邮局 · 自选心愿\n"+wish}}),
        credentials:"omit",referrerPolicy:"no-referrer",signal:controller.signal
      });
      return remember(response.type==="opaque" || response.ok ? "submitted" : "uncertain");
    } catch {
      return remember("uncertain");
    } finally {clearTimeout(timer);}
  }
  function wishTicket(holder, state) {
    const form = document.createElement("form");
    const endpoint = window.albumWishEndpoint;
    form.className = "mid-wish-form";
    form.innerHTML = `<textarea class="mid-wish-field" aria-label="你的心愿，最多一百六十字" rows="2" placeholder="这一次，听你的……" required></textarea>
      <div class="mid-wish-actions">
        <button type="button" class="action mid-save">保存</button>
        <button type="button" class="quiet mid-wish-send">确定</button>
      </div>
      <div class="mid-wish-review" hidden>
        <p>确认保存吗？</p>
        <div class="mid-wish-actions">
          <button type="button" class="quiet mid-wish-cancel">取消</button>
          <button type="button" class="action mid-wish-confirm">确认</button>
        </div>
      </div>
      <span class="mid-wish-status" role="status" aria-live="polite"></span>`;
    holder.querySelector("a.mid-save").remove();
    holder.querySelector(".mid-grand-coupon p").replaceWith(form);
    const field = form.querySelector("textarea");
    const actions = form.querySelector(".mid-wish-actions");
    const save = form.querySelector(".mid-save");
    const send = form.querySelector(".mid-wish-send");
    const review = form.querySelector(".mid-wish-review");
    const cancel = form.querySelector(".mid-wish-cancel");
    const confirm = form.querySelector(".mid-wish-confirm");
    const status = form.querySelector(".mid-wish-status");
    send.hidden = !endpoint;
    field.value = state.wishDraft || "";
    let reviewedWish = "";
    function closeReview() {
      reviewedWish = "";
      actions.hidden = false;
      review.hidden = true;
    }
    function formatSendMessage(result, fromSave) {
      if (result === "submitted") return fromSave ? "已生成心愿券图片，保存成功。" : "保存成功";
      if (result === "offline") return fromSave ? "已生成心愿券图片，保存失败。" : "保存失败";
      return fromSave
        ? "已生成心愿券图片；未能确认是否保存，为避免重复保存已停止重试。"
        : "未能确认是否保存，为避免重复保存已停止重试。";
    }
    function submitWish(wish, fromSave = false) {
      if (!endpoint || !wish || wishRequests.has(wish)) return;
      send.disabled = true;
      status.textContent = fromSave ? "已生成心愿券图片，正在保存……" : "正在保存……";
      const task = (async () => {
        const result = await postWish(endpoint, wish).catch(() => "uncertain");
        if (result === "offline") wishRequests.delete(wish);
        else wishOutcomes.set(wish, result);
        state.lastSend = {wish, message: formatSendMessage(result, fromSave)};
        if (form.isConnected && field.value.trim() === wish) updateDraft();
        return result;
      })();
      wishRequests.set(wish, task);
      return task;
    }
    function updateDraft() {
      const letters = wishCharacters(field.value);
      if (letters.length > 160) field.value = letters.slice(0,160).join("");
      if (field.value !== state.wishDraft) {
        closeReview();
        status.textContent = "";
      }
      state.wishDraft = field.value;
      const wish = field.value.trim();
      save.disabled = !wish;
      send.disabled = !wish || wishRequests.has(wish);
      if (wish && state.lastSend?.wish === wish) status.textContent = state.lastSend.message;
      else if (wish && wishOutcomes.has(wish)) status.textContent = formatSendMessage(wishOutcomes.get(wish), false);
      else if (wish && wishRequests.has(wish)) status.textContent = "正在保存……";
      return wish;
    }
    form.addEventListener("submit", event => event.preventDefault());
    field.addEventListener("input", event => { if (!event.isComposing) updateDraft(); });
    field.addEventListener("compositionend", updateDraft);

    save.onclick = () => {
      const wish = updateDraft();
      if (!wish) return;
      const download = document.createElement("a");
      download.download = "自选心愿券.png";
      download.href = couponImage({...secretPrize, text:wish});
      download.hidden = true;
      form.append(download);
      download.click();
      download.remove();
      if (endpoint && !wishRequests.has(wish)) {
        submitWish(wish, true);
      } else if (endpoint && wishOutcomes.has(wish)) {
        status.textContent = formatSendMessage(wishOutcomes.get(wish), true);
      } else if (endpoint && wishRequests.has(wish)) {
        status.textContent = "已生成心愿券图片，正在保存……";
      } else {
        status.textContent = "已生成心愿券图片。";
      }
    };
    send.onclick = () => {
      const wish = updateDraft();
      if (!endpoint || !wish || send.disabled) return;
      reviewedWish = wish;
      actions.hidden = true;
      review.hidden = false;
      status.textContent = "";
      cancel.focus({preventScroll:true});
    };
    cancel.onclick = () => {
      closeReview();
      send.focus({preventScroll:true});
    };
    confirm.onclick = () => {
      const wish = updateDraft();
      if (!reviewedWish || wish !== reviewedWish || send.disabled || !form.isConnected) return;
      closeReview();
      submitWish(wish, false);
    };
    const initialWish = field.value.trim();
    const pendingTask = initialWish && !wishOutcomes.has(initialWish) && wishRequests.get(initialWish);
    if (pendingTask) {
      pendingTask.then(() => {
        if (form.isConnected && field.value.trim() === initialWish) updateDraft();
      });
    }
    updateDraft();
  }
  function celebrateWish(machine, reducedMotion) {
    const shower=document.createElement("div");
    shower.className="mid-win-burst";
    shower.setAttribute("aria-hidden","true");
    machine.append(shower);
    const width=shower.clientWidth, height=shower.clientHeight;
    const colours=["#ffe29b","#db727c","#88bdb0","#eeba52","#f4b6af","#fff0ce"];
    const launcher='<span class="mid-pop-launcher"><svg viewBox="0 0 80 80" focusable="false">'+
      '<g transform="rotate(37 40 40)" stroke-linejoin="round">'+
      '<path d="M35 60q-12 9-3 13t-8 3" fill="none" stroke="#e2bd7e" stroke-width="2"/>'+
      '<path d="M22 18q17 10 36 0l-5 43q-13 9-26 0Z" fill="var(--barrel)" stroke="#796044" stroke-width="2"/>'+
      '<path d="m24 31 32-5-1 9-30 6zm2 18 28-5-.8 7-26.5 5z" fill="#dcb97a"/>'+
      '<path d="m27 30 4 30m20-32-3 29" fill="none" stroke="#ffebc8" opacity=".37"/>'+
      '<path d="M27 59q13 6 26 0v3q-13 9-26 0z" fill="#dfb376"/>'+
      '<ellipse cx="40" cy="18" rx="18.5" ry="6.2" fill="#f0d198" stroke="#755838" stroke-width="1.3"/>'+
      '<ellipse cx="40" cy="17" rx="15.1" ry="3.5" fill="#513b36"/>'+
      '<path d="m40 34 2 4.3 4.7.6-3.5 3.2.9 4.7-4.1-2.3-4.3 2.3.9-4.7-3.5-3.2 4.9-.6z" fill="#fff0bf" stroke="#986b40"/>'+
      '</g></svg></span>';
    for (let side=0;side<2;side++) {
      const source=document.createElement("div");
      source.className="mid-pop-side"+(side ? " right" : "");
      source.innerHTML=launcher;
      for (let i=0;!reducedMotion && i<26;i++) {
        const paper=document.createElement("i");
        const n=i+side*7;
        const reach=width*(.07+((n*17)%41)/80);
        const arc=height*(.29+((n*19)%53)/107);
        paper.className="mid-pop-paper"+(i%5===0 ? " star" : i%5===2 ? " ribbon" : "");
        paper.style.cssText=
          "--paper:"+colours[n%colours.length]+";--tilt:"+n*17+"deg;--turn:"+(n%2?155:-137)+"deg;--finish:"+(n%2?335:-276)+"deg;"+
          "--delay:"+(115+(n%6)*14)+"ms;--flight:"+(1110+(n*29)%436)+"ms;"+
          "--rise-x:"+reach*.31+"px;--rise-y:"+(-arc*.80)+"px;--apex-x:"+reach*.55+"px;--apex-y:"+(-arc)+"px;"+
          "--fall-x:"+reach*.78+"px;--fall-y:"+(-arc*.68)+"px;--end-x:"+reach+"px;--end-y:"+(n*9%62-25)+"px";
        source.append(paper);
      }
      shower.append(source);
    }
    setTimeout(()=>shower.remove(),1850);
  }
  scenes[8] = function slot(root, api) {
    root.innerHTML='<section class="mid-scene mid-slot-scene">'+header("下次见面，做点什么","圣诞市集 · 两个人的礼物铺")+
      '<div class="mid-machine"><div class="mid-slot-body"><div class="mid-shop-awning" aria-hidden="true"></div><i class="mid-rivet r1"></i><i class="mid-rivet r2"></i><i class="mid-rivet r3"></i><i class="mid-rivet r4"></i><div class="mid-slot-name"><span>✦</span> 约 会 机 <span>✦</span></div><div class="mid-reels" aria-hidden="true"><i></i><i></i><i></i></div><div class="mid-slot-foot" aria-hidden="true"><i></i></div></div><button type="button" class="mid-lever" aria-label="拉动摇杆，抽取约会券"><span></span></button></div>'+
      '<p class="hint mid-slot-hint">向下拉动右边的摇杆，或轻点红球。</p><div class="mid-prize" aria-live="polite"></div></section>';
    const machine=root.querySelector(".mid-machine"), reels=[...root.querySelectorAll(".mid-reels i")], lever=root.querySelector(".mid-lever"), prizeEl=root.querySelector(".mid-prize"), hint=root.querySelector(".mid-slot-hint");
    // The last ticket stays in the tray. The streak belongs to this visit.
    let completedDraws = 0;
    let busy = false, startY = null, pulled = false;
    function receipt(prize) {
      reels.forEach(el=>{el.innerHTML=icon(prize.icon);});
      machine.classList.toggle("mid-secret-win", Boolean(prize.grand));
      prizeEl.classList.toggle("mid-wish-prize", Boolean(prize.grand));
      hint.hidden=true;
      const label = prize.grand ? "隐藏大奖" : "圣诞约会兑换券";
      prizeEl.innerHTML = '<div class="mid-coupon'+(prize.grand ? ' mid-grand-coupon' : '')+'"><i class="mid-coupon-ribbon" aria-hidden="true"></i><span>'+icon(prize.grand ? "star" : "present")+' '+label+'</span><strong></strong><p></p></div><a class="quiet mid-save"></a>';
      prizeEl.querySelector("strong").textContent = prize.title;
      prizeEl.querySelector("p").textContent = prize.text;
      const link=prizeEl.querySelector(".mid-save");
      if (prize.grand) wishTicket(prizeEl,api.state);
      else {
        link.textContent="保存约会券";link.download=prize.title+".png";
        link.href=couponImage(prize);
      }
      api.done();
    }
    function spin() {
      if(busy||!api.active())return;
      busy=true;startY=null;
      api.sound("peg");
      machine.querySelector(".mid-win-burst")?.remove();
      const restoreFocus = document.activeElement === lever;
      lever.disabled=true;machine.classList.remove("mid-secret-win");machine.classList.add("mid-spinning");
      hint.hidden=false;hint.textContent="咔哒……你的圣诞礼物要出来了。";prizeEl.replaceChildren();
      const secretSpin = completedDraws + 1 === 6;
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const lastTurn = still ? 1 : secretSpin ? 12 : 9;
      let turns=0;
      const timer=setInterval(()=>{
        if(!api.active()||!machine.isConnected){clearInterval(timer);return;}
        turns++;
        if(turns < lastTurn) {
          reels.forEach((el,j)=>{el.innerHTML=icon(prizes[(turns+j)%prizes.length].icon);});
          return;
        }
        clearInterval(timer);
        completedDraws++;
        api.sound("paper");
        const previous = api.state.prize;
        if (secretSpin) api.state.prize = "secret";
        else if (Number.isInteger(previous)) api.state.prize = (previous + 1 + Math.floor(Math.random()*(prizes.length-1))) % prizes.length;
        else api.state.prize = Math.floor(Math.random()*prizes.length);
        machine.classList.remove("mid-spinning");lever.disabled=false;busy=false;
        receipt(secretSpin ? secretPrize : prizes[api.state.prize]);
        if (secretSpin) celebrateWish(machine,still);
        if (restoreFocus && document.activeElement === document.body) lever.focus({preventScroll:true});
      },85);
    }
    lever.addEventListener("pointerdown",e=>{if(!e.isPrimary||e.button!==0)return;pulled=false;startY=e.clientY;lever.setPointerCapture(e.pointerId);});
    lever.addEventListener("pointermove",e=>{if(e.isPrimary&&startY!==null&&e.clientY-startY>19){pulled=true;spin();}});
    lever.addEventListener("lostpointercapture",()=>{startY=null;});
    lever.addEventListener("keydown",e=>{if(e.repeat && (e.key==="Enter" || e.key===" "))e.preventDefault();});
    lever.addEventListener("click",e=>{if(!pulled || e.detail===0)spin();});
    if(api.state.prize === "secret")receipt(secretPrize);
    else if(Number.isInteger(api.state.prize))receipt(prizes[api.state.prize]);
    else reels.forEach((el,i)=>{el.innerHTML=icon(["spruce","present","star"][i]);});
  };
})();
