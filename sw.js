"use strict";

// Change BUILD with the album's contents. The worker itself is fetched by the browser.
const BUILD = "e2526b7822cb9b4d";
const base = self.registration.scope;
const prefix = "l2f-album::" + encodeURIComponent(base) + "::";
const current = prefix + BUILD;
const absolute = name => new URL(name, base).href;
const entry = absolute("index.html");
const voice = absolute("voice.mp3");
const marker = absolute(".album-cache-complete");
const files = [
  ["index.html", "text/html"],
  ...["props", "album", "letters", "keepsakes", "photoscenes"]
    .map(name => [name + ".css", "text/css"]),
  ...["landscape", "winter", "sound", "garland", "letters", "keepsakes", "photoscenes", "album"]
    .map(name => [name + ".js", "text/javascript"]),
  ["grain.png", "image/png"],
  ["winter-sprig.webp", "image/webp"],
  ["sound-kitten.webp", "image/webp"],
  ...Array.from({length: 9}, (_, i) => ["photos/" + (i + 1) + ".jpg", "image/jpeg"]),
  ["发如雪.mp3", "audio/mpeg"],
  ["music.ogg", "audio/ogg"]
].map(([name, type]) => ({name, url:absolute(name), type}));
const optionalVoice = {name:"voice.mp3", url:voice, type:"audio/mpeg"};
const known = new Map([...files, optionalVoice].map(file => [file.url, file]));
const listeners = new Set();
let progress = 0;
let preparing;
let published;

function announce(done) {
  progress = done;
  for (const port of listeners) {
    try { port.postMessage({type:"progress", done, total:files.length}); } catch { listeners.delete(port); }
  }
}

async function getMarker(cache) {
  const response = await cache.match(marker);
  return response ? response.json() : null;
}

function findPublished() {
  if (!published) {
    published = (async () => {
      const names = (await caches.keys()).filter(key => key.startsWith(prefix));
      const order = [current, ...names.reverse().filter(key => key !== current)];
      for (const name of order) {
        if (!names.includes(name)) continue;
        const cache = await caches.open(name);
        const state = await getMarker(cache);
        if (state) return {cache, hasVoice:state.hasVoice};
      }
      return null;
    })().catch(() => null);
  }
  return published;
}

async function validFile(file, blob) {
  if (!blob.size) return false;
  if (file.type === "text/html") {
    const html = await blob.text();
    return html.includes('id="stage"') && html.includes('id="bg-music"') &&
      html.includes('src="album.js"') && /<\/html\s*>/i.test(html);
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

async function storeFile(cache, file, optional = false) {
  const aborter = new AbortController();
  const timeout = setTimeout(() => aborter.abort(), optional ? 10000 : 120000);
  let response, blob;
  try {
    // Each GitHub Pages deployment gets its own CDN URL; cache keys stay canonical.
    const url = new URL(file.url);
    url.searchParams.set("album", BUILD);
    response = await fetch(url, {cache:"no-store", signal:aborter.signal});
    if (response.status !== 200 || new URL(response.url).origin !== new URL(base).origin) {
      throw new Error("HTTP " + response.status);
    }
    blob = await response.blob();
    if (!await validFile(file, blob)) throw new Error("文件格式不正确");
  } catch (error) {
    if (optional) return false;
    throw new Error(file.name + "：" + error.message);
  } finally {
    clearTimeout(timeout);
  }
  const headers = new Headers(response.headers);
  headers.delete("Content-Encoding");
  headers.delete("Transfer-Encoding");
  headers.delete("Vary");
  headers.set("Content-Length", String(blob.size));
  headers.set("Content-Type", file.type.startsWith("text/") ? file.type + "; charset=utf-8" : file.type);
  if (file.type.startsWith("audio/")) headers.set("Accept-Ranges", "bytes");
  await cache.put(file.url, new Response(blob, {headers}));
  return true;
}

async function prepareCache() {
  const cache = await caches.open(current);
  const keys = new Set((await cache.keys()).map(key => key.url));
  const state = keys.has(marker) ? await getMarker(cache) : null;
  if (state && files.every(file => keys.has(file.url)) && (!state.hasVoice || keys.has(voice))) {
    announce(files.length);
    published = Promise.resolve({cache, hasVoice:state.hasVoice});
    return state;
  }
  if (state) { await cache.delete(marker); published = null; }
  const missing = files.filter(file => !keys.has(file.url));
  let done = files.length - missing.length;
  announce(done);
  let failure;
  async function download() {
    while (!failure && missing.length) {
      const file = missing.shift();
      try { await storeFile(cache, file); announce(++done); }
      catch (error) { failure = error; }
    }
  }
  await Promise.all(Array.from({length:3}, download));
  if (failure) throw failure;
  const hasVoice = keys.has(voice) || await storeFile(cache, optionalVoice, true);
  const complete = {build:BUILD, hasVoice};
  // Publish last. A failed or interrupted download may be resumed but is never served.
  await cache.put(marker, new Response(JSON.stringify(complete), {headers:{"Content-Type":"application/json"}}));
  published = Promise.resolve({cache, hasVoice});
  return complete;
}

function prepare() {
  if (!preparing) preparing = prepareCache().finally(() => { preparing = null; });
  return preparing;
}

async function retireOldCaches() {
  const cache = await caches.open(current);
  if (!await getMarker(cache)) return;
  // Another update may already be installing: only retire caches created before ours.
  const names = await caches.keys();
  const retired = names.slice(0, names.indexOf(current)).filter(key => key.startsWith(prefix));
  await Promise.all(retired.map(key => caches.delete(key)));
}

self.addEventListener("install", event => {
  // First install activates promptly so the album can prepare in the background.
  // Switch future navigations to the complete new pack, even with an older tab open.
  if (self.registration.active) event.waitUntil(prepare().then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(retireOldCaches().then(() => self.clients.claim()));
});
self.addEventListener("message", event => {
  const port = event.ports[0];
  if (event.data?.type !== "PREPARE" || !port) return;
  listeners.add(port);
  port.postMessage({type:"progress", done:progress, total:files.length});
  event.waitUntil((async () => {
    try {
      const state = await prepare();
      port.postMessage({type:"ready", hasVoice:state.hasVoice});
      await retireOldCaches().catch(() => {});
    } catch (error) {
      port.postMessage({type:"error", message:error.message});
    } finally {
      listeners.delete(port);
      port.close();
    }
  })());
});

async function audioRange(request, stored) {
  const raw = request.headers.get("Range");
  const match = /^bytes=(\d*)-(\d*)$/i.exec(raw.trim());
  // A server may ignore an unsupported range unit or multipart range.
  if (!match || (!match[1] && !match[2])) return stored;
  const ifRange = request.headers.get("If-Range");
  if (ifRange && ifRange !== stored.headers.get("ETag") && ifRange !== stored.headers.get("Last-Modified")) return stored;
  const audio = await stored.blob();
  const size = audio.size;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  if (start >= size || start > end) {
    return new Response(null, {status:416, headers:{"Content-Range":"bytes */" + size, "Accept-Ranges":"bytes"}});
  }
  const headers = new Headers(stored.headers);
  headers.set("Content-Range", "bytes " + start + "-" + end + "/" + size);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(audio.slice(start, end + 1), {status:206, headers});
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" && request.method !== "HEAD") return;
  const url = new URL(request.url);
  url.search = ""; url.hash = "";
  const key = url.href === base ? entry : url.href;
  const file = known.get(key);
  if (!file) return;
  event.respondWith((async () => {
    const state = await findPublished();
    if (!state) return fetch(request);
    if (key === voice && !state.hasVoice) return new Response(null, {status:404});
    const stored = await state.cache.match(key);
    if (!stored) return fetch(request);
    if (request.method === "HEAD") return new Response(null, {headers:stored.headers});
    if (file.type.startsWith("audio/") && request.headers.has("Range")) return audioRange(request, stored);
    return stored;
  })());
});
