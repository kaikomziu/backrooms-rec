// ---------- The Backrooms Expansion City η（拡張都市 η）：地上の街と、裏都市の地図 ----------
// ・1 マス 2（約 5 m）の高さ地図。cnCity が地上（1024 マス四方。端は反対側へつながる）、cnUra が裏都市（256 マス四方）
//   ht 高さ / id 建物の番号 / gt 地面の種類（CN_G） / ac 道の幅の何マス目か（上位 4 ビットに道の幅）
// ・描き方は js/render/citynight.js、屋内（地下街・空港など）は js/world/citynroom.js、進み方は js/game/cityn.js
const CN = { S: 2, FL: 1.25, C: 1024, EYE: .6, DECK: 92, HW: 7.4 };
const CN_G = { bld: 0, ns: 1, ew: 2, cross: 3, park: 4, river: 5, walk: 6, lot: 7, zns: 8, zew: 9, lawn: 10 };
const cnH = (a, b, c = 0) => { let h = Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// 高架の道（中心からの位置）。なめらかな曲線にする
const CN_PATH = (() => {
  const P = [[-1010, 700], [-900, 620], [-660, 470], [-420, 300], [-150, 150], [40, 88], [240, 70], [480, -40], [700, -110], [900, -160], [1010, -190]], out = [];
  for (let i = 1; i < P.length - 2; i++) { const [a, b, c, d] = [P[i - 1], P[i], P[i + 1], P[i + 2]], n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 9); for (let k = 0; k < n; k++) { const t = k / n, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); out.push([CN.C + f(0), CN.C + f(1)]); } }
  return out;
})();

function cnCity(seed) {
  const N = 1024, M = N - 1, n = N * N, R = mulberry32((seed ^ 0xc17) >>> 0), G = CN_G, ht = new Float32Array(n), id = new Uint16Array(n), gt = new Uint8Array(n), ac = new Uint8Array(n);
  // 道：中心（509〜514）から外へ、街区 → 道 → 街区 … と並べる。3 本に 1 本は大通り
  const line = () => { const a = new Uint8Array(N), put = (s, w) => { for (let k = 0; k < w; k++) a[(s + k) & M] = w << 4 | k; }, B = []; put(509, 6);
    for (const s of [1, -1]) { let p = s > 0 ? 515 : 508, k = 1; for (;;) { const b = k === 1 ? 14 : 8 + (R() * 8 | 0), w = k % 3 ? 4 : 6; if (s > 0 ? p + b + w > N - 8 : p - b - w < 8) { B.push(s > 0 ? [p, N - 1] : [0, p]); break; } B.push(s > 0 ? [p, p + b - 1] : [p - b + 1, p]); p += s * b; put(s > 0 ? p : p - w + 1, w); p += s * w; k++; } }
    return { a, B }; };
  const X = line(), Y = line();
  // 川：街の北を、東西にうねって流れる
  const riv = i => { const t = i / N * Math.PI * 2; return 424 + Math.sin(t * 2 + 1) * 13 + Math.sin(t * 5) * 5; }, RW = 6;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, a = X.a[x], b = Y.a[y], d = Math.abs(y - riv(x));
    if (a && b) { gt[i] = G.cross; ac[i] = a; } else if (a) { gt[i] = Y.a[(y + 1) & M] || Y.a[(y - 1) & M] ? G.zns : G.ns; ac[i] = a; } else if (b) { gt[i] = X.a[(x + 1) & M] || X.a[(x - 1) & M] ? G.zew : G.ew; ac[i] = b; }
    if (d < RW && !a) { gt[i] = G.river; ht[i] = -1.4; } else if (d < RW + 2 && !a) gt[i] = G.walk;
  }
  // 建物：街区を、くり返し 2 つに割る
  let bid = 1; const towers = [];
  const lot = (x0, y0, x1, y1, r, h0) => {
    const w = x1 - x0 + 1, d = y1 - y0 + 1; if (w > 5 + R() * 4 || d > 5 + R() * 4) { if (w > d) { const m = x0 + (w >> 1) - 1 + (R() * 2 | 0); lot(x0, y0, m, y1, r, h0); lot(m + 1, y0, x1, y1, r, h0); } else { const m = y0 + (d >> 1) - 1 + (R() * 2 | 0); lot(x0, y0, x1, m, r, h0); lot(x0, m + 1, x1, y1, r, h0); } return; }
    const q = R(), fl = r < 120 ? 7 + q * q * 34 : r < 320 ? 5 + q * q * q * 38 : r < 620 ? 3 + q * q * q * 20 : 2 + q * q * q * 13, h = Math.round(h0 ? fl * h0 : fl) * CN.FL + .35, me = bid = bid % 65000 + 1, big = w > 3 && d > 3 && h > 14, top = h > 34 ? 2.6 : 1.3;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * N + x; if (gt[i]) continue; const e = Math.min(x - x0, x1 - x, y - y0, y1 - y); ht[i] = big && !e ? Math.min(h, 4 * CN.FL + .35) : h; if (e >= (big ? 2 : 1) && h > 6 && cnH(x0 >> 0, y0, 5) < .7 && x < x0 + e + w / 2) ht[i] = h + top; id[i] = me; }
    if (h > 40) towers.push([(x0 + x1 + 1), (y0 + y1 + 1), h + top]);
  };
  for (const [y0, y1] of Y.B) for (const [x0, x1] of X.B) {
    const r = Math.hypot(x0 + x1 - 1023, y0 + y1 - 1023), c = r < 60;
    if (!c && R() < (r < 300 ? .06 : .1) || x1 - x0 < 1 || y1 - y0 < 1) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (!gt[y * N + x]) gt[y * N + x] = G.park; continue; }
    lot(x0, y0, x1, y1, r, c ? 1.15 : 0);
  }
  // 展望タワー：中央の交差点の、北東の街区。まわりは低い店
  const tx = 520, ty = 498; for (let y = 495; y <= 508; y++) for (let x = 515; x <= 528; x++) { const i = y * N + x; if (gt[i]) continue; id[i] = 7; ht[i] = 2.85; }
  for (let y = ty; y < ty + 4; y++) for (let x = tx; x < tx + 4; x++) { ht[y * N + x] = CN.DECK; id[y * N + x] = 1; }
  // 高架の手前（タワーの側）は低い建物だけにして、展望台から道がよく見えるようにする
  for (const [px, py] of CN_PATH) { const dx = px - (tx * 2 + 4), dy = py - (ty * 2 + 4), L = Math.hypot(dx, dy); for (let a = 5; a < Math.min(L - 12, 84); a += 1.5) for (let b = -5; b <= 5; b += 1.6) { const k = (Math.floor((py - dy / L * a + dx / L * b) / 2) & M) * N + (Math.floor((px - dx / L * a - dy / L * b) / 2) & M), m = 3 + Math.floor(a * Math.min(.5, 78 / L) / CN.FL) * CN.FL; if (ht[k] > m && id[k] !== 1) ht[k] = m; } }
  // 高架の下は、細長い空き地（駐車場）
  for (const [px, py] of CN_PATH) for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const x = (px / 2 | 0) + i, y = (py / 2 | 0) + j, k = (y & M) * N + (x & M); if (Math.hypot(x * 2 + 1 - px, y * 2 + 1 - py) < 7.6 && !gt[k]) { gt[k] = G.lot; ht[k] = 0; id[k] = 0; } }
  return { N, M, ht, id, gt, ac, towers, X, Y, tower: { x: tx * 2 + 4, y: ty * 2 + 4 }, max: CN.DECK, riv: x => riv(x / 2) * 2 };
}
// 裏都市：白い集合住宅が、芝をはさんで並ぶ。天井（ceil）に人工の太陽
function cnUra(seed) {
  const N = 256, M = N - 1, n = N * N, G = CN_G, ht = new Float32Array(n), id = new Uint16Array(n), gt = new Uint8Array(n), ac = new Uint8Array(n), P = 32;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, a = (x + 3 - 128 + 256) % P, b = (y + 3 - 128 + 256) % P, ra = a < 6, rb = b < 6, bx = (x + 3 - 128 + 256) / P | 0, by = (y + 3 - 128 + 256) / P | 0;
    if (ra && rb) { gt[i] = G.cross; ac[i] = 96 | a; } else if (ra) { gt[i] = b === 6 || b === P - 1 ? G.zns : G.ns; ac[i] = 96 | a; } else if (rb) { gt[i] = a === 6 || a === P - 1 ? G.zew : G.ew; ac[i] = 96 | b; }
    else { const u = a - 6, v = b - 6; gt[i] = G.lawn; const row = v / 7 | 0, q = v - row * 7;
      if ((bx + by * 3) % 7 === 3) { gt[i] = G.park; }
      else if (row < 4 && q < 3 && u !== 12 && u !== 13) { const s = u < 12 ? 0 : 1; gt[i] = 0; id[i] = 200 + bx * 71 + by * 13 + row * 5 + s; ht[i] = (12 + (cnH(bx, by * 9 + row, s) * 15 | 0)) * CN.FL + .3; if (q === 1 && u % 12 === 5) ht[i] += 1.6; } }
  }
  return { N, M, ht, id, gt, ac, towers: [], tower: null, max: 40, ura: true, ceil: 58 };
}
const cnI = (c, x, y) => (Math.floor(y / 2) & c.M) * c.N + (Math.floor(x / 2) & c.M);

// ================= 街の入口（中央の交差点のまわりの、建物の正面） =================
// face：どちらを向いた面か（n 北の歩道から見える南面 など） / at：交差点の中心からの位置
// [名前, 面, 位置, 看板の文字, 看板の色, 文字の色, 案内文]
const CN_SPOTS = [
  ['mall', 'NE', 11, '地下街', '#1f5fae', '#ffffff', '地下街へ下りる'], ['deck', 'NE', 21, '展望台', '#f4f2ea', '#20304a', '展望台へ上がる'], ['net', 'NE', 29, '文書閲覧', '#214f49', '#eafff6', '文書の端末を見る'],
  ['koban', 'NW', -11, '交番', '#f6f6f2', '#b3261e', '交番に入る'], ['shop', 'NW', -20, 'よろず屋', '#e2902c', '#ffffff', '店に入る'], ['mansion', 'NW', -29, 'みどり荘', '#4b5a45', '#f4f4e8', 'マンションに入る'],
  ['metro', 'SE', 11, '地下鉄', '#0f7d63', '#ffffff', '地下鉄の駅へ下りる'], ['tokyo', 'SE', 21, '東京メトロ|都営地下鉄', '#f4f4f4', '#24466e', '見慣れた名前の入口に入る'], ['cafe', 'SE', 29, '喫茶 ひだまり', '#6c4327', '#fff0d2', '喫茶店に入る'],
  ['civic', 'SW', -11, '市役所', '#5b6470', '#ffffff', '市役所のエレベーターに乗る'], ['sushi', 'SW', -20, '鮨', '#f2ead8', '#1c1c1c', '「鮨」の標識の先へ進む'], ['bath', 'SW', -29, '銭湯', '#274a86', '#ffffff', '銭湯に入る'],
];
// まだ無い階層への入口は、建物の正面に出さない
const CN_NEED = { tokyo: 'Level 386 η', sushi: 'Level 696 η' };
function cnSpots() { return CN_SPOTS.filter(([k]) => !CN_NEED[k] || l20Has(CN_NEED[k])).map(([k, f, at, t, bg, fg, label]) => { const N = f[0] === 'N'; return { k, x: CN.C + at, y: CN.C + (N ? -6 : 6), ny: N ? 1 : -1, t, bg, fg, label }; }); }

// ================= 地上 =================
function cnWorld(o) {
  return Object.assign({ name: 'expcity', open: true, map: new Uint8Array(0), nmask: new Uint8Array(1), LR: 1, fogK: .0006, eye: CN.EYE, fog: [30, 26, 22], sprites: [], boxes: [], boxFar: 48, boxMin: 1.4, tex: {}, floor: new Uint8Array(0), floorVar: new Uint8Array(0), windT: 0, MW: 4096, MH: 4096 }, o);
}
function buildCnTop(seed) {
  const c = cnCity(seed), w = cnWorld({ zone: 'top', cn: c, city: 'cn', spots: cnSpots() });
  w.sampleFn = () => w.boxL || .8; w.blockFn = cnBlock; w.spawns = { deck: { x: c.tower.x - 3, y: c.tower.y + 3.6, a: 2.2 } };
  for (const s of w.spots) w.spawns[s.k === 'deck' ? 'tower' : s.k] = { x: s.x, y: s.y + s.ny * .75, a: s.ny > 0 ? Math.PI / 2 : -Math.PI / 2 };   // deck は展望台の上
  w.spawns.river = { x: CN.C + 5, y: c.riv(CN.C + 5) + 17, a: -Math.PI / 2 }; w.spawn = w.spawns.deck; return w;
}
function buildCnUra(seed) {
  const c = cnUra(seed), w = cnWorld({ zone: 'ura', cn: c, city: 'cn', MW: 512, MH: 512, spots: [
    { k: 'uralift', x: 269, y: 262, ny: 1, t: '昇降機', bg: '#e8ecee', fg: '#26445e', label: '昇降機に乗る' }, { k: 'urahosp', x: 246, y: 262, ny: 1, t: '診療所', bg: '#f6f8f8', fg: '#1a7a5e', label: '診療所に入る' },
    { k: 'urafood', x: 269, y: 264, ny: -1, t: '食品生成', bg: '#dfe8da', fg: '#3c5a2c', label: '食品生成工場をのぞく' }, { k: 'urahome', x: 246, y: 264, ny: -1, t: '集会所', bg: '#e6d9c0', fg: '#5a3f22', label: '集会所に入る' }] });
  // 入口の並ぶ、低い建物（中央の交差点の角）
  for (const [x0, x1, y0, y1] of [[131, 137, 119, 124], [119, 124, 119, 124], [131, 137, 131, 136], [119, 124, 131, 136]]) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * c.N + x; if (c.gt[i] === CN_G.ns || c.gt[i] === CN_G.ew || c.gt[i] >= 8 && c.gt[i] < 10 || c.gt[i] === 3) continue; c.gt[i] = 0; c.id[i] = 9; c.ht[i] = 2.85; }
  w.sampleFn = () => w.boxL || .8; w.blockFn = cnBlock; w.spawns = {}; for (const s of w.spots) { const f = cnFront(c, s); s.y = f; w.spawns[s.k] = { x: s.x, y: s.y + s.ny * .75, a: s.ny > 0 ? Math.PI / 2 : -Math.PI / 2 }; } w.spawn = w.spawns.uralift; return w;
}
// 入口を、建物の面にぴったり合わせる
function cnFront(c, s) { let y = 256 + (s.ny > 0 ? -1 : 1); for (let k = 0; k < 40; k++, y -= s.ny * .5) if (c.ht[cnI(c, s.x, y)] > .3) return s.ny > 0 ? Math.floor(y / 2) * 2 + 2 : Math.floor(y / 2) * 2; return s.y; }
function cnBlock(x, y, r) {
  const w = world, c = w.cn, q = r * .9; if (cam.h > 60) { const t = c.tower, dx = Math.abs(x - t.x), dy = Math.abs(y - t.y); return dx > 3.7 || dy > 3.7 || (dx < 1.25 && dy < 1.25); }
  for (const [a, b] of [[-q, -q], [q, -q], [-q, q], [q, q]]) { const i = cnI(c, x + a, y + b); if (c.ht[i] > .3 || c.ht[i] < -.3) return true; } return false;
}
