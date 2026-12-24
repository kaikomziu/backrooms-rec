// ---------- Level 254η（虚空回廊）の絵 ----------
// T.th：景色の組。main がふだんの廊下で、ほかは幻覚のあいだだけ使う
//   { wall・floor・ceil：絵, wz：壁の絵 1 枚の高さ（無ければ、床から天井までで 1 枚）, amb：灯りの届かない所の明るさ, c：灯りの色, ref：床の映り込み, fog・fogK, sky：天井が無い }
let l254T = null;
function l254Tex() {
  if (l254T) return l254T;
  const T = l254T = {}, f1 = makeFbm(6), f2 = makeFbm(8), f3 = makeFbm(7), rn = Math.random, box = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  // 塗装されたコンクリートブロック：横 5 つ × 10 段で 1 マス
  T.block = apTex(1024, 512, (g, w, h) => {
    box(g, '#8f9396', 0, 0, w, h); const bh = h / 10, bw = w / 10;
    for (let j = 0; j < 10; j++) for (let i = -1; i < 10; i++) { const x = i * bw + (j % 2 ? bw / 2 : 0), y = j * bh, v = 142 + rn() * 11; for (const X of i < 0 ? [x, x + w] : [x]) { box(g, `rgb(${v | 0},${v + 3 | 0},${v + 6 | 0})`, X + 1.5, y + 1.5, bw - 3, bh - 3); box(g, 'rgba(255,255,255,.13)', X + 3, y + 2.5, bw - 6, 1.6); box(g, 'rgba(0,0,0,.2)', X + 3, y + bh - 4, bw - 6, 2); box(g, 'rgba(0,0,0,.14)', X + bw - 4, y + 3, 2, bh - 6); } }
    for (let j = 0; j < 10; j++) { box(g, 'rgba(38,41,44,.62)', 0, j * bh - 1, w, 2.2); for (let i = 0; i < 10; i++) box(g, 'rgba(44,47,50,.5)', i * bw + (j % 2 ? bw / 2 : 0) - 1, j * bh, 2, bh); }
    for (let k = 0; k < 900; k++) box(g, `rgba(${rn() < .5 ? '20,22,24' : '220,224,228'},${.05 + rn() * .12})`, rn() * w, rn() * h, 1 + rn() * 2.4, 1 + rn() * 2.4);   // 塗料の下の、ざらざらした地肌
    apGrain(g, w, h, 13, (x, y) => f1(x, y) * 4);
  });
  T.floor = apTex(512, 512, (g, w, h) => { box(g, '#5c5f62', 0, 0, w, h); g.lineWidth = 1; for (let k = 0; k < 60; k++) { g.strokeStyle = `rgba(200,206,210,${.02 + rn() * .05})`; g.beginPath(); const x = rn() * w, y = rn() * h; g.moveTo(x, y); g.lineTo(x + (rn() - .5) * 90, y + (rn() - .5) * 90); g.stroke(); } apGrain(g, w, h, 11, (x, y) => f2(x, y) * 7); });
  T.step = apTex(256, 256, (g, w, h) => { box(g, '#6c6f72', 0, 0, w, h); apGrain(g, w, h, 13, (x, y) => f3(x, y) * 6); });
  T.ceil = apTex(512, 512, (g, w, h) => { box(g, '#54565a', 0, 0, w, h); for (let i = 0; i < 4; i++) { box(g, 'rgba(0,0,0,.3)', i * 128, 0, 2.5, h); box(g, `rgba(255,255,255,${rn() * .05})`, i * 128 + 3, 0, 122, h); } box(g, 'rgba(0,0,0,.42)', 0, 0, w, 40); box(g, 'rgba(255,255,255,.1)', 0, 40, w, 3); apGrain(g, w, h, 12, (x, y) => f3(x, y) * 7); });
  const door = (body, fn) => apTex(256, 336, (g, w, h) => { box(g, body, 0, 0, w, h); fn(g, w, h); apGrain(g, w, h, 7, (x, y) => f2(x, y) * 3); });
  T.steel = door('#5f6569', (g, w, h) => {
    box(g, '#33373a', 0, 0, 13, h); box(g, '#33373a', w - 13, 0, 13, h); box(g, '#33373a', 0, 0, w, 12); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.strokeRect(34, 40, w - 68, 120); g.strokeRect(34, 190, w - 68, 118);
    box(g, '#b8bdc0', w - 48, 176, 26, 7); box(g, '#8d9295', w - 40, 164, 10, 34); box(g, '#c4c7c4', 92, 66, 72, 26); g.fillStyle = '#333'; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.fillText('CLOSED', 128, 85); });
  T.navy = door('#1d2b50', (g, w, h) => { box(g, '#0d1428', w / 2 - 2, 0, 4, h); box(g, '#101a36', 0, 0, 9, h); box(g, '#101a36', w - 9, 0, 9, h); box(g, 'rgba(255,255,255,.07)', 16, 0, 5, h); box(g, 'rgba(255,255,255,.07)', w / 2 + 8, 0, 5, h); });
  T.white = door('#dcdedf', (g, w, h) => { box(g, '#8f9395', w / 2 - 1.5, 0, 3, h); box(g, '#a4a8aa', 0, 0, 8, h); box(g, '#a4a8aa', w - 8, 0, 8, h); });
  T.temple = apTex(256, 48, (g, w, h) => { box(g, '#e9e6da', 0, 0, w, h); g.fillStyle = '#1d2b50'; g.font = '600 33px "Yu Mincho","Hiragino Mincho ProN",serif'; g.textAlign = 'center'; g.fillText('虚空寺院', w / 2, 36); });
  const stencil = up => apTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(214,220,222,.75)'; g.beginPath(); for (const [x, y] of [[64, 18], [104, 62], [78, 62], [78, 108], [50, 108], [50, 62], [24, 62]]) g.lineTo(x, up ? y : 126 - y); g.fill(); });
  T.up = stencil(true); T.down = stencil(false);
  // ----- 箱の絵（128） -----
  const lk = (c, open) => makeTex((x, y) => {
    const v = (rnd() - .5) * 5; if (open) { const e = x < 7 || x > 120 || y < 5 || y > 123; return e ? [c[0] * .7 + v, c[1] * .7 + v, c[2] * .7 + v] : Math.abs(y - 30) < 2 ? [58, 62, 66] : [9 + v * .3, 10 + v * .3, 11 + v * .3]; }
    let k = x < 4 || x > 123 || y < 3 || y > 124 ? .35 : x < 9 || y < 7 ? 1.12 : 1; if (y > 16 && y < 40 && x > 38 && x < 90 && (y - 16) % 8 < 3) k = .4; if (y > 60 && y < 74 && x > 100 && x < 110) k = 1.6; if (y > 46 && y < 55 && x > 44 && x < 84) k = 1.35;
    return [c[0] * k + v, c[1] * k + v, c[2] * k + v]; });
  T.locker = lk([86, 94, 99]); T.lkOpen = lk([86, 94, 99], true); T.lkBlack = lk([16, 16, 18]); T.lkWhite = lk([214, 217, 218]);
  T.wood = makeTex((x, y) => { const v = Math.sin(y * .5 + Math.sin(x * .05) * 3) * 6 + (rnd() - .5) * 9; return [104 + v, 84 + v, 62 + v]; });
  // ----- 窓の外を落ちていくもの：人に似た形・四つ足・顔だけのもの -----
  // 手足は、付け根が太く先が細い。輪郭は少しぼかす
  T.fall = [
    // 上を向いて落ちる人 / 腕を体に付けたまま、まっすぐ落ちる背の高いもの / 顔だけ（手足の細いもの・脚の多いものは、虫に見えるので描かない）
    (g, l) => { l([[60, 42], [62, 60], [64, 76]], 25, 20); g.beginPath(); g.ellipse(58, 24, 10, 13, -.15, 0, 7); g.fill(); l([[50, 42], [38, 54], [30, 44]], 11, 8); l([[71, 44], [84, 52], [88, 66]], 11, 8); l([[59, 78], [52, 96], [56, 116]], 14, 9); l([[69, 78], [78, 94], [74, 112]], 14, 9); },
    (g, l) => { l([[64, 34], [64, 60], [64, 118]], 24, 13); g.beginPath(); g.ellipse(64, 16, 8, 14, 0, 0, 7); g.fill(); l([[53, 36], [51, 60], [54, 84]], 9, 7); l([[75, 36], [77, 60], [74, 84]], 9, 7); },
    (g) => { g.globalAlpha = .22; g.beginPath(); g.ellipse(64, 64, 34, 42, 0, 0, 7); g.fill(); g.globalAlpha = 1; g.beginPath(); g.ellipse(50, 50, 5, 7, 0, 0, 7); g.ellipse(79, 50, 5, 7, 0, 0, 7); g.fill(); g.lineWidth = 5; g.beginPath(); g.arc(64, 62, 25, .35, 2.8); g.stroke(); },
  ].map(fn => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = 'round';
    fn(g, (p, a, b) => { const n = (p.length - 1) * 12; for (let k = 0; k <= n; k++) { const q = k / 12, i = Math.min(p.length - 2, q | 0), f = q - i; g.beginPath(); g.arc(p[i][0] + (p[i + 1][0] - p[i][0]) * f, p[i][1] + (p[i + 1][1] - p[i][1]) * f, (a + (b - a) * k / n) / 2, 0, 7); g.fill(); } });
    const d = g.getImageData(0, 0, 128, 128).data, a = new Uint8Array(16384); for (let y = 2; y < 126; y++) for (let x = 2; x < 126; x++) { let v = 0; for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) v += d[((y + j) * 128 + x + i) * 4 + 3]; a[y * 128 + x] = v / 25; } return a; });
  T.figure = makeSprite((x, y) => { const i = Math.min(127, y * 128 / SS | 0) * 128 + Math.min(127, x * 128 / SS | 0), u = x / SS - .5, v = y / SS, r = v < .16 ? Math.abs(u) < .05 * Math.sqrt(Math.max(0, 1 - ((v - .08) / .08) ** 2)) * 1.3 : v < .55 ? Math.abs(u) < .085 : Math.abs(Math.abs(u) - .04) < .032; return r || i < 0 ? [6, 6, 7, 255] : null; });

  // ----- 景色の組 -----
  const paper = (a, b, wains) => apTex(512, 512, (g, w, h) => { box(g, a, 0, 0, w, h); g.fillStyle = b; for (let j = 0; j < 9; j++) for (let i = 0; i < 8; i++) { const x = i * 64 + (j % 2 ? 32 : 0), y = j * 58; for (const X of [x, x - w]) { g.beginPath(); g.ellipse(X + 32, y + 28, 9, 20, 0, 0, 7); g.ellipse(X + 32, y + 28, 22, 6, 0, 0, 7); g.fill(); } } box(g, wains, 0, h * .66, w, h * .34); box(g, 'rgba(0,0,0,.4)', 0, h * .66, w, 5); for (let i = 0; i < 4; i++) { g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 4; g.strokeRect(i * 128 + 14, h * .71, 100, h * .22); } apGrain(g, w, h, 8); });
  const main = { wall: T.block, wz: 1, wu: 2, floor: T.floor, step: T.step, ceil: T.ceil, amb: .034, c: [.96, 1, 1.03], ref: 1, fog: [2, 2, 3], fogK: .045 };
  const rust = apTex(512, 512, (g, w, h) => { box(g, '#7a5a3a', 0, 0, w, h); for (let i = 0; i < 32; i++) { box(g, 'rgba(0,0,0,.28)', i * 16, 0, 6, h); box(g, 'rgba(255,230,180,.12)', i * 16 + 9, 0, 3, h); } for (let k = 0; k < 70; k++) { g.fillStyle = `rgba(${rn() < .5 ? '60,34,18' : '150,160,60'},.22)`; g.beginPath(); g.ellipse(rn() * w, rn() * h, 8 + rn() * 34, 20 + rn() * 70, 0, 0, 7); g.fill(); } apGrain(g, w, h, 20, (x, y) => f1(x, y) * 10); });
  const grate = apTex(256, 256, (g, w, h) => { box(g, '#191c12', 0, 0, w, h); for (let i = 0; i < 16; i++) { box(g, '#77725a', i * 16, 0, 3, h); box(g, '#5e5a48', 0, i * 16, w, 2.5); } apGrain(g, w, h, 12); });
  // 焼けた壁：太く長い割れ目が数本。まわりがぼんやり赤い（細かい模様は、虫に見えるので描かない）
  const char = apTex(512, 512, (g, w, h) => {
    box(g, '#2a201d', 0, 0, w, h); g.lineCap = g.lineJoin = 'round';
    for (let k = 0; k < 3; k++) {
      const P = []; let x = k * 170 + 60; const x0 = x; for (let y = 0; y <= 512; y += 32) { P.push([y === 512 ? x0 : x, y]); x += (rn() - .5) * 44 + (x0 - x) * .15; }
      for (const [c, W] of [['rgba(150,44,16,.16)', 70], ['rgba(190,60,20,.25)', 34], ['#c2481c', 11], ['#ff8a34', 4]]) for (const o of [-512, 0, 512]) { g.strokeStyle = c; g.lineWidth = W; g.beginPath(); P.forEach(([x, y], n) => n ? g.lineTo(x + o, y) : g.moveTo(x + o, y)); g.stroke(); }
    }
    apGrain(g, w, h, 16, (x, y) => f2(x, y) * 7);
  });
  const odd = apTex(256, 256, (g, w, h) => { const im = g.getImageData(0, 0, w, h), d = im.data; for (let i = 0; i < w * h; i++) { const x = (i % w) / 2, y = (i / w | 0) / 2, a = f1(x, y), b = f2(x, y), c = f3(x, y); d[i * 4] = 110 + 90 * Math.sin(a * 5); d[i * 4 + 1] = 100 + 90 * Math.sin(b * 5 + 2); d[i * 4 + 2] = 130 + 90 * Math.sin(c * 5 + 4); d[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); });
  const boards = apTex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) for (let k = 0; k < 2; k++) { const v = rn() * 20 - 10; for (const y of [(i % 2) * 140 + k * 256, (i % 2) * 140 + k * 256 - 512]) { box(g, `rgb(${176 + v | 0},${132 + v | 0},${86 + v | 0})`, i * 64, y, 64, 256); box(g, 'rgba(60,34,14,.5)', i * 64, y, 64, 2); box(g, 'rgba(60,34,14,.5)', i * 64, 0, 2, h); } } apGrain(g, w, h, 10, (x, y) => f1(x * 4, y) * 4); });
  const plain = apTex(256, 512, (g, w, h) => { box(g, '#ece8dc', 0, 0, w, h); box(g, '#f8f6f0', 0, h * .93, w, h * .07); box(g, 'rgba(0,0,0,.22)', 0, h * .927, w, 3); apGrain(g, w, h, 5); });
  T.th = {
    main,
    hotel: { wall: paper('#6d1c20', '#8f3a30', '#4a2a1a'), wu: 1, floor: paper('#5a1518', '#a97838', '#5a1518'), ceil: plain, amb: .035, c: [1.25, .82, .5], ref: 0, fog: [10, 3, 2], fogK: .1 },
    plant: { wall: rust, wu: 1, floor: grate, ceil: rust, amb: .2, c: [1, 1, .6], ref: 0, fog: [92, 98, 34], fogK: .13, sky: [92, 98, 34] },
    err: { wall: char, wu: 1, floor: char, ceil: char, amb: .62, c: [1.3, .7, .4], ref: 0, fog: [66, 26, 14], fogK: .15 },
    odd: { wall: odd, wu: 1, floor: odd, ceil: odd, amb: .5, c: [1, 1, 1], ref: 0, fog: [40, 10, 60], fogK: .09, warp: true },
    home: { wall: plain, wu: 1, floor: boards, ceil: plain, amb: .66, c: [1.12, 1, .84], ref: .5, fog: [236, 222, 190], fogK: .035 },
  };
  return T;
}
