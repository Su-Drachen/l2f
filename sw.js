"use strict";

// Change BUILD with the album's contents. The worker itself is fetched by the browser.
const BUILD = "c4a1b103263bfe52";
const base = self.registration.scope;
const prefix = "l2f-album::" + encodeURIComponent(base) + "::";
const current = prefix + BUILD;
// These editions share every media asset except the final film frame.
const previousAlbums = ["d2efb8b4305db9ad", "e2526b7822cb9b4d"];
const updatedFrame = "photos/6.webp";
const updatedOriginal = "photos/6.jpg";
const absolute = name => new URL(name, base).href;
const entry = absolute("index.html");
const voice = absolute("voice.mp3");
const marker = absolute(".album-cache-complete");
const core = [
  ["index.html", "text/html"],
  ...["props", "album", "letters", "keepsakes", "photoscenes"]
    .map(name => [name + ".css", "text/css"]),
  ...["landscape","winter","sound","delivery","garland","letters","keepsakes","photoscenes","album"]
    .map(name => [name + ".js", "text/javascript"]),
  ["grain.png", "image/png"],
  ["sprig.webp", "image/webp"],
  ["sound-kitten.webp", "image/webp"]
];
const photos = Array.from({length:9}, (_,i)=>["photos/"+(i+1)+".webp","image/webp"]);
const originals = photos.map(([path])=>[path.replace(".webp",".jpg"),"image/jpeg"]);
const music = [["发如雪.mp3","audio/mpeg"],["music.ogg","audio/ogg"]];
const known = new Map([...core,...photos,...originals,...music,["voice.mp3","audio/mpeg"]]
  .map(([name,type])=>[absolute(name),{name,type,url:absolute(name)}]));
const shell = absolute(".album-shell-complete");
const listeners = new Set();
const pending = new Map();
const total = core.length + photos.length + 1;
let progress = 0;
let preparing;

function announce(done) {
  progress = done;
  for (const port of listeners) {
    try { port.postMessage({type:"progress", done, total}); } catch { listeners.delete(port); }
  }
}

async function getMarker(cache) {
  const response = await cache.match(marker);
  return response ? response.json() : null;
}
async function validFile(file, blob) {
  if (!blob.size) return false;
  if (file.type === "text/html") {
    const html = await blob.text();
    return html.includes('id="stage"') && html.includes('id="bg-music"') &&
      html.includes('src="delivery.js"') && /<\/html\s*>/i.test(html);
  }
  if (file.type === "text/css" || file.type === "text/javascript") {
    // Some hosts answer unknown URLs with the HTML entry point, even with status 200.
    const mime = blob.type.split(";")[0].trim().toLowerCase();
    if (file.type === "text/css" && mime !== "text/css") return false;
    if (file.type === "text/javascript" && !/^(text|application)\/(x-)?(java|ecma)script$/.test(mime)) return false;
    const source = (await blob.text()).trimStart();
    return source.length > 0 && !source.startsWith("<");
  }
  const b = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
  if (file.type === "image/png") return [137,80,78,71,13,10,26,10].every((byte, i) => b[i] === byte);
  if (file.type === "image/jpeg") return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  if (file.type === "image/webp") return String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP";
  if (file.type === "audio/ogg") return b[0] === 79 && b[1] === 103 && b[2] === 103 && b[3] === 83;
  return (b[0] === 73 && b[1] === 68 && b[2] === 51) || (b[0] === 255 && (b[1] & 224) === 224);
}

async function save(cache, file, response, blob) {
  if (!await validFile(file, blob)) throw new Error(file.name + " 文件格式不正确");
  const headers = new Headers(response.headers);
  for (const name of ["Content-Encoding","Transfer-Encoding","Vary","Content-Range"]) headers.delete(name);
  headers.set("Content-Length", String(blob.size));
  headers.set("Content-Type", file.type.startsWith("text/") ? file.type + "; charset=utf-8" : file.type);
  if (file.type.startsWith("audio/")) headers.set("Accept-Ranges","bytes");
  const result = new Response(blob,{headers});
  await cache.put(file.url,result.clone());
  return result;
}

async function download(cache,file,upgrade) {
  const controller = new AbortController();
  const timer = setTimeout(()=>controller.abort(), file.url===voice ? 6500 : 120000);
  try {
    // The old HTTP cache may have the previous image or a 404 from the replacement.
    const url = new URL(file.url);
    if (file.name===updatedFrame || file.name===updatedOriginal) url.searchParams.set("v","23636dfe");
    else if (upgrade) url.searchParams.set("album",BUILD);
    const response = await fetch(url,{
      cache:upgrade ? "no-store" : "force-cache",
      signal:controller.signal, priority:"low"
    });
    if (response.status!==200 || new URL(response.url).origin!==new URL(base).origin) {
      throw new Error(file.name+" HTTP "+response.status);
    }
    return await save(cache,file,response,await response.blob());
  } finally {clearTimeout(timer)}
}

// The album view and the offline collector join one request for each image.
async function ensure(cache,file,upgrade=false) {
  const stored = await cache.match(file.url);
  if (stored) return stored;
  let job = pending.get(file.url);
  if (!job) {
    job = download(cache,file,upgrade).finally(()=>pending.delete(file.url));
    pending.set(file.url,job);
  }
  return (await job).clone();
}

async function batch(list,limit,consume) {
  const queue = list.slice();
  async function next(){
    while(queue.length) await consume(queue.shift());
  }
  await Promise.all(Array.from({length:limit},next));
}

// Publish the HTML and its dependencies together. Media can arrive later.
async function prepareShell(cache,upgrade,limit) {
  await batch(core,limit,async ([path,type])=>{
    const file=known.get(absolute(path));
    await ensure(cache,file,upgrade && type.startsWith("text/"));
    announce(progress+1);
  });
  await cache.put(shell,new Response(BUILD));
}

async function prepareCache({track,slow}) {
  const cache=await caches.open(current);
  const state=await getMarker(cache);
  const audio=known.get(absolute(track===music[1][0] ? music[1][0] : music[0][0]));
  if (state) {
    const keys=new Set((await cache.keys()).map(item=>item.url));
    if (state.track===audio.name && state.paths.every(path=>keys.has(absolute(path))) &&
        (!state.hasVoice || keys.has(voice))) {
      announce(total);
      return state;
    }
    await cache.delete(marker);
  }
  announce(0);
  const limit=slow ? 1 : 2;
  await prepareShell(cache,false,limit);
  const paths=core.map(([path])=>path);
  await batch(photos,limit,async ([path])=>{
    const jpeg=path.replace(".webp",".jpg");
    const loaded=await cache.match(absolute(jpeg));
    let chosen=loaded ? jpeg : path;
    try { await ensure(cache,known.get(absolute(chosen))) }
    catch {
      chosen=jpeg;
      await ensure(cache,known.get(absolute(jpeg)));
    }
    paths.push(chosen);
    announce(progress+1);
  });
  if (!await cache.match(audio.url)) await (await getTrack(cache,audio)).saved;
  paths.push(audio.name);
  announce(total);
  const hasVoice=await ensure(cache,known.get(voice)).then(()=>true,()=>false);
  const complete={build:BUILD,hasVoice,track:audio.name,paths};
  await cache.put(marker,new Response(JSON.stringify(complete),{headers:{"Content-Type":"application/json"}}));
  return complete;
}

async function retireOldCaches() {
  const names=await caches.keys();
  const retired=names.slice(0,names.indexOf(current)).filter(key=>key.startsWith(prefix));
  await Promise.all(retired.map(key=>caches.delete(key)));
}

self.addEventListener("install",event=>{
  if (!self.registration.active) return;
  event.waitUntil((async()=>{
    const cache=await caches.open(current);
    await prepareShell(cache,true,2);
    // A returning visitor may lose connectivity before their next tap. Keep old media usable.
    await ensure(cache,known.get(absolute(updatedFrame)),true);
    const names=await caches.keys();
    for (const build of previousAlbums) {
      if (!names.includes(prefix+build)) continue;
      const old=await caches.open(prefix+build);
      const state=await getMarker(old);
      if (state && state.build!==build) continue;
      const track=state?.track===music[1][0] ? music[1][0] : music[0][0];
      for (const [name] of [...photos,[track],["voice.mp3"]]) {
        if (name===updatedFrame) continue;
        let url=absolute(name);
        let found=await old.match(url);
        if (!found && name.endsWith(".webp")) {
          url=absolute(name.replace(".webp",".jpg"));
          found=await old.match(url);
        }
        if (found) await cache.put(url,found);
      }
      break;
    }
    await self.skipWaiting();
  })());
});
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));
self.addEventListener("message",event=>{
  const port=event.ports[0];
  if (!port) return;
  if (event.data?.type==="STATUS") {
    event.waitUntil(caches.open(current).then(getMarker).then(state=>{
      port.postMessage({type:state ? "ready" : "pending"});
      port.close();
    }));
    return;
  }
  if (event.data?.type!=="PREPARE") return;
  listeners.add(port);
  event.waitUntil((async()=>{
    try {
      if (!preparing) preparing=prepareCache(event.data).finally(()=>{preparing=null});
      const state=await preparing;
      port.postMessage({type:"ready",hasVoice:state.hasVoice});
      await retireOldCaches().catch(()=>{});
    } catch (error) {
      port.postMessage({type:"error",message:error.message});
    } finally {
      listeners.delete(port);
      port.close();
    }
  })());
});

// A media element may cancel bytes=0- after reading the metadata and seek to 15 s.
// Keep one download per track. The native player and the collector read the same bytes.
const tracks=new Map();
function getTrack(cache,file) {
  let loading=tracks.get(file.url);
  if (!loading) {
    const release=()=>tracks.delete(file.url);
    loading=openTrack(cache,file).then(track=>{
      track.saved.then(release,release);
      return track;
    },error=>{release();throw error});
    tracks.set(file.url,loading);
  }
  return loading;
}
async function openTrack(cache,file) {
  const response=await fetch(file.url, {priority:"low"});
  if (response.status!==200 || new URL(response.url).origin!==new URL(base).origin)
    throw new Error("音轨未就绪");
  const size=Number(response.headers.get("Content-Length"));
  // A proxy may remove Content-Length or recompress the file. Determine size before slicing.
  if (!response.body || response.headers.get("Content-Encoding") || !(size>0 && size<=12000000)) {
    const saved=save(cache,file,response,await response.blob());
    return {saved,read:async request=>audioRange(request,(await saved).clone())};
  }
  const bytes=new Uint8Array(size);
  const reader=response.body.getReader();
  const waiting=new Set();
  let written=0, failed;
  function announceBytes(){
    for (const wake of waiting) wake();
    waiting.clear();
  }
  const saved=(async()=>{
    try {
      for (;;) {
        const {done,value}=await reader.read();
        if (done) break;
        bytes.set(value,written);
        written+=value.length;
        announceBytes();
      }
      if (written!==size) throw new Error("音轨不完整");
      return save(cache,file,response,new Blob([bytes],{type:file.type}));
    } catch(error) {
      failed=error;
      throw error;
    } finally {announceBytes()}
  })();
  function read(request) {
    const {start,end,status,headers}=rangeInfo(request,size,new Headers({"Content-Type":file.type}));
    if (status===416) return new Response(null,{status,headers});
    let offset=start, closed=false;
    const body=new ReadableStream({
      async pull(out) {
        while (!closed && !failed && offset>=written) await new Promise(wake=>waiting.add(wake));
        if (closed) return;
        if (failed) {out.error(failed);return}
        const next=Math.min(written,end+1);
        out.enqueue(bytes.slice(offset,next));
        offset=next;
        if (offset>end) out.close();
      },
      cancel(){closed=true;announceBytes()}
    });
    return new Response(body,{status,headers});
  }
  return {saved,read};
}

function rangeInfo(request,size,headers) {
  const raw=request.headers.get("Range")||"";
  const match=/^bytes=(\d*)-(\d*)$/i.exec(raw.trim());
  const ifRange=request.headers.get("If-Range");
  const partial=match && (match[1]||match[2]) &&
    (!ifRange || ifRange===headers.get("ETag") || ifRange===headers.get("Last-Modified"));
  const start=!partial ? 0 : match[1] ? Number(match[1]) : Math.max(0,size-Number(match[2]));
  const end=partial && match[1] && match[2] ? Math.min(size-1,Number(match[2])) : size-1;
  headers.set("Accept-Ranges","bytes");
  if(start>=size || start>end) {
    headers.set("Content-Range","bytes */"+size);
    headers.set("Content-Length","0");
    return {status:416,headers};
  }
  if(partial) headers.set("Content-Range","bytes "+start+"-"+end+"/"+size);
  headers.set("Content-Length",String(end-start+1));
  return {start,end,status:partial?206:200,headers};
}
async function audioRange(request,stored) {
  if (!request.headers.has("Range")) return stored;
  const audio=await stored.blob();
  const {start,end,status,headers}=rangeInfo(request,audio.size,new Headers(stored.headers));
  return new Response(status===416 ? null : audio.slice(start,end+1),{status,headers});
}
async function serve(request,file) {
  const cache=await caches.open(current);
  if (file.type.startsWith("text/") && !await cache.match(shell)) return {response:await fetch(request)};
  let stored=await cache.match(file.url);
  if (!stored && file.name.startsWith("photos/") && file.name.endsWith(".webp")) {
    stored=await cache.match(file.url.replace(".webp",".jpg"));
  }
  if (stored) {
    if (request.method==="HEAD") return {response:new Response(null,{headers:stored.headers})};
    if (file.type.startsWith("audio/") && request.headers.has("Range")) {
      return {response:await audioRange(request,stored)};
    }
    return {response:stored};
  }
  if (request.method==="GET") {
    if (file.type.startsWith("image/")) {
      const retry=new URL(request.url).searchParams.has("retry");
      return {response:await ensure(cache,file,retry)};
    }
    if (file.url===voice && (await getMarker(cache))?.hasVoice===false) return {response:new Response(null,{status:404})};
    if (file.type.startsWith("audio/") && file.url!==voice) {
      const track=await getTrack(cache,file);
      return {response:await track.read(request),saved:track.saved};
    }
  }
  return {response:await fetch(request)};
}
self.addEventListener("fetch",event=>{
  const request=event.request;
  if (request.method!=="GET" && request.method!=="HEAD") return;
  const url=new URL(request.url);
  url.search=""; url.hash="";
  const file=known.get(url.href===base ? entry : url.href);
  if (!file) return;
  const job=serve(request,file);
  event.respondWith(job.then(({response})=>response, error=>{
    // Storage may be unavailable in a restricted tab. Keep normal network reading available.
    if (error.name==="QuotaExceededError" || error.name==="SecurityError") return fetch(request);
    throw error;
  }));
  event.waitUntil(job.then(result=>result.saved).catch(()=>{}));
});
