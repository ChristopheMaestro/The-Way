'use strict';
/* ===================== VISTAS: painted backdrops for mountain-top maps =====================
   Four maps have their far scenery (the Mountain of the Twelve is drawn in ch5maps.js) opened to the sky, with a picture drawn by code behind it (the same trick as Day 40, see vistaBg in ch2.js:
   transparent sky tiles, the picture scrolling at half speed): the Transfiguration (hermon), the Mountain of the Twelve (mount),
   the Commission (hill12), the Mount of Olives (olivet) and Golgotha (golgotha). Walkable ground, NPCs and exits are not touched. */

const SG_BLOCK = new Set('TPofbr#wW~k^OdVLyzaueENnJjDFCKBxQUAHXMpRYSZ%139'.split(''));   // tiles you cannot walk on (as in sprites.js)

/* the shared painter: a posterized, dithered sky with a sun and rays, then whatever `paint` draws on top */
function sgPaint(o) {
  const W = 768, H = 352, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  let s = o.seed; const rnd = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const sky = u => { const st = o.stops; for (let i = 1; i < st.length; i++) if (u <= st[i][0]) { const [u0, a] = st[i - 1], [u1, b] = st[i], k = (u - u0) / (u1 - u0); return a.map((v, j) => v + (b[j] - v) * k); } return st[st.length - 1][1]; };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], STEP = 14, [SX, SY, SR] = o.sun, ga = o.glowAdd || [90, 66, 24], core = o.core || [255, 244, 206];
  const img = g.createImageData(W, H), d = img.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = sky(Math.min(1, y / o.hz)).slice(), dist = Math.hypot(x - SX, (y - SY) * 1.2);
    const glow = Math.exp(-Math.pow(dist / (o.glowR || 150), 1.3)), k = dist < SR ? 1 : dist < SR + 5 ? .5 : 0;
    for (let j = 0; j < 3; j++) c[j] += ga[j] * glow;
    if (k) for (let j = 0; j < 3; j++) c[j] += (core[j] - c[j]) * k;
    const b = (BAY[(y & 3) * 4 + (x & 3)] / 16 - .5) * STEP, i = (y * W + x) * 4;
    for (let j = 0; j < 3; j++) d[i + j] = Math.max(0, Math.min(255, Math.round((c[j] + b) / STEP) * STEP));
    d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  if (o.rays) for (let i = 0; i < o.rays.n; i++) {
    const a0 = o.rays.from + rnd() * (o.rays.to - o.rays.from), wd = .02 + rnd() * .05, len = 560; g.fillStyle = `rgba(${o.rays.col},${(o.rays.a * (.5 + rnd())).toFixed(3)})`;
    g.beginPath(); g.moveTo(SX, SY); g.lineTo(SX + Math.cos(a0 - wd) * len, SY + Math.sin(a0 - wd) * len); g.lineTo(SX + Math.cos(a0 + wd) * len, SY + Math.sin(a0 + wd) * len); g.closePath(); g.fill();
  }
  const ridge = (x, base, amp, ph, jag) => base + amp * (Math.sin(x * .011 + ph) * .55 + Math.sin(x * .027 + ph * 2.3) * .3 + Math.sin(x * .071 + ph * 4.1) * .15) + jag * (Math.sin(x * .31 + ph) * .5 + Math.sin(x * .13 + ph * 3) * .5);
  const H_ = {
    W, H, rnd, ridge,
    range(base, amp, ph, jag, col, bottom) { g.fillStyle = col; for (let x = 0; x < W; x++) { const y = Math.round(ridge(x, base, amp, ph, jag)); g.fillRect(x, y, 1, bottom - y); } },
    cloud(cx, cy, hw, n, top, bot) { for (let k = -n; k <= n; k++) { const f = Math.sqrt(1 - (k / (n + 1)) ** 2), w2 = hw * f; g.fillStyle = k > 0 ? bot : top; g.fillRect(Math.round(cx - w2), Math.round(cy + k * 3), Math.round(2 * w2), 3); } },
    bands(y0, y1, c0, c1, n = 8) { for (let y = y0; y < y1; y++) { const k = Math.floor((y - y0) / (y1 - y0) * n) / n; g.fillStyle = `rgb(${c0.map((v, j) => Math.round(v + (c1[j] - v) * k)).join(',')})`; g.fillRect(0, y, W, 1); } },
    tower(x, base, bw, bh, col, hi) { g.fillStyle = col; g.fillRect(x, base - bh, bw, bh); g.fillStyle = hi; g.fillRect(x, base - bh, bw, 1); g.fillRect(x, base - bh, 1, bh); },
    dome(x, base, r, col, hi) { g.fillStyle = col; g.beginPath(); g.arc(x, base, r, Math.PI, 0); g.fill(); g.fillStyle = hi; g.fillRect(Math.round(x - r * .5), Math.round(base - r - 1), Math.max(1, Math.round(r * .6)), 1); },
    tree(x, base, r, col, hi) { g.fillStyle = '#2c2218'; g.fillRect(x, base - 2, 1, 3); g.fillStyle = col; g.beginPath(); g.arc(x, base - r - 1, r, 0, 6.3); g.fill(); g.fillStyle = hi; g.fillRect(x - Math.round(r * .5), base - r * 2, Math.max(1, Math.round(r * .6)), 1); },
    poly(pts, col) { g.fillStyle = col; g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); }
  };
  o.paint(g, H_);
  return cv;
}

/* 1. THE TRANSFIGURATION (ch 4, the high mountain): a bright, thin sky over a sea of cloud, with snow peaks poking through */
const sgHermon = () => sgPaint({
  seed: 4001, hz: 120, sun: [320, 28, 15], glowR: 230, glowAdd: [70, 70, 60], core: [255, 255, 245],
  stops: [[0, [58, 82, 160]], [.5, [130, 168, 226]], [.85, [214, 226, 248]], [1, [255, 250, 236]]],
  rays: { n: 22, from: .15, to: 2.95, col: '255,255,235', a: .07 },
  paint(g, h) {
    for (let i = 0; i < 9; i++) h.cloud(h.rnd() * h.W, 14 + h.rnd() * 80, 40 + h.rnd() * 80, 2 + Math.floor(h.rnd() * 2), 'rgba(255,255,255,.5)', 'rgba(196,206,240,.5)');
    h.bands(120, 352, [226, 230, 248], [150, 156, 206], 9);   // the top of the cloud sea, getting bluer and deeper as it comes towards us
    [[70, 82, 1.0], [200, 62, 1.2], [330, 92, .8], [450, 70, 1.1], [580, 86, .9]].forEach(([x, top, sc]) => {   // snow peaks above the clouds
      for (let y = top; y < 190; y++) { const wd = Math.round((y - top) * .8 * sc + h.rnd() * 1.5), snow = y - top < 26 * sc;
        g.fillStyle = snow ? '#ffffff' : '#9a98c4'; g.fillRect(x - wd, y, wd, 1); g.fillStyle = snow ? '#c8d0f2' : '#6c6a9c'; g.fillRect(x, y, wd, 1); }
    });
    for (let y = 126; y < 352; y += 7) for (let n = 0; n < 5 + (y - 120) / 22; n++) { const k = (y - 120) / 232; h.cloud(h.rnd() * h.W, y + h.rnd() * 6, 34 + k * 70 + h.rnd() * 50, 2 + Math.floor(h.rnd() * 2), `rgba(${255 - Math.round(60 * k)},${255 - Math.round(60 * k)},255,.93)`, `rgba(${196 - Math.round(60 * k)},${204 - Math.round(60 * k)},${242 - Math.round(30 * k)},.93)`); }
  }
});

/* 2. THE MOUNTAIN OF THE TWELVE (ch 5): dawn over the lake after a night of prayer (Luke 6:12-13) */
const sgMount = () => sgPaint({
  seed: 4002, hz: 96, sun: [470, 94, 15], glowR: 190, glowAdd: [110, 60, 10],
  stops: [[0, [26, 24, 66]], [.4, [100, 66, 110]], [.7, [232, 126, 92]], [.9, [255, 186, 108]], [1, [255, 224, 150]]],
  rays: { n: 18, from: 3.3, to: 6.1, col: '255,200,130', a: .06 },
  paint(g, h) {
    for (let i = 0; i < 8; i++) { const cx = h.rnd() * h.W, cy = 10 + h.rnd() * 66; h.cloud(cx, cy, 50 + h.rnd() * 110, 1, 'rgba(70,50,96,.7)', `rgba(255,${150 + Math.round(h.rnd() * 60)},110,.8)`); }
    h.range(92, 6, 2.1, 1, '#4a3866', 108);                                        // the far shore, against the dawn
    h.bands(100, 352, [244, 172, 112], [24, 44, 92], 14);                           // the lake: gold at the horizon, deep blue below
    for (let y = 100; y < 300; y += 3) { const k = (y - 100) / 200, w = 3 + k * 36 + h.rnd() * 6; g.fillStyle = `rgba(255,${226 - Math.round(60 * k)},150,${(.8 - k * .5).toFixed(2)})`; g.fillRect(Math.round(470 - w / 2 + (h.rnd() - .5) * 6), y, Math.round(w), 1); }   // the sun on the water
    g.fillStyle = '#2a1e3a'; [[150, 130], [210, 142], [330, 124]].forEach(([x, y]) => { g.fillRect(x, y, 8, 1); g.fillRect(x + 4, y - 7, 1, 7); g.fillRect(x + 5, y - 6, 3, 4); });   // three small sails
  }
});

/* 3. THE COMMISSION (ch 12, the mountain in Galilee): a wide, warm morning over a country that reaches to the horizon (Matthew 28:16-20) */
const sgHill12 = () => sgPaint({
  seed: 4003, hz: 100, sun: [250, 40, 17], glowR: 260, glowAdd: [100, 80, 30], core: [255, 252, 220],
  stops: [[0, [66, 128, 212]], [.5, [148, 198, 240]], [.85, [255, 236, 192]], [1, [255, 248, 218]]],
  rays: { n: 34, from: .05, to: 3.1, col: '255,236,170', a: .085 },
  paint(g, h) {
    for (let i = 0; i < 10; i++) h.cloud(h.rnd() * h.W, 12 + h.rnd() * 70, 36 + h.rnd() * 90, 2, 'rgba(255,255,255,.7)', 'rgba(255,230,190,.7)');
    h.range(98, 12, .6, 1, '#a9bfdc', 130);                                          // far mountains, pale blue
    h.range(118, 10, 2.2, 2, '#88b0a0', 160); h.range(146, 14, 3.4, 2, '#6fa070', 190); h.range(178, 16, 4.6, 3, '#58883e', 226); h.range(214, 18, 5.8, 3, '#447030', 352);   // rolling hills, each greener than the last
    g.fillStyle = 'rgba(255,240,190,.2)'; [128, 158, 190].forEach(y => g.fillRect(0, y, h.W, 10));   // haze between them
    for (let y = 134; y < 352; y++) { const k = (y - 134) / 218, x = 300 + 80 * Math.sin(k * 5.2) * k + k * k * 120; g.fillStyle = `rgba(236,214,160,${(.55 + k * .4).toFixed(2)})`; g.fillRect(Math.round(x - 1 - k * 12), y, Math.round(2 + k * 24), 1); }   // a road winding out to the world
    g.fillStyle = '#f4ead0'; for (let i = 0; i < 26; i++) { const y = 112 + Math.floor(h.rnd() * 90), x = Math.floor(h.rnd() * h.W); g.fillRect(x, y, 2 + Math.floor(y / 90), 2); g.fillStyle = '#a06a44'; g.fillRect(x, y - 1, 2 + Math.floor(y / 90), 1); g.fillStyle = '#f4ead0'; }   // tiny villages: the nations
  }
});

/* 4. THE MOUNT OF OLIVES (ch 9): late afternoon, Jerusalem across the Kidron valley with the Temple catching the light */
const sgOlivet = () => sgPaint({
  seed: 4004, hz: 120, sun: [96, 96, 16], glowR: 200, glowAdd: [100, 64, 20],
  stops: [[0, [58, 78, 150]], [.45, [146, 148, 196]], [.75, [238, 180, 132]], [1, [255, 216, 152]]],
  rays: { n: 14, from: -.2, to: 1.1, col: '255,214,150', a: .06 },
  paint(g, h) {
    for (let i = 0; i < 7; i++) h.cloud(h.rnd() * h.W, 10 + h.rnd() * 60, 40 + h.rnd() * 100, 1, 'rgba(120,110,170,.6)', 'rgba(255,196,140,.75)');
    h.range(112, 6, 1.7, 1, '#b98f78', 132);                                          // the hills beyond the city
    const base = 138, wall = '#e2c08a', hi = '#fff0c0', sh = '#b98a5a';
    for (let x = 0; x < h.W; x += 5) { const bh = 8 + Math.floor(h.rnd() * 16); h.tower(x, base, 4 + Math.floor(h.rnd() * 6), bh, h.rnd() < .5 ? wall : '#d4ae78', hi); }   // houses on the hill
    h.tower(250, base, 150, 26, wall, hi);                                              // the Temple mount: its great platform
    h.tower(290, base - 26, 70, 30, '#f4d89a', '#fffbe0');                              // the Temple itself, white and gold
    g.fillStyle = '#ffe9a0'; g.fillRect(296, base - 52, 58, 3); for (let x = 296; x < 356; x += 8) g.fillRect(x, base - 50, 2, 24);   // its golden front, with columns
    h.tower(220, base - 26, 18, 54, wall, hi); h.tower(404, base - 26, 12, 40, wall, hi);   // two towers: Antonia, and the corner of the wall
    h.dome(150, base - 14, 9, '#d8a860', '#ffe9a8'); h.dome(480, base - 12, 8, '#d8a860', '#ffe9a8');
    g.fillStyle = sh; g.fillRect(0, base, h.W, 4); h.bands(base + 4, 352, [190, 132, 86], [46, 54, 36], 10);   // the valley falls into shadow
    for (let i = 0; i < 42; i++) { const y = base + 24 + Math.floor(h.rnd() * 190), r = 3 + Math.floor((y - base) / 28); h.tree(Math.floor(h.rnd() * h.W), y, r, y > 260 ? '#28381f' : '#4a5a32', '#7a8a52'); }   // olive trees, big near, small far
  }
});

/* 5. GOLGOTHA (ch 11): noon, and the sun is dark (Matthew 27:45). Restrained: a black sun in a red-brown sky, the city a dark outline */
const sgGolgotha = () => sgPaint({
  seed: 4005, hz: 100, sun: [520, 56, 15], glowR: 100, glowAdd: [150, 54, 14], core: [4, 2, 4],
  stops: [[0, [8, 4, 8]], [.5, [38, 12, 14]], [.85, [86, 26, 22]], [1, [126, 44, 30]]],
  paint(g, h) {
    for (let i = 0; i < 12; i++) h.cloud(h.rnd() * h.W, 8 + h.rnd() * 90, 50 + h.rnd() * 110, 2, 'rgba(14,6,8,.8)', 'rgba(96,32,26,.65)');
    h.range(98, 8, 1.2, 1, '#24100e', 130);                                           // low hills
    const base = 124; for (let x = 0; x < h.W; x += 5) { const bh = 6 + Math.floor(h.rnd() * 14); h.tower(x, base, 4 + Math.floor(h.rnd() * 6), bh, '#1c0c0c', '#2e1410'); }   // the city, only a silhouette
    h.tower(280, base - 6, 90, 14, '#1c0c0c', '#2e1410'); h.tower(310, base - 20, 40, 14, '#220e0e', '#38181a');
    h.bands(base, 352, [34, 14, 12], [10, 4, 6], 8);
    h.range(250, 10, 3.9, 3, '#080304', 352);                                          // the dark ground
  }
});

/* ---- open a map's far scenery (cut) to the sky, edge it with rock, put the picture behind. Replaces the map builder in place ---- */
function sgMap(id, cut, vista) {
  const f = MAPS[id]; if (typeof f !== 'function') return;
  MAPS[id] = () => {
    const d = f(), g = d.g.map(r => Array.from(r)), w = d.w, h = d.h;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (cut(x, y, w, h) && SG_BLOCK.has(g[y][x])) g[y][x] = '`';
    const lip = [];   // sky touching open ground becomes a rim of rock
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (g[y][x] !== '`') continue; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const c = g[y + dy] && g[y + dy][x + dx]; if (c && c !== '`' && c !== '´' && !SG_BLOCK.has(c)) lip.push([x, y]); } }
    lip.forEach(([x, y]) => { g[y][x] = '^'; });
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g[y][x] === '`' && (x * 7 + y * 13) % 11 === 0) g[y][x] = '´';
    return Object.assign({}, d, { shaped: true, g, bg: vista() });
  };
}
sgMap('hermon', (x, y) => y < 22, sgHermon);
sgMap('hill12', (x, y) => y < 22, sgHill12);
sgMap('olivet', (x, y) => y < 14, sgOlivet);
sgMap('golgotha', (x, y) => y < 14, sgGolgotha);
