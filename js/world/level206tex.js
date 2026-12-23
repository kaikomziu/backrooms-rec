// ---------- Level -206（輝く下水道）の絵：煉瓦・歩道・個室・落書き・表示 ----------
const N6T = {};
function n6Tex() {
  if (N6T.brick) return N6T;
  const T = N6T, R = mulberry32(206), f = makeFbm(7), g = makeFbm(5), nz = k => (R() - .5) * k, two = withMip;
  // 煉瓦（横 32・縦 12 段）。目地のふちが細く光る。色は、管の光だけで付ける
  T.brick = two(makeTex((x, y) => {
    const r = (y * 12 / 128) | 0, fy = y * 12 / 128 - r, X = (x + (r & 1) * 16) % 32, id = ((r * 7 + (((x + (r & 1) * 16) / 32) | 0) * 13) % 9) / 9, e = X < 1.4 || fy < .15, hi = !e && (X < 2.8 || fy < .27);
    const v = f(x, y) * 7 + nz(24), c = e ? 26 + nz(14) : hi ? 128 + id * 46 + v : 62 + id * 36 + v + g(x, y) * 10; return [c, c, c]; }));
  T.walk = two(makeTex((x, y) => { const r = (y / 16) | 0, X = (x + (r & 1) * 16) % 32, e = X < 1.5 || y % 16 < 1.5, v = f(x, y) * 8 + nz(20), c = e ? 40 : 104 + v; return [c, c, c + 4]; }));
  // 個室：ホテルのような壁紙・絨毯・天井
  T.paper = two(makeTex((x, y) => { const v = f(x, y) * 4 + nz(8), yy = 127 - y; if (yy < 14) return yy > 11 ? [150 + v, 130 + v, 110 + v] : [92 + v, 72 + v, 60 + v]; const X = x % 32 - 16, Y = (y + (((x / 32) | 0) & 1) * 16) % 32 - 16, d = Math.abs(X) * .8 + Math.abs(Y) * .55; return d < 8 && d > 6 ? [190 + v, 172 + v, 150 + v] : [150 + v, 134 + v, 132 + v]; }));
  T.carpet = two(makeTex((x, y) => { const v = f(x, y) * 6 + nz(24), X = x % 32 - 16, Y = y % 32 - 16, d = Math.hypot(X, Y); return d < 12 && d > 9 ? [170 + v, 140 + v, 110 + v] : [96 + v, 60 + v, 84 + v]; }));
  T.ceil = two(l53Flat(132, 130, 134, 8));
  const F = l53Flat, sign = (bg, l, em) => l53Draw(F(...bg, 4), c => l20Text(c, l), em), hot = (x, y, r, a, b) => Math.max(r, a, b) > 120 ? 230 : 0;
  // 白い扉に「-33」
  T.door = l53Draw(F(214, 206, 196, 6), c => { c.strokeStyle = '#8c7c6c'; c.lineWidth = 4; c.strokeRect(4, 3, 120, 126); c.strokeRect(20, 48, 88, 32); c.strokeRect(20, 88, 88, 32); l20Text(c, [['-33', 64, 26, 32, '#5a3a20', 90, .9]]); c.fillStyle = '#c8a040'; c.beginPath(); c.arc(110, 74, 5, 0, 7); c.fill(); });
  T.s61 = sign([10, 8, 16], [['6.1', 64, 50, 74, '#5cf0e0', 116, .8], ['SNACKS →', 64, 102, 22, '#ff7ad8', 112, 1]], hot);
  T.sUp = sign([10, 10, 14], [['地 上', 64, 46, 46, '#b8ff9a', 116, .8], ['↑ LADDER', 64, 98, 24, '#b8ff9a', 112, 1]], hot);
  T.vend = l53Draw(F(24, 20, 40, 4), c => {
    c.fillStyle = '#5c7a94'; c.fillRect(8, 8, 112, 66); const cs = ['#ff5aa8', '#4ae0d0', '#ffd24a', '#7a8aff', '#8aff9a', '#f4f4ff']; for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) { c.fillStyle = cs[(k * 5 + r * 2) % 6]; c.fillRect(13 + k * 15, 12 + r * 21, 9, 15); c.fillStyle = '#334'; c.fillRect(13 + k * 15, 28 + r * 21, 9, 2); }
    c.fillStyle = '#ff62d0'; c.fillRect(0, 78, 128, 4); c.fillStyle = '#080810'; c.fillRect(14, 98, 76, 20); c.fillStyle = '#50f0e0'; c.fillRect(100, 88, 16, 5); c.fillRect(100, 98, 16, 5); }, (x, y, r, a, b) => Math.max(r, a, b) > 120 ? 120 : y < 78 ? 60 : 0);
  T.lamp = F(255, 214, 160, 4); T.linen = F(226, 222, 230, 8); T.quilt = makeTex((x, y) => { const v = nz(12), d = (x + y) % 32 < 2 || (x - y + 128) % 32 < 2; return d ? [150, 110, 150] : [118 + v, 74 + v, 122 + v]; });
  T.graf = n6Graffiti(); T.man = n6Manhole();
  return T;
}
const n6Alpha = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d', { willReadFrequently: true }); draw(q); const d = q.getImageData(0, 0, w, h).data, n = w * h, o = { r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n), a: new Uint8Array(n) }; for (let i = 0; i < n; i++) { o.r[i] = d[i * 4]; o.g[i] = d[i * 4 + 1]; o.b[i] = d[i * 4 + 2]; o.a[i] = d[i * 4 + 3]; } return o; };
// 訪れた人たちの落書き。これまでに通ってきた階層と、そこで会った人
const N6_GRAF = [
  '黄色い部屋の絵だ。……端に、小さく「ぜんぶ、ここから始まった」と書いてある。', '白い門と、青緑の水。描いた人は、よほど気に入っていたらしい。', '人のいない街と、影だけの空。「太陽を描き忘れたんじゃない。無いんだ」', '山あいの駅に、一両だけの電車が停まっている。行き先の欄は、空白のままだ。',
  '煙の頭をしたバーテンダーが、グラスを磨いている。隣に「パイを頼め」。', '一面の麦畑。風の向きまで、ちゃんと描いてある。', '嵐の砦と、鎧の人。二人で並んで、谷を見ている。', '観覧車と、色とりどりの風船。……見ていると、少し懐かしくなる。',
  '星空と、雪の山。頂上に、小さな旗が一本立っている。', '「ひとりじゃないよ」。その下に、いろんな字で、いくつもの「うん」が書き足されている。'];
function n6Graffiti() {
  const R = mulberry32(2061), P = ['#ffe45a', '#ff6ab8', '#5af0e0', '#8aa0ff', '#8aff9a', '#ffa84a', '#ffffff'];
  const mk = draw => n6Alpha(128, 128, c => { c.lineCap = c.lineJoin = 'round'; c.lineWidth = 4; const L = (col, pts, w = 4, fill) => { c.strokeStyle = c.fillStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (fill) c.fill(); else c.stroke(); }, O = (col, x, y, r, w = 4, fill) => { c.strokeStyle = c.fillStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, 7); if (fill) c.fill(); else c.stroke(); }; draw(c, L, O);
    c.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 420; k++) { c.fillStyle = `rgba(0,0,0,${.2 + R() * .5})`; c.fillRect(R() * 128, R() * 128, 1.5, 1.5); } });   // スプレーのかすれ
  return [
    mk((c, L) => { c.globalAlpha = .75; L(P[0], [[10, 20], [46, 40], [46, 88], [10, 112]], 4, true); L('#e8c840', [[118, 20], [82, 40], [82, 88], [118, 112]], 4, true); L('#c8a830', [[46, 40], [82, 40], [82, 88], [46, 88]], 4, true); c.globalAlpha = 1; L(P[6], [[52, 28], [76, 28]], 5); L('#7a5a10', [[56, 88], [56, 58], [72, 58], [72, 88]], 3); }),
    mk((c, L, O) => { O(P[6], 38, 62, 24, 6); O(P[6], 90, 62, 24, 6); for (let k = 0; k < 4; k++) L(P[2], [[6, 88 + k * 9], [34, 82 + k * 9], [64, 88 + k * 9], [94, 82 + k * 9], [122, 88 + k * 9]], 5); }),
    mk((c, L) => { [[8, 50, 22], [34, 26, 20], [58, 58, 18], [80, 34, 22], [106, 62, 16]].forEach(([x, y, w], k) => { L(P[k % 5 + 1], [[x, 110], [x, y], [x + w, y], [x + w, 110]], 4); for (let j = y + 10; j < 104; j += 12) L(P[6], [[x + 5, j], [x + w - 5, j]], 2); }); L(P[5], [[4, 112], [124, 112]], 4); }),
    mk((c, L, O) => { L(P[4], [[2, 62], [30, 26], [56, 56], [84, 18], [126, 62]], 5); L(P[5], [[18, 72], [110, 72], [110, 100], [18, 100], [18, 72]], 5); for (let k = 0; k < 4; k++) L(P[2], [[26 + k * 21, 78], [40 + k * 21, 78], [40 + k * 21, 88], [26 + k * 21, 88], [26 + k * 21, 78]], 3); O(P[6], 34, 106, 5, 3); O(P[6], 94, 106, 5, 3); L(P[6], [[4, 114], [124, 114]], 3); }),
    mk((c, L, O) => { c.globalAlpha = .8; for (const [x, y, r] of [[64, 34, 15], [54, 24, 10], [75, 22, 11], [66, 10, 8]]) O('#9a8ab8', x, y, r, 4, true); c.globalAlpha = 1; L(P[6], [[42, 100], [44, 58], [84, 58], [86, 100]], 4); L(P[1], [[56, 60], [64, 65], [72, 60]], 5); L(P[5], [[10, 102], [118, 102]], 6); L(P[2], [[96, 98], [92, 78], [108, 78], [104, 98]], 3); }),
    mk((c, L) => { for (let k = 0; k < 26; k++) { const x = 4 + k * 4.8, h = 34 + (k * 7 % 5) * 6; L(P[0], [[x, 118], [x + 5, 118 - h * .6], [x + 14, 118 - h]], 2.6); L(P[5], [[x + 12, 122 - h], [x + 17, 114 - h]], 5); } L(P[3], [[4, 34], [40, 26], [80, 36], [124, 28]], 3); }),
    mk((c, L, O) => { L(P[3], [[50, 40], [50, 24], [60, 24], [60, 32], [72, 32], [72, 24], [84, 24], [84, 32], [96, 32], [96, 24], [106, 24], [106, 112], [50, 112], [50, 40]], 5); L(P[2], [[8, 14], [28, 22], [16, 28], [36, 40]], 4); O(P[6], 24, 72, 8, 4); L(P[6], [[24, 80], [24, 104]], 6); L(P[6], [[14, 112], [24, 100], [34, 112]], 4); O(P[1], 42, 82, 6, 4); L(P[1], [[42, 88], [42, 106]], 5); }),
    mk((c, L, O) => { O(P[1], 56, 58, 38, 4); for (let k = 0; k < 8; k++) { const a = k * .785; L(P[6], [[56, 58], [56 + Math.cos(a) * 38, 58 + Math.sin(a) * 38]], 2); O(P[k % 6], 56 + Math.cos(a) * 38, 58 + Math.sin(a) * 38, 6, 4, true); } L(P[3], [[36, 120], [56, 58], [76, 120]], 5); O(P[0], 108, 22, 9, 4, true); O(P[2], 116, 44, 8, 4, true); L(P[6], [[108, 31], [106, 70]], 2); }),
    mk((c, L, O) => { L(P[3], [[2, 116], [44, 34], [62, 62], [78, 44], [126, 116]], 5); L(P[6], [[34, 54], [44, 34], [54, 50]], 7); L(P[1], [[44, 34], [44, 14], [58, 20], [44, 25]], 4); for (const [x, y] of [[12, 16], [80, 14], [104, 30], [22, 40], [92, 8], [118, 12], [70, 26]]) O(P[0], x, y, 2, 3, true); }),
    mk((c, L, O) => { l20Text(c, [['ひとりじゃ', 64, 26, 28, P[1], 120, .9], ['ないよ', 64, 58, 32, P[1], 120, .95], ['うん', 26, 88, 18, P[2], 50], ['うん！', 72, 94, 20, P[0], 60], ['うん', 106, 82, 16, P[4], 50], ['うん。', 40, 114, 17, P[3], 60], ['うん', 92, 116, 19, P[6], 50]]); }),
  ];
}
// Level 11 に落ちている、ネオンのように輝くマンホール
function n6Manhole() {
  const t = n6Alpha(128, 128, c => { const q = c.createRadialGradient(64, 64, 34, 64, 64, 64); q.addColorStop(0, 'rgba(255,90,210,1)'); q.addColorStop(.5, 'rgba(255,90,210,.55)'); q.addColorStop(1, 'rgba(90,240,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); c.fillStyle = '#1c1430'; c.beginPath(); c.arc(64, 64, 45, 0, 7); c.fill(); const ring = (r, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(64, 64, r, 0, 7); c.stroke(); }; ring(45, '#ff5ad2', 5); ring(35, '#5af0ff', 4); ring(12, '#8affb0', 4); for (let k = 0; k < 8; k++) { const a = k * .785; c.strokeStyle = k & 1 ? '#ff5ad2' : '#5af0ff'; c.lineWidth = 4; c.beginPath(); c.moveTo(64 + Math.cos(a) * 16, 64 + Math.sin(a) * 16); c.lineTo(64 + Math.cos(a) * 31, 64 + Math.sin(a) * 31); c.stroke(); } });
  for (let i = 0; i < t.a.length; i++) t.a[i] = t.a[i] > 70 ? 255 : (i * 7919 % 71) < t.a[i] ? 255 : 0; return { near: t, far: t };
}
// Level 37 の壁に開いた、「-206」と表示された扉（白いタイルの中で、ここだけ煉瓦が光っている）
let n6PoolT = null;
const n6PoolTex = () => n6PoolT || (n6PoolT = l53Draw(n6Tex().brick.near, c => { c.fillStyle = 'rgba(8,4,20,.55)'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#2a3440'; c.fillRect(10, 30, 108, 98); c.strokeStyle = '#7a8a94'; c.lineWidth = 3; c.strokeRect(12, 32, 104, 98); for (const y of [44, 84]) c.strokeRect(24, y, 80, 32); const line = (col, w, y0, a) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = 0; x <= 128; x += 4) { const y = y0 + Math.sin(x / 128 * 6.28 + a) * 4; if (x) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); }; line('#ff4ad0', 6, 122, 0); line('#ffd8f6', 2, 122, 0); line('#3ae8f0', 6, 116, 2.4); line('#dcffff', 2, 116, 2.4); c.fillStyle = '#c8a040'; c.fillRect(100, 74, 10, 5); l20Text(c, [['-206', 64, 15, 28, '#7dfff0', 120, 1]]); }));
