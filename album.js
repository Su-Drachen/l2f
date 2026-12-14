(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const menu = $("menu");
  const stampDrawings = [
    "m12 2-5 6h3l-6 7h4l-4 5h16l-4-5h4l-6-7h3zm0 18v2",
    "m4 12 1-8 5 4q2-1 4 0l5-4 1 8q1 7-8 7t-8-7zm3 6 7 3 3-2m-8-6h.1m5.8 0h.1",
    "M4 20h16M5 18v-5q2-3 4 0 2-3 5 0 3-3 5 0v5zM11 11V7h2v4m-1-5q-3-1 1-5 2 4-1 5z",
    "M3 8h4l2-3h6l2 3h4v12H3zm13 6a4 4 0 1 1-8 0 4 4 0 1 1 8 0zm1-4h2",
    "M3 5h18v14H3zm4 0v14m10-14v14M3 9h4m-4 6h4m10-6h4m-4 6h4m-12 1 2-3 2 1 2-3",
    "M4 17h16l-3-8h-4v5H8V6H4zm-1-11h6m4 3V6h3v3M4 21l1-2m14 2-1-2m-12-2a2 2 0 1 0 4 0m4 0a2 2 0 1 0 4 0",
    "M12 2v20m-9-15 18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4m15 9-4 1 1 4M6 19l1-4-4-1M18 5l-1 4 4 1",
    "M3 9h18v4H3zm2 4v8h14v-8m-7-4v12m0-12q-9 0-7-4 3-4 7 4zm0 0q9 0 7-4-3-4-7 4z",
    "M10 6h4V4h-4zm2-2V1m0 5a7 7 0 1 0 .1 0zm-6 8q6 4 12 0m-10 3q4 2 8 0",
    "M12 6q-4-3-10-2v15q6-1 10 2 4-3 10-2V4q-6-1-10 2zm0 0v15m4-16v7l2-2 2 1V5"
  ];
  const nativeDialogs = typeof menu.showModal === "function" && typeof menu.close === "function";
  const menuShade = $("menu-shade");
  const appFrame = document.querySelector(".app-frame");
  function openDialog(dialog, initialFocus) {
    if (nativeDialogs) dialog.showModal();
    else {
      menuShade.hidden = false;
      document.documentElement.classList.add("menu-fallback-open");
      dialog.setAttribute("open", "");
    }
    initialFocus.focus();
    if (!nativeDialogs) {
      appFrame.setAttribute("inert", "");
      appFrame.setAttribute("aria-hidden", "true");
    }
  }
  function closeDialog(dialog, returnFocus) {
    if (nativeDialogs) dialog.close();
    else {
      appFrame.removeAttribute("inert");
      appFrame.removeAttribute("aria-hidden");
      dialog.removeAttribute("open");
      menuShade.hidden = true;
      document.documentElement.classList.remove("menu-fallback-open");
    }
    returnFocus.focus({preventScroll:true});
  }
  function openMenu() {openDialog(menu, menu.querySelector('[aria-current="step"]'));}
  function closeMenu() {closeDialog(menu, $("catalogue"));}

  const offlineLabel = $("offline-label");
  const delivery = window.delivery;
  const workerURL = new URL("sw.js", document.baseURI);
  async function timed(promise, ms, message) {
    let timer;
    try {
      return await Promise.race([promise, new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(message)), ms);
      })]);
    } finally { clearTimeout(timer); }
  }
  async function register() {
    if (!window.isSecureContext || !("serviceWorker" in navigator)) {
      throw new Error("这个浏览器暂时不能保存离线副本。");
    }
    const sw = navigator.serviceWorker;
    const registration = window.albumRegistration || sw.register(workerURL, {scope:"./", updateViaCache:"none"});
    window.albumRegistration = null;
    let worker = sw.controller;
    if (worker?.scriptURL === workerURL.href) {
      // A cached visit must not depend on GitHub being reachable for an update.
      registration.catch(() => {});
    } else {
      await timed(registration, 25000, "连接离线存储超时。");
      worker = (await timed(sw.ready, 25000, "离线存储尚未就绪。")).active;
    }
    return worker;
  }
  let controller;
  async function offlinePack() {
    const worker = await (controller ||= register());
    return new Promise((resolve, reject) => {
      const channel = new MessageChannel();
      let timer;
      function finish(action, value) {
        clearTimeout(timer);
        channel.port1.close();
        action(value);
      }
      function arm() {
        clearTimeout(timer);
        timer = setTimeout(() => finish(reject, new Error("等待素材下载超时。")), 125000);
      }
      channel.port1.onmessage = ({data}) => {
        if (data.type === "progress") {
          offlineLabel.textContent = "正在收藏　" + data.done + " / " + data.total;
          arm();
        } else if (data.type === "ready") finish(resolve, data);
        else if (data.type === "error") finish(reject, new Error(data.message));
      };
      channel.port1.onmessageerror = () => finish(reject, new Error("离线存储没有响应。"));
      arm();
      try {
        worker.postMessage({type:"PREPARE", track:window.postSound.track, slow:delivery.slow}, [channel.port2]);
      }
      catch (error) { finish(reject, error); }
    });
  }

  // The menu and the reading order share one source. The last stamp is a bonus.
  const book = [
    [1, "来信", "回到第一晚"],
    [2, "初识", "十月的早晨"],
    [7, "私语", "去拍合照"],
    [4, "合照", "看一卷胶片"],
    [5, "胶片", "去车站"],
    [6, "票根", "许个愿"],
    [3, "许愿", "去挂照片"],
    [9, "灯串", "翻开纪念册"],
    [10, "今天", ""],
    [8, "约会券", "回到邮局"]
  ];
  const stage = $("stage"), route = document.querySelector(".route");
  const start = stage.innerHTML;
  const entries = new Map(), states = new Map(), collected = new Set();
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let activeId, onLeave, innerBack, hasVoice = null;
  const num = n => String(n).padStart(2,"0");
  const current = () => book.findIndex(([id]) => id === activeId);
  book.forEach(([id,name], index) => {
    const item = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.innerHTML = `<i class="chapter-stamp" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"><path d="${stampDrawings[id-1]}"/></svg></i>
      <span class="stamp-label"><small>${id===8 ? "附赠" : num(index+1)}</small>${name}</span>`;
    btn.onclick = () => {closeMenu();navigate(id, id === 1 ? "outside" : undefined)};
    item.append(btn);
    $("menu-list").append(item);
    entries.set(id,btn);
  });

  function refresh(){
    const [id, , forward] = book[current()];
    const view = document.body.dataset.view;
    route.hidden = ["outside","return","approach"].includes(view);
    $("back").querySelector("span").textContent = view==="gift" ? "回到雪夜" : id===1 || id===8 ? "回到邮局" : "上一页";
    $("next").hidden = !collected.has(id) || [1,8,10].includes(id);
    $("next").querySelector("span").textContent = forward;
    book.forEach(([key,title],i) => {
      const btn=entries.get(key);
      btn.classList.toggle("collected",collected.has(key));
      btn.setAttribute("aria-label", (key===8?"随信附赠":"第"+(i+1)+"幕")+"，"+title+(collected.has(key)?"，已盖章":""));
      if(key===id)btn.setAttribute("aria-current","step");
      else btn.removeAttribute("aria-current");
    });
  }
  function next(){
    if(collected.has(activeId) && current()<book.length-1)navigate(book[current()+1][0]);
  }
  function navigate(id, view, initial=false){
    if (!initial) delivery.endIntro();
    if (onLeave) onLeave();
    onLeave = innerBack = null;
    activeId = id;
    document.body.dataset.chapter = id;
    document.body.dataset.view = view || (id===1 ? "envelope" : "inside");
    const root = document.createElement("div");
    root.className = "scene-host";
    stage.replaceChildren(root);
    if (!states.has(id)) states.set(id,{});
    const active = () => root.isConnected;
    const api = {
      active, state:states.get(id), opening:start, photo:delivery.photo, image:delivery.image,
      get hasVoice(){return hasVoice},
      sound:window.postSound.effect,
      reduced:reduce.matches,
      next:()=>{if(active())next()},
      done:()=>{if(active()){collected.add(id);refresh()}},
      view:value=>{
        if (!active()) return;
        document.body.dataset.view=value;
        if (value==="approach") {
          delivery.endIntro();
          delivery.scene(1);
        }
        refresh();
      },
      leave:handler=>{onLeave=handler},
      back:handler=>{innerBack=handler},
      gift:()=>navigate(8,"gift"),
      replay:()=>{states.clear();collected.clear();navigate(1,"outside")}
    };
    refresh();
    window.AlbumScenes[id](root,api);
    delivery.scene(id);
    if ([6,3,9,10,8].includes(id)) planCollection(2000);
    if(!initial){
      $("announce").textContent = book[current()][1];
      stage.focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  }
  $("home").onclick=()=>navigate(1,"outside");
  $("back").onclick=()=>{
    if(innerBack && innerBack())return;
    if(document.body.dataset.view==="gift")navigate(10,"return");
    else if(activeId===1 || activeId===8)navigate(1,"outside");
    else navigate(book[current()-1][0]);
  };
  $("next").onclick=next;
  $("catalogue").onclick=openMenu;
  $("close-menu").onclick=closeMenu;
  menuShade.onclick=closeMenu;
  menu.onclick=e=>{
    const r=menu.getBoundingClientRect();
    if(e.target===menu && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))closeMenu();
  };
  if(!nativeDialogs)menu.onkeydown=e=>{
    if(e.key==="Escape")closeMenu();
    if(e.key!=="Tab")return;
    const keys=Array.from(menu.querySelectorAll("button:not([hidden])"));
    const first=keys[0],last=keys[keys.length-1];
    if(e.shiftKey && e.target===first){e.preventDefault();last.focus()}
    else if(!e.shiftKey && e.target===last){e.preventDefault();first.focus()}
  };
  let collecting=false, collectedAll=false, background;
  function planCollection(delay) {
    if (!controller || collecting || collectedAll || navigator.connection?.saveData) return;
    clearTimeout(background);
    background=setTimeout(cacheInBackground, delay);
  }
  async function cacheInBackground(){
    if (collecting || collectedAll) return;
    clearTimeout(background);
    collecting=true;
    $("retry-offline").hidden=true;
    offlineLabel.textContent="正在收藏照片和音乐";
    try{
      const state=await offlinePack();
      hasVoice=state.hasVoice;
      collectedAll=true;
      offlineLabel.textContent="照片和音乐已收藏，可离线阅读";
    }catch{
      controller=null;
      offlineLabel.textContent="离线收藏未完成，仍可在线阅读";
      $("retry-offline").textContent="重试";
      $("retry-offline").hidden=false;
    }finally{collecting=false}
  }
  $("retry-offline").onclick=cacheInBackground;
  navigate(1,"outside",true);
  clearTimeout(window.entryTimer);
  $("retry-entry").hidden=true;
  if(location.protocol==="file:"){
    offlineLabel.textContent="本地纪念册";
    delivery.open(reduce.matches,Promise.resolve());
  }else{
    offlineLabel.textContent="随阅读进度收藏";
    $("retry-offline").textContent="现在全部收藏";
    $("retry-offline").hidden=false;
    controller=register();
    delivery.open(reduce.matches,controller);
    controller.then(worker=>{
      // A completed visit is available immediately, even when the device is now offline.
      const result=new MessageChannel();
      const timer=setTimeout(()=>result.port1.close(),4000);
      result.port1.onmessage=({data})=>{
        clearTimeout(timer);
        result.port1.close();
        if(data.type==="ready") cacheInBackground();
      };
      worker.postMessage({type:"STATUS"},[result.port2]);
    }).catch(()=>{
      controller=null;
      offlineLabel.textContent="暂时无法离线收藏";
      $("retry-offline").textContent="重试";
    });
    planCollection(delivery.slow ? 65000 : 35000);
    window.addEventListener("online",()=>{if(!controller) cacheInBackground()});
  }
})();
