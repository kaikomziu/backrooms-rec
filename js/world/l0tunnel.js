// ---------- Level 0 の壁に口を開けた、白いパネルの通路（Level 8η へ） ----------
// ・黄色い壁の一か所に、アーチ形の口がある。中は Level 8η と同じ、丸天井の白いトンネル。奥へ進むと、そのまま Level 8η になる
// ・2 マス幅・長さ LEN のまっすぐな通路を壁で囲い、その内側に丸天井の面を貼る（面は suburb.js の sbQuad で描く）
// ・場所は種から決まる（マルチでも同じ）。ほかの出口・改装区画・青い部屋への道は、ふさがない
const L0T = { LEN: 13, GO: 10.2, SEG: 2, T: null };
function l0TunTex() {
  if (L0T.T) return L0T.T; const R = mulberry32(808), f = makeFbm(6), nz = k => (R() - .5) * k;
  return L0T.T = {
    panel: withMip(makeTex((x, y) => { const v = f(x, y) * 4 + nz(7), j = x < 2 || (x > 4 && x < 6) ? -92 : y % 64 < 1 ? -34 : 0; return [207 + v + j, 205 + v + j, 197 + v + j]; })),
    floor: withMip(makeTex((x, y) => { const v = f(x, y) * 5 + nz(10); return [78 + v, 78 + v, 77 + v]; })),
    white: withMip(makeTex(() => [250, 250, 244])), dark: withMip(makeTex(() => { const v = nz(4); return [20 + v, 20 + v, 20 + v]; })),
  };
}
// 通路の中の位置：u 口からの奥行き / v 真ん中からの横（右が＋）
const l0TunUV = (t, x, y) => { const a = x - t.x, b = y - t.y; return [a * t.dx + b * t.dy, -a * t.dy + b * t.dx]; };
// 置き場所を決めて、地図に掘る。keep：[x, y] の並び（ここへの道は残す） / avoid(x, y)：重ねない所
function l0TunPlace(map, MW, MH, sx, sy, seed, keep, avoid) {
  const R = mulberry32((seed ^ 0x8a7e) >>> 0), LEN = L0T.LEN, w = { MW, MH, map }, cand = [], d0 = bfs(w, sx, sy), at = (x, y) => y * MW + x; let reach0 = 0; for (const d of d0) if (d >= 0) reach0++;
  for (let y = 2; y < MH - 2; y++) for (let x = 2; x < MW - 2; x++) if (d0[at(x, y)] >= 11) for (let k = 0; k < 4; k++) cand.push([x, y, k, R() + (d0[at(x, y)] > 46 ? 1 : 0)]);   // 近いほうから先に試す
  cand.sort((a, b) => a[3] - b[3]);
  // (x, y) は口のすぐ外のマス。通路はそこから (dx, dy) へ延び、幅は (px, py) の側へ 2 マス
  for (const [x, y, k] of cand) {
    const [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][k], px = -dy, py = dx, C = (u, v) => [x + dx * (u + 1) + px * v, y + dy * (u + 1) + py * v]; let ok = true; const walls = [], open = [];
    for (let u = -2; u <= LEN && ok; u++) for (let v = -1; v <= 2; v++) {
      const [a, b] = C(u, v); if (a < 1 || b < 1 || a > MW - 2 || b > MH - 2 || avoid(a, b) || Math.hypot(a - sx, b - sy) < 6) { ok = false; break; }
      if (v === 0 || v === 1) (u === LEN ? walls : open).push(at(a, b)); else if (u >= 0) walls.push(at(a, b));
    }
    if (!ok) continue; const old = new Map(); for (const i of walls) { old.set(i, map[i]); map[i] = T_WALL; } for (const i of open) { old.set(i, map[i]); map[i] = 0; }
    const d = bfs(w, sx, sy); let n = 0; for (const q of d) if (q >= 0) n++; const m = C(0, 0);
    if (d[at(...m)] >= 0 && n > reach0 - 70 && keep.every(([a, b]) => d[at(a, b)] >= 0)) return { x: x + .5 + dx * .5 + px * .5, y: y + .5 + dy * .5 + py * .5, dx, dy, walls, cells: open.filter(i => { const [u] = l0TunUV({ x: x + .5 + dx * .5, y: y + .5 + dy * .5, dx, dy }, i % MW + .5, ((i / MW) | 0) + .5); return u > 0; }), front: { x: x + .5 + px * .5 - dx * 1.2, y: y + .5 + py * .5 - dy * 1.2, a: Math.atan2(dy, dx) } };
    for (const [i, v] of old) map[i] = v;
  }
  return null;
}
// 丸天井・灯り・床・口のまわりの壁を、面として作る
function l0TunBuild(t) {
  const T = l0TunTex(), q = [], { LEN, SEG } = L0T, N = 14, W3 = (u, v, z) => [t.x + t.dx * u - t.dy * v, t.y + t.dy * u + t.dx * v, z];
  const dim = u => u < 7 ? 1 : Math.max(.03, 1 - (u - 7) / 4.4), quad = (p, U, l, tex, em) => q.push({ P: p.flatMap(a => W3(...a)), U, L: p.flatMap((a, i) => { const k = (Array.isArray(l) ? l[i] : l) * dim(a[0]); return [k, k, k * .985]; }), tex, two: true, em, nx: 0, ny: 0, nz: 0 });
  const arc = i => { const h = i / N * Math.PI, c = Math.cos(h), s = Math.sin(h); return [-.97 * Math.sign(c) * Math.abs(c) ** .8, .985 * Math.max(0, s) ** .7]; }, lit = z => z < .5 ? .98 : z < .8 ? .98 - (z - .5) * 1.2 : .62; let len = 0;
  for (let i = 0; i < N; i++) {
    const [v0, z0] = arc(i), [v1, z1] = arc(i + 1), l2 = len + Math.hypot(v1 - v0, z1 - z0);
    for (let u = 0; u < LEN; u += SEG) { const e = Math.min(LEN - .1, u + SEG); const b = u || -.03; quad([[b, v0, z0], [e, v0, z0], [e, v1, z1], [b, v1, z1]], [u, len, e, len, e, l2, u, l2], [lit(z0), lit(z0), lit(z1), lit(z1)], T.panel); }
    // 口のまわり：アーチと天井のあいだを、黄色い壁紙でふさぐ。ふちに細い枠
    const e = -.012; quad([[e, v0, z0], [e, v1, z1], [e, v1, 1], [e, v0, 1]], [v0, 1 - z0, v1, 1 - z1, v1, 0, v0, 0], .8, wallTex[0]);
    const r = 1.05; quad([[e * 2, v0, z0], [e * 2, v1, z1], [e * 2, Math.max(-1, Math.min(1, v1 * r)), Math.min(1, z1 * r)], [e * 2, Math.max(-1, Math.min(1, v0 * r)), Math.min(1, z0 * r)]], [0, 0, 1, 0, 1, 1, 0, 1], 1.9, T.dark);
    len = l2;
  }
  for (let u = 0; u < LEN; u += SEG) {
    const e = Math.min(LEN - .1, u + SEG); quad([[u, -.17, .966], [e, -.17, .966], [e, .17, .966], [u, .17, .966]], [0, 0, 1, 0, 1, 1, 0, 1], 1.5, T.white);              // 天井の灯り
    for (const s of [-1, 1]) quad([[u, s * .945, 0], [e, s * .945, 0], [e, s * .935, .055], [u, s * .935, .055]], [u, 0, e, 0, e, 1, u, 1], .5, T.dark);                  // 壁のすそ
    quad([[u, -1, .002], [e, -1, .002], [e, 0, .002], [u, 0, .002]], [u, 0, e, 0, e, 1, u, 1], [.42, .42, .8, .8], T.floor); quad([[u, 0, .002], [e, 0, .002], [e, 1, .002], [u, 1, .002]], [u, 1, e, 1, e, 2, u, 2], [.8, .8, .42, .42], T.floor);
    quad([[u, -.055, .004], [e, -.055, .004], [e, .055, .004], [u, .055, .004]], [u, 0, e, 0, e, .1, u, .1], 1.5, T.floor);                                                 // 床に映る灯り
  }
  quad([[LEN - .15, -1, 0], [LEN - .15, 1, 0], [LEN - .15, 1, 1], [LEN - .15, -1, 1]], [0, 0, 1, 0, 1, 1, 0, 1], 1, T.dark); t.q = q;
  // 赤い長椅子
  const red = [156, 26, 24]; t.boxes = []; for (const [u, s] of [[3, -1], [3, 1], [7, -1]]) { const B = (u0, u1, v0, v1, z0, z1, k = 1, solid) => { const [a, b] = W3(u0, v0, 0), [c, d] = W3(u1, v1, 0); t.boxes.push({ x0: Math.min(a, c), x1: Math.max(a, c), y0: Math.min(b, d), y1: Math.max(b, d), z0, z1, col: red.map(v => v * k), solid, L: .62 }); }; B(u, u + 1.6, s * .62, s * .93, .19, .23, 1, true); for (const e of [.15, 1.2]) B(u + e, u + e + .22, s * .66, s * .92, 0, .19, .7); }
  return t;
}
function l0TunDraw(w, dirX, dirY, F, horizon, eye, VL, fogK) {
  const t = w.tun8n; for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK); const env = { dirX, dirY, F, horizon, eye, VL, far: 40 }, k = Math.max(.06, lightLevel); for (const q of t.q) { q.cr = q.cg = q.cb = k; sbQuad(q, env); }
}
const l0TunIn = () => { const t = scene === 'level0' && level0 && level0.tun8n; if (!t) return false; const [u, v] = l0TunUV(t, cam.x, cam.y); return u > .1 && u < L0T.LEN && Math.abs(v) < 1; };
function l0TunStep() { noiseHit(.06, 'bandpass', 1500 + Math.random() * 300, 1.6, .15); noiseHit(.1, 'lowpass', 190, 1, .22); setTimeout(() => noiseHit(.09, 'bandpass', 1300, 1.6, .035), 170); }
// 毎フレーム（level0.js から）。奥へ進みきったら true
function l0TunUpdate(dt) {
  const w = level0, t = w.tun8n; if (!t) return false; const [u, v] = l0TunUV(t, cam.x, cam.y), d = Math.hypot(u - Math.max(0, Math.min(L0T.LEN, u)), v), inn = u > 0 && u < L0T.LEN && Math.abs(v) < 1;
  t.on = d < 34; if (t.on && !t.q) l0TunBuild(t); w.boxes = t.on ? t.boxes : null;
  // 中へ入ると、黄色いかすみが抜けて、蛍光灯のうなりも遠くなる
  const k0 = t.k || 0, k = t.k = k0 + ((inn ? Math.min(1, u / 2) : 0) - k0) * (1 - Math.exp(-dt * 4)); if (k > .002 || k0 > .002) { const Y = [26, 22, 11]; w.fog = Y.map(c => c + (17 - c) * k); w.fogK = .06 - .03 * k; if (humGain && actx) humGain.gain.setTargetAtTime(.07 - .05 * k, actx.currentTime, .3); }
  if (!t.seen && u > -5 && u < .5 && Math.abs(v) < 2.4 && Math.cos(cam.a) * t.dx + Math.sin(cam.a) * t.dy > .5) { t.seen = true; toast('黄色い壁に、丸い口が開いている。……中は、白いパネルの通路だ。ここだけ、カーペットの匂いがしない。', 6); }
  if (!t.deep && u > 5 && inn) { t.deep = true; toast('蛍光灯のうなりが、遠くなった。……足音が、少し遅れて返ってくる。', 5); }
  if (inn && u > L0T.GO) { state = 'transition'; setPrompt(''); fadeTo(1, 1.3); setTimeout(() => { if (scene === 'level0' && level0 === w) enterLevel8n('l0'); }, 1500); return true; }
  return false;
}
