/* The cover and postage stamp share one drawing. Scene units are independent of CSS pixels. */
(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const portrait = { x: 215, y: 407, scale: 1 };
  const panorama = { x: 746.67, y: 437.75, scale: 1.75 };

  window.paintWinter = function paintWinter(canvas, variant = 'portrait') {
    const wide = variant === 'wide', stamp = variant === 'stamp';
    const home = wide ? panorama : portrait;
    const W = wide ? 600 * 16 / 9 : 360, H = 600;
    const crop = stamp ? { x: 107, y: 253, w: 201, h: 201 } : { x: 0, y: 0, w: W, h: H };
    canvas.width = stamp ? 420 : wide ? 2560 : 1080;
    canvas.height = stamp ? 420 : wide ? 1440 : 1800;
    const c = canvas.getContext('2d');
    const scale = canvas.width / crop.w;
    c.save();
    c.scale(scale, scale);
    c.translate(-crop.x, -crop.y);
    c.lineCap = c.lineJoin = 'round';
    let seed = 9811;
    function rand() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    function grad(x, y, xx, yy, stops) {
      const g = c.createLinearGradient(x, y, xx, yy);
      for (const [at, color] of stops) g.addColorStop(at, color);
      return g;
    }
    function fill(color, x = 0, y = 0, w = W, h = H) {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    }
    function disk(x, y, r, color, ry = r) {
      c.beginPath();
      c.ellipse(x, y, r, ry, 0, 0, TAU);
      c.fillStyle = color;
      c.fill();
    }
    function path(points) {
      c.beginPath();
      c.moveTo(points[0], points[1]);
      for (let j = 2; j < points.length; j += 2) c.lineTo(points[j], points[j + 1]);
    }
    function polygon(color, ...points) {
      path(points);
      c.closePath();
      c.fillStyle = color;
      c.fill();
    }
    function line(color, width, ...points) {
      path(points);
      c.lineWidth = width;
      c.strokeStyle = color;
      c.stroke();
    }
    function glow(x, y, r, color, aspect = 1) {
      c.save();
      c.translate(x, y);
      c.scale(1, aspect);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, color);
      g.addColorStop(1, color.slice(0, 7) + '00');
      disk(0, 0, r, g);
      c.restore();
    }

    // Keep the location sequence independent of which trees fit the stamp crop.
    function pine(x, y, h, ink, frost) {
      rand();
      const next = seed;
      const cropEnd = crop.x + crop.w;
      if (stamp && (x + h * .32 < W - cropEnd || x - h * .32 > cropEnd)) return;
      if (h < 34) {
        // At this distance a few broken tiers are enough for the skyline.
        const nx = x + h * (rand() - .5) * .06;
        const w = h * (.115 + rand() * .07);
        c.beginPath();
        c.moveTo(nx, y - h * 1.04);
        for (let i = 1; i < 6; i++) {
          const dx = w * i / 5;
          c.lineTo(x + dx, y - h + h * .197 * i);
          c.lineTo(x + dx * .47, y - h + h * .18 * i);
        }
        c.lineTo(x, y);
        for (let i = 5; i > 0; i--) {
          const dx = w * i / 5;
          c.lineTo(x - dx, y - h + h * .199 * i);
          c.lineTo(x - dx * .42, y - h + h * .153 * i);
        }
        c.closePath();
        c.fillStyle = ink;
        c.fill();
        seed = next;
        return;
      }
      const lean = rand() * 4 - 2, slender = .82 + rand() * .46;
      const count = h < 48 ? 14 : 25;
      c.save();
      c.translate(x, y);
      c.scale(h / 100, h / 100);
      polygon(ink, -1.4, 2, lean, -105, 1.4, 2);
      for (const side of [-1, 1]) {
        const snow = [];
        c.beginPath();
        const gap = 91 / count;
        for (let i = 0; i < count; i++) {
          const height = i * gap;
          const top = -102 + height + rand() * 1.15, mid = -lean * top / 105;
          const w = (.9 + height * .17) * (.67 + rand() * .63) * slender * side;
          const dy = gap * .85 + height * .078 + rand() * 2;
          const tip = top + dy;
          c.moveTo(mid, top);
          c.lineTo(mid + w * .4, top + dy * .55);
          c.lineTo(mid + w, tip);
          const n = h > 52 ? 5 : 2;
          for (let j = n - 1; j > 0; j--) {
            const f = j / n;
            c.lineTo(mid + w * f, tip - 1 - (1 - f) * dy * .36);
            c.lineTo(mid + w * (f + .1), tip + rand() * 2.5 - (1 - f) * dy * .28);
          }
          c.lineTo(mid, tip + 1);
          c.closePath();
          if (frost && rand() > .37) snow.push([mid, top, w, tip]);
        }
        c.fillStyle = ink;
        c.fill();
        if (snow.length) {
          c.beginPath();
          for (const [mid, top, w, tip] of snow) {
            c.moveTo(mid, top + .35);
            c.lineTo(mid + w * .58, tip - 2.55);
            c.lineTo(mid + w, tip);
            c.lineTo(mid + w * .62, tip - .65);
            c.lineTo(mid + w * .25, top + 3);
            c.closePath();
          }
          c.fillStyle = frost;
          c.fill();
        }
      }
      c.restore();
      seed = next;
    }
    function drift(tone, surface, from = -5, to = W + 5) {
      const vertices = [from, H + 5];
      for (let x = from; x <= to; x += 2) vertices.push(x, surface(x) + rand() * .85);
      vertices.push(to, H + 5);
      polygon(tone, ...vertices);
    }
    function ridge(base, range, phase, color, ht) {
      const ground = x => base + Math.sin(x / 66 + phase) * range +
        Math.sin(x / 24 + phase) * range * .25 + Math.cos(x / 10) * 1.1;
      drift(color, ground);
      for (let x = -5; x < W + 5; x += .8 + rand() * ht * .095) {
        pine(x, ground(x) + 3, ht * (.31 + rand() * .79), color);
      }
    }
    function sky() {
      fill(grad(0, 0, 0, 445, [[0, '#081623'], [.28, '#0d2937'], [.55, '#194553'],
        [.77, '#658993'], [1, '#c4c1a5']]));
      glow(home.x + 13, 290, wide ? 384 : 242, '#becfeb25');
      glow(home.x - 15, 334, wide ? 313 : 175, '#ffd29b44', .4);
      for (let i = 0; i < W * 1.17; i++) {
        const x = rand() * W, y = rand() * 328;
        const inTitle = wide ? x > 90 && x < 480 && y > 90 : x > 68 && x < 289 && y > 44 && y < 259;
        if (inTitle && rand() > .24) continue;
        c.globalAlpha = .22 + rand() * .62;
        disk(x, y, .16 + rand() * .54, '#ffefce');
      }
      c.globalAlpha = 1;
      const stars = wide
        ? [[68, 91, 2], [288, 62, 2.1], [516, 149, 3.1], [605, 201, 1.6], [742, 66, 2.2], [860, 141, 4], [998, 57, 1.85]]
        : [[42, 119, 3.4], [263, 41, 2.5], [303, 205, 2.7], [102, 278, 2.3], [76, 53, 2], [272, 263, 1.75]];
      for (const [x, y, r] of stars) {
        glow(x, y, 3 * r, '#ffd59747');
        polygon('#fff1c9', x, y - r * 1.8, x + .78, y - .54, x + r * 1.25, y, x + .73, y + .5,
          x, y + r * 1.8, x - .75, y + .48, x - r * 1.25, y, x - .81, y - .58);
      }
      for (let i = 0; i < W * .16; i++) {
        const x = rand() * W, y = (wide ? 221 : 268) + Math.sin(x / 60) * 18 + rand() * 47;
        glow(x, y, 28 + rand() * 84, '#badcdb11', .07 + rand() * .12);
      }
    }
    function lake() {
      // Snow on broken ridgelines, then a line of firelight across the far shore.
      for (let layer = 0; layer < 2; layer++) {
        const ridgeY = x => 238 + layer * 38 + 33 * Math.sin(x / 89 + layer) +
          13 * Math.sin(x / 26 - layer) - 9 * Math.abs(Math.sin(x / 12)) + 2 * Math.sin(x / 4);
        drift(layer ? '#335361' : '#4d727d', ridgeY);
        for (let x = 0; x < W; x += 5) {
          const y = ridgeY(x);
          if (ridgeY(x + 5) < y && y < 240 + layer * 38) {
            polygon(layer ? '#76959a32' : '#c8d9d542', x, y + .7, x + 5, ridgeY(x + 5),
              x - 2 - rand() * 18, y + 6 + rand() * 14);
          }
        }
      }
      ridge(296, 17, 1.7, '#31535e', 12);
      ridge(321, 10, 3.4, '#254553', 20);
      ridge(334, 6, 1.5, '#183541', 26);
      fill(grad(0, 336, 0, 445, [[0, '#6c8e99'], [.4, '#426371'], [1, '#163744']]), 0, 336);
      glow(535, 336, 215, '#ebf3eb3f', .1);
      for (let i = 0; i < 280; i++) {
        const x = 260 + rand() * 350, y = 338 + rand() * 98;
        line(i % 2 ? '#b2d3da44' : '#0f303c38', .25 + rand() * .68, x, y, x + rand() * 44, y);
      }
      for (const x of [457, 466, 470, 487, 521, 525, 536, 545, 557, 561]) {
        const y = 333 - rand() * 3;
        glow(x, y, 9, '#ffb85a54');
        disk(x, y, .6 + rand() * .45, '#ffdf9a');
        for (let j = 0; j < 7; j++) {
          const k = 337 + j * 2.5 + rand();
          line('#ffcf855c', .7, x - rand() * 3, k, x + rand() * 4, k);
        }
      }
      const bank = x => 427 - Math.cos(x / 153) * 6 + Math.sin(x / 31) * 3;
      drift('#163340', bank);
      for (let x = -5; x < W + 8; x += 3 + rand() * 6) {
        if (x < 562 && x > 350) continue;
        const size = Math.min(1, Math.abs(459 - x) / 172);
        pine(x, bank(x) + 2, size * (34 + rand() * 110), '#112b35', '#385665ab');
      }
      for (const [x, h] of [[593, 179], [624, 108], [884, 213], [912, 177], [568, 129]]) {
        pine(x, 434, h, '#0e2932', '#375763');
      }
    }
    function woods() {
      ridge(315, 20, 5.52, '#49717e', 11);
      ridge(327, 20, .6, '#325967', 22);
      ridge(363, 13, 1.56, '#214859', 40);
      ridge(393, 17, 4.55, '#193747', 54);
      for (let k = 0; k < 65; k++) pine(rand() * W, 404 + rand() * 13, 33 + rand() * 63, '#13303b', '#42606c82');
      pine(289, 405, 117, '#102831', '#355365');
      pine(266, 404, 94, '#10303b', '#33505b');
      pine(96, 409, 143, '#0e2932', '#325056');
      pine(132, 415, 88, '#102e39', '#385761');
    }
    function pane(x, y, w, h) {
      glow(x + w / 2, y + h / 2, w * 2.15, '#ff91388f');
      fill('#4e2217', x - 1.4, y - 1.4, w + 2.8, h + 2.8);
      fill(grad(x, y, x + w, y + h, [[0, '#ed8132'], [.39, '#ffdf71'], [.73, '#fff3ae'], [1, '#ffac37']]), x, y, w, h);
      line('#85350e', .95, x + w * .5, y, x + w * .5, y + h);
      line('#793115', .95, x, y + h * .47, x + w, y + h * .47);
      fill('#d5d8c8', x - 2, y + h + 1, w + 4, 1.6);
    }
    function cottage() {
      glow(9, -38, 93, '#ff9e4343');
      disk(6, 2, 83, '#4c748a94', 5.7);
      polygon('#3b2320', -42, -43, 55, -47, 55, -4, -44, -2);
      polygon('#773a2a', -49, -37, -1, -74, 32, -43, 24, -1, -49, -2);
      polygon('#472d25', -3, -39, 57, -39, 55, -1, -3, 0);
      fill('#522820', -24, -85, 9, 29);
      fill('#35282a', -18, -85, 4, 27);
      fill('#a8c6d6', -26, -86, 13, 4);
      for (let i = 0; i < 15; i++) {
        glow(-20 - i * 2.2 + Math.sin(i * .7) * 3, -89 - i * 2.2, 6 + i * .75, '#e9edeb1d', .7);
      }
      polygon('#162d36', -62, -39, -13, -74, 29, -77, 65, -37, 6, -35, -23, -63);
      polygon('#accedc', -63, -42, -17, -76, 28, -79, 65, -41, 3, -39, -22, -68);
      polygon('#e7eef1', -15, -77, 28, -79, 62, -43, 39, -49, 20, -65, -4, -69);
      line('#fffdf0', 1.35, -60, -44, -17, -76, 27, -79);
      line('#ffd08a', 1.25, -56, -40, -23, -69, 6, -38, 60, -39);
      for (let i = 0; i < 7; i++) {
        const x = -22 + i * 4.5, y = -68 + i * 4.6;
        glow(x, y, 5, '#f6a647c4');
        disk(x, y, .93, '#ffdfa2');
      }
      for (let i = 0; i < 13; i++) {
        const x = 5 + i * 4.36;
        glow(x, -37, 4, '#ffc256ba');
        disk(x, -37, .8, '#ffda8a');
      }
      for (let i = 0; i < 12; i++) line('#bb695243', .72, -48, -35 + i * 2.85, 54, -35 + i * 2.85);
      fill('#361d17', -36, -32, 20, 30);
      fill('#884020', -34, -31, 16, 29);
      pane(-28, -48, 10, 10);
      pane(-31, -28, 10, 14);
      pane(-10, -28, 10, 14);
      pane(10, -29, 14, 18);
      pane(33, -29, 14, 18);
      disk(-20, -9, .8, '#ffd88d');
      fill('#f3d299', -37, -3, 24, 2.8);
      fill('#e3cef0', -39, -.5, 28, 2);
      line('#b6ccd2', 2.8, 4, 0, 29, -2, 57, -1);
      glow(-23, -8, 22, '#f9943787');
      glow(26, -22, 46, '#ffb0464b');
      glow(-32, 3, 36, '#ffe4aa85', .08);
      glow(22, 2, 24, '#ffc87686', .12);
    }
    function yard() {
      drift(grad(0, home.y - 9, 0, home.y + 154, [[0, '#b4ced5'], [.25, '#8eacba'], [.72, '#436379'], [1, '#224255']]),
        x => home.y + 4 * Math.sin(x / 66 + .7) + Math.sin(x / 24 + .7));
      c.save();
      c.translate(home.x, home.y);
      c.scale(home.scale, home.scale);
      glow(-17, 7, 85, '#ffb85b91', .19);
      glow(-21, 9, 44, '#fff4b5cf', .18);
      for (let j = 0; j < 40; j++) {
        const x = rand() * 360 - 215, y = 13 + rand() * 99;
        line('#29456522', .6 + rand() * .9, x, y, x + rand() * 60 - 65, y + rand() * 5);
      }
      cottage();
      for (let j = 0; j < 35; j++) {
        const t = j / 35, x = -27 - 52 * Math.sin(1.64 * Math.PI * t) + 16 * t;
        const y = 4 + (wide ? 93 : 120) * Math.pow(t, 1.5), w = .55 + 2 * t;
        disk(x + (j % 2 ? 1 : -1) * 2.85 * w, y, w * 1.24, '#223c4973', w * .53);
        disk(x + 7 * w + (j % 2 ? 1 : -1) * 2.57 * w, y - 1.2, w * 1.07, '#294651a1', w * .5);
      }
      for (const x of [-141, -130, -111, -94, 68, 81, 100]) {
        const y = 10 + Math.sin(x + 215) * 2;
        line('#413732', 2, x, y, x, y - 13);
        if (x !== -94) line('#523a28', 1.75, x - 6, y - 9, x + 16, y - 9);
      }
      fill('#50302a', -99, 0, 3, 21);
      fill('#a33726', -106, -8, 15, 13);
      fill('#6d2821', -96, -8, 6, 13);
      disk(-98.5, -8, 9, '#bdcfd1', 2.4);
      fill('#1d2929', -104, -4, 6, 1.3);
      line('#202d2b', 1, -95, -2, -95, -12);
      fill('#b54130', -95, -13, 5, 3);
      c.restore();
    }
    function nearPines() {
      if (wide) {
        for (const [x, y, tall] of [[8, 480, 324], [57, 473, 191], [363, 475, 163], [431, 468, 81],
          [473, 480, 104], [920, 490, 144], [968, 493, 266], [1049, 512, 391]]) {
          pine(x, y, tall, '#0a2229', '#264451');
        }
        const bank = x => 435 + 155 * Math.exp(-(((x - 718) / 216) ** 2)) + Math.sin(x / 27) * 7;
        drift('#436478', bank);
        drift('#14323f', x => bank(x) + 13);
        for (let x = -5; x <= W + 10; x += rand() * 9 + 4) {
          const amount = Math.min(1, Math.max(0, (Math.abs(x - 716) - 151) / 205));
          if (amount) pine(x, bank(x) + 46, (61 + rand() * 118) * amount, '#09222b', '#1f3f4a');
        }
        pine(42, 550, 360, '#071c23', '#132f3a');
        pine(1014, 546, 322, '#071c23', '#193442');
        fill(grad(0, 0, 640, 0, [[0, '#0616238c'], [.42, '#071926a3'], [.68, '#07192661'], [1, '#07192600']]));
      } else {
        for (const [x, y, h] of [[51, 444, 179], [24, 444, 194], [79, 441, 81], [328, 428, 170], [355, 419, 219], [309, 435, 105]]) {
          pine(x, y, h, '#0a2229', '#264451');
        }
        for (let side = 0; side < 2; side++) {
          c.save();
          if (side) { c.translate(W, 6); c.scale(-1, 1); }
          const rise = x => 419 + x * .45 + Math.sin(x / 27 + side) * 6 + Math.sin(x / 9) * 1.6;
          drift('#416478', rise, -2, 210);
          drift('#183746', x => rise(x) + 14, -2, 210);
          for (let i = 0; i < 32; i++) {
            const x = 2 + rand() * 126, y = rise(x) + rand() * 15 - 4;
            pine(x, y, (.33 + rand() * .95) * (85 - x * .51), '#102e39', '#406073');
          }
          for (let i = 0; i < 19; i++) {
            const x = rand() * 144, y = rise(x) + 8 + rand() * 30;
            pine(x, y, (100 - .55 * x) * (.3 + rand() * .87), '#0a222b', '#163443');
          }
          c.restore();
        }
        pine(6, 506, 253, '#061a20', '#132f3a');
        pine(349, 507, 217, '#071c23', '#193442');
      }
      const shade = wide ? 465 : 436;
      fill(grad(0, shade, 0, 600, [[0, '#07172400'], [.62, wide ? '#091c2b95' : '#091c2bed'], [1, '#071a24']]), 0, shade);
    }
    function paperGrain() {
      const tile = document.createElement('canvas');
      tile.width = tile.height = 192;
      const ctx = tile.getContext('2d'), image = ctx.createImageData(tile.width, tile.height);
      for (let i = 0; i < image.data.length; i += 4) {
        image.data[i] = image.data[i + 1] = image.data[i + 2] = 255 * rand();
        image.data[i + 3] = 255;
      }
      ctx.putImageData(image, 0, 0);
      c.scale(.5, .5);
      c.globalCompositeOperation = 'overlay';
      c.globalAlpha = .115;
      fill(c.createPattern(tile, 'repeat'), 0, 0, W * 2, H * 2);
    }

    sky();
    if (wide) lake(); else woods();
    yard();
    nearPines();
    seed = 27364;
    for (let j = 0; j < W * 1.15; j++) {
      const x = rand() * W, y = rand() * H, r = .21 + Math.pow(rand(), 4) * 1.06;
      if (wide ? x > 90 && x < 480 && y > 90 && y < 420 : x > 65 && x < 296 && (y < 255 || (y > 525 && y < 568))) continue;
      c.globalAlpha = .09 + rand() * .69;
      disk(x, y, r, '#e9f6fa');
    }
    paperGrain();
    c.restore();
    return {
      x: (home.x - crop.x) / crop.w,
      y: (home.y - 41 * home.scale - crop.y) / crop.h,
      w: 128 * home.scale / crop.w,
      h: 86 * home.scale / crop.h
    };
  };
})();

// A transparent strip just above the lower edge of the railway scene.
window.paintRailway = function paintRailway(canvas, wide, aspect) {
  const ratio = aspect || canvas.clientWidth / canvas.clientHeight || (wide ? 7 : 2.4);
  const H = 200, W = H * Math.max(1.25, Math.min(ratio, 20));
  const resolution = Math.min(3, 3520 / W);
  canvas.width = Math.round(W * resolution);
  canvas.height = Math.round(H * resolution);
  const c = canvas.getContext("2d");
  c.scale(resolution, resolution);
  const s = Math.min(wide ? 1.08 : .96, W / 428);
  const rail = 100 + 21 * s;
  let seed = 9935;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function rect(color, x, y, w, h) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function dot(color, x, y, r) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  function glow(color, x, y, radius) {
    const light = c.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, color);
    light.addColorStop(1, color.slice(0, 7) + "00");
    dot(light, x, y, radius);
  }
  function shape(color, ...points) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fill();
  }
  function spruce(x, y, h, ink, shade) {
    rect(ink, x - h * .009, y - h, h * .018, h);
    for (let j = 0; j < 10; j++) {
      const dy = y - h + j * h * .087, span = h * (.024 + j * .017) * (.7 + rand() * .52);
      const edge = dy + h * .151;
      shape(ink, x, dy, x - span, edge, x - .24 * span, edge - h * .021, x, edge + h * .007,
        x + span, edge, x + span * .44, dy + h * .068);
      if (h > 36 && rand() > .42) {
        shape(shade, x, dy, x + span, edge, x + .5 * span, edge - h * .035);
      }
    }
  }
  const haze = c.createLinearGradient(0, 0, 0, H);
  haze.addColorStop(0, "#42657500");
  haze.addColorStop(.43, "#547882ad");
  haze.addColorStop(.7, "#386474");
  haze.addColorStop(1, "#1a303c");
  rect(haze, 0, 0, W, H);
  for (let i = 0; i < W * .14; i++) {
    const x = rand() * W, y = rand() * 78;
    const r = .25 + rand() * .8;
    if (r > .98) glow("#fadb9661", x, y, 5);
    dot("#fff2c69a", x, y, r);
  }
  for (let layer = 0; layer < 3; layer++) {
    const tone = ["#385d69", "#234856", "#123541"][layer];
    const hill = x => 82 + layer * 28 + 13 * Math.sin(x / 92 + layer * 2) + 5 * Math.sin(x / 35 - layer);
    for (let x = -6; x < W + 8; x += 3 + layer * 1.4) {
      const y = hill(x);
      rect(tone, x - 2, y, 10, H - y);
      spruce(x, y + 3, (17 + 12 * layer) * (.5 + rand() * 1.08), tone, "#6286916e");
    }
    if (layer < 2) {
      for (let x = -6; x < W + 8; x += 3) rect("#73909d", x, hill(x) + 6, 3.2, 17);
    }
  }

  // Snow-capped masonry viaduct.
  const span = 92 * s;
  for (let x = W / 2 - Math.ceil(W / 2 / span) * span; x < W; x += span) {
    const top = rail + 6;
    c.beginPath();
    c.moveTo(x - .4, top);
    c.lineTo(x + span + .4, top);
    c.lineTo(x + span + .4, H);
    c.lineTo(x + span * .9, H);
    c.lineTo(x + span * .9, top + 46 * s);
    c.arc(x + span * .5, top + 46 * s, span * .4, 0, Math.PI, true);
    c.lineTo(x + span * .1, H);
    c.lineTo(x - .4, H);
    c.closePath();
    c.fillStyle = "#12242d";
    c.fill();
    rect("#213942", x - .07 * span, top + 6, .05 * span, 62);
    rect("#34505b", x - .1 * span, top + 25, .2 * span, 3);
  }
  rect("#0a1b23", 0, rail, W, 9);
  rect("#54737c", 0, rail + 5, W, 1.3);
  rect("#a1bcc1", 0, rail + 1, W, 1.8);
  for (let x = 0; x < W; x += 12 * s) rect("#536770", x, rail - 1, 3 * s, 1);

  const count = Math.max(2, Math.min(5, Math.floor((W * .83 / s - 108) / 111)));
  c.save();
  c.translate(W / 2 + (count * 111 - 108) * s / 2, rail);
  c.scale(s, s);
  function wheel(x, r) {
    const y = -r - .5;
    dot("#0c171f", x, y, r);
    dot("#7c6651", x, y, r - .8);
    dot("#17242c", x, y, r - 1.55);
    dot("#b38a59", x, y, 1.4);
  }
  function windowLight(x, y, w, h) {
    rect("#271f21", x - 1, y - 1, w + 2, h + 2);
    const light = c.createLinearGradient(0, y, 0, y + h);
    light.addColorStop(0, "#b97840");
    light.addColorStop(.6, rand() > .43 ? "#ffe3a2" : "#f0b665");
    light.addColorStop(1, "#c97a41");
    rect(light, x, y, w, h);
    rect("#7d422a", x, y + 2, w, .8);
    if (rand() > .45) {
      dot("#61392e", x + w * .57, y + h - 3.4, 1.55);
      rect("#553329", x + w * .37, y + h - 2, 3.6, 2);
    }
    glow("#ffc47040", x + w / 2, y + h * .65, 11);
  }
  for (let j = 1; j <= count; j++) {
    const x = -111 * j;
    rect("#0a1821", x + 5, -13, 111, 5);
    for (const dx of [14, 24, 84, 94]) wheel(x + dx, 5.2);
    rect("#542526", x + 3, -34, 103, 23);
    rect("#823e31", x + 4, -31, 101, 15);
    rect("#c1945d", x + 4, -15, 101, 1);
    shape("#11252c", x, -32, x + 5, -39, x + 103, -39, x + 109, -32);
    rect("#abc2c5", x + 6, -39.5, 96, 1.9);
    for (let p = 0; p < 8; p++) windowLight(x + 10 + p * 11.7, -29, 8, 10);
  }
  // The locomotive, with its headlamp falling across the rail.
  rect("#512628", 3, -40, 30, 30);
  rect("#101f27", 0, -44, 36, 5);
  rect("#9eb6be", 1, -45, 34, 1.8);
  windowLight(8, -36, 8, 13);
  windowLight(20, -36, 8, 13);
  rect("#16242c", 32, -32, 55, 21);
  rect("#31434a", 32, -31, 55, 2);
  for (const x of [34, 56, 77]) rect("#926e43", x, -32, 1.8, 20);
  dot("#202c32", 49, -33, 6);
  rect("#102129", 71, -46, 9, 16);
  rect("#192931", 68, -49, 15, 5);
  rect("#c3995f", 70, -44, 11, 1);
  rect("#8f392b", 1, -14, 94, 4);
  shape("#0c1d26", 88, -10, 97, -10, 105, -1, 91, -1);
  for (const x of [16, 36, 56]) wheel(x, 10.4);
  for (const x of [73, 85]) wheel(x, 5.8);
  rect("#b7804d", 16, -9, 41, 1.5);
  const beam = c.createLinearGradient(90, 0, 168, 0);
  beam.addColorStop(0, "#ffd4906a");
  beam.addColorStop(1, "#fff3bb00");
  shape(beam, 90, -28, 168, -38, 168, 0, 90, -23);
  glow("#ffc162b0", 90, -25, 17);
  dot("#ffe3a1", 90, -25, 2.45);
  for (let j = 0; j < 19; j++) {
    glow("#e0e8e52f", 75 - j * 4.4, -51 - Math.sqrt(j) * 9 + Math.cos(j * .5) * 3, 6 + j * .82);
  }
  c.restore();

  for (let j = 0; j < 2; j++) {
    for (let i = 0; i < 14; i++) {
      const x = rand() * W * .16;
      spruce(j ? x : W - x, 178 + rand() * 45, 60 + (1 - x / (W * .16)) * rand() * 93, "#0c2530", "#34515f");
    }
  }
  const shade = c.createLinearGradient(0, rail, 0, H);
  shade.addColorStop(0, "#06152200");
  shade.addColorStop(.61, "#071826cc");
  shade.addColorStop(1, "#061422");
  rect(shade, 0, rail, W, H - rail);
};
