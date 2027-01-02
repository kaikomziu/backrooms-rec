// ---------- Level 9223372036854775807（本当の最終階層）の地形 ----------
// ・どこまでも平らなコンクリートの真ん中に、柱を回り続ける階段（290 段）がひとつだけある。段は扇形の四角い面（l2Kit）
// ・段と柱は最初に全部作り、描くのは自分の高さの近くだけ（f807Window）。上は遠くまで出して、どこまでも続いて見せる
// ・まわりには、動かない人影がひしめく（f807Crowd。区画ごとの乱数で、いつも同じ場所に立つ）
// ・高さは、マス目ではなく「階段をどれだけ回ったか」で決まる（js/game/levelfinal.js の f807Block）
const F807 = { N: 64, C: 32, D: Math.PI * 2 / 14, H: .09, STEPS: 290, R0: .42, R1: 1.6, A0: Math.PI / 2 };
let f807T = null;
function f807Tex() {
  if (f807T) return f807T; const a = makeFbm(7), b = makeFbm(31), z = k => (rnd() - .5) * k, gray = f => withMip(makeTex((x, y) => { const v = f(x, y); return [v, v, v]; }));
  const alpha = f => { const n = TS * TS, t = { r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n), a: new Uint8Array(n) }; for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) { const i = y * TS + x, c = f(x / TS, y / TS); t.r[i] = t.g[i] = t.b[i] = c[0]; t.a[i] = c[1]; } return { near: t, far: t }; };
  return f807T = { wall: gray((x, y) => 138 + a(x, y) * 26 + z(14)), floor: gray((x, y) => (x % 64 < 1 || y % 64 < 1 ? 82 : 118 + a(x, y) * 9 + b(x, y) * 3 + z(14))), stone: gray((x, y) => 150 + a(x, y) * 22 + b(x, y) * 20 + z(22) - (y % 32 < 1 ? 26 : 0)),
    man: alpha((u, v) => { const head = Math.hypot((u - .5) / .13, (v - .13) / .09) < 1, w = v < .24 ? 0 : v < .32 ? .1 + (v - .24) * 2.6 : .31 - (v - .32) * .17, body = v >= .24 && Math.abs(u - .5) < w; return [46, head || body ? 255 : 0]; }),
    end: [0, 1, 2, 3].map(() => alpha((u, v) => { const d = Math.hypot((u - .5) * 2, (v - .5) * 2), q = Math.random(); return [q < .5 ? 250 - q * 40 : q * 36, d > 1 ? 0 : d > .82 && q > .5 ? 0 : 255]; })) };
}
function buildLevelfinal(seed) {
  const T = f807Tex(), R = mulberry32(seed), { N, C, D, H, STEPS, R0, R1, A0 } = F807, parts = [];
  const w = createWorld({ name: 'levelfinal', MW: N, MH: N, map: new Uint8Array(N * N), rand: R, LR: 2, eye: .5, fogK: .075, fog: [112, 112, 112], ambient: .7, lightRadius: 1, lightPower: 1, damp: 0, tex: { walls: [T.wall, T.wall, T.wall], floor: T.floor, floors: [T.floor], ceil: T.wall, ceils: [T.wall], light: T.wall, deadLight: T.wall, doors: {} }, panelFn: () => 0 });
  Object.assign(w, { ryokan: true, open: true, boxes: [], sprites: [], parts, panes: [], beams: [], wraiths: [], solids: [], ceilMask: new Uint8Array(N * N), sky: [196, 196, 196], skyLow: [112, 112, 112], boxMin: 1.2, spawn: { x: C - 2.2, y: C + 5.5, a: -1.2 }, off: { x: 0, y: 0 } });
  const lit = (p, n) => Math.max(.28, .66 + .24 * n[2] + .2 * n[0] - .1 * n[1]) * (.86 + .14 * Math.min(1, p[2] / 2.6)), mesh = (x, y, r, far) => { const B = l2Kit(w, [], lit); parts.push({ x, y, r, far, q: B.Q }); return B; };
  // 階段：上・下・蹴込み・外側の 4 面
  const at = (a, r, z) => [C + Math.cos(a) * r, C + Math.sin(a) * r, z], U = [0, 0, 1, 0, 1, 1, 0, 1], B = l2Kit(w, [], lit), P = l2Kit(w, [], lit);
  for (let k = 0; k < STEPS; k++) {
    const a = A0 + k * D, b = a + D, z = (k + 1) * H, y = z - .075, m = a + D / 2, c = [214, 214, 214];
    B.quad([at(a, R0, z), at(a, R1, z), at(b, R1, z), at(b, R0, z)], U, [0, 0, 1], T.stone, c); B.quad([at(a, R0, y), at(b, R0, y), at(b, R1, y), at(a, R1, y)], U, [0, 0, -1], T.stone, c);
    B.quad([at(a, R0, z), at(a, R1, z), at(a, R1, y), at(a, R0, y)], U, [Math.sin(a), -Math.cos(a), 0], T.stone, c); B.quad([at(a, R1, z), at(b, R1, z), at(b, R1, y), at(a, R1, y)], U, [Math.cos(m), Math.sin(m), 0], T.stone, c);
  }
  // 中心の柱：14 段（1 周）ぶんの高さに区切る。段と同じように、近い所だけ描く
  const top = STEPS * H + 1.4, cut = [];
  for (let z = 0; z < top; z += 14 * H) { cut.push(P.Q.length); const z1 = Math.min(top, z + 14 * H); P.lathe([C, C, 0], [0, 0, 1], z1 < top ? [[R0, z], [R0, z1]] : [[R0, z], [R0, z1], [.01, z1 + .05]], T.stone, [190, 190, 190], 18); }
  cut.push(P.Q.length);
  parts.push({ x: C, y: C, r: 4, far: 40, q: [], dyn: () => f807Window(w, B.Q, P.Q, cut) });
  // 大きな楕円の開口をもつ、湾曲した壁と、細い縦長の窓
  for (let k = 0; k < 34; k++) {
    const a = -Math.PI * .98 + k * Math.PI * .96 / 34, b = a + Math.PI * .96 / 34, r = 3.3, W = mesh(C + Math.cos(a) * r, C + Math.sin(a) * r, .6, 36), n = [-Math.cos(a), -Math.sin(a), 0], slit = k % 3 === 1 && k > 3 && k < 31, q = (z0, z1) => { for (const s of [1, -1]) W.quad([at(a, r, z1), at(b, r, z1), at(b, r, z0), at(a, r, z0)], [0, 0, .3, 0, .3, z1 - z0, 0, z1 - z0], n.map(v => v * s), T.wall, [200, 200, 200]); };
    const hole = Math.abs(k - 17) < 9 ? Math.sqrt(1 - ((k - 17) / 9) ** 2) : 0; if (hole) { if (1.5 - hole * 1.25 > 0) q(0, 1.5 - hole * 1.25); q(1.5 + hole * 1.25, 3.8); } else if (slit) { q(0, .5); q(2.9, 3.8); } else q(0, 3.8);
  }
  // 「終わり」：最後の段の先に浮かぶ、色の無いもの
  const ea = A0 + STEPS * D + D * .8, z = STEPS * H, E = mesh(C + Math.cos(ea) * 1, C + Math.sin(ea) * 1, 1.4, 40), tx = -Math.sin(ea), ty = Math.cos(ea);
  E.quad([at(ea, R0 - .1, z + 1.25), at(ea, R1 + .35, z + 1.25), at(ea, R1 + .35, z - .15), at(ea, R0 - .1, z - .15)], U, [-tx, -ty, 0], T.end[0], [200, 200, 200], null, [1.2, 1.2, 1.2]); w.end = E.Q[0]; w.end.two = true;
  w.crowd = { x: C, y: C, r: 30, far: 60, ext: true, q: [], dyn: () => f807Crowd(w, T) }; parts.push(w.crowd);
  return w;
}
// いまの高さの下 2 周と、上 10 周（LDM は 5 周）ぶんの段と柱
function f807Window(w, steps, pillar, cut) {
  const { H, STEPS } = F807, cur = Math.max(0, Math.round((cam.h - w.eye) / H)), lo = Math.max(0, cur - 28), hi = Math.min(STEPS, cur + (LDM ? 70 : 140));
  if (w.win807 !== lo * 1000 + hi) { w.win807 = lo * 1000 + hi; w.winQ = steps.slice(lo * 4, hi * 4).concat(pillar.slice(cut[Math.floor(lo / 14)], cut[Math.min(cut.length - 1, Math.ceil(hi / 14) + 1)])); }
  return w.winQ;
}
// カメラを向く人影。2 マス角の区画ごとに 1 体まで
function f807Crowd(w, T) {
  w.end.tex = T.end[performance.now() / 70 & 3 | 0]; const pool = w.pool807 ||= [], out = [], c = w.crowd, far = LDM ? 11 : 17, C = F807.C, gx = Math.floor(cam.x / 2), gy = Math.floor(cam.y / 2), n = far / 2 | 0; c.x = cam.x; c.y = cam.y; let k = 0;
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
    const X = gx + i, Y = gy + j, ux = X + w.off.x, uy = Y + w.off.y; if (l9Hash(ux, uy, 807) < .34) continue; const x = X * 2 + .4 + l9Hash(ux, uy, 1) * 1.2, y = Y * 2 + .4 + l9Hash(ux, uy, 2) * 1.2, d = Math.hypot(x - cam.x, y - cam.y); if (d > far || d < .7 || Math.hypot(x - C, y - C) < 6) continue;
    const q = pool[k++] ||= { P: new Array(12).fill(0), U: [.01, .01, .99, .01, .99, .99, .01, .99], L: new Array(12).fill(1), nx: 0, ny: 0, nz: 1, two: true, tex: T.man, cr: 1, cg: 1, cb: 1 }, h = .66 + l9Hash(ux, uy, 3) * .5, sx = -(y - cam.y) / d * h * .24, sy = (x - cam.x) / d * h * .24, P = q.P;
    P[0] = P[9] = x - sx; P[1] = P[10] = y - sy; P[3] = P[6] = x + sx; P[4] = P[7] = y + sy; P[2] = P[5] = h; P[8] = P[11] = 0; out.push(q);
  }
  return out;
}
