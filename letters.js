(() => {
  "use strict";
  const scenes = window.AlbumScenes;
  const postage = `<span class="ink-stamp" aria-hidden="true">
    <span class="perforations"><canvas></canvas></span>
    <span class="cancel-mark">圣诞特投<b>09 · 23</b>23:33</span>
  </span>`;
  const kitten = `<img class="postcat" alt="" src="sound-kitten.webp" draggable="false">`;
  const focus = el => el?.focus({preventScroll:true});
  const wax = `<span class="seal"><span class="wax"><i></i><i></i><i></i><i></i><i></i></span></span>`;

  scenes[1] = (root, api) => {
    function letter(arrive){
      api.view("envelope");
      root.innerHTML = `<section class="stationery ${arrive ? "delivered" : ""}">
        <div class="airmail">
          ${postage}
          <div class="salutation">
            <p class="special">两个人的纪念邮局</p>
            <h2>亲爱的你，</h2>
            <p>那天你说，要用一晚上琢磨透我。<br>这封回信，我写到了圣诞。</p>
          </div>
          <button type="button" class="envelope-prop" aria-label="拆开火漆信封">
            <span class="stock" aria-hidden="true">
              <span class="message-edge"></span><span class="fold-bottom"></span><span class="flap"></span>
              ${wax}<span class="to">致　亲爱的你</span>
            </span>
            <img class="sprig" src="sprig.webp" alt="" draggable="false">
            <span class="underlight">轻触火漆拆信</span>
          </button>
        </div>
      </section>`;
      window.drawPostage(root.querySelector("canvas"));
      const button = root.querySelector(".envelope-prop");
      if(arrive)focus(button);
      button.onclick = () => {
        button.disabled=true;
        api.sound("seal");
        button.classList.add("unseal");
        setTimeout(()=>{
          if(!api.active())return;
          api.done();
          api.next();
        },api.reduced?0:840);
      };
    }
    if(document.body.dataset.view!=="outside"){letter(false);return}
    root.innerHTML=api.opening;
    const enter=root.querySelector(".enter-house");
    enter.onclick=()=>{
      enter.disabled=true;
      if(document.body.dataset.intro)enter.closest(".opening").hidden=true;
      window.postSound.unlock();
      api.view("approach");
      setTimeout(()=>{if(api.active())letter(true)},api.reduced?0:780);
    };
  };

  scenes[2] = (root,api) => {
    root.innerHTML = `<section class="paper-chat">
      <div class="chat-paper">
        <h2 class="letter-date"><span>九月二十三日</span><time datetime="2026-09-23T23:33">23:33</time></h2>
        <p>哈哈哈哈，你也有这个<br>小猫的表情包呀</p>
        <button class="chat-cat" data-cat aria-label="摸摸小猫，读那晚的对话" type="button">${kitten}<span>摸摸小猫</span></button>
        <div class="chat-reply" aria-live="polite" hidden>
          <p>等我一晚上琢磨透你</p>
          <p>以后可以慢慢了解</p>
        </div>
      </div>
    </section>`;
    const cat=root.querySelector("[data-cat]");
    function speak(){
      api.state.read=true;
      cat.querySelector("span").hidden=true;
      cat.classList.add("purr");
      cat.setAttribute("aria-label","再摸摸小猫");
      root.querySelector(".chat-reply").hidden=false;
      api.done();
    }
    if(api.state.read)speak();
    cat.onclick=()=>{
      api.sound("peg");
      if(!api.state.read)speak();
      else if(!api.reduced)cat.querySelector("img").animate([{rotate:"0deg"},{rotate:"10deg"},{rotate:"-8deg"},{rotate:"0deg"}],{duration:430});
    };
  };

  const memory = `
    <section class="leaf">
      <time>09.23</time><h3>刚认识的那晚</h3>
      <small>你说</small><p>等我一晚上琢磨透你</p>
      <small>我说</small><p>以后可以慢慢了解</p>
    </section>
    <section class="leaf">
      <time>11.08</time><h3>刚分开的时候</h3>
      <small>你说</small><p>人家刚分开就想你了捏</p>
      <small>我说</small><p>嘿嘿，人家也想你了呢</p>
    </section>`;
  const today = `
    <section class="leaf">
      <time>写在今天</time><h3>还有好多话</h3>
      <p>翻回刚认识的那天，我才发现，连那只小猫我都还记得。</p>
      <p>以后再拍一张合照吧。这回我先发。</p>
    </section>
    <section class="leaf">
      <time>给我们</time><h3>留给下一次</h3>
      <p>灯串上空着的那个夹子，等下次见面，我们把它补上。</p>
      <p class="sign">圣诞快乐。</p>
    </section>`;
  function farewell(){
    const clips=[7,8,9,null].map(i=>`<span class="memory-peg"${i?` data-print-id="${i}"`:""}></span>`).join("");
    return `<div class="final-shot">
      <div class="window-line" aria-label="三张照片，和留给下次见面的空夹子">${clips}</div>
      <h2>下次见面，<br>再抱一下吧。</h2>
      <div class="final-links">
        <button type="button" class="gift-link"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 11v10h16V11M2.5 7h19v4h-19zM12 7v14M12 7c-6.5.6-9-2-7-4s5.5.4 7 4c1.5-3.6 5-6 7-4s-.5 4.6-7 4Z"/></svg>还有一份礼物</button>
        <button type="button" class="fn-voice" hidden>再听一次</button>
        <button type="button" class="fn-replay">从头再看</button>
      </div>
    </div>`;
  }
  scenes[10] = (root,api) => {
    const state=api.state;
    // Only the bonus ticket links back to the last shot. The stamp and book reopen the journal.
    state.page = document.body.dataset.view==="return" ? 4 : 0;
    let voice;
    function stop(){
      if(voice){voice.pause();voice=null}
      window.postSound.dim(false);
    }
    function listen(){
      if(api.hasVoice===false)return;
      const btn=root.querySelector(".fn-voice");
      const clip=voice=new Audio("voice.mp3");
      clip.onplaying=()=>{
        if(voice!==clip)return;
        btn.hidden=false;btn.disabled=true;btn.textContent="正在听";
      };
      clip.onended=()=>{
        if(voice!==clip)return;
        btn.disabled=false;btn.textContent="再听一次";
      };
      clip.onerror=()=>{btn.hidden=true};
      clip.play().catch(()=>{btn.hidden=true});
    }
    api.leave(stop);
    if (state.page >= 2) window.postSound.dim(true);
    api.back(()=>{
      if(!state.page)return false;
      go(state.page-1);
      return true;
    });
    function go(n){
      const button=root.querySelector("button");
      if(button)button.disabled=true;
      state.page=n;
      api.sound("paper");
      if(n===2)window.postSound.dim(true);
      if(n===1)window.postSound.dim(false);
      render(true);
      if(n===4)listen();
    }
    function render(moved=false){
      const page=state.page;
      api.view(page===4?"return":"reading");
      if(page<2){
        root.innerHTML=`<section class="journal">
          <div class="spread">
            ${page?today:memory}
            <i class="bookmark" aria-hidden="true"></i>
          </div>
          <button type="button" class="underlight ${page?"fn-close":"fn-turn"}">${page?"合上纪念册":"翻到今天"}</button>
        </section>`;
      }else if(page===2){
        root.innerHTML=`<div class="cat-desk">
          <div class="fn-closed-book" aria-hidden="true">${window.AlbumBook}</div>
          <button type="button" class="fn-folded" aria-label="接过小猫的纸条">${kitten}<span>接过纸条</span></button>
        </div>`;
      }else if(page===3){
        root.innerHTML=`<div class="postscript">
          <article class="last-letter">${postage}
            <p>那天你说，一晚上就要琢磨透我。</p>
            <p>有件事倒是挺好猜的。</p>
            <p>嘿嘿，人家想你了。</p>
          </article>
          <button type="button" class="underlight fn-knew">我就知道</button>
        </div>`;
        window.drawPostage(root.querySelector("canvas"));
      }else{
        root.innerHTML=farewell();
        for(const peg of root.querySelectorAll("[data-print-id]")){
          api.image(Number(peg.dataset.printId)).then(img=>{
            if(!peg.isConnected)return;
            img.alt="我们的照片";
            peg.append(img);
          },()=>{});
        }
        root.querySelector(".gift-link").onclick=api.gift;
        root.querySelector(".fn-replay").onclick=api.replay;
        root.querySelector(".fn-voice").onclick=listen;
        api.done();
      }
      if(page!==4)root.querySelector("button").onclick=()=>go(page+1);
      if(moved){
        focus(root.querySelector("button"));
        window.scrollTo(0,0);
      }
    }
    render();
  };
})();
