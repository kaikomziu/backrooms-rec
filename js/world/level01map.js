// ---------- Level 0.1（The Danger Zone：危険地帯）の地形 ----------
// ・Level 0 によく似た、赤い階層。西の端に着き、東へ行くほど荒れていく（z01Dec：0〜1）
//   きれい → 染み → 壁紙が破れる → 切り裂かれる。天井のタイルが落ち、蛍光灯が割れて、床にガラスが散らばる
// ・赤さは、描き終えた画面の色を置き換えて付ける（z01Post）。暗い所は赤、明るい所は橙から黄。写真と同じ
// ・物置の扉（T_Z01DOOR）を、どこからでも十数歩で着くように置く。消灯のあいだ、ここに隠れる
// ・地図の北の端の細い帯は、Level 0 の通気口から這ってくるダクト（w.duct）
// ・出口は、行き先の階層があるものだけ置く（z01Exits）
const T_Z01DOOR = 201, T_Z01VENT = 202, T_Z01DARK = 203, T_Z01GLASS = 204, T_Z01TORN = 205;
const Z01 = { NX: 8, NY: 5, B: 9, Y0: 3 };            // 区画の数と大きさ。Y0：ダクトの帯の分だけ、下へずらす
const z01Dec = x => Math.max(0, Math.min(1, (x - 7) / (Z01.NX * Z01.B - 14)));

let Z01T = null;
function z01Tex() {
  if (Z01T) return Z01T;
  const R = mulberry32(101), nz = k => (R() - .5) * k, fa = makeFbm(7), fb = makeFbm(6), fc = makeFbm(8), T = Z01T = {}, W3 = Math.max;
  // 切り裂いた跡：斜めに並んだ 4 本
  const claw = (x, y, ox, oy, len) => { let m = 0; for (let k = 0; k < 4; k++) { const t = (y - oy + k * 3) / len; if (t < 0 || t > 1) continue; const c = ox + k * 9 + t * 22 + Math.sin(t * 5 + k) * 1.5, w = 2.6 * Math.sin(Math.PI * Math.min(1, t * 1.05)); m = W3(m, 1 - Math.abs(x - c) / (w + .01)); } return W3(0, Math.min(1, m * 2)); };
  const tears = [[[[30, 9, 46]], [[92, 12, 70]]], [[[24, 15, 96], [100, 10, 60]], [[104, 13, 84]]]];
  const paper = (st, alt) => {
    const o = alt * 41, base = makeTex((x, y) => {
      const v = fa(x + o, y) * 4 + nz(6) + (x % 32 < 2 ? -7 : 0); let r = 214 + v, g = 188 + v, b = 104 + v * .6;
      if (st) { const s = W3(0, fb(x + o, 0) * .8 + .1) * W3(0, 1 - y / (50 + st * 24 + fb(x, y) * 20)); r -= s * 80; g -= s * 86; b -= s * 50; const q = W3(0, fc(x, y + o) - .9 + st * .2) * 26; r -= q; g -= q; b -= q * .6; }
      if (alt === 1 && x > 56 && x < 66 && y > 92 && y < 108) { const h = (Math.abs(x - 59) < 1 || Math.abs(x - 63) < 1) && (y % 8 > 2 && y % 8 < 6); return h ? [60, 54, 44] : x === 57 || y === 93 || x === 65 || y === 107 ? [150, 140, 108] : [226, 214, 176]; }     // コンセント
      if (st > 1) {                                                          // 上から大きく裂けて、下地の石膏が出ている（細かい穴は、群れのように見えるので作らない）
        let e = -9; for (const [c, w0, h] of tears[st - 2][alt]) { const t = y / h, w = w0 * (1 - t * .75) + fa(x, y) * 1.3 + Math.sin(y * .13 + c) * 2.4; e = W3(e, Math.min(w - Math.abs(x - c - Math.sin(y * .05 + c) * 4), (h - y) * .5 + fa(x, y) * 1.5)); }
        if (e > 0) { const d = fa(x, y) * 4 + nz(9), k = e < 2 ? -46 : e < 5 ? -20 : 0; r = 196 + d + k; g = 182 + d + k; b = 156 + d + k; } else if (e > -2) { r += 22; g += 22; b += 20; }
      }
      if (st > 2) { const m = claw(x, y, 14 + alt * 34, 18 + alt * 14, 66); r -= m * 170; g -= m * 150; b -= m * 90; }
      if (y >= 116) { const s = y === 116 ? -30 : y === 117 ? 18 : 0, d = st * 8; return [186 + s - d + v * .4, 164 + s - d + v * .4, 104 + s * .6 - d]; }
      return [r, g, b];
    });
    if (st < 3) return withMip(base);
    const M = new Float32Array(TS * TS); for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) M[y * TS + x] = Math.min(.85, claw(x, y, 14 + alt * 34, 18 + alt * 14, 66) * .5 + (alt ? W3(0, 1 - Math.hypot((x - 84) / 19, (y - 78) / 13) + fb(x, y) * .18) * 1.3 : 0) * (y < 116 ? 1 : 0)); return bloodTex(withMip(base), M);     // 血は「血の色」の設定に合わせる
  };
  T.walls = [0, 1, 2, 3].flatMap(s => [paper(s, 0), paper(s, 1)]);
  const F0 = floorTex.near, C0 = ceilTex[0].near, C1 = ceilTex[1].near, from = (S, f) => makeTex((x, y) => { const i = y * TS + x; return f(x, y, S.r[i], S.g[i], S.b[i]); });
  const carpet = st => from(F0, (x, y, r, g, b) => { const dx = Math.min(Math.abs(x - 50), 128 - Math.abs(x - 50)), dy = Math.min(Math.abs(y - 76), 128 - Math.abs(y - 76)), q = Math.hypot(dx / 46, dy / 34) + fb(x, y) * .1, m = Math.max(0, Math.min(1, (1.05 - q) * 2.4)) * st * .11; const k = 1.06 - st * .05 - m; return [r * k, g * k, b * k]; });      // 奥ほど、大きな染みが濃い
  T.floors = [0, 1, 2, 3].map(s => withMip(carpet(s)));
  { const M = new Float32Array(TS * TS); for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) M[y * TS + x] = Math.min(.8, W3(0, 1.1 - Math.hypot((x - 62) / 38, (y - 66) / 27) + fb(x, y) * .22) * 1.4); T.floors.push(bloodTex(T.floors[2], M)); }
  const hole = from(C1, (x, y, r, g, b) => { const u = x % 64, v = y % 64, on = x < 64 && y >= 64; if (on && u > 2 && v > 2) { const e = Math.min(u - 2, v - 2, 63 - u, 63 - v); if (u > 28 && u < 33) return [70, 56, 40]; return [10 + e * .2, 8 + e * .2, 6]; } return [r * .78, g * .74, b * .68]; });
  T.ceil = [withMip(C0), withMip(from(C1, (x, y, r, g, b) => { const s = W3(0, fb(x, y) * .7) * 34; return [r * .93 - s, g * .9 - s * 1.1, b * .84 - s]; })), withMip(hole)];
  T.light = withMip(makeTex((x, y) => { const e = Math.min(x - 10, 117 - x, y - 34, 93 - y); if (e >= 0) return e < 3 ? [206, 196, 156] : [255, 253, 240]; const i = y * TS + x; return [C0.r[i], C0.g[i], C0.b[i]]; }));      // 写真と同じ、格子の無い乳白の板
  // 割れた蛍光灯：カバーが無く、暗い箱の中に管の口金だけが残っている
  T.broken = withMip(from(deadLightTex.near, (x, y, r, g, b) => { if (x < 13 || x > 114 || y < 37 || y > 90) return [r * .8, g * .78, b * .72]; const e = Math.min(x - 13, 114 - x, y - 37, 90 - y); if (e < 3 + fa(x, y) * 2) return [170, 166, 150]; if (Math.abs(y - 52) < 3 || Math.abs(y - 76) < 3) return x < 24 || x > 104 ? [150, 146, 130] : [52, 46, 36]; return [34 + nz(8), 30 + nz(8), 22]; }));
  // 物置の鉄の扉：上に小さな羽根板の窓
  T.door = withMip(makeTex((x, y) => { const v = fa(x, y) * 3 + nz(6); if (x < 16 || x > 111 || y < 10) return x === 15 || x === 112 || y === 9 ? [50, 46, 38] : [150 + v, 144 + v, 118 + v]; if (x > 40 && x < 88 && y > 24 && y < 56) return y % 6 < 3 ? [150 + v, 148 + v, 134 + v] : [22, 20, 18]; if (Math.hypot(x - 100, y - 72) < 4) return [214, 208, 186]; const e = x < 19 || x > 108 || y > 124 ? -40 : 0, s = W3(0, fb(x, y) - .8) * 30; return [128 + v + e - s, 126 + v + e - s * 1.4, 114 + v + e - s * 1.6]; }));
  const ruin = T.walls[6].near, rag = (x, y, w, h) => { const c = 64 + Math.sin(y * .06) * 4, hw = w * (.45 + .55 * Math.sin(Math.PI * Math.min(1, .16 + (y - 22) / 130))) + Math.sin(y * .41) * 1.2 + fa(x, y) * 1.1; return Math.min(hw - Math.abs(x - c), (y - (118 - h)) * .9 + fb(x, y) * 3); };
  T.torn = withMip(from(ruin, (x, y, r, g, b) => { const e = rag(x, y, 27, 98); if (e > 6) { const v = nz(5); return y > 108 ? [120 + v, 66 + v, 50 + v] : y > 64 && y < 68 ? [112 + v, 40 + v, 44 + v] : [188 + v, 206 + v, 206 + v]; } if (e > 0) return [70 + e * 8 + nz(14), 58 + e * 7 + nz(14), 42 + e * 5]; return [r, g, b]; }));      // 裂け目の向こうに、白く塗り直された壁が見える
  T.torn.near.emit = new Uint8Array(TS * TS); for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) if (rag(x, y, 27, 98) > 6) T.torn.near.emit[y * TS + x] = 170; T.torn.far.emit = T.torn.near.emit;
  T.hall = withMip(from(T.walls[4].near, (x, y, r, g, b) => { const e = Math.min(x - 22, 105 - x, y - 14); if (e < 0) return [r, g, b]; if (e < 5) return [120 + nz(10), 106 + nz(10), 70]; const d = Math.min(1, (e - 5) / 22), k = (1 - d) * .4; return [150 * k, 120 * k, 60 * k]; }));      // 暗い廊下の口
  T.glass = withMip(from(T.walls[0].near, (x, y, r, g, b) => { const e = Math.min(x - 24, 103 - x, y - 12); if (e < 0) return [r, g, b]; if (e < 5 || Math.abs(x - 64) < 2) return [164, 168, 168]; if (x > 54 && x < 60 && y > 58 && y < 82) return [210, 212, 210]; const s = (x + y) % 46 < 7 ? 34 : 0; return [70 + s, 92 + s, 96 + s]; }));
  const flat = (r, g, b, n = 10) => withMip(makeTex((x, y) => { const v = fa(x, y) * n * .5 + nz(n); return [r + v, g + v, b + v]; })); T.metal = flat(170, 168, 152); T.dark = flat(46, 42, 36); T.white = flat(216, 212, 194, 6); T.tile = l0Tex3().tile; T.skin = flat(176, 160, 140, 24); T.strip = withMip(makeTex((x, y) => { const v = nz(8); return [206 + v, 180 + v, 98 + v]; }));
  T.glas = flat(208, 214, 206, 20); T.duct = withMip(makeTex((x, y) => { const v = fa(x, y) * 4 + nz(6), s = x % 64 < 2 ? -44 : x % 64 < 4 ? 26 : 0; return [138 + v + s, 140 + v + s, 138 + v + s]; }));
  // Level 0 の壁の通気口（壁紙 4 種）
  T.vents = [0, 1, 2, 3].map(p => withMip(from(l0Tex3().walls[p * 2].near, (x, y, r, g, b) => { const u = x - 36, v = y - 66, e = Math.min(u, 55 - u, v, 46 - v); if (e < 0) return [r, g, b]; if (e < 4) return e < 1 ? [96, 92, 80] : [176 + nz(8), 174 + nz(8), 158]; if ((u === 6 || u === 50) && v === 6) return [40, 40, 40]; const d = Math.min(1, (e - 4) / 12); return [38 * (1 - d) + 6, 24 * (1 - d) + 3, 14 * (1 - d) + 2]; })));
  return T;
}

// 置物を見せるための画面の色づけ。r：明るさ → 緑と青をどれだけ残すか
const z01LUT = (() => { const r = new Uint8Array(256), g = new Float32Array(256), b = new Float32Array(256), S = (t, a, c) => { const y = Math.max(0, Math.min(1, (t - a) / (c - a))); return y * y * (3 - 2 * y); }; for (let i = 0; i < 256; i++) { const t = i / 255; r[i] = Math.min(255, 268 * Math.pow(t, .62) * (1 - .1 * S(t, .3, .7))); const s = S(t, .3, .9), d = 1 - S(t, .02, .2), w = S(t, .86, 1); g[i] = .2 + .16 * d + .62 * s + .12 * w; b[i] = .27 + .16 * d + .16 * s + .4 * w; } return { r, g, b }; })();
function z01Post(w) {
  const { r, g, b } = z01LUT, n = W * H, k = w.red01.k, q = 1 - k;
  for (let i = 0; i < n; i++) {
    const c = buf[i], R = c & 255, G = c >> 8 & 255, B = c >> 16 & 255; if (G > R * 1.05 + 1 || B > R * 1.05 + 1) continue;       // 緑や青の光（物置の上の非常灯など）は、そのまま
    buf[i] = 0xff000000 | ((B * (b[R] * k + q)) & 255) << 16 | ((G * (g[R] * k + q)) & 255) << 8 | (r[R] * k + R * q) & 255;
  }
}

// ---------- 組み立て ----------
function buildLevel01(seed) {
  const R = mulberry32(seed), T = z01Tex(), { NX, NY, B, Y0 } = Z01, MW = NX * B + 1, MH = Y0 + NY * B + 1, n = MW * MH, map = new Uint8Array(n), at = (x, y) => y * MW + x, N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const inb = (x, y) => x > 0 && x < MW - 1 && y > Y0 && y < MH - 1, set = (x, y) => { if (inb(x, y)) map[at(x, y)] = T_WALL; }, clr = (x, y) => { if (inb(x, y)) map[at(x, y)] = 0; };
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (!inb(x, y)) map[at(x, y)] = T_WALL;
  // ---- 区画の仕切りと、中の壁（Level 0 と同じ作り方） ----
  for (let by = 0; by < NY; by++) for (let bx = 0; bx < NX; bx++) {
    const x0 = bx * B, y0 = Y0 + by * B;
    for (const h of [0, 1]) { if (!(h ? by : bx) || R() < .2) continue; const o = 2 + (R() * 4 | 0), wd = 2 + (R() < .4 ? 1 : 0); for (let k = 0; k < B; k++) if (k < o || k >= o + wd) h ? set(x0 + k, y0) : set(x0, y0 + k); }
    const t = R(), sw = R() < .5, P = (a, b, f = set) => sw ? f(x0 + b, y0 + a) : f(x0 + a, y0 + b);
    if (t < .16) { for (const a of [3, 6]) for (const b of [3, 6]) P(a, b); }
    else if (t < .44) { const L = 5 + (R() * 2 | 0); for (let k = 0; k < L; k++) { P(1 + k, 3); P(8 - k, 6); } }
    else if (t < .72) { const c = R() < .5 ? 3 : 6, d = R() < .5 ? 3 : 6; for (let k = 1; k < B; k++) { P(c, k); P(k, d); } for (const [lo, hi, f] of [[1, d - 1, q => P(c, q, clr)], [d + 1, 8, q => P(c, q, clr)], [1, c - 1, q => P(q, d, clr)], [c + 1, 8, q => P(q, d, clr)]]) { const g = lo + (R() * (hi - lo) | 0); f(g); f(g + 1); } }
    else if (t < .9) { for (let k = 2; k <= 7; k++) { P(k, 2); P(k, 7); P(2, k); P(7, k); } const s = R() * 4 | 0; for (const q of [s, (s + 1 + (R() * 3 | 0)) % 4]) for (const k of [4, 5]) q < 2 ? P(k, q ? 7 : 2, clr) : P(q === 2 ? 2 : 7, k, clr); }
  }
  const sx = 3, sy = Y0 + (NY >> 1) * B + 4; for (let y = sy - 2; y <= sy + 2; y++) for (let x = 1; x <= 7; x++) clr(x, y);
  const G = { MW, MH, map }; let dist = bfs(G, sx, sy); for (let i = 0; i < n; i++) if (!map[i] && dist[i] < 0) map[i] = T_WALL;
  // ---- 壁に付ける物：面がひとつだけ開いている壁か、薄い仕切り壁（two。絵は片面だけに貼る）を選ぶ ----
  const faces = []; for (let y = Y0; y < MH; y++) for (let x = 0; x < MW; x++) { const i = at(x, y); if (map[i] !== T_WALL) continue; const f = N4.filter(([a, b]) => { const X = x + a, Y = y + b; return X >= 0 && Y >= 0 && X < MW && Y < MH && !map[at(X, Y)]; }); const two = f.length === 2 && f[0][0] === -f[1][0] && f[0][1] === -f[1][1]; if (f.length !== 1 && !two) continue; const v = two && R() < .5 ? f[1] : f[0]; faces.push({ x, y, i, n: v, two, fx: x + v[0], fy: y + v[1], r: R() }); }
  faces.sort((a, b) => a.r - b.r); const cellTex = new Map(), used = new Set(), exits = [], doors = [];
  // 出口：荒れた東の側に。行き先のある物だけを置く。どれも無いうちは、まだ知られていない出口（白い壁の裂け目 → Level 0.2）を置く
  const X = []; if (l20Has('Level 0.7 η')) X.push([T_Z01DARK, T.hall, 'dark'], [T_Z01DARK, T.hall, 'dark']); if (l20Has('Level 1.1')) X.push([T_Z01GLASS, T.glass, 'glass']); if (!X.length) X.push([T_Z01TORN, T.torn, 'torn'], [T_Z01TORN, T.torn, 'torn']);
  for (const [t, tex, type] of X) { const f = faces.find(f => !f.two && !used.has(f.i) && z01Dec(f.x) > .84 && dist[at(f.fx, f.fy)] > 40 && exits.every(e => Math.hypot(e.x - f.x, e.y - f.y) > 12)) || faces.find(f => !f.two && !used.has(f.i) && z01Dec(f.x) > .7); map[f.i] = t; cellTex.set(f.i, tex); used.add(f.i); exits.push({ type, x: f.x, y: f.y, n: f.n }); }
  // 物置：まだ遠い所から順に、いちばん近い壁へ。どの床からも 13 歩以内になるまで足す
  const dd = new Int32Array(n).fill(9999), spread = s => { const Q = [s]; dd[s] = 0; for (let h = 0; h < Q.length; h++) for (const [a, b] of N4) { const j = Q[h] + b * MW + a; if (!map[j] && dd[j] > dd[Q[h]] + 1) { dd[j] = dd[Q[h]] + 1; Q.push(j); } } };
  for (let t = 0; t < 60; t++) { let far = t ? -1 : at(sx, sy), m = t ? 13 : 0; if (t) for (let i = 0; i < n; i++) if (dist[i] >= 0 && dd[i] < 9999 && dd[i] > m) { m = dd[i]; far = i; } if (far < 0) break; const fx = far % MW, fy = far / MW | 0, own = bfs(G, fx, fy); let best = null, bs = 1e9; for (const f of faces) { if (used.has(f.i)) continue; const d = own[at(f.fx, f.fy)]; if (d >= 0) { const s = Math.abs(d - (t ? 4 : 6)) + f.r; if (s < bs) { bs = s; best = f; } } } if (!best) break; used.add(best.i); map[best.i] = T_Z01DOOR; doors.push({ x: best.x, y: best.y, n: best.n, i: best.i }); spread(at(best.fx, best.fy)); }
  // ---- 通気口のダクト：北の端の帯。奥（東）の出口から、この階層に落ちる ----
  const DL = 9 + (R() * 14 | 0), duct = { x0: 1, x1: 1 + DL, y: 1 }; for (let x = duct.x0; x < duct.x1; x++) map[at(x, 1)] = 0;
  // ---- 灯り：奥ほど切れ、割れている ----
  const panel = new Uint8Array(n), broke = []; for (let y = Y0 + 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) { if (!lightPattern(x, y) || map[at(x, y)]) continue; const d = z01Dec(x), q = R(); panel[at(x, y)] = Math.hypot(x - sx, y - sy) < 5 || q > .06 + d * .5 ? 2 : 1; if (panel[at(x, y)] === 1 && d > .25) broke.push(at(x, y)); }
  const stage = (x, q) => Math.max(0, Math.min(3, Math.floor(z01Dec(x) * 3.7 + (q - .5) * 1.3)));
  const w = createWorld({ name: 'level01', MW, MH, map, rand: R, LR: 4, fogK: .075, eye: .5, fog: [30, 18, 12], ambient: .3, lightPower: 1.1, tex: { walls: T.walls, floor: T.floors[0], floors: T.floors, ceil: T.ceil, light: T.light, deadLight: deadLightTex, deadLights: [deadLightTex, T.broken, T.broken], doors: { [T_Z01DOOR]: T.door, [T_Z01TORN]: T.torn, [T_Z01DARK]: T.hall, [T_Z01GLASS]: T.glass } },
    floorVarFn: (x, y) => { const q = l2Hash(x, y, seed % 97), s = stage(x, l2Hash(x >> 1, y >> 1, seed % 89)); return z01Dec(x) > .5 && q > .975 ? 4 : s; }, panelFn: (x, y) => panel[at(x, y)] });
  for (let i = 0; i < n; i++) { const x = i % MW, y = i / MW | 0, q = l2Hash(x, y, seed % 71); w.wallVar[i] = stage(x, q) * 2 + (l2Hash(y, x, seed % 53) > .72 ? 1 : 0); const d = z01Dec(x); w.ceilVar[i] = panel[i] ? (panel[i] === 1 && d > .25 ? 1 : 0) : q < d * .34 ? 2 : q < .12 + d * .6 ? 1 : 0; }
  Object.assign(w, { cellTex, exits, doors, duct, red01: { k: 1 }, ship: true, wet: null, parts: [], panes: [], beams: [], wraiths: [], solids: [], spawn: { x: sx + .5, y: sy + .5, a: 0 } });
  w.faceTex = new Map(); for (const d of doors) [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([a, b], f) => w.faceTex.set(d.i * 4 + f, a === d.n[0] && b === d.n[1] ? T.door : T.walls[w.wallVar[d.i]]));      // 扉は、開く面だけに貼る
  w.reach = bfs(w, sx, sy); w.doorDist = dd; z01Furnish(w, R, broke, seed); z01Duct(w);
  w.blockFn = (x, y, r) => { if (y < 2) return Math.abs(y - 1.5) > .1 || x < 1.25; const q = r * .85; for (const s of w.solids) if (x > s.x0 - q && x < s.x1 + q && y > s.y0 - q && y < s.y1 + q) return true; return false; };
  return w;
}

// 立体の部品：壁ぎわの冷房・天井の梁・映写機・落ちたタイル・割れた蛍光灯とガラス・はがれた壁紙・非常灯
function z01Furnish(w, R, broke, seed) {
  const T = z01Tex(), { MW, MH, map } = w, at = (x, y) => y * MW + x, free = (x, y) => { let c = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (!map[at(x + a, y + b)]) c++; return c; };
  const lit = (p, n) => { const x = Math.max(.1, Math.min(MW - .1, p[0] + n[0] * .08)), y = Math.max(.1, Math.min(MH - .1, p[1] + n[1] * .08)); return sampleL(w, w.lmap, x, y) * 1.25 * (n[2] > .5 ? .95 : n[2] < -.5 ? .55 : (Math.abs(n[1]) > .5 ? .88 : 1) * (.7 + .42 * p[2])); };
  const add = (x, y, r, far, f) => { const B = l2Kit(w, [], lit); f(B); w.parts.push({ x, y, r, far, q: B.Q }); };
  // 物置の扉の上の、電池で光る非常灯（消灯のあいだも見える）
  for (const d of w.doors) { const [a, b] = d.n, x = d.x + .5 + a * .5, y = d.y + .5 + b * .5, e = [.5, 2.1, .9], c = (s, o, z) => [x + a * o - b * s, y + b * o + a * s, z]; add(x, y, .3, 34, B => { B.box(c(-.1, 0, .925), c(.1, .05, .975), T.metal, [150, 150, 150]); B.box(c(-.085, .05, .935), c(.085, .058, .965), T.white, [70, 200, 110], { emit: e }); }); d.lamp = w.parts[w.parts.length - 1]; }
  // 裂け目の出口：めくれた壁紙が垂れている
  for (const e of w.exits) if (e.type === 'torn') { const [a, b] = e.n, x = e.x + .5 + a * .5, y = e.y + .5 + b * .5, c = (s, o, z) => [x + a * o - b * s, y + b * o + a * s, z]; add(x, y, .5, 26, B => { for (const [s, z, h, k] of [[-.2, .86, .3, .12], [.17, .8, .42, .16], [-.24, .5, .36, .1], [.23, .36, .3, .08]]) B.quad([c(s - .06, .01, z), c(s + .06, .01, z), c(s + .05, k, z - h), c(s - .04, k * .8, z - h)], [0, 0, .3, 0, .3, .8, 0, .8], [a, b, 0], T.strip), B.quad([c(s + .06, .012, z), c(s - .06, .012, z), c(s - .04, k * .8 + .002, z - h), c(s + .05, k + .002, z - h)], [0, 0, .3, 0, .3, .8, 0, .8], [-a, -b, 0], T.strip, [150, 150, 150]); }); }
  // はがれて垂れた壁紙（奥ほど多い）
  let k = 0; for (let y = Z01.Y0 + 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) { if (map[at(x, y)]) continue; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = at(x + a, y + b); if (map[j] !== T_WALL || w.wallVar[j] < 4 || R() > .16 || k > 90) continue; k++; const s = (R() - .5) * .6, z = .6 + R() * .3, h = .25 + R() * .3, o = .06 + R() * .12, X = x + .5 + a * .492, Y = y + .5 + b * .492, c = (q, d, zz) => [X - a * d - b * q, Y - b * d + a * q, zz]; add(X, Y, .4, 14, B => { const U = [0, 0, .3, 0, .3, .8, 0, .8], q = [c(s - .07, 0, z), c(s + .07, 0, z), c(s + .06, o, z - h), c(s - .05, o * .7, z - h)]; B.quad(q, U, [-a, -b, 0], T.strip); B.quad([q[1], q[0], q[3], q[2]], U, [a, b, 0], T.strip, [130, 130, 130]); }); } }
  // 割れた蛍光灯：片側だけ外れて垂れた枠と、床のガラス
  w.glass = []; for (const i of broke) { const x = i % MW + .5, y = (i / MW | 0) + .5; if (R() < .45) continue; const t = R() * 6.28, hang = R() < .5; w.glass.push({ x, y }); add(x, y, .55, 16, B => {
    if (hang) { const s = R() < .5 ? 1 : -1; B.tube([[x - .4 * s, y, .99], [x + .1 * s, y + .05, .72]], .02, T.white, [190, 188, 170], 6); B.tube([[x - .1 * s, y, 1], [x - .06 * s, y + .02, .84]], .006, T.dark, [120, 110, 100], 4); }
    for (let q = 0; q < 15; q++) { const a = t + q * 2.4, r = .06 + Math.sqrt(q / 15) * .4, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r, l = .014 + R() * .03, g = R() * 6.28, z = .004 + R() * .006, p = (m, v) => [X + Math.cos(g + m) * l * v, Y + Math.sin(g + m) * l * v, z]; B.quad([p(0, 1), p(1.9, .7), p(3.4, 1.1), p(4.7, .5)], [0, 0, .1, 0, .1, .1, 0, .1], [0, 0, 1], T.glas, R() < .3 ? [250, 250, 240] : [180, 184, 176]); } }); }
  // 天井のタイルが落ちた所：真下の床に、割れたタイルと粉
  for (let y = Z01.Y0 + 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) { const i = at(x, y); if (map[i] || w.ceilVar[i] !== 2 || w.lightGrid[i] || R() < .35) continue; const X = x + .3, Y = y + .72; add(X, Y, .5, 18, B => { for (let q = 0; q < 3; q++) { const a = X + (R() - .5) * .4, b = Y + (R() - .5) * .3, s = .07 + R() * .1; B.box([a - s, b - s * .8, .001], [a + s, b + s * .8, .012 + q * .008], T.tile, [178, 172, 156]); } if (R() < .4) B.tube([[X, Y, 1], [X + .03, Y + .02, .86], [X - .02, Y + .05, .74]], .007, T.dark, [110, 104, 96], 5); }); }
  // 天井の梁（出入口の上の下がり壁）・冷房・映写機
  let ac = 0, pj = 0; for (let t = 0; t < 900 && (ac < 9 || pj < 5); t++) {
    const x = 2 + (R() * (MW - 4) | 0), y = Z01.Y0 + 2 + (R() * (MH - Z01.Y0 - 4) | 0); if (map[at(x, y)] || w.lightGrid[at(x, y)]) continue;
    if (pj < 5 && free(x, y) === 9) { pj++; add(x + .5, y + .5, .4, 20, B => { const X = x + .5, Y = y + .5; B.tube([[X, Y, 1], [X, Y, .93]], .014, T.metal, [140, 140, 140], 6); B.box([X - .12, Y - .1, .855], [X + .12, Y + .1, .93], T.dark, [150, 140, 130]); B.lathe([X - .12, Y + .03, .89], [-1, 0, 0], [[.028, 0], [.028, .03], [.02, .032], [0, .026]], T.dark, [230, 230, 230], 10); }); continue; }
    if (ac < 9) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = at(x + a, y + b), u = [-b, a]; if (map[j] !== T_WALL || w.parts.some(p => Math.hypot(p.x - x - .5, p.y - y - .5) < .6 && p.far > 30)) continue; ac++; const X = x + .5 + a * .5, Y = y + .5 + b * .5, c = (s, o, z) => [X - a * o + u[0] * s, Y - b * o + u[1] * s, z]; add(X, Y, .5, 22, B => { B.box(c(-.36, 0, .8), c(.36, .085, .9), T.white, [206, 200, 180]); B.box(c(-.33, .03, .792), c(.33, .08, .8), T.dark, [70, 60, 50]); B.box(c(-.33, .085, .822), c(.33, .088, .826), T.dark); }); break; }
  }
}
// ダクトの内側。奥ほど、出口からもれる赤い光で明るい
function z01Duct(w) {
  const T = z01Tex(), D = w.duct, L = D.x1 - D.x0, lit = p => { const d = Math.max(0, D.x1 - p[0]); return .05 + .75 * Math.exp(-d * .3); };
  for (let k = 0; k < L; k++) { const x = D.x0 + k, B = l2Kit(w, [], lit), a = 1.27, b = 1.73, z = .34, U = [0, 0, 1, 0, 1, .46, 0, .46]; B.quad([[x, a, .012], [x + 1, a, .012], [x + 1, b, .012], [x, b, .012]], U, [0, 0, 1], T.duct, [150, 150, 150]); B.quad([[x, b, z], [x + 1, b, z], [x + 1, a, z], [x, a, z]], U, [0, 0, -1], T.duct, [150, 150, 150]); B.quad([[x, a, z], [x + 1, a, z], [x + 1, a, .012], [x, a, .012]], [0, 0, 1, 0, 1, .33, 0, .33], [0, 1, 0], T.duct); B.quad([[x + 1, b, z], [x, b, z], [x, b, .012], [x + 1, b, .012]], [0, 0, 1, 0, 1, .33, 0, .33], [0, -1, 0], T.duct); if (k === 0) B.box([x + .02, a, .012], [x + .03, b, z], T.dark, [30, 30, 30]);
    if (k === L - 1) { const X = D.x1 - .02; B.quad([[X, a, z], [X, b, z], [X, b, .012], [X, a, .012]], [0, 0, 1, 0, 1, 1, 0, 1], [-1, 0, 0], T.white, [200, 150, 70], null, [1, 1, 1]); for (let q = 1; q < 7; q++) B.box([X - .02, a, q * .047], [X - .012, b, q * .047 + .014], T.dark, [80, 70, 60]); } w.parts.push({ x: x + .5, y: 1.5, r: .7, far: 40, q: B.Q }); }
}

// ---------- 皮をまとったもの（Skin-Stealer）の体 ----------
// 人の皮をかぶった、背の高い物。皮はたるみ、目と口の所だけが黒い穴になっている。g：{ x, y, a, ph（歩き）, run }
function z01Body(w, g) {
  const T = z01Tex(), B = l2Kit(w, [], (p, n) => { const s = sampleL(w, w.lmap, Math.max(.1, Math.min(w.MW - .1, p[0])), Math.max(.1, Math.min(w.MH - .1, p[1]))); return s * (.62 + .22 * n[2] + .16 * (n[0] * .5 - n[1] * .3)) * lightLevel; }), c = Math.cos(g.a), s = Math.sin(g.a), sw = Math.sin(g.ph), lean = g.run ? .1 : .04, P = (f, a, z) => [g.x + c * (f + z * lean) - s * a, g.y + s * (f + z * lean) + c * a, z], S = [250, 236, 216], D = [206, 176, 156], BK = [20, 14, 12];
  const ball = (p, r, col = S) => B.lathe([p[0], p[1], p[2] - r], [0, 0, 1], [[0, 0], [r * .72, r * .3], [r, r], [r * .72, r * 1.7], [0, r * 2]], T.skin, col, 8), limb = (p, q, r0, r1, col = S) => { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d) || 1; B.lathe(p, d.map(v => v / l), [[r0 * .8, 0], [r0, l * .22], [(r0 + r1) * .47, l * .62], [r1, l * .9], [r1 * .9, l]], T.skin, col, 8); };
  for (const e of [-1, 1]) {
    // 脚：太もも・ひざ・すね・足。足首に、余った皮がたまっている
    const f = sw * e * (g.run ? .17 : .1), up = Math.max(0, -Math.cos(g.ph) * e) * .06, hip = P(0, e * .042, .4), kn = P(f * .5 + .03, e * .05, .215 + up), an = P(f, e * .05, .04 + up); limb(hip, kn, .043, .027); ball(kn, .028); limb(kn, an, .029, .021); ball(P(f, e * .05, .055 + up), .027, D); limb(P(f - .02, e * .05, .018 + up), P(f + .075, e * .056, .014 + up), .02, .014, D);
    // 腕：ひざまで届くほど長い。指は黒く、細長い
    const r = g.run ? .2 + sw * e * .04 : -f * .6, hz = g.run ? .52 : .25, sh = P(0, e * .092, .645), el = P(r * .4 - .02, e * .128, .455), wr = P(r, e * .115, hz); ball(sh, .031); limb(sh, el, .029, .019); ball(el, .02); limb(el, wr, .021, .014); limb(wr, P(r + .022, e * .115, hz - .04), .017, .019, D); for (let k = -1; k < 3; k++) B.tube([P(r + .015, e * .115 + k * .009 - .004, hz - .03), P(r + .032, e * .115 + k * .014 - .006, hz - .066), P(r + .026, e * .115 + k * .015 - .006, hz - .105)], .005, T.dark, [120, 96, 80], 4);
  }
  // 胴：ひとつながりの皮。腰と首に、たるみのひだ
  const L = (z, pr, t, col) => B.lathe(P(0, 0, z), [0, 0, 1], pr, t, col, 12); L(.36, [[.02, 0], [.066, .02], [.078, .05], [.07, .08], [.079, .092], [.066, .115], [.06, .15], [.074, .21], [.088, .26], [.082, .295], [.05, .32], [.03, .333], [.036, .345], [.026, .36], [.024, .375]], T.skin, S);
  B.tube([P(.086, .004, .62), P(.074, -.004, .55), P(.066, .004, .49), P(.074, 0, .43)], .0028, T.dark, [90, 60, 50], 4); for (let k = 0; k < 6; k++) { const z = .605 - k * .03; B.tube([P(.08 - k * .002, -.014, z), P(.082 - k * .002, .014, z - .006)], .002, T.dark, [90, 60, 50], 4); }      // 縫い合わせた跡
  L(.7, [[.018, 0], [.036, .012], [.043, .035], [.05, .062], [.05, .09], [.038, .117], [.02, .13], [0, .134]], T.skin, S); const F = (a, z, r, k) => B.lathe(P(k, a, z), [c, s, 0], [[r, 0], [r * .7, .007], [0, .01]], T.dark, BK, 9); F(-.019, .778, .0115, .044); F(.019, .778, .0115, .044); F(0, .738, .013, .04); F(0, .727, .011, .038);
  return B.Q;
}
