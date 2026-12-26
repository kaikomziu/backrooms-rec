// ---------- The Frontrooms（現実の世界）と、「帰還」の結末 ----------
// ・朝の、ごくふつうの住宅街。通りを歩いて、明かりのついた家の玄関を開けると、結末の画面 → タイトルへ
// ・入口：Level Fantasy の社の番人、Level 420η の丸太、Level 8η の下水の流れ（ごくまれ）、Level 3008η の「出口」、拡張都市 η の空港
// ・REWIND の記録は残さない（LEVEL_LABEL に入れない）。続きからは、最後にいた階層へ戻る
// ・マルチプレイ：帰るのは、その人だけ。ほかの人は動かず、帰った人は見えなくなる（mpRiding）。結末のあとタイトルへ戻るときに、部屋を抜ける
// ・町の名前・店の名前は出さない。建物と道は、Level Fantasy と同じ道具（world/fantasymap.js）で組み立てる
let frontrooms = null, lR = null;
const FR = { X: 30, Y0: 13, Y1: 46, DOOR: [26.62, 19.2] };
let frT = null;
function frTex() {
  if (frT) return frT; const T = frT = { ...fnTex() }, R = mulberry32(12), nz = n => (R() - .5) * n, pic = (bg, d) => withMip(canvasTex(makeTex(() => bg.map(v => v + nz(4))), g => { g.translate(TS, 0); g.scale(-1, 1); d(g); }));
  T.siding = withMip(makeTex((x, y) => { const v = (y % 16 < 1 ? -34 : y % 16 < 3 ? 8 : 0) + nz(7); return [206 + v, 206 + v, 206 + v]; })); T.block = withMip(makeTex((x, y) => { const o = (y / 32 | 0) & 1 ? 32 : 0, j = y % 32 < 2 || (x + o) % 64 < 2, v = nz(18) + (j ? -40 : 0); return [176 + v, 174 + v, 168 + v]; }));
  T.win = pic([214, 218, 220], g => { g.fillStyle = '#8fa7b4'; g.fillRect(8, 8, 112, 112); const q = g.createLinearGradient(0, 8, 0, 120); q.addColorStop(0, '#dcebf4'); q.addColorStop(1, '#7f98a6'); g.fillStyle = q; g.fillRect(8, 8, 112, 112); g.fillStyle = 'rgba(246,240,226,.92)'; for (const [x, w] of [[8, 26], [94, 26]]) { g.fillRect(x, 8, w, 112); } g.strokeStyle = 'rgba(150,140,120,.4)'; g.lineWidth = 1.5; for (let i = 0; i < 6; i++) for (const x of [12, 98]) { g.beginPath(); g.moveTo(x + i * 4, 8); g.lineTo(x + i * 4, 120); g.stroke(); } g.fillStyle = '#c9ced0'; g.fillRect(61, 6, 6, 116); });
  T.winOn = pic([214, 218, 220], g => { g.fillStyle = '#ffe9b4'; g.fillRect(8, 8, 112, 112); g.fillStyle = 'rgba(255,246,222,.95)'; for (const x of [8, 92]) g.fillRect(x, 8, 28, 112); g.fillStyle = '#c9ced0'; g.fillRect(61, 6, 6, 116); });
  T.door = pic([112, 78, 54], g => { g.fillStyle = '#5e3f2b'; g.fillRect(0, 0, 128, 4); for (const x of [0, 122]) g.fillRect(x, 0, 6, 128); g.fillStyle = '#d8e2e2'; g.fillRect(56, 16, 16, 88); g.fillStyle = '#c8b27a'; g.fillRect(98, 52, 7, 30); }); T.shutter = withMip(makeTex((x, y) => { const v = (y % 10 < 2 ? -40 : 0) + nz(8); return [196 + v, 198 + v, 198 + v]; })); return T;
}
// 二階建ての家。正面は +y。o：{ wall, roof, on（明かりのついた家）, car }
function frHome(T, a, o) {
  const B = fnKit(a), W1 = o.wall, hx = 1.55, hy = 1.2, TR = [226, 226, 222]; B.bk(-hx - .04, -hy - .04, hx + .04, hy + .04, 0, .1, T.conc, [170, 168, 162]); B.bk(-hx, -hy, hx, hy, .1, 1.02, T.siding, W1); B.bk(-hx + .25, -hy, hx, hy - .25, 1.02, 1.95, T.siding, W1.map(v => Math.min(240, v * 1.04)));
  fnRoof(B, T, .125, -.125, hx + .1, hy + .1, 1.95, .62, { g: o.gable ? 1 : .02, gx: o.gable ? 1 : .4, lift: 0, pw: 1, col: o.roof, rim: TR, m: 2, ridge: .035, thick: .05 }); B.bk(-hx - .08, hy - .3, hx + .08, hy + .14, .99, 1.05, T.plain, o.roof);
  const dx = o.flip ? -.95 : .95; B.pic(dx, hy + .012, .36, .1, .84, T.door, undefined, o.on ? [1.06, 1, .9] : null); B.bk(dx - .34, hy, dx + .34, hy + .34, 0, .07, T.conc, [186, 184, 176]); B.bk(dx + .27, hy, dx + .31, hy + .05, .62, .72, T.plain, [255, 240, 200], { emit: o.on ? [1.6, 1.4, 1] : null }); B.bk(dx - .33, hy, dx - .26, hy + .05, .4, .5, T.plain, [70, 72, 74]);
  const win = (x, z0, z1, wd, y, on) => { B.pic(x, y + .012, wd, z0, z1, on ? T.winOn : T.win, undefined, on ? [1.1, 1.04, .9] : null); B.bk(x - wd / 2 - .02, y, x + wd / 2 + .02, y + .05, z0 - .03, z0, T.plain, TR); }; win(-dx * .55, .3, .82, 1, hy, o.on); win(-.55, 1.28, 1.72, .7, hy - .25, o.up); win(.7, 1.28, 1.72, .7, hy - .25, false);
  for (const s of [-1, 1]) { const x = s > 0 ? hx : -hx + .25; B.face([[s > 0 ? hx + .012 : -hx - .012, -.3, .78], [s > 0 ? hx + .012 : -hx - .012, .3, .78], [s > 0 ? hx + .012 : -hx - .012, .3, .4], [s > 0 ? hx + .012 : -hx - .012, -.3, .4]], [0, 0, .999, 0, .999, .999, 0, .999], T.win, undefined, [s, 0, 0]); B.tube([[x + s * .03, hy - .3, 1.95], [x + s * .03, hy - .3, .02]], .016, T.plain, TR, 5); }
  if (o.balcony) { B.bk(-.1, hy - .25, 1.45, hy + .16, 1.05, 1.1, T.plain, TR); for (let k = 0; k < 13; k++) B.bk(-.08 + k * .125, hy + .13, -.06 + k * .125, hy + .15, 1.1, 1.36, T.plain, TR); B.bk(-.1, hy + .12, 1.45, hy + .16, 1.36, 1.39, T.plain, TR); for (let k = 0; k < 4; k++) B.bk(.1 + k * .3, hy + .17, .32 + k * .3, hy + .18, 1.12, 1.34, T.cloth, [[240, 240, 236], [150, 180, 210], [236, 214, 170], [226, 170, 160]][k]); }
  B.bk(-dx * 1.42 - .13, hy, -dx * 1.42 + .13, hy + .14, .02, .24, T.plain, [222, 222, 216]); B.lathe([-dx * 1.42, hy + .141, .13], [0, 1, 0], [[.08, 0], [.075, .006], [.001, .007]], T.plain, [120, 124, 126], 10); return B.Q;
}
function frCar(T, a, col) { const B = fnKit(a), G = [58, 70, 78]; B.bk(-.3, -.72, .3, .72, .1, .3, T.plain, col); const lo = [[-.29, -.46], [.29, -.46], [.29, .34], [-.29, .34]], hi = [[-.24, -.36], [.24, -.36], [.24, .12], [-.24, .12]]; for (let k = 0; k < 4; k++) { const j = (k + 1) & 3, n = [[0, -1, .3], [1, 0, .3], [0, 1, .5], [-1, 0, .3]][k]; B.face([[...hi[k], .5], [...hi[j], .5], [...lo[j], .3], [...lo[k], .3]], [0, 0, 1, 0, 1, 1, 0, 1], T.plain, G, n); } B.bk(-.245, -.37, .245, .13, .495, .515, T.plain, col); for (let k = 0; k < 4; k++) B.tube([[...hi[k], .5], [...lo[k], .3]], .014, T.plain, col, 4); for (const s of [-1, 1]) { for (const y of [-.44, .44]) { B.lathe([s * .24, y, .115], [s, 0, 0], [[.115, 0], [.115, .075], [.07, .078], [.001, .08]], T.plain, [40, 40, 42], 12); B.lathe([s * .316, y, .115], [s, 0, 0], [[.07, 0], [.001, .006]], T.plain, [186, 190, 192], 8); } B.bk(s * .2 - .06, .715, s * .2 + .06, .728, .2, .26, T.plain, [250, 250, 244]); B.bk(s * .2 - .06, -.728, s * .2 + .06, -.715, .2, .26, T.plain, [196, 40, 36]); } return B.Q; }
function frPole(T, a) { const B = fnKit(a); B.lathe([0, 0, 0], [0, 0, 1], [[.06, 0], [.045, 3.3], [.001, 3.31]], T.conc, [176, 174, 168], 9); for (const z of [2.95, 3.15]) B.bk(-.42, -.02, .42, .02, z, z + .04, T.plain, [150, 152, 150]); for (const x of [-.36, 0, .36]) B.lathe([x, 0, 3.19], [0, 0, 1], [[.02, 0], [.028, .03], [.014, .06]], T.plain, [230, 232, 230], 6); B.lathe([.1, .04, 2.5], [0, 0, 1], [[.09, 0], [.1, .02], [.1, .28], [.001, .3]], T.plain, [170, 174, 174], 9); return B.Q; }

// 町のゲームセンター（Level 3999 の窓から帰ったときだけ、通りの突き当たりにある）。正面は +y
function frArcade(T, a) {
  const B = fnKit(a), hx = 1.9, hy = 1.3, G = gcTex(); B.bk(-hx, -hy, hx, hy, 0, 1.9, T.conc, [196, 190, 196]); B.bk(-hx - .05, hy, hx + .05, hy + .14, 1.12, 1.62, T.plain, [70, 34, 110]);
  const sign = T.gc || (T.gc = G.pic([70, 34, 110], g => { g.fillStyle = '#3c1c70'; g.fillRect(0, 0, 128, 128); g.save(); g.translate(64, 66); g.scale(1, 3.4); G.tx(g, 'ゲームセンター', 0, 0, 17, '#ffe27a', 120); g.restore(); })); B.pic(0, hy + .145, 3.3, 1.16, 1.58, sign, undefined, [1.15, 1.1, 1.1]);
  for (let k = 0; k < 6; k++) { const x = -1.5 + k * .6; B.pic(x, hy + .01, .54, .1, 1.08, T.plain, [90, 84, 120], [.62, .56, .8]); if (k !== 2 && k !== 3) { B.pic(x - .1, hy + .016, .2, .12, .74, G.side[k % 5], undefined, [.9, .9, .95]); B.pic(x - .1, hy + .02, .14, .42, .62, G.marq[k % 5], undefined, [1.2, 1.2, 1.2]); } B.bk(x - .29, hy, x - .26, hy + .04, .04, 1.1, T.plain, [60, 58, 64]); }
  B.bk(-.58, hy, .58, hy + .3, 0, .03, T.conc, [170, 168, 166]); return B.Q;
}
function buildFrontrooms(seed, how) {
  const T = frTex(), SH = fnShapes(), K = FN_K, w = fnWorld('frontrooms', 60, seed, { town: true, fogK: .016, fog: [222, 226, 228] }), P = fnPaint(w), pi = Math.PI, R = mulberry32(seed + 5), X = FR.X, put = (Q, x, y, a, r, far = 60) => { const p = { x, y, r, far, q: fnPlace(Q, x, y, a) }; w.props.push(p); return p; };
  P.rect(X - 1.5, 0, X + 1.5, 60, K.asphalt); for (const s of [-1, 1]) { P.rect(X + s * 1.12 - .063, 0, X + s * 1.12 + .063, 60, K.line); P.rect(X + s * 1.62 - .13, 0, X + s * 1.62 + .13, 60, K.curb); } P.rect(0, 10.4, 60, 12.6, K.asphalt); P.rect(X - 1.1, 12.8, X + 1.1, 13.1, K.line); P.rect(0, 47.4, 60, 49.6, K.asphalt);
  const wall = [[214, 206, 186], [196, 204, 208], [222, 218, 210], [206, 190, 168], [190, 200, 186], [226, 214, 196]], roof = [[96, 100, 108], [128, 84, 70], [80, 88, 100], [104, 92, 84], [70, 84, 92]], block = (x, y0, y1, o) => { const B = fnKit(0); B.bk(x - .035, y0, x + .035, y1, 0, .42, T.block); B.bk(x - .045, y0, x + .045, y1, .42, .45, T.conc, [190, 188, 182]); put(B.Q, 0, 0, 0, 60, 90).x = x; const p = w.props[w.props.length - 1]; p.y = (y0 + y1) / 2; p.r = (y1 - y0) / 2 + .5; fnSolid(w, x, (y0 + y1) / 2, 0, [-.05, -(y1 - y0) / 2, .05, (y1 - y0) / 2], .5); };
  let i = 0; for (const s of [-1, 1]) for (let y = 15.2; y < 46; y += 4) {
    const home = s < 0 && Math.abs(y - 19.2) < .1, a = s < 0 ? -pi / 2 : pi / 2, o = { wall: home ? [230, 216, 188] : wall[(i * 5 + seed) % 6], roof: home ? [118, 84, 70] : roof[(i * 3 + seed) % 5], on: home, flip: home ? false : R() < .5, gable: R() < .5, balcony: !home && R() < .5, up: R() < .3 }; i++; const x = X + s * 4.55; put(frHome(T, a, o), x, y, a, 2.4, 70); fnSolid(w, x, y, a, [-1.6, -1.25, 1.6, 1.25], 2); P.cast(x, y, 1.7, 1.35, a, 1.9); const dy = y + (s < 0 ? -1 : 1) * (o.flip ? -.95 : .95) * 1, gy = home ? FR.DOOR[1] : dy; if (home) w.homeY = dy;
    // 塀と、門のすきま
    const g0 = (home ? w.homeY : dy) - .38, g1 = g0 + .76; block(X + s * 1.82, y - 1.95, g0); block(X + s * 1.82, g1, y + 1.95); P.rect(Math.min(X + s * 1.8, x - s * 1.2), g0 + .1, Math.max(X + s * 1.8, x - s * 1.2), g1 - .1, K.curb); { const B = fnKit(a); B.bk(-.07, -.05, .07, .05, 0, .5, T.block); B.bk(-.045, .05, .045, .06, .32, .4, T.plain, [60, 62, 64]); put(B.Q, X + s * 1.8, g0 - .02, a, .3, 30); }
    if (!home && R() < .34) { put(frCar(T, 0, [[232, 232, 230], [70, 86, 116], [150, 40, 40], [186, 188, 190]][R() * 4 | 0]), x - s * 1.9, dy > y ? y - 1 : y + 1, 0, 1, 60); fnSolid(w, x - s * 1.9, dy > y ? y - 1 : y + 1, 0, [-.32, -.74, .32, .74], .5); }
    else { const tx = X + s * 2.4, ty = dy > y ? y - 1.3 : y + 1.3, k = .32 + R() * .16; w.trees.push({ x: tx, y: ty, k, sh: SH.broad[R() * 4 | 0], a: R() * 6.28 }); w.solids.push({ x: tx, y: ty, r: .09, h: 1 }); P.dark(tx - .4, ty - .6, .9 * k, 160); }
  }
  // 電柱と電線
  const poles = [14, 23, 32, 41, 50], pq = frPole(T, pi / 2 * 0); for (const y of poles) { put(pq, X + 1.62, y, 0, 3.4, 90); w.solids.push({ x: X + 1.62, y, r: .07, h: 3 }); } { const y0 = 5; for (let k = -1; k < poles.length; k++) { const a = k < 0 ? y0 : poles[k], b = k + 1 < poles.length ? poles[k + 1] : 59, B = fnKit(0); for (const [x, z] of [[-.36, 3.24], [0, 3.24], [.36, 3.24], [-.2, 2.7]]) B.tube([0, .25, .5, .75, 1].map(t => [X + 1.62 + x, a + (b - a) * t, z - .24 * 4 * t * (1 - t)]), .008, T.plain, [44, 46, 48], 3, 0); const p = put(B.Q, 0, 0, 0, (b - a) / 2 + 3, 90); p.x = X + 1.6; p.y = (a + b) / 2; } }
  // 自動販売機・ごみ集積所・カーブミラー
  { const L = l93Tex(), B = fnKit(pi / 2); B.bk(-.17, -.13, .17, .13, 0, .62, T.plain, [226, 230, 232], { skip: ['+y'] }); B.pic(0, .13, .34, .02, .62, L.vend[1], undefined, [1.04, 1.04, 1.04]); put(B.Q, X + 1.64, 25.1, pi / 2, .5, 50); fnSolid(w, X + 1.64, 25.1, pi / 2, [-.18, -.14, .18, .14], .7); fnUse(w, X + 1.55, 25.1, 'vend', { use: 'frobj' }); const C = fnKit(0); C.tube([[0, 0, 0], [0, 0, 1.05]], .025, T.plain, [222, 120, 40], 7); C.lathe([0, .03, 1.18], [.5, .86, -.08], [[.17, -.02], [.17, .01], [.15, .012]], T.plain, [222, 120, 40], 14); C.lathe([.006, .04, 1.18], [.5, .86, -.08], [[.15, 0], [.1, .016], [.001, .022]], T.plain, [176, 204, 220], 14); put(C.Q, X - 1.6, 13.4, 0, .4, 60); w.solids.push({ x: X - 1.6, y: 13.4, r: .05, h: 1 }); const D = fnKit(0); D.bk(-.4, -.2, .4, .2, 0, .32, T.plain, [92, 150, 110]); D.bk(-.42, -.22, .42, .22, .32, .35, T.plain, [80, 130, 96]); put(D.Q, X - 1.6, 34.9, 0, .6, 40).a = 0; fnSolid(w, X - 1.6, 34.9, 0, [-.2, -.4, .2, .4], .4); }
  // 通りの突き当たりの向こう側の家なみ
  for (let k = -2; k <= 2; k++) for (const [y, a] of [[8.2, 0], [51.8, pi]]) if (how === 'l3999' && !k && a) put(frArcade(T, a), X, y, a, 3, 80); else put(frHome(T, a, { wall: wall[(k + 7 + seed) % 6], roof: roof[(k + 6 + seed) % 5], gable: k & 1, up: false }), X + k * 4, y, a, 2.4, 70);
  fnUse(w, X - 3.2, w.homeY, 'home', { use: 'frobj' }); w.spawn = { x: X + .3, y: 43.6, a: -pi / 2 };
  w.blockFn = (x, y, r) => y < FR.Y0 || y > FR.Y1 || Math.abs(x - X) > 3.4 || Math.abs(x - X) > 1.62 && Math.abs(y - w.homeY) > 2 && x < X || fnHit(w, x, y, r * .55, 0); return w;
}
const frOn = L => lR === L && scene === 'frontrooms';
function enterFrontrooms(how) {
  const w = buildFrontrooms(levelSeed(), how); w.seed = lastSeed; frontrooms = w; world = w; scene = 'frontrooms'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; resetVideoLight();
  const L = lR = { how, t: 0, n: tapeLevels.size, msg: {}, quiet: 0, busy: false, bird: 1, amb: 1, far: 5, walk: 0, talk: 0 }; setLevelName('THE FRONTROOMS'); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .5);
  state = 'transition'; fadeTo(0, 3.4, '#fffaf0'); setTimeout(() => { if (frOn(L) && state === 'transition' && !L.busy) state = 'game'; }, 1600);
  const m = { l3999: '振り返ると、窓の中でゲーム機の明かりが瞬いている。……どこにでもある、町のゲームセンターだ。朝だ。', fantasy: '目を開けると、アスファルトの上に立っていた。……社も、平原も、もう無い。朝だ。', l420: '目を開けると、丸太ではなく、朝の道に立っていた。……思い出の中と、同じ角だ。', l8n: '光のほうへ泳いで、顔を上げると、朝の道に立っていた。……服は、少しも濡れていない。', l3n: '自動ドアを抜けると、店も駐車場も消えて、朝の道に立っていた。', expcity: '長い飛行のあと、扉が開いた。……そこは空港ではなく、朝の、見慣れた道だった。' };
  setTimeout(() => { if (frOn(L)) toast(m[how] || '気がつくと、朝の道に立っていた。……知っている町だ。', 5.5); }, 2200);
}
const frSay = (id, s, sec = 4.5) => { const L = lR; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = true; L.quiet = L.t + sec + 1; toast(s, sec); return true; };
function frStep() { noiseHit(.05, 'bandpass', 1300 + Math.random() * 400, 1.4, .1); noiseHit(.1, 'lowpass', 210, 1, .2); }
function updateFrontrooms(dt) {
  const L = lR, w = frontrooms; if (!L || !w) return; L.t += dt; w.t = L.t;
  if ((L.bird -= dt) < 0) { L.bird = 1.4 + Math.random() * 3.2; for (let k = 0, n = 1 + (Math.random() * 3 | 0); k < n; k++) setTimeout(() => frOn(L) && blip(3100 + Math.random() * 700, .05, 'sine', .012), k * 140); } if ((L.amb -= dt) < 0) { L.amb = 5; noiseHit(6, 'lowpass', 260, .5, .035, 2.2); } if ((L.far -= dt) < 0) { L.far = 11 + Math.random() * 8; noiseHit(4.5, 'bandpass', 220, .8, .06, 2); }
  if (state !== 'game') return; L.walk += Math.hypot(cam.x - L.px, cam.y - L.py); L.px = cam.x; L.py = cam.y; moveMul = 1;
  if (L.t > 8) frSay('a', 'すずめの声。遠くの車。どこかの家の、味噌汁の匂い。', 5); if (L.walk > 7) frSay('b', '壁は、壁のままだ。手をついても、向こうへ抜けたりしない。', 4.5); if (L.walk > 14) frSay('c', '角を曲がる前から、次に何があるか知っている。……それが、こんなにうれしい。', 5); if (cam.y < w.homeY + 7) frSay('d', '明かりのついた家がある。……カーテンの色を、覚えている。', 5);
  setPrompt(L.busy ? '' : useLabel());
}
SPRITE_LABEL.frobj = s => { const L = lR; return !L || L.busy ? '' : s.o === 'home' ? '[E] 玄関の扉を開ける' : '[E] 自動販売機を見る'; };
SPRITE_USE.frobj = s => { const L = lR; if (!L || L.busy) return; if (s.o === 'vend') { L.n2 = (L.n2 || 0) + 1; blip(1300, .06, 'square', .03); return toast(L.n2 === 1 ? 'お茶と、コーヒーと、炭酸水。……アーモンドウォーターは、どこにも無い。' : '硬貨を入れれば、押したとおりの物が出てくる。当たり前のことが、不思議に思える。', 5); } frEnd(L); };
function frEnd(L) {
  L.busy = true; state = 'transition'; setPrompt(''); moveMul = 1; noiseHit(.12, 'bandpass', 1500, 4, .2); setTimeout(() => frOn(L) && noiseHit(.5, 'bandpass', 320, 3, .22, .1), 240); setTimeout(() => { if (!frOn(L)) return; toast('「……ただいま」', 3.4); fadeTo(1, 2.6, '#fff6e2'); [392, 494, 587, 784, 988].forEach((f, i) => setTimeout(() => frOn(L) && blip(f, 2.6, 'sine', .026), i * 300)); }, 900);
  setTimeout(() => {
    if (!frOn(L)) return; unlockMouse(); noteEnd(L.how === 'l3999' ? 'true' : 'home'); const n = Math.max(1, L.n);
    showMsg(`<div>${L.how === 'l3999' ? 'THE TRUE ENDING' : 'ENDING'}</div><div class="jp">「 ${L.how === 'l3999' ? '本 当 の 終 わ り' : '帰　還'} 」<br><br>テープは、玄関の明かりを映したところで終わっている。<br>最後の数秒に、「おかえり」という声が入っている。<br><br>記録した時間　${$('counter').textContent}<br>通ってきた階層　${n}</div><div class="k">Backrooms:REC　制作：かるわか<br>AI（Claude Code）で作成 ・ 非公式ファンゲーム<br><br>PRESS ENTER</div>`, () => { if (frOn(L)) backToTitle(); });
  }, 4400);
}
