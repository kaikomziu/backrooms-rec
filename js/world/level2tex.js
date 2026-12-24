// ---------- Level 2（Pipe Dreams）の絵 ----------
// wall・ceil：マス目の壁と天井　ほかは立体の部品（level2pipes.js）に貼る絵。色は部品ごとに掛け合わせるので、管の絵は明るい灰色で描く
let L2B = null;
// 壁に沿う 4 本の管（どの通路でも同じ高さなので、通路が組み変わっても必ずつながる）
// z：高さ　r：太さ（半径）　d：壁からの離れ
const L2LANE = [
  { z: .795, r: .02, d: .042, mat: 'steel', col: [150, 152, 150] }, { z: .73, r: .036, d: .058, mat: 'wrap', col: [196, 190, 170] },
  { z: .66, r: .024, d: .046, mat: 'rust', col: [176, 150, 134] }, { z: .06, r: .032, d: .052, mat: 'steel', col: [112, 112, 108] },
];
const L2CEIL = [[-.17, .042, 'wrap', [178, 172, 156]], [.17, .028, 'rust', [170, 150, 138]], [.29, .018, 'steel', [130, 132, 132]]];   // 天井の管：[横の位置, 半径, 絵, 色]
const L2CZ = [.94, .862];                                                                                                  // 天井の管の高さ（東西の通路 / 南北の通路）。交わる所でぶつからない
function l2Tex() {
  if (L2B) return L2B;
  const R = mulberry32(20202), fa = makeFbm(7), fb = makeFbm(5), nz = k => (R() - .5) * k, T = {};
  // 型枠の跡が残るコンクリート
  const conc = (dark, s) => (x, y) => {
    const n = fa(x + s, y), m = fb(x, y + s), v = n * 13 + nz(11) - dark; let r = 138 + v, g = 132 + v, b = 118 + v;
    { const k = Math.max(0, Math.min(1, m * .9 + .3)); r -= 20 * k; g -= 20 * k; b -= 17 * k; }                 // 黒ずみ（くり返しが目立たないよう、なだらかに）
    if (y % 64 < 1.5 || x % 128 < 1.5) { r *= .72; g *= .72; b *= .72; }                                     // 型枠の継ぎ目
    const hx = (x % 64) - 32, hy = (y % 64) - 32, h = hx * hx + hy * hy; if (h < 4) { r *= .72; g *= .72; b *= .72; } // 型枠を留めた穴
    const ru = Math.max(0, Math.sin(x * .19 + s) - .84) * 5 * Math.max(0, fa(x, y * .3) + .5); r += ru * 22; g += ru * 3; b -= ru * 12;
    return [r, g, b];
  };
  // 管の落とす影を、壁と天井の絵に焼いておく（管の位置は決まっているので、ずれない）
  const shade = (z, list) => { let k = 1; for (const [c, r] of list) { const q = (z - (c - r * .7)) / (r * 2.1); if (Math.abs(q) < 1) k *= 1 - .55 * (1 - q * q); } return k; };
  T.wall = [0, 31, 77].map((s, i) => { const f = conc(i * 6, s); return withMip(makeTex((x, y) => { const z = 1 - y / TS, k = shade(z, L2LANE.map(l => [l.z, l.r])) * (z < .09 ? .7 : z < .34 ? .86 : 1), c = f(x, y); return c.map(v => v * k); })); });
  const cl = f => withMip(makeTex((x, y) => { const v = fb(x, y) * 9 + nz(8), a = f(x, y) / TS - .5, k = shade(a, L2CEIL.map(q => [q[0], q[1] * 1.3])); return [66 + v, 62 + v, 55 + v].map(q => q * k); }));
  T.ceil = [cl((x, y) => y), cl(x => x)];
  T.floor = withMip(makeTex((x, y) => { const v = fa(x, y) * 11 + fb(x, y) * 7 + nz(14), j = y % 128 < 1.5 || x % 128 < 1.5 ? .7 : 1; return [96 * j + v, 91 * j + v, 83 * j + v]; }));   // 打ちっぱなしの床
  const c0 = conc(4, 12); T.conc = withMip(makeTex(c0));
  // 管：ペンキの剥げた鉄 / 錆びた鉄 / 布を巻いた断熱材 / 銀色の断熱材
  T.steel = withMip(makeTex((x, y) => { const v = fa(x, y) * 14 + nz(12), q = Math.max(0, Math.min(1, (fb(x, y) + fa(x * 2, y * 2) * .35 - .3) * 3.5)); return [204 - 50 * q + v, 204 - 92 * q + v, 204 - 120 * q + v]; }));
  T.rust = withMip(makeTex((x, y) => { const n = fa(x, y), v = nz(20) + n * 26; return n > .05 ? [206 + v, 132 + v, 88 + v] : [170 + v, 146 + v, 130 + v]; }));
  T.wrap = withMip(makeTex((x, y) => { const s = (x + y * .5) % 16, v = fa(x, y) * 16 + nz(10) - (s < 1.6 ? 46 : s < 3 ? -14 : 0) - Math.max(0, fb(x, y)) * 34; return [206 + v, 202 + v, 188 + v]; }));
  T.foil = withMip(makeTex((x, y) => { const v = Math.abs(fb(x * 2, y * 3)) * 90 + Math.abs(fa(x, y)) * 40 + nz(16) - (x % 32 < 2 ? 70 : 0); return [150 + v, 152 + v, 156 + v]; }));
  T.paint = withMip(makeTex((x, y) => { const v = fa(x, y) * 12 + nz(8) - (fb(x, y) > .55 ? 34 : 0); return [200 + v, 200 + v, 200 + v]; }));
  T.iron = withMip(makeTex((x, y) => { const v = fa(x, y) * 12 + nz(12); return [72 + v, 68 + v, 64 + v]; }));
  T.brass = withMip(makeTex((x, y) => { const v = fa(x, y) * 26 + nz(12) - (fb(x, y) > .4 ? 30 : 0); return [190 + v, 146 + v, 70 + v * .7]; }));
  T.wood = withMip(makeTex((x, y) => { const v = Math.sin(x * .5 + fa(x, y) * 5) * 8 + nz(9); return [92 + v, 58 + v, 34 + v]; }));
  T.white = withMip(makeTex(() => [200, 200, 200]));
  T.warn = withMip(makeTex((x, y) => { const v = nz(16) + fa(x, y) * 14; return ((x + y) >> 4) & 1 ? [202 + v, 160 + v, 40 + v * .5] : [38 + v, 34 + v, 30 + v]; }));
  const cv = (base, f) => withMip(canvasTex(base, g => { g.translate(TS, 0); g.scale(-1, 1); f(g); })), plain = c => makeTex(() => c.map(v => v + nz(6)));   // 部品の絵は左右が逆に貼られる
  // 圧力計
  T.dial = withMip(canvasTex(plain([224, 218, 198]), g => {
    g.lineWidth = 7; g.strokeStyle = '#b3261c'; g.beginPath(); g.arc(64, 64, 46, -.4, .78); g.stroke(); g.strokeStyle = '#28241c';
    for (let k = 0; k <= 10; k++) { const a = 2.36 + k * .471; g.lineWidth = k % 5 ? 2.5 : 5; g.beginPath(); g.moveTo(64 + Math.cos(a) * 40, 64 + Math.sin(a) * 40); g.lineTo(64 + Math.cos(a) * 52, 64 + Math.sin(a) * 52); g.stroke(); }
    g.lineWidth = 5; g.beginPath(); g.moveTo(64, 64); g.lineTo(98, 78); g.stroke(); g.fillStyle = '#28241c'; g.beginPath(); g.arc(64, 64, 8, 0, 7); g.fill();
  }));
  // 数字の無い文字盤
  T.clock = withMip(canvasTex(plain([218, 206, 172]), g => {
    g.strokeStyle = '#3a2a16'; for (let k = 0; k < 60; k++) { const a = k * Math.PI / 30, l = k % 5 ? 4 : 13; g.lineWidth = k % 5 ? 1.5 : 5; g.beginPath(); g.moveTo(64 + Math.cos(a) * 57, 64 + Math.sin(a) * 57); g.lineTo(64 + Math.cos(a) * (57 - l), 64 + Math.sin(a) * (57 - l)); g.stroke(); }
    g.lineWidth = 2; g.beginPath(); g.arc(64, 64, 26, 0, 7); g.stroke();
  }));
  // 鉄の扉（鋲と補強の帯、赤い警告札）
  T.door = cv(makeTex((x, y) => { const n = fa(x, y), v = n * 14 + nz(9), q = fb(x, y) > .3 || y > 112 ? 1 : 0; return q ? [116 + v, 76 + v, 54 + v] : [86 + v, 96 + v, 90 + v]; }), g => {
    for (const y of [6, 58, 114]) { g.fillStyle = 'rgba(20,20,18,.45)'; g.fillRect(4, y + 2, 120, 8); g.fillStyle = 'rgba(130,134,126,.6)'; g.fillRect(4, y, 120, 7); for (let x = 10; x < 124; x += 18) { g.fillStyle = 'rgba(20,20,18,.7)'; g.beginPath(); g.arc(x, y + 4, 2.4, 0, 7); g.fill(); } }
    g.fillStyle = '#c9bb92'; g.fillRect(34, 22, 60, 24); g.fillStyle = '#9c2a1e'; g.fillRect(34, 22, 60, 7); g.fillStyle = '#2c261c'; g.fillRect(40, 34, 48, 2.5); g.fillRect(40, 39, 34, 2.5);
  });
  return L2B = T;
}
