// ---------- Level 13（The Infinite Apartments：無限マンション）の地形と絵 ----------
// ・1 マスは約 1.85 m。廊下は幅 1 マス、天井は約 2.45 m。壁はマスとマスの境目（辺）に立てる、厚みの無い板
// ・縦の廊下が 9 マスおきに並び、そのあいだに奥行き 4 マスの部屋が背中合わせに入る。横の廊下が、列ごとにずれた所で横切る
// ・地図は NX×NY で端がつながっていて、どこまで歩いても終わらない
// ・建物の骨組み（廊下・階段・エレベーター）は全部の階で同じ。部屋の番号と中身は階ごとに違う
const L13 = { NX: 72, NY: 68, OX: 72 * 40, OY: 68 * 40, H: 1.32, DW: .29, DH: 1.12, U: 4 };
// マスの種類
const K13 = { solid: 0, hall: 1, live: 2, kit: 3, bed: 4, bath: 5, up: 6, dn: 7, elev: 8 };
// 辺の種類
const E13 = { none: 0, wall: 1, door: 2, way: 3, elev: 4, exit: 5, wide: 6 };

// ----- 絵：大きさ自由・縮小版つき -----
function apTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); draw(g, w, h);
  const out = [{ w, h, d: new Uint32Array(g.getImageData(0, 0, w, h).data.buffer.slice(0)) }];
  while (w > 8 && h > 8 && out.length < 6) {
    const p = out[out.length - 1], W2 = w >> 1, H2 = h >> 1, d = new Uint32Array(W2 * H2);
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { let r = 0, gg = 0, b = 0, a = 0; for (const i of [y * 2 * w + x * 2, y * 2 * w + x * 2 + 1, (y * 2 + 1) * w + x * 2, (y * 2 + 1) * w + x * 2 + 1]) { const q = p.d[i]; r += q & 255; gg += q >> 8 & 255; b += q >> 16 & 255; a += q >>> 24; } d[y * W2 + x] = ((a >> 2) << 24 | (b >> 2) << 16 | (gg >> 2) << 8 | r >> 2) >>> 0; }
    out.push({ w: W2, h: H2, d }); w = W2; h = H2;
  }
  return out;
}
// ざらつき
function apGrain(g, w, h, n, fb) { const im = g.getImageData(0, 0, w, h), d = im.data; for (let i = 0; i < d.length; i += 4) { const x = (i >> 2) % w, y = (i >> 2) / w | 0, v = (Math.random() - .5) * n + (fb ? fb(x * TS / w, y * TS / h) : 0); d[i] += v; d[i + 1] += v; d[i + 2] += v; } g.putImageData(im, 0, 0); }
let apT = null;
function apTextures() {
  if (apT) return apT;
  const f1 = makeFbm(6), f2 = makeFbm(8), f3 = makeFbm(7);
  // 天井ぎわの回り縁と、足もとの幅木
  const trim = (g, w, h, crown = '#d9d6c2', base = '#cfcbb6') => {
    const c = h * .052, b = h * .068; g.fillStyle = crown; g.fillRect(0, 0, w, c); g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(0, c * .34, w, 3); g.fillRect(0, c, w, 5); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, c * .6, w, 3);
    g.fillStyle = base; g.fillRect(0, h - b, w, b); g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(0, h - b - 2, w, 3); g.fillRect(0, h - b * .78, w, 2); g.fillRect(0, h - 5, w, 5);
  };
  const paper = fn => apTex(256, 512, (g, w, h) => { fn(g, w, h); trim(g, w, h); apGrain(g, w, h, 9, (x, y) => f1(x, y) * 5); });
  const t = {};
  // 廊下の壁紙：白と緑の、縦長のひし形
  t.hall = paper((g, w, h) => {
    g.fillStyle = '#c3c5a8'; g.fillRect(0, 0, w, h); const nx = 6, ny = 8, dx = w / nx, dy = h / ny;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = i * dx, y = j * dy; g.fillStyle = ['#5d6e4e', '#586949', '#63744f'][(i * 7 + j * 3) % 3 | 0]; if (i === nx) g.fillStyle = ['#5d6e4e', '#586949', '#63744f'][(j * 3) % 3 | 0]; g.beginPath(); g.moveTo(x, y - dy / 2); g.lineTo(x + dx / 2, y); g.lineTo(x, y + dy / 2); g.lineTo(x - dx / 2, y); g.fill(); }
    g.strokeStyle = 'rgba(235,235,205,.22)'; g.lineWidth = 1.4; for (let k = -8; k < 16; k++) { g.beginPath(); g.moveTo(k * dx - dx / 2 * 0, 0); g.lineTo(k * dx + dx * ny, h); g.moveTo(k * dx + dx * ny, 0); g.lineTo(k * dx, h); g.stroke(); }
  });
  const stripe = (a, b, c) => paper((g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = b; g.fillRect(i * 32, 0, 15, h); } for (let j = 0; j < 12; j++) for (let i = 0; i < 8; i++) { const x = i * 32 + 24, y = j * 42.67 + (i % 2) * 21; g.fillStyle = c; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.256) * 3.2, y + Math.sin(k * 1.256) * 3.2, 2.4, 0, 7); g.fill(); } } });
  t.room = [stripe('#d8c8a4', '#cdb98f', '#a8744e'), stripe('#cfd2c4', '#bfc6b8', '#8a7f9c'), stripe('#dcbfa8', '#d2b098', '#9c5a4c')];
  t.kit = paper((g, w, h) => { g.fillStyle = '#d9cfae'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b8935a'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); } for (let j = 0; j <= 16; j++) { g.beginPath(); g.moveTo(0, j * 32); g.lineTo(w, j * 32); g.stroke(); } });
  t.bath = paper((g, w, h) => { g.fillStyle = '#c9b7a8'; g.fillRect(0, 0, w, h); for (let j = 0; j < 20; j++) for (let i = 0; i < 10; i++) { const v = 196 + ((i * 13 + j * 7) % 5) * 3; g.fillStyle = `rgb(${v + 8},${v - 26},${v - 32})`; g.fillRect(i * 25.6 + 1, j * 25.6 + 1, 23.6, 23.6); } });
  t.plain = paper((g, w, h) => { g.fillStyle = '#a9a994'; g.fillRect(0, 0, w, h); g.fillStyle = '#6d7560'; g.fillRect(0, h * .52, w, h * .48); g.fillStyle = '#4c5344'; g.fillRect(0, h * .515, w, 5); });
  t.steel = apTex(256, 512, (g, w, h) => { g.fillStyle = '#8d8a80'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.05)'; g.fillRect(i * 64, 0, 62, h); g.fillStyle = '#4a4842'; g.fillRect(i * 64 + 62, 0, 2, h); } g.fillStyle = '#b8b4a4'; g.fillRect(0, h * .4, w, 8); apGrain(g, w, h, 8); });
  // 廊下のカーペット：濃茶色の、有機的な柄（2 マスで 1 枚）
  t.carpet = apTex(512, 512, (g, w, h) => {
    g.fillStyle = '#35221a'; g.fillRect(0, 0, w, h); const R = mulberry32(1983);
    for (let k = 0; k < 420; k++) { const x = R() * w, y = R() * h, r = 8 + R() * 20, a = R() * 6.28, col = ['#5c3a26', '#6e4a2e', '#221511', '#7d5a38', '#4a2c20'][R() * 5 | 0]; g.strokeStyle = g.fillStyle = col; g.lineWidth = 2 + R() * 3; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { if (x + ox < -40 || x + ox > w + 40 || y + oy < -40 || y + oy > h + 40) continue; g.save(); g.translate(x + ox, y + oy); g.rotate(a); g.beginPath(); if (k % 3 === 0) { g.arc(0, 0, r * .6, .4, 4.4); g.stroke(); } else { g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * .7, r, 0); g.quadraticCurveTo(0, r * .7, -r, 0); g.fill(); } g.restore(); } }
    apGrain(g, w, h, 22);
  });
  t.shag = apTex(256, 256, (g, w, h) => { g.fillStyle = '#9c8260'; g.fillRect(0, 0, w, h); apGrain(g, w, h, 34, (x, y) => f2(x, y) * 7); });
  t.vinyl = apTex(256, 256, (g, w, h) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.fillStyle = (i + j) % 2 ? '#c9b990' : '#a07a4c'; g.fillRect(i * 64, j * 64, 64, 64); g.strokeStyle = 'rgba(80,50,30,.5)'; g.strokeRect(i * 64 + 8, j * 64 + 8, 48, 48); } apGrain(g, w, h, 8); });
  t.tile = apTex(256, 256, (g, w, h) => { g.fillStyle = '#7a6f68'; g.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { g.fillStyle = (i + j) % 2 ? '#cfc2b6' : '#b98f86'; g.fillRect(i * 32 + 1, j * 32 + 1, 30, 30); } apGrain(g, w, h, 8); });
  t.conc = apTex(256, 256, (g, w, h) => { g.fillStyle = '#77756a'; g.fillRect(0, 0, w, h); apGrain(g, w, h, 16, (x, y) => f3(x, y) * 9); });
  t.ceil = apTex(256, 256, (g, w, h) => { g.fillStyle = '#c6c2a4'; g.fillRect(0, 0, w, h); apGrain(g, w, h, 13, (x, y) => f3(x, y) * 6); });
  // 扉：羽目板。番号の板はあとから重ねる
  const panels = (g, w, h, base, lo, hi) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (const [x, y, W2, H2] of [[.13, .06, .32, .2], [.55, .06, .32, .2], [.13, .32, .32, .3], [.55, .32, .32, .3], [.13, .68, .32, .25], [.55, .68, .32, .25]]) { g.fillStyle = lo; g.fillRect(x * w, y * h, W2 * w, H2 * h); g.fillStyle = hi; g.fillRect(x * w + 4, y * h + H2 * h - 4, W2 * w - 4, 4); g.fillRect(x * w + W2 * w - 4, y * h + 4, 4, H2 * h - 4); g.fillStyle = base; g.fillRect(x * w + 12, y * h + 12, W2 * w - 24, H2 * h - 24); } };
  t.door = apTex(128, 256, (g, w, h) => { panels(g, w, h, '#3c2416', '#1f110a', '#5b3a24'); g.fillStyle = '#c2a052'; g.beginPath(); g.arc(w * .92, h * .54, 6, 0, 7); g.fill(); g.fillStyle = '#17100b'; g.beginPath(); g.arc(w * .5, h * .3, 2.6, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 6; g.strokeRect(0, 0, w, h + 8); apGrain(g, w, h, 10, (x, y) => f2(x * .5, y * 3) * 4); });
  t.exit = apTex(128, 256, (g, w, h) => { g.fillStyle = '#58665a'; g.fillRect(0, 0, w, h); g.fillStyle = '#a9aca2'; g.fillRect(w * .1, h * .5, w * .8, 11); g.fillStyle = '#3c463e'; g.fillRect(w * .1, h * .5 + 11, w * .8, 4); g.fillStyle = '#d8d8cc'; g.font = 'bold 17px sans-serif'; g.textAlign = 'center'; g.fillText('非常口', w / 2, h * .34); g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 6; g.strokeRect(0, 0, w, h + 8); apGrain(g, w, h, 10); });
  t.elev = apTex(128, 256, (g, w, h) => { g.fillStyle = '#8f7a4c'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,240,190,.18)'; g.fillRect(8, 0, 10, h); g.fillRect(74, 0, 10, h); g.strokeStyle = '#5d4c2a'; g.lineWidth = 3; for (const x of [10, 74]) { g.strokeRect(x, 18, 44, h - 36); g.beginPath(); g.moveTo(x, h / 2); g.lineTo(x + 22, 18); g.lineTo(x + 44, h / 2); g.lineTo(x + 22, h - 18); g.closePath(); g.stroke(); } g.fillStyle = '#17130a'; g.fillRect(w / 2 - 1.5, 0, 3, h); apGrain(g, w, h, 8); });
  // 壁に掛かる物
  t.panel = apTex(128, 64, (g, w, h) => { g.fillStyle = '#5c584a'; g.fillRect(0, 0, w, h); g.fillStyle = '#0b0b0a'; g.fillRect(5, 5, w - 10, h - 10); g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(5, 5, w - 10, 14); });
  t.ext = apTex(64, 128, (g, w, h) => { g.fillStyle = '#d4d0bc'; g.fillRect(0, 0, w, h); g.fillStyle = '#161410'; g.fillRect(6, 6, w - 12, h - 12); g.fillStyle = '#a02a1e'; g.fillRect(20, 40, 24, 74); g.beginPath(); g.arc(32, 41, 12, 0, 7); g.fill(); g.fillStyle = '#ddd'; g.fillRect(22, 66, 20, 18); g.fillStyle = '#222'; g.fillRect(28, 20, 8, 12); });
  const paint = (a, b, c) => apTex(128, 96, (g, w, h) => { g.fillStyle = '#6b4a22'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9a45a'; g.fillRect(3, 3, w - 6, 4); g.fillRect(3, 3, 4, h - 6); const q = g.createLinearGradient(0, 10, 0, h - 10); q.addColorStop(0, a); q.addColorStop(.55, b); q.addColorStop(.56, c); q.addColorStop(1, '#2c2a1c'); g.fillStyle = q; g.fillRect(10, 10, w - 20, h - 20); g.fillStyle = 'rgba(30,40,24,.75)'; for (let k = 0; k < 7; k++) { const x = 16 + k * 15 + (k * 37 % 9), s = 10 + k * 23 % 14; g.beginPath(); g.moveTo(x, 54 - s); g.lineTo(x + 7, 56); g.lineTo(x - 7, 56); g.fill(); } apGrain(g, w, h, 14); });
  t.pics = [paint('#c8b48c', '#d9a878', '#6a7450'), paint('#8ea4b0', '#cfc6ac', '#4f6a70'), paint('#b88a6a', '#e0b880', '#7a5a38')];
  t.mirror = apTex(64, 64, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#dcdcd4'); q.addColorStop(.5, '#a8aca8'); q.addColorStop(1, '#c4c4bc'); g.fillStyle = '#8a7444'; g.fillRect(0, 0, w, h); g.fillStyle = q; g.fillRect(3, 3, w - 6, h - 6); });
  t.exitSign = apTex(128, 48, (g, w, h) => { g.fillStyle = '#0c2a18'; g.fillRect(0, 0, w, h); g.fillStyle = '#3fe08a'; g.font = 'bold 32px sans-serif'; g.textAlign = 'center'; g.fillText('非常口', w / 2, 36); });
  t.floors = new Map(); t.plates = new Map(); t.signs = new Map();
  return (apT = t);
}
function apPlate(no) { const m = apT.plates; let t = m.get(no); if (!t) { if (m.size > 400) m.clear(); t = apTex(64, 32, (g, w, h) => { g.fillStyle = '#b8954a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5a4420'; g.lineWidth = 3; g.strokeRect(1, 1, w - 2, h - 2); g.fillStyle = '#1c140a'; g.font = `bold ${String(no).length > 4 ? 19 : 23}px sans-serif`; g.textAlign = 'center'; g.fillText(no, w / 2, 24); }); m.set(no, t); } return t; }
function apSign(a, b) { const k = a + '|' + b, m = apT.signs; let t = m.get(k); if (!t) { t = apTex(128, 64, (g, w, h) => { g.fillStyle = '#c89a24'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a2a08'; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = '#241a06'; g.textAlign = 'center'; g.font = 'bold 22px sans-serif'; g.fillText(a, w / 2, 29, w - 14); g.font = 'bold 20px sans-serif'; g.fillText(b, w / 2, 53, w - 14); }); m.set(k, t); } return t; }

// ----- 家具（1 軒ぶんをひとつの立体にまとめる。u：廊下に沿って 0〜4、v：奥へ 0〜4、z：高さ） -----
function apBox(m, u0, v0, z0, u1, v1, z1, c, e) {
  const F = [[[u0, v0, z1], [u1, v0, z1], [u1, v1, z1], [u0, v1, z1], [0, 0, 1]], [[u0, v0, z0], [u1, v0, z0], [u1, v0, z1], [u0, v0, z1], [0, -1, 0]], [[u0, v1, z0], [u1, v1, z0], [u1, v1, z1], [u0, v1, z1], [0, 1, 0]], [[u0, v0, z0], [u0, v1, z0], [u0, v1, z1], [u0, v0, z1], [-1, 0, 0]], [[u1, v0, z0], [u1, v1, z0], [u1, v1, z1], [u1, v0, z1], [1, 0, 0]]];
  if (z0 > .1) F.push([[u0, v0, z0], [u1, v0, z0], [u1, v1, z0], [u0, v1, z0], [0, 0, -1]]);
  for (const [a, b, d, f, n] of F) { const k = m.v.length / 3; for (const p of [a, b, d, f]) { m.v.push(...p); m.n.push(...n); m.c.push(...c); m.e.push(e || 0); } m.t.push(k, k + 1, k + 2, k, k + 2, k + 3); }
}
const apMesh = () => ({ v: [], n: [], c: [], t: [], e: [] });
// wtMesh（m 単位）で作った形を、場所と大きさを変えて足す
function apAdd(m, src, u, v, z, s, e) { const k = m.v.length / 3; for (let i = 0; i < src.v.length; i += 3) { m.v.push(src.v[i] / WT.M * s + u, src.v[i + 1] / WT.M * s + v, src.v[i + 2] / WT.M * s + z); m.n.push(src.n[i], src.n[i + 1], src.n[i + 2]); m.c.push(src.c[i], src.c[i + 1], src.c[i + 2]); m.e.push(e || 0); } for (const t of src.t) m.t.push(t + k); }
const apTurn = (m, prof, u, v, z, col, e, n = 12) => { const s = wtMesh(); wtTurn(s, prof, n, prof.length - 1, col); apAdd(m, s, u, v, z, 1, e); };
// 部屋の灯り（u, v）。生活の部屋・台所・寝室・浴室
const AP_LAMP = [[1.5, 1], [3.5, 1], [1, 3], [3, 3]];
function apHome(style, flip) {
  const m = apMesh(), S = [{ sofa: [122, 78, 46], wood: [92, 56, 30], bed: [150, 92, 70], fr: [186, 160, 96] }, { sofa: [92, 104, 86], wood: [70, 44, 28], bed: [104, 116, 132], fr: [120, 134, 88] }, { sofa: [142, 96, 84], wood: [112, 74, 44], bed: [176, 150, 110], fr: [206, 200, 184] }][style], W1 = S.wood, W2 = W1.map(v => v * .7), sol = [], use = [];
  const B = (...a) => apBox(m, ...a), solid = (...a) => sol.push(a), U = (u, v, k, r = .75) => use.push({ u, v, k, r });
  // 居間：テレビと、向かい合うソファ
  B(.5, .04, .04, 1.12, .3, .32, W1); B(.6, .06, .32, 1.0, .29, .62, [58, 42, 28]); B(.64, .29, .36, .9, .3, .58, [44, 52, 50], .35); B(.92, .29, .38, .97, .3, .56, [150, 130, 90]); solid(.5, .04, 1.12, .3); U(.8, .3, 'tv');
  B(.1, 1.6, .06, 1.12, 1.95, .23, S.sofa); B(.1, 1.8, .23, 1.12, 1.97, .46, S.sofa); B(.04, 1.56, .04, .18, 1.97, .33, S.sofa.map(v => v * .88)); B(1.04, 1.56, .04, 1.18, 1.97, .33, S.sofa.map(v => v * .88)); for (const u of [.2, .62]) B(u, 1.6, .23, u + .4, 1.82, .28, S.sofa.map(v => Math.min(255, v * 1.12))); solid(.04, 1.56, 1.18, 1.97); U(.6, 1.6, 'sofa');
  B(.35, 1.02, .17, .87, 1.28, .2, W1); for (const [u, v] of [[.37, 1.04], [.81, 1.04], [.37, 1.22], [.81, 1.22]]) B(u, v, 0, u + .04, v + .04, .17, W2); B(.5, 1.1, .2, .62, 1.18, .215, [176, 60, 50]); solid(.35, 1.02, .87, 1.28);
  B(.02, .55, .05, .42, .95, .22, S.sofa); B(.02, .55, .22, .14, .95, .45, S.sofa); solid(.02, .55, .42, .95);
  apTurn(m, [[0, 0], [.14, 0], [.14, .03], [.02, .05], [.02, 1.35]], .14, .26, 0, [150, 120, 60]); apTurn(m, [[.24, 1.32], [.13, 1.62], [.02, 1.62]], .14, .26, 0, [250, 216, 150], .9); solid(.08, .2, .2, .32);
  B(1.98, .02, 0, 2.34, .18, .92, W1); for (let k = 0; k < 4; k++) { B(2.0, .175, .06 + k * .21, 2.32, .185, .24 + k * .21, [30, 20, 14]); for (let i = 0; i < 7; i++) if ((i * 5 + k * 3 + style) % 4) B(2.01 + i * .043, .17, .06 + k * .21, 2.045 + i * .043, .2, .2 + k * .21 - (i % 3) * .015, [[120, 40, 34], [44, 66, 84], [150, 128, 80], [60, 78, 50]][(i + k) % 4]); } solid(1.98, .02, 2.34, .18); U(2.16, .2, 'shelf');
  // 食卓
  apTurn(m, [[0, .74], [.5, .74], [.5, .7], [.06, .68], [.06, .1], [.3, .04], [.3, 0]], 2.55, .85, 0, W1, 0, 16); solid(2.36, .66, 2.74, 1.04); U(2.55, .85, 'table', .6);
  for (const s of [-1, 1]) { const v = .85 + s * .42; B(2.45, v - .1, .22, 2.66, v + .1, .25, W2); B(2.45, v + s * .1 - .015, .25, 2.66, v + s * .1 + .015, .52, W2); for (const [a, b] of [[2.46, -.09], [2.62, -.09], [2.46, .06], [2.62, .06]]) B(a, v + b, 0, a + .03, v + b + .03, .22, W2); solid(2.45, v - .1, 2.66, v + .1); }
  // 台所：冷蔵庫・流し・こんろ・吊り戸棚
  const cab = W1.map(v => Math.min(255, v * 1.25)); B(3.6, .04, 0, 3.98, .42, .95, S.fr); B(3.595, .04, .62, 3.6, .42, .635, [40, 34, 26]); B(3.57, .08, .66, 3.6, .1, .86, [190, 186, 176]); B(3.57, .08, .3, 3.6, .1, .56, [190, 186, 176]); solid(3.6, .04, 3.98, .42); U(3.6, .23, 'fridge');
  B(3.68, .44, .05, 3.99, 1.96, .47, cab); B(3.65, .44, .47, 3.99, 1.96, .5, [196, 184, 150]); for (let k = 0; k < 4; k++) B(3.672, .46 + k * .38, .1, 3.68, .8 + k * .38, .44, cab.map(v => v * .8)); B(3.72, .72, .492, 3.94, 1.04, .504, [120, 122, 120]); B(3.94, .86, .5, 3.97, .9, .62, [200, 200, 196]); B(3.84, .87, .6, 3.96, .89, .62, [200, 200, 196]); U(3.7, .88, 'sink'); B(3.64, 1.4, .1, 3.67, 1.76, .42, [52, 46, 40]); B(3.68, 1.4, .5, 3.97, 1.76, .51, [40, 36, 32]);
  B(3.8, .44, .82, 3.99, 1.96, 1.18, cab); for (let k = 0; k < 4; k++) B(3.795, .46 + k * .38, .84, 3.8, .8 + k * .38, 1.16, cab.map(v => v * .8)); solid(3.65, .44, 3.99, 1.96); U(3.7, 1.55, 'cup');
  // 寝室：寝台・枕もとの灯り・洋服だんす
  B(.35, 2.95, .06, 1.12, 3.93, .22, W2); B(.33, 2.92, .2, 1.14, 3.9, .3, S.bed); B(.33, 3.93, 0, 1.14, 3.98, .56, W1); for (const u of [.4, .76]) B(u, 3.66, .3, u + .31, 3.88, .36, [226, 220, 204]); solid(.33, 2.92, 1.14, 3.98); U(.74, 3.1, 'bed');
  B(1.2, 3.74, 0, 1.45, 3.97, .28, W1); apTurn(m, [[.09, 0], [.05, .12], [.05, .22]], 1.33, 3.86, .28, [130, 100, 60]); apTurn(m, [[.19, .22], [.1, .42], [.02, .42]], 1.33, 3.86, .28, [250, 214, 150], .9); solid(1.2, 3.74, 1.45, 3.97);
  B(1.64, 2.75, 0, 1.985, 3.62, 1.05, W1); B(1.634, 3.18, .04, 1.64, 3.19, 1.02, [24, 16, 10]); B(1.61, 3.12, .5, 1.64, 3.15, .6, [190, 160, 90]); B(1.61, 3.22, .5, 1.64, 3.25, .6, [190, 160, 90]); solid(1.64, 2.75, 1.985, 3.62); U(1.64, 3.18, 'closet');
  B(.02, 2.12, 0, .28, 2.75, .44, W1); for (let k = 0; k < 3; k++) B(.28, 2.15, .04 + k * .135, .285, 2.72, .16 + k * .135, W1.map(v => v * .8)); solid(.02, 2.12, .28, 2.75);
  // 浴室
  B(3.55, 2.9, 0, 3.98, 3.96, .3, [206, 176, 164]); B(3.6, 2.96, .295, 3.93, 3.9, .305, [130, 112, 104]); solid(3.55, 2.9, 3.98, 3.96); U(3.56, 3.4, 'tub');
  B(2.95, 3.76, .2, 3.2, 3.95, .44, [214, 188, 176]); apTurn(m, [[.12, 0], [.13, .1], [.2, .36], [.21, .42], [0, .43]], 3.075, 3.62, 0, [214, 188, 176]); solid(2.93, 3.5, 3.22, 3.96);
  B(2.12, 3.7, 0, 2.68, 3.97, .44, W1); B(2.1, 3.67, .44, 2.7, 3.98, .47, [214, 200, 184]); B(2.28, 3.73, .468, 2.52, 3.9, .474, [170, 158, 148]); B(2.38, 3.92, .47, 2.42, 3.95, .55, [200, 200, 196]); solid(2.1, 3.67, 2.7, 3.98); U(2.4, 3.7, 'basin');
  // 天井の灯り
  for (const [u, v] of AP_LAMP) apTurn(m, [[.17, 0], [.16, -.05], [.1, -.1], [0, -.115]], u, v, L13.H, [255, 236, 186], 1, 14);
  if (flip) { for (let i = 0; i < m.v.length; i += 3) { m.v[i] = 4 - m.v[i]; m.n[i] *= -1; } for (const s of sol) [s[0], s[2]] = [4 - s[2], 4 - s[0]]; for (const s of use) s.u = 4 - s.u; }
  // 灯りを頂点に焼く
  const n = m.v.length / 3, C = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = m.v[i * 3], v = m.v[i * 3 + 1], z = m.v[i * 3 + 2], uu = flip ? 4 - u : u, L = v < 2 ? [0, 1] : uu < 2 ? [2] : [3]; let E = .42 + .1 * m.n[i * 3 + 2];
    for (const k of L) { const lx = (flip ? 4 - AP_LAMP[k][0] : AP_LAMP[k][0]) - u, ly = AP_LAMP[k][1] - v, lz = L13.H - .24 - z, r = lx * lx + ly * ly + lz * lz; E += 1.25 * Math.max(0, (m.n[i * 3] * lx + m.n[i * 3 + 1] * ly + m.n[i * 3 + 2] * lz) / Math.sqrt(r)) / (r + .3); }
    if (z < .06) E *= .6;
    for (let q = 0; q < 3; q++) C[i * 3 + q] = m.c[i * 3 + q] * (m.e[i] ? m.e[i] : Math.min(1.6, E));
  }
  return { V: Float32Array.from(m.v), C, T: Uint16Array.from(m.t), n, sol, use };
}
const apFlat = (m, k = 1) => ({ V: Float32Array.from(m.v), C: Float32Array.from(m.c, (v, i) => { const j = i / 3 | 0, nz = m.n[j * 3 + 2]; return v * (m.e[j] || (.62 + .2 * nz + .18 * Math.abs(m.n[j * 3])) * k); }), T: Uint16Array.from(m.t), n: m.v.length / 3 });
let apM = null;
function apMeshes() {
  if (apM) return apM;
  const M = { home: [] }; for (let s = 0; s < 3; s++) for (const f of [false, true]) M.home.push(apHome(s, f));
  const { H, DW, DH } = L13;
  // 廊下の丸い灯り（真鍮の輪と、乳白のガラス）
  const lamp = n => { const m = apMesh(); apTurn(m, [[.13, 0], [.15, -.02], [.13, -.045]], 0, 0, H, [120, 100, 56], 0, n); apTurn(m, [[.115, -.04], [.13, -.1], [.115, -.16], [.07, -.195], [0, -.205]], 0, 0, H, [255, 250, 214], 1, n); return apFlat(m); };
  M.lamp = lamp(18); M.lampFar = lamp(9);
  let m = apMesh(); apBox(m, -.5, -.05, H - .1, .5, .05, H + .01, [206, 202, 176]); M.beam = apFlat(m);
  // 扉の枠（壁の両側に出っ張る）と、開いた扉
  m = apMesh(); const fr = [96, 72, 48]; for (const s of [-1, 1]) apBox(m, -.045, s * (DW + .025) - .028, 0, .045, s * (DW + .025) + .028, DH + .05, fr); apBox(m, -.045, -DW - .05, DH, .045, DW + .05, DH + .05, fr); M.frame = apFlat(m);
  m = apMesh(); apBox(m, 0, -.018, 0, DW * 2, .018, DH, [66, 41, 26]); for (const s of [-1, 1]) for (const [a, b, c, d] of [[.07, .08, .26, .38], [.32, .08, .51, .38], [.07, .46, .26, .74], [.32, .46, .51, .74], [.07, .82, .26, 1.05], [.32, .82, .51, 1.05]]) apBox(m, a, s * .021 - .003, b, c, s * .021 + .003, d, [46, 27, 17]); apBox(m, DW * 2 - .06, -.05, .56, DW * 2 - .02, .05, .6, [190, 156, 80]); M.leaf = apFlat(m);
  // 階段（v 方向へ上る・下りる）
  const steps = s => { const m = apMesh(); for (let k = 0; k < 13; k++) { const v = .42 + k * .17, z = (k + 1) * .105; s > 0 ? apBox(m, .03, v, 0, .97, 3, z, [128, 122, 104]) : apBox(m, .03, v, -z - .2, .97, v + .175, -z, [128, 122, 104]); const e = s > 0 ? v : v + .15; apBox(m, .03, e - .004, (s > 0 ? z : -z) - .012, .97, e + .022, (s > 0 ? z : -z) + .004, [214, 184, 104]); } for (const u of [.05, .92]) for (let k = 0; k < 12; k++) apBox(m, u, .45 + k * .17, s > 0 ? k * .105 + .5 : -k * .105 + .36, u + .03, .63 + k * .17, s > 0 ? k * .105 + .55 : -k * .105 + .41, [74, 50, 32]); if (s < 0) { const c = [112, 118, 98]; for (let k = 0; k < 13; k++) { const v = .42 + k * .2; for (const u of [0, .97]) apBox(m, u, v, -1.7, u + .03, v + .2, 0, c); } apBox(m, 0, 2.95, -1.7, 1, 3, 0, c); apBox(m, 0, 2.62, -1.6, 1, 3, -1.37, [128, 122, 104]); } const o = apFlat(m), dim = s > 0 ? .4 : .27; for (let i = 0; i < o.n; i++) { const q = Math.max(.1, 1 - Math.max(0, o.V[i * 3 + 1] - .4) * dim); for (let c = 0; c < 3; c++) o.C[i * 3 + c] *= q; } return o; };
  M.up = steps(1); M.dn = steps(-1);
  // テレビの砂嵐（横 14×縦 9 の粒。明るさは毎フレーム変える）
  m = apMesh(); for (let j = 0; j < 9; j++) for (let i = 0; i < 14; i++) apBox(m, .655 + i * .0166, .3, .375 + j * .021, .672 + i * .0166, .305, .396 + j * .021, [200, 210, 220], 1); M.tv = apFlat(m);
  // 錆びたパイプ
  { const s = wtMesh(), K = 1 / 1, rust = (u, v) => { const q = Math.sin(v * 40 + u * 9) + Math.sin(v * 97 + u * 21); return q > .5 ? [128, 66, 34] : q < -.7 ? [70, 40, 28] : [104, 62, 40]; };
    wtTube(s, [[0, 0, 0], [0, 0, .4], [0, 0, .9], [0, 0, 1.32]], 10, 26, () => [.045, .045], rust); wtTube(s, [[0, .16, 0], [0, .16, .42], [0, .13, .5], [0, .02, .52]], 9, 20, () => [.03, .03], rust); for (const z of [.12, .62, 1.12]) wtTurn(s, [[.047, z], [.066, z], [.066, z + .05], [.047, z + .05]], 10, 3, [82, 46, 30]);
    m = apMesh(); apAdd(m, s, 0, 0, 0, K); M.pipe = apFlat(m, 1.1); }
  return (apM = M);
}

// ----- 地図 -----
function buildLevel13(seed) {
  const { NX, NY, OX, OY } = L13, N = NX * NY, base = seed / 1000 | 0, floorNo = Math.max(1, seed % 1000), h = (...a) => l9Hash(base, ...a), hf = (...a) => l9Hash(seed, ...a);
  apTextures(); const M = apMeshes();
  const kind = new Uint8Array(N), id = new Uint16Array(N), uIdx = new Int16Array(N).fill(-1), EV = new Uint8Array(N), EH = new Uint8Array(N), FV = new Uint16Array(N), FH = new Uint16Array(N), units = [], feats = [null];
  const I = (x, y) => ((y % NY + NY) % NY) * NX + (x % NX + NX) % NX;
  // 廊下と部屋の区画
  for (let c = 0; c < 8; c++) {
    for (let y = 0; y < NY; y++) { kind[I(c * 9, y)] = K13.hall; id[I(c * 9, y)] = 1; }
    for (let b = 0; b < 4; b++) {
      const p = 4 * (h(c, b, 1) * 5 | 0); for (let x = 1; x < 9; x++) { const i = I(c * 9 + x, b * 17 + p); kind[i] = K13.hall; id[i] = 1; }
      for (let k = 0; k < 4; k++) { const y0 = b * 17 + k * 4 + (k * 4 >= p ? 1 : 0); for (const s of [1, -1]) units.push({ n: units.length, c, s, x: s > 0 ? c * 9 + 1 : c * 9 + 9, y: y0, r: h(c, b, k, s, 2) }); }
    }
  }
  const rank = [...units].sort((a, b) => a.r - b.r), serv = []; for (const u of rank) if (serv.length < 12 && serv.every(q => { const dx = Math.abs(q.x - u.x), dy = Math.abs(q.y - u.y); return Math.min(dx, NX - dx) + Math.min(dy, NY - dy) > 11; })) { u.serv = true; serv.push(u); }
  // 区画の中の (u, v) → マス、扉の並ぶ辺
  const cell = (q, u, v) => I(q.s > 0 ? q.x + v : q.x - 1 - v, q.y + u), edge = (q, u, v) => I(q.x + q.s * v, q.y + u);
  let no = 0;
  for (const q of units) {
    q.flip = h(q.n, 3) < .5; const fu = u => q.flip ? 3 - u : u; q.f = {};
    if (q.serv) { const set = (u, v, k, d) => { const i = cell(q, fu(u), v); kind[i] = k; id[i] = d; uIdx[i] = q.n; }; set(0, 0, K13.elev, 10 + q.n * 8); for (let v = 0; v < 3; v++) { set(1, v, K13.up, 11 + q.n * 8); if (floorNo > 1) set(2, v, K13.dn, 12 + q.n * 8); } continue; }
    q.no = floorNo * 100 + ++no; if (no > 99) q.no = floorNo * 1000 + no; q.style = hf(q.n, 4) * 3 | 0; q.on = hf(q.n, 5) < .55; q.locked = hf(q.n, 6) < .18; q.home = M.home[q.style * 2 + (q.flip ? 1 : 0)]; q.took = {};
    for (let u = 0; u < 4; u++) for (let v = 0; v < 4; v++) { const i = cell(q, fu(u), v); kind[i] = v < 2 ? (u < 3 ? K13.live : K13.kit) : u < 2 ? K13.bed : K13.bath; id[i] = 10 + q.n * 8 + (v < 2 ? 0 : u < 2 ? 1 : 2); uIdx[i] = q.n; }
  }
  // 区画のちがうマスの境目に、壁を立てる
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = I(x, y); if (id[i] !== id[I(x - 1, y)]) EV[i] = E13.wall; if (id[i] !== id[I(x, y - 1)]) EH[i] = E13.wall; }
  const feat = (o, arr, i) => { feats.push(o); arr[i] = feats.length - 1; o.i = feats.length - 1; return o; };
  for (const q of units) {
    const fu = u => q.flip ? 3 - u : u, at = (u, v) => ({ x: q.x + q.s * v, y: q.y + fu(u) + .5, q, s: q.s });
    if (q.serv) {
      let e = edge(q, fu(0), 0); EV[e] = E13.elev; q.elev = feat({ k: 'elev', o: 0, ...at(0, 0) }, FV, e);
      e = edge(q, fu(1), 0); EV[e] = E13.wide; feat({ k: 'up', o: 1, ...at(1, 0) }, FV, e);
      e = edge(q, fu(2), 0); if (floorNo > 1) { EV[e] = E13.wide; feat({ k: 'dn', o: 1, ...at(2, 0) }, FV, e); } else feat({ k: 'sign', a: '1 階', b: 'これより下はありません', ...at(2, 0) }, FV, e);
      e = edge(q, fu(3), 0); if (l20Has('Level !')) { EV[e] = E13.exit; feat({ k: 'exit', o: 0, ...at(3, 0) }, FV, e); } else feat({ k: '', ...at(3, 0) }, FV, e); continue;
    }
    let e = edge(q, fu(1), 0); EV[e] = E13.door; q.door = feat({ k: 'door', o: 0, no: q.no, ...at(1, 0) }, FV, e);
    for (const u of [1, 2]) EV[edge(q, fu(u), 2)] = E13.way;
    // 部屋の中：絵と鏡
    feat({ k: 'pic', t: q.n % 3, in: true }, FV, edge(q, fu(0), 2)); feat({ k: 'mirror', in: true }, FV, edge(q, fu(2), 4));
    // 廊下側の壁
    for (const u of [0, 2, 3]) { const r = hf(q.n, u, 7), j = edge(q, fu(u), 0); feat(r < .035 ? { k: l20Has('Level -1') ? 'red' : '', ...at(u, 0) } : r < .08 ? { k: 'pipe', ...at(u, 0) } : r < .15 ? { k: 'panel', ...at(u, 0) } : r < .19 ? { k: 'ext', ...at(u, 0) } : r < .27 ? { k: 'sign', ...at(u, 0) } : { k: '', ...at(u, 0) }, FV, j); }
  }
  const halls = feats.filter(f => f && f.q && !f.q.serv && f.k !== 'door' && !f.in);
  for (const [k, n] of [['red', l20Has('Level -1') ? 3 : 0], ['pipe', 5]]) for (let t = 0; halls.filter(f => f.k === k).length < n; t++) halls[hf(t, 8, n) * halls.length | 0].k = k;
  // 階段までの道のり（案内板の矢印に使う）
  const dist = new Int32Array(N).fill(-1), Q = []; for (const q of serv) { const i = I(q.s > 0 ? q.x - 1 : q.x, q.y + 1); if (dist[i] < 0) { dist[i] = 0; Q.push(i); } }
  for (let a = 0; a < Q.length; a++) { const i = Q[a], x = i % NX, y = i / NX | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = I(x + dx, y + dy); if (kind[j] === K13.hall && dist[j] < 0) { dist[j] = dist[i] + 1; Q.push(j); } } }
  for (const f of halls) if (f.k === 'sign') { const cx = f.s > 0 ? f.x - 1 : f.x, y = Math.floor(f.y), up = dist[I(cx, y + 1)] < dist[I(cx, y - 1)], right = f.s > 0 ? up : !up; f.a = right ? '階段  →' : '←  階段'; f.b = floorNo + ' 階'; }
  // 灯り：マスごとに、届く灯りを 4 つまで（マスの角からの相対位置）。LG：0 廊下・1 部屋・2 いつも点いている
  const LX = new Float32Array(N * 4), LY = new Float32Array(N * 4), LP = new Float32Array(N * 4), LG = new Uint8Array(N), lampAt = new Uint8Array(N);
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
    const i = I(x, y), k = kind[i]; if (!k) continue; const L = [];
    if (k === K13.hall) {
      if (x % 9 === 0) { const m = ((y - 2) % 4 + 4) % 4; if (!m) lampAt[i] = 1; for (const d of [-m, 4 - m, m > 2 ? 8 - m : -4 - m]) L.push([.5, d + .5]); }
      else { const m = x % 9; if (m === 2 || m === 6) lampAt[i] = 1; for (const d of [2, 6]) L.push([d - m + .5, .5]); }
      for (let q = 0; q < L.length; q++) LP[i * 4 + q] = .66;
    } else if (k >= K13.up) { LG[i] = 2; const q = units[uIdx[i]], v = q.s > 0 ? x - q.x : q.x - 1 - x; L.push([q.s > 0 ? .28 - v : v + .72, .5]); LP[i * 4] = k === K13.elev ? .5 : .3; if (k !== K13.elev && !v) lampAt[i] = 0; }
    else { LG[i] = 1; const q = units[uIdx[i]]; for (const n of k <= K13.kit ? [0, 1] : k === K13.bed ? [2] : [3]) { const u = q.flip ? 4 - AP_LAMP[n][0] : AP_LAMP[n][0], v = AP_LAMP[n][1]; L.push([q.x + q.s * v - x, q.y + u - y]); LP[i * 4 + L.length - 1] = .55; } }
    L.forEach(([a, b], q) => { LX[i * 4 + q] = a; LY[i * 4 + q] = b; });
  }
  const w = { name: 'level13', apart: true, open: true, MW: NX * 80, MH: NY * 80, map: new Uint8Array(feats.length), nmask: new Uint8Array(1), LR: 1, fogK: .035, eye: .8, fog: [5, 5, 3], sprites: [], sprK: 1.32, boxes: null, tex: {}, floor: new Uint8Array(0), floorVar: new Uint8Array(0),
    seed, base, floorNo, kind, uIdx, EV, EH, FV, FH, units, feats, serv, dist, LX, LY, LP, LG, lampAt, I, power: 1, vis: [], visN: new Int32Array(N), visF: 0, sampleFn: (x, y) => { const i = I(Math.floor(x), Math.floor(y)); return LG[i] ? .8 : .12 + .7 * w.power; } };
  w.blockFn = (x, y, r) => apBlocked(w, x, y, r);
  // 着く場所：階段から少し離れた、縦の廊下
  let best = null; for (let t = 0; t < 400; t++) { const x = 9 * (h(t, 9) * 8 | 0), y = h(t, 10) * NY | 0, d = dist[I(x, y)], s = Math.abs(d - 14) + (y % 4 === 0 ? 0 : 3); if (!best || s < best.s) best = { x, y, s }; }
  w.spawn = { x: OX + best.x + .5, y: OY + best.y + .5, a: Math.PI / 2 };
  return w;
}
// 階段・エレベーターの前（how：'up' 階段を上ってきた など）
function l13Front(w, n, k) { const f = w.feats.find(f => f && f.k === k && f.q.n === n) || w.feats.find(f => f && f.k === 'up' && f.q.n === n), L = L13; return { x: L.OX + f.x - f.s * .5, y: L.OY + f.y, a: f.s > 0 ? Math.PI : 0, f }; }

// ----- 当たり判定 -----
function apEdgeGap(w, e, fi) {                               // 通り抜けられる幅の半分（0：通れない、1：全部）
  if (e === E13.none) return 1; if (e === E13.way) return L13.DW; if (e === E13.wide) return .42;
  const f = w.feats[fi]; if (e === E13.door) return f.o > .55 ? L13.DW : 0; if (e === E13.elev) return f.o > .8 ? .36 : 0; return 0;
}
function apBlocked(w, x, y, r) {
  const { I, EV, EH, FV, FH, kind, uIdx, units } = w, X = Math.floor(x), Y = Math.floor(y), R = r * .86;
  const seg = (ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)) : 0; return Math.hypot(x - ax - dx * t, y - ay - dy * t) < R; };
  if (!kind[I(X, Y)]) return true;
  for (let j = -1; j <= 1; j++) for (let i = 0; i <= 1; i++) {
    let c = I(X + i, Y + j), g = apEdgeGap(w, EV[c], FV[c]);
    if (g < 1) { const ex = X + i, ey = Y + j; if (!g ? seg(ex, ey, ex, ey + 1) : seg(ex, ey, ex, ey + .5 - g) || seg(ex, ey + .5 + g, ex, ey + 1)) return true; }
    c = I(X + j, Y + i); g = apEdgeGap(w, EH[c], FH[c]);
    if (g < 1) { const ex = X + j, ey = Y + i; if (!g ? seg(ex, ey, ex + 1, ey) : seg(ex, ey, ex + .5 - g, ey) || seg(ex + .5 + g, ey, ex + 1, ey)) return true; }
  }
  const n = uIdx[I(X, Y)]; if (n < 0 || !units[n].home) return false;
  const [u, v] = apLocal(units[n], x, y), q = r * .55; for (const s of units[n].home.sol) if (u > s[0] - q && u < s[2] + q && v > s[1] - q && v < s[3] + q) return true;
  return false;
}
// 世界の位置 → 区画の中の (u, v)
function apLocal(q, x, y) { const { NX, NY } = L13, m = (a, n) => ((a % n) + n) % n; let dx = m(x - q.x + NX / 2, NX) - NX / 2, dy = m(y - q.y + NY / 2, NY) - NY / 2; return [dy, dx * q.s]; }
