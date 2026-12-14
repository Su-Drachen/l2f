(() => {
  "use strict";
  const canvas = document.getElementById("winter-landscape");
  const frame = canvas.parentElement;
  const flakes = document.getElementById("flurries");
  const railway = document.getElementById("railway");
  const ctx = flakes.getContext("2d");
  const wide = matchMedia("(min-aspect-ratio: 11/10)");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let variant, width, height, particles, raf, last = 0;
  const rand = Math.random;

  function fit() {
    const mode = wide.matches ? "wide" : "portrait";
    if (mode !== variant) {
      variant = mode;
      const house = window.paintWinter(canvas, mode);
      frame.style.setProperty("--house-x", house.x * 100 + "%");
      frame.style.setProperty("--house-y", house.y * 100 + "%");
      frame.style.setProperty("--house-w", house.w * 100 + "%");
    }
    width = flakes.clientWidth;
    height = flakes.clientHeight;
    const scale = Math.min(devicePixelRatio || 1, 1.6);
    flakes.width = Math.round(width * scale);
    flakes.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    particles = Array.from({length:Math.min(170, Math.ceil(width * height / 5200))}, () => {
      const depth = rand() ** 2;
      return {x:rand()*width, y:rand()*height, radius:0.48 + 1.32*depth,
        speed:10 + 24*depth, phase:rand()*6.28, opacity:.15 + rand()*.5};
    });
    pauseOrPlay();
  }

  function drift(t) {
    raf = requestAnimationFrame(drift);
    if (t - last < 32) return;
    const dt = Math.min(.06, (t-last)/1000);
    last = t;
    ctx.clearRect(0,0,width,height);
    ctx.fillStyle = "#f4faff";
    for (const p of particles) {
      p.x += (Math.cos(t*.00055+p.phase)*.43-.21)*p.speed*dt;
      p.y += p.speed*dt;
      if (p.y > height+3) {p.y=-3;p.x=rand()*width}
      if (p.x < -3) p.x=width+3;
      ctx.globalAlpha = p.opacity;
      ctx.beginPath();
      ctx.arc(p.x,p.y,p.radius,0,Math.PI*2);
      ctx.fill();
    }
  }
  let railAspect;
  function pauseOrPlay() {
    cancelAnimationFrame(raf);
    ctx.clearRect(0,0,width,height);
    if(document.body.dataset.chapter === "6") {
      const aspect = railway.clientWidth / railway.clientHeight;
      if (railAspect !== aspect && Number.isFinite(aspect)) {
        window.paintRailway(railway,wide.matches,aspect);
        railAspect=aspect;
      }
    }
    if (!still.matches && !document.hidden && ["outside","return"].includes(document.body.dataset.view)) {
      raf=requestAnimationFrame(drift);
    }
  }
  let resize;
  window.addEventListener("resize",()=>{cancelAnimationFrame(resize);resize=requestAnimationFrame(fit)});
  document.addEventListener("visibilitychange",pauseOrPlay);
  still.addEventListener?.("change",pauseOrPlay);
  new MutationObserver(pauseOrPlay).observe(document.body, {attributes:true,attributeFilter:["data-view","data-chapter"]});
  fit();
  let stamp;
  window.drawPostage = target => {
    if (!stamp) {
      stamp = document.createElement("canvas");
      window.paintWinter(stamp,"stamp");
    }
    target.width = target.height = stamp.width;
    target.getContext("2d").drawImage(stamp,0,0);
  };
})();
