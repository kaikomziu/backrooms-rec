// ---------- Level 399（ネオン色の楽園）の地形 ----------
// ・西：ロザテインホテル（ロビー・紫の廊下・部屋）と、南の雲の海 / 東：ネオン ナタトリアム（プール） / 南：最後のアーケード
// ・ネオンは、(1) 壁の絵の光る線（emit）、(2) 自分で光る細い箱（n）、(3) 描画の強いにじみ（w.neonGlow）の 3 つでできている
// ・床はどこも磨かれていて、壁と光が映る（w.water）。映り方の強さは、区画ごとに js/game/level399.js が変える
const R399 = { MW: 66, MH: 44, D: 240 };
const C399 = { pink: [255, 60, 190], mag: [225, 50, 255], vio: [140, 70, 255], blue: [60, 130, 255], cyan: [50, 235, 255], red: [255, 40, 80], yel: [255, 215, 60], grn: [80, 255, 120], amb: [255, 160, 60], white: [255, 245, 255] };
let r399T = null;
function r399Tex() {
  if (r399T) return r399T; const a = makeFbm(12), z = k => (rnd() - .5) * k;
  // fn(x, y) は [r, g, b, 自分で光る強さ]
  const T = fn => { const e = new Uint8Array(TS * TS), t = makeTex((x, y) => { const c = fn(x, y), v = a(x, y) * 8 + z(6); e[y * TS + x] = c[3] || 0; return c[3] ? c : [c[0] + v, c[1] + v, c[2] + v]; }), m = withMip(t); m.near.emit = e; m.far.emit = e; return m; };
  const mix = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
  // 天井ぎわの間接照明と、足もとの細い線を持つ壁
  const cove = (base, top, foot, x, y) => { if (y < 5) return [...mix(top, C399.white, .45), 255]; if (foot && y > 120 && y < 124) return [...foot, 235]; const k = Math.max(0, 1 - (y - 5) / 62) ** 2, c = mix(base, top, k * .9); return [c[0], c[1], c[2], k * 190]; };
  // 縦長のくぼみに、橙の明かりが灯る（写真の廊下の左の壁）
  const niche = (x, y) => { const u = x % 42; if (u > 14 && u < 29 && y > 30 && y < 108) { if (u < 17 || u > 26 || y < 33 || y > 105) return [30, 10, 36]; const k = Math.max(0, 1 - Math.hypot((u - 21.5) / 7, (y - 42) / 52)); return [60 + 195 * k, 25 + 130 * k, 30 + 30 * k, 60 + 190 * k]; } return cove(x % 6 < 2 ? [70, 22, 104] : [86, 28, 124], C399.mag, C399.vio, x, y); };
  const door = (x, y, num, frame) => { if (x > 30 && x < 98 && y > 20) { if (x < 34 || x > 94 || y < 24) return [...frame, 220]; if (x > 82 && x < 87 && y > 70 && y < 88) return [230, 220, 240, 130]; if (num && x > 50 && x < 78 && y > 38 && y < 48) return [255, 120, 210, 200]; return [44, 14, 46]; } return cove([150, 40, 130], C399.pink, C399.mag, x, y); };
  const star = (x, y) => (x * 73 + y * 151 + (x * y) % 97) % 331 === 0;
  const walls = [
    T((x, y) => cove([188, 70, 140], C399.pink, C399.mag, x, y)),                                      // 0 ロビー
    T(niche),                                                                                          // 1 紫の廊下
    T((x, y) => y > 62 && y < 66 ? [...C399.vio, 235] : cove(x % 32 < 1 || y % 32 < 1 ? [10, 8, 26] : [22, 16, 48], C399.mag, C399.blue, x, y)),   // 2 プールの壁
    T((x, y) => { if (x % 42 < 3 || y < 12 || y > 116) return [26, 12, 46]; if (star(x, y)) return [255, 215, 255, 255]; const k = a(x * 2 % TS, y * 2 % TS); return [14 + k * 30, 6, 40 + k * 42, 45 + k * 40]; }),   // 3 星の窓
    T((x, y) => { const s = y > 24 && y < 28 ? C399.cyan : y > 34 && y < 37 ? C399.pink : y > 108 && y < 111 ? C399.yel : null; return s ? [...s, 240] : [16, 10, 24]; }),   // 4 アーケード
    T((x, y) => { if (x % 42 < 3 || y < 8 || y > 118 || y % 56 < 2) return [34, 24, 34]; if (y > 92) { const car = y > 98 && y < 110 && (x + 10) % 44 < 30; return car ? [30, 22, 36] : [72, 46, 58, 40]; } const k = y / 92; if (y > 66 && Math.abs((x % 31) - 15) < 9 - (y - 66) % 14 * .4) return [30, 26, 40]; const c = mix([70, 60, 130], [255, 150, 90], k * k); return [...c, 120 + 60 * k]; }),   // 5 夕暮れの駐車場
    T((x, y) => door(x, y, true, C399.pink)),                                                          // 6 客室の扉
    T((x, y) => x > 18 && x < 110 && y > 14 ? (x % 31 < 3 || x < 22 || x > 106 || y < 18 ? [120, 90, 140, 90] : [255, 250, 255, 255]) : cove([188, 70, 140], C399.pink, null, x, y)),   // 7 回転扉
    T((x, y) => x % 62 < 2 || y % 62 < 2 ? [...C399.grn, 255] : [2, 3, 3]),                             // 8 -1号室
    T((x, y) => cove([150, 110, 182], C399.mag, C399.pink, x, y)),                                      // 9 客室の壁
    T((x, y) => { if (x > 26 && x < 102 && y > 24 && y < 98) { if (x < 30 || x > 98 || y < 28 || y > 94) return [200, 170, 90, 110]; const u = x - 64, v = y - 62, wing = Math.abs(u) > 6 && Math.abs(u) < 32 && Math.abs(v + Math.abs(u) * .5 - 8) < 12 - Math.abs(u) * .25, body = Math.abs(u) < 7 - (v - 4) * .06 && v > -12 && v < 28, head = Math.hypot(u, v + 19) < 6; return wing || body || head ? [235, 226, 240, 120] : [52, 30, 84, 40]; } return cove([40, 130, 170], C399.cyan, C399.blue, x, y); }),   // 11 堕天使の絵
    T((x, y) => { const u = x % 64, m = u > 6 && u < 58 && y > 30 && y < 92; if (!m) return cove([150, 110, 182], C399.mag, null, x, y); const g = u % 9 < 1 || y % 11 < 1 || Math.abs(y - 60 - Math.sin(u * .3) * 12) < 1.2; return g ? [96, 76, 40] : [224, 200, 118, 70]; }),   // 11 地図
    T((x, y) => { if (y > 28 && y < 92) { const u = x % 12, v = (y - 28) % 16; if (u > 4 && u < 7 && v > 2 && v < 11) return [236, 214, 130, 120]; if (u > 2 && u < 10 && v > 11 && v < 14) return [255, 90, 200, 230]; return [70, 26, 56]; } return cove([188, 70, 140], C399.pink, C399.mag, x, y); })];   // 12 鍵の板
  const F = (fn) => T(fn);
  return r399T = { walls,
    floors: [F((x, y) => (x + y) % 32 < 2 || (x - y + 128) % 32 < 2 ? [236, 110, 190] : [180, 74, 150]),   // 0 ロビーの敷物
      F((x, y) => y < 12 || y > 116 ? [34, 8, 50] : [142, 56, 176]),                                     // 1 紫の廊下
      F((x, y) => x % 16 < 1 || y % 16 < 1 ? [30, 40, 110] : [44, 66, 150]),                            // 2 プールサイド
      F((x, y) => { const q = Math.abs(Math.sin(x * .098 + Math.sin(y * .147) * 1.6) * Math.sin(y * .098 + Math.sin(x * .196) * 1.3)); return x % 16 < 1 || y % 16 < 1 ? [60, 130, 230] : [40 + q * 50, 92 + q * 130, 200 + q * 55]; }),   // 3 水
      F((x, y) => { const q = a(x, y) * 30 + a(y, x) * 20; return [240 + q * .3, 166 + q, 214 + q * .6]; }),   // 4 雲
      F((x, y) => star(x, y) || star(y + 7, x) ? [[255, 60, 190], [60, 230, 255], [255, 215, 60]][(x + y) % 3] : [24, 14, 40]),   // 5 アーケードの敷物
      F((x, y) => y % 16 < 1 || (x + (y >> 4) * 40) % 80 < 1 ? [96, 60, 110] : [146, 100, 156]),          // 6 客室の床
      F((x, y) => x % 64 < 2 || y % 64 < 2 ? [50, 190, 80] : [2, 3, 3]),                                 // 7 -1号室の床
      F((x, y) => { const q = a(x, y) * 40; return [196 + q * .4, 112 + q, 184 + q * .5]; })],            // 8 はるか下の雲
    ceils: [F((x, y) => x % 64 < 2 || y % 64 < 2 ? [96, 50, 90] : [168, 94, 160]), F(() => [110, 40, 140]), F((x, y) => x % 64 < 2 || y % 64 < 2 ? [40, 20, 84] : [62, 28, 110]), F(() => [14, 8, 24]), F((x, y) => x % 64 < 2 || y % 64 < 2 ? [50, 200, 90] : [1, 2, 2])],
    white: makeTex(() => [255, 255, 255]), soft: makeTex((x, y) => { const v = 236 + a(x, y) * 14; return [v, v, v]; }), black: makeTex(() => [30, 24, 36]), check: makeTex((x, y) => (x >> 4) + (y >> 4) & 1 ? [60, 46, 70] : [200, 190, 214]) };
}

function buildLevel399(seed) {
  const T = r399Tex(), R = mulberry32(seed + 399), { MW, MH, D } = R399, K = l20Kit(), { boxes, sprites } = K, map = new Uint8Array(MW * MH).fill(D), parts = [], doors = {}, rr = (a, b) => a + R() * (b - a), C = C399;
  T.walls.forEach((t, i) => doors[D + i] = t);
  const w = createWorld({ name: 'level399', MW, MH, map, rand: R, LR: 3, eye: .5, fogK: .032, fog: [26, 8, 44], ambient: .5, lightRadius: 1, lightPower: 1, damp: 0, tex: { walls: [T.walls[0], T.walls[0], T.walls[0]], floor: T.floors[0], floors: T.floors, ceil: T.ceils, ceils: T.ceils, light: T.walls[7], deadLight: T.walls[7], doors }, panelFn: () => 0 });
  const pit = new Uint8Array(MW * MH), zone = new Uint8Array(MW * MH), sea = new Uint8Array(MW * MH);
  Object.assign(w, { ryokan: true, water: true, reflect: .25, neonGlow: true, boxes, sprites, parts, panes: [], beams: [], wraiths: [], solids: [], ceilMask: new Uint8Array(MW * MH).fill(1), sky: [150, 96, 190], skyLow: [255, 176, 214], boxMin: 1.2, zone, sea });
  // ---- 部屋を彫る。z：区画（0 ホテル / 1 プール / 2 アーケード）、L：明るさ ----
  const L = new Float32Array(MW * MH).fill(.6);
  const fill = (x0, y0, x1, y1, f, c, v, z = 0) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * MW + x; map[i] = 0; w.floorVar[i] = f; w.ceilVar[i] = c; L[i] = v; zone[i] = z; } };
  const face = (x, y, k) => { map[y * MW + x] = D + k; };
  const edge = (x0, y0, x1, y1, k) => { for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) if (map[y * MW + x] === D) face(x, y, k); };
  // ロビー
  fill(2, 12, 16, 25, 0, 0, .86); edge(2, 12, 16, 25, 0);
  // 紫の廊下
  fill(18, 18, 43, 19, 1, 1, .74); fill(17, 18, 17, 19, 1, 1, .8); edge(17, 18, 43, 19, 1);
  for (const x of [20, 23, 29, 32, 38, 41]) face(x, 20, 6); for (const x of [19, 25, 31, 37]) face(x, 17, 6);
  // 客室（廊下の北側）。戸口 → 部屋
  const room = (x0, wk, f, c, v) => { fill(x0, 11, x0 + 4, 15, f, c, v); edge(x0, 11, x0 + 4, 15, wk); fill(x0 + 2, 16, x0 + 2, 17, f, c, v); };
  room(20, 9, 6, 1, .66); room(26, 8, 7, 4, .12); room(32, 9, 3, 1, .8); room(38, 9, 6, 1, .72);
  for (let y = 12; y <= 14; y++) for (let x = 33; x <= 35; x++) w.floorVar[y * MW + x] = 3;
  for (let x = 32; x <= 36; x++) if (x !== 34) face(x, 16, 10);
  for (let y = 11; y <= 15; y++) { face(37, y, 9); } for (let x = 38; x <= 42; x++) face(x, 10, 11);
  face(1, 18, 7); face(1, 19, 7); face(17, 14, 12); face(17, 15, 12); face(17, 16, 12);
  // 雲の海（空の下）
  fill(9, 26, 10, 27, 0, 0, .8); edge(9, 26, 10, 27, 0);
  for (let y = 28; y <= 42; y++) for (let x = 1; x <= 18; x++) { const i = y * MW + x, isle = Math.hypot((x - 9.5) / 4.6, (y - 31) / 3.6) < 1 || Math.hypot((x - 4) / 3, (y - 37.5) / 2.8) < 1 || Math.hypot((x - 14) / 3.4, (y - 39) / 2.6) < 1 || (y > 33 && y < 36 && x > 5 && x < 8) || (y > 33 && y < 38 && x > 12 && x < 15); map[i] = 0; w.ceilMask[i] = 0; L[i] = .92; w.floorVar[i] = isle ? 4 : 8; if (!isle) sea[i] = 1; }
  for (let x = 0; x <= 19; x++) { if (x !== 9 && x !== 10) face(x, 27, 0); }
  // ネオン ナタトリアム
  fill(45, 4, 63, 26, 2, 2, .62, 1); edge(45, 4, 63, 26, 2);
  for (let y = 7; y <= 22; y++) for (let x = 48; x <= 60; x++) { w.floorVar[y * MW + x] = 3; L[y * MW + x] = .95; }
  for (let y = 7; y <= 24; y++) if (y % 4) face(64, y, 3); for (let x = 47; x <= 62; x++) if (x % 4) face(x, 3, 3);
  fill(44, 18, 44, 19, 1, 1, .7, 1);
  // 最後のアーケード
  fill(23, 23, 43, 40, 5, 3, .5, 2); edge(23, 23, 43, 40, 4);
  fill(30, 20, 31, 22, 5, 3, .6, 2); edge(30, 21, 31, 22, 4);
  for (let x = 25; x <= 41; x++) face(x, 41, 5);

  // ================= 光 =================
  { const LW = w.LW, LH = w.LH, LR = w.LR; for (let j = 0; j < LH; j++) for (let i = 0; i < LW; i++) { const x = (i + .5) / LR, y = (j + .5) / LR, k = (y | 0) * MW + (x | 0); w.lmap[j * LW + i] = w.fmap[j * LW + i] = L[k] * (.9 + .12 * Math.cos(x * 2.1) * Math.cos(y * 2.1)); } }
  // ================= ネオン（自分で光る細い箱） =================
  const n = (x0, y0, x1, y1, z0, z1, col, far = 30) => K.BOX(x0, y0, x1, y1, z0, z1, { col, emit: 1.3, far });
  const BOX = (x0, y0, x1, y1, z0, z1, o) => K.BOX(x0, y0, x1, y1, z0, z1, { far: 26, ...o }), solid = (x0, y0, x1, y1, z0, z1, o) => BOX(x0, y0, x1, y1, z0, z1, { solid: true, ...o });
  const use = (x, y, id, m) => K.use(x, y, id, m);
  // 天井の光る板（ロビー）：桃色と水色
  for (let x = 3.6; x < 16; x += 3) for (let y = 13.6; y < 25; y += 3) { const c = R() < .5 ? C.cyan : R() < .5 ? C.white : C.pink; n(x - .4, y - .4, x + .4, y + .4, .985, .99, c); }
  // ロビーの柱（天井の手前で切れていて、ポスターが貼ってある）
  for (const [x, y] of [[6, 16], [6, 22], [12, 16], [12, 22]]) { solid(x - .2, y - .2, x + .2, y + .2, 0, .9, { col: [190, 120, 110] }); n(x - .22, y - .22, x + .22, y + .22, .9, .915, C.pink); BOX(x - .12, y + .2, x + .12, y + .212, .35, .66, { col: [60, 20, 70], emit: 1 }); n(x - .09, y + .213, x + .09, y + .216, .56, .6, C.cyan); n(x - .09, y + .213, x + .09, y + .216, .42, .44, C.yel); use(x, y + .45, 'r399', { o: 'poster' }); }
  // 受付
  solid(13, 14, 13.5, 17.4, 0, .34, { col: [120, 50, 110] }); BOX(12.94, 13.95, 13.56, 17.45, .34, .365, { col: [240, 220, 240] }); n(12.93, 14, 12.945, 17.4, .06, .075, C.cyan); n(12.93, 14, 12.945, 17.4, .3, .31, C.pink); use(12.6, 15.7, 'r399', { o: 'keys' });
  // ソファと低い机
  const sofa = (x, y, c, d = 1) => { solid(x - .6, y - .25, x + .6, y + .25, 0, .16, { col: c }); BOX(x - .6, y + d * .17, x + .6, y + d * .28, .16, .36, { col: c }); for (const s of [-.62, .5]) BOX(x + s, y - .25, x + s + .12, y + .25, .16, .25, { col: c }); n(x - .58, y - d * .262, x + .58, y - d * .256, .008, .02, C.mag); };
  sofa(5, 13.4, [190, 70, 150], -1); sofa(9, 13.4, [110, 60, 190], -1); sofa(4.6, 24.2, [110, 60, 190]); sofa(14, 24.2, [190, 70, 150]);
  for (const [x, y] of [[7, 14.6], [4.6, 23]]) { BOX(x - .25, y - .18, x + .25, y + .18, .14, .16, { col: [230, 210, 240] }); BOX(x - .03, y - .03, x + .03, y + .03, 0, .14, { tex: T.black }); }
  // 回転扉・出口の案内
  use(2.3, 19, 'r399', { o: 'revolve' }); n(2.001, 17.9, 2.02, 17.96, 0, .9, C.white); n(2.001, 20.04, 2.02, 20.1, 0, .9, C.white); n(2.001, 17.9, 2.02, 20.1, .9, .93, C.white);
  // 自動販売機
  const vend = (x, y, dark) => { solid(x - .25, y - .18, x + .25, y + .18, 0, .7, dark ? { tex: T.black } : { col: [160, 60, 150] }); for (const s of [1, -1]) { n(x - .19, y + s * .181, x + .1, y + s * .186, .26, .62, dark ? [44, 20, 80] : C.blue); for (let k = 0; k < 3; k++) n(x - .16, y + s * .187, x + .07, y + s * .189, .32 + k * .1, .345 + k * .1, [C.cyan, C.pink, C.yel][k]); } n(x - .252, y - .182, x + .252, y + .182, .7, .715, C.mag); use(x, y + .45, 'r399', { o: 'vend' }); };
  vend(3, 12.5, false); vend(27, 18.3, false); vend(35.4, 18.3, false);
  // 廊下：天井ぎわの間接照明・丸い照明・床の黒い帯は絵の中
  for (let x = 18; x < 44; x += 2) { n(x, 18.001, x + 2, 18.04, .93, .945, C.mag); n(x, 19.96, x + 2, 19.999, .93, .945, C.pink); }
  for (let x = 19.5; x < 44; x += 3) { n(x - .2, 18.8, x + .2, 19.2, .985, .99, [255, 190, 255]); n(x - .28, 18.72, x + .28, 19.28, .992, .996, C.mag); }
  // 客室 1：ベッドの下と上が、紫に光る（写真の部屋）
  { const x0 = 20.3, y0 = 11.2, x1 = 22.9, y1 = 13; solid(x0, y0, x1, y1, .05, .16, { tex: T.check }); BOX(x0 - .03, y0 - .03, x1 + .03, y1 + .03, .16, .23, { tex: T.soft, col: [236, 214, 244] }); BOX(x0 + .1, y0 + .15, x0 + .6, y1 - .15, .23, .28, { tex: T.soft }); n(x0 - .02, y1, x1, y1 + .012, .02, .045, C.mag); n(x1, y0, x1 + .012, y1, .02, .045, C.mag);
    for (const [x, y] of [[x0, y1], [x1, y1]]) BOX(x - .04, y - .02, x + .04, y + .06, 0, .9, { col: [228, 210, 240] }); BOX(x0, y1 - .02, x1, y1 + .06, .8, .9, { col: [228, 210, 240] }); n(x0 + .1, y1 + .061, x1 - .1, y1 + .07, .82, .85, C.mag); n(x0 + .2, y0 + .01, x1 - .2, y0 + .03, .84, .86, C.pink); use(21.6, 13.3, 'r399', { o: 'bed' }); }
  solid(24.3, 11.2, 24.8, 11.7, 0, .3, { col: [120, 80, 150] }); n(24.45, 11.35, 24.65, 11.55, .3, .42, [255, 210, 250]); use(24.55, 12, 'r399', { o: 'snack' });
  // 客室 2（-1号室）：すべての物の輪郭が、緑に光る
  const wire = (x0, y0, x1, y1, z0, z1) => { BOX(x0, y0, x1, y1, z0, z1, { col: [3, 4, 4] }); const t = .012; for (const z of [z0, z1 - t]) { n(x0 - t, y0 - t, x1 + t, y0, z, z + t, C.grn); n(x0 - t, y1, x1 + t, y1 + t, z, z + t, C.grn); n(x0 - t, y0, x0, y1, z, z + t, C.grn); n(x1, y0, x1 + t, y1, z, z + t, C.grn); } for (const [x, y] of [[x0 - t, y0 - t], [x1, y0 - t], [x0 - t, y1], [x1, y1]]) n(x, y, x + t, y + t, z0, z1, C.grn); };
  wire(26.3, 11.3, 28.2, 12.4, 0, .18); wire(29.7, 11.3, 30.6, 11.9, 0, .34); wire(29.9, 13.4, 30.3, 13.8, 0, .2); wire(26.3, 14, 26.7, 14.4, 0, .5); use(28.5, 13, 'r399', { o: 'minus' });
  // 客室 3（699号室）：温かいプール
  for (let x = 33; x < 36; x += 1) { n(x, 12, x + 1, 12.02, .005, .02, C.cyan); n(x, 14.98, x + 1, 15, .005, .02, C.cyan); } for (let y = 12; y < 15; y++) { n(33, y, 33.02, y + 1, .005, .02, C.cyan); n(35.98, y, 36, y + 1, .005, .02, C.cyan); } use(34.5, 11.4, 'r399', { o: 'angel' });
  // 客室 4（399999号室）：Frontrooms の地図
  solid(39, 12.6, 41, 13.6, .18, .21, { col: [200, 170, 220] }); for (const [x, y] of [[39.1, 12.7], [40.9, 12.7], [39.1, 13.5], [40.9, 13.5]]) BOX(x - .03, y - .03, x + .03, y + .03, 0, .18, { tex: T.black }); BOX(39.3, 12.8, 40.1, 13.4, .21, .213, { col: [236, 214, 140], emit: .9 }); use(40, 11.5, 'r399', { o: 'maps' });
  // 雲の木と、りんご
  const tree = (x, y) => { solid(x - .06, y - .06, x + .06, y + .06, 0, .55, { col: [150, 80, 130] }); for (let k = 0; k < 4; k++) { const r = .46 - k * .1, z = .5 + k * .13; BOX(x - r, y - r * .8, x + r, y + r * .8, z, z + .15, { tex: T.soft, col: [[255, 150, 210], [255, 170, 222], [255, 195, 235], [255, 220, 244]][k] }); } for (let k = 0; k < 4; k++) n(x + rr(-.4, .3), y + rr(-.34, .28), x + rr(.34, .42), y + .34, .55 + R() * .1, .62 + R() * .06, C.red); use(x, y, 'r399', { o: 'apple' }); };
  tree(7, 30); tree(12.6, 32.4); tree(3.4, 37.6); tree(14.8, 39.4);
  // ---- プール ----
  for (let x = 48; x < 61; x += 1) { n(x, 6.9, x + 1, 7, .004, .03, C.cyan); n(x, 23, x + 1, 23.1, .004, .03, C.cyan); } for (let y = 7; y < 23; y += 1) { n(47.9, y, 48, y + 1, .004, .03, C.cyan); n(61, y, 61.1, y + 1, .004, .03, C.cyan); }
  for (let x = 45; x < 64; x += 2) { const e = Math.min(64, x + 2); n(x, 4.001, e, 4.06, .9, .93, C.mag); n(x, 26.94, e, 26.999, .9, .93, C.mag); n(x, 5.6, e, 5.66, .975, .99, C.vio); n(x, 24.4, e, 24.46, .975, .99, C.vio); }
  for (let y = 4; y < 27; y += 2) { n(45.001, y, 45.06, y + 2, .9, .93, C.blue); n(63.94, y, 63.999, y + 2, .9, .93, C.blue); n(46.6, y, 46.66, y + 2, .975, .99, C.vio); n(62.4, y, 62.46, y + 2, .975, .99, C.vio); }
  for (const x of [51.5, 57.5]) for (const y of [10.5, 19]) { n(x - 1.6, y - 1.6, x + 1.6, y - 1.5, .985, .992, C.mag); n(x - 1.6, y + 1.5, x + 1.6, y + 1.6, .985, .992, C.mag); n(x - 1.6, y - 1.5, x - 1.5, y + 1.5, .985, .992, C.mag); n(x + 1.5, y - 1.5, x + 1.6, y + 1.5, .985, .992, C.mag); n(x - .5, y - .5, x + .5, y + .5, .988, .993, C.cyan); }
  const lounger = (x, y) => { solid(x - .5, y - .2, x + .5, y + .2, .08, .13, { tex: T.black }); BOX(x + .3, y - .2, x + .52, y + .2, .13, .34, { tex: T.black }); n(x - .5, y - .21, x + .5, y - .2, .115, .13, C.mag); n(x - .5, y + .2, x + .5, y + .21, .115, .13, C.mag); use(x, y, 'r399', { o: 'lounge' }); };
  for (const y of [9, 12, 15]) lounger(62.4, y); for (const x of [50, 53, 56]) lounger(x, 25.2);
  vend(46, 6, true); vend(46.8, 6, true); vend(46, 24.6, true);
  // シャワー（北東の小部屋）
  solid(61.6, 4, 61.7, 6.2, 0, 1, { col: [30, 22, 60] }); n(61.59, 6.2, 61.71, 6.22, 0, .9, C.cyan); BOX(62.6, 4.1, 63, 4.5, .9, .94, { tex: T.black }); n(62.62, 4.12, 62.98, 4.48, .89, .9, C.cyan); use(62.8, 4.6, 'r399', { o: 'shower' });
  // 青緑に輝く水（→ Level 37）
  { const x = 46.6, y = 21; solid(x - .55, y - .55, x + .55, y + .55, 0, .07, { tex: T.black }); n(x - .45, y - .45, x + .45, y + .45, .07, .078, [60, 255, 210]); n(x - .56, y - .56, x + .56, y - .55, .05, .07, C.cyan); n(x - .56, y + .55, x + .56, y + .56, .05, .07, C.cyan); if (l20Has('Level 37')) use(x, y, 'r399', { o: 'teal' }); }
  // ---- 最後のアーケード ----
  // 天井を流れる、波打つネオンの帯（写真の天井）。高さは変えず、横にうねらせる
  const U1 = [0, 0, 1, 0, 1, 1, 0, 1], EM = [1.3, 1.3, 1.3], W2 = { near: T.white, far: T.white };
  for (const [y0, amp, ph, col, z] of [[25, .55, 0, C.pink, .93], [25.35, .55, 0, C.red, .95], [28.5, .9, 2, C.cyan, .9], [28.82, .9, 2, C.cyan, .93], [33, .7, 4, C.yel, .96], [36.4, .8, 1, C.mag, .92], [36.75, .8, 1, C.vio, .94]]) for (let x0 = 23; x0 < 44; x0 += 3) {
    const B = l2Kit(w, [], () => 1), at = (x, dy, dz) => [x, y0 + Math.sin(x * .55 + ph) * amp + dy, z + dz], c = col.map(v => v * .8);
    for (let x = x0; x < Math.min(44, x0 + 3) - .01; x += .25) { const b = Math.min(44, x + .25); B.quad([at(x, 0, 0), at(b, 0, 0), at(b, .09, 0), at(x, .09, 0)], U1, [0, 0, -1], W2, c, null, EM); for (const [d, k] of [[0, -1], [.09, 1]]) B.quad([at(x, d, .025), at(b, d, .025), at(b, d, 0), at(x, d, 0)], U1, [0, k, 0], W2, c, null, EM); }
    for (const q of B.Q) q.two = true; parts.push({ x: x0 + 1.5, y: y0, r: 2.6, far: 34, q: B.Q });
  }
  // ゲーム機の列
  const cab = (x, y, s, col, old) => { solid(x - .2, y - .2, x + .2, y + .2, 0, .56, { col: old ? [108, 62, 34] : [52, 30, 82] }); BOX(x - .2, y - .2, x + .2, y + .2, .56, .66, { col: old ? [90, 50, 30] : [70, 36, 110] }); n(x - .13, y + s * .201, x + .13, y + s * .206, .3, .5, old ? [120, 90, 50] : col); n(x - .18, y + s * .202, x + .18, y + s * .208, .585, .645, old ? [96, 60, 36] : C.yel); if (!old) { n(x - .205, y + s * .19, x - .195, y + s * .21, 0, .66, col); n(x + .195, y + s * .19, x + .205, y + s * .21, 0, .66, col); } if (!old) n(x - .15, y - s * .203 - .003, x + .15, y - s * .203 + .003, .42, .445, col); use(x, y + s * .42, 'r399', { o: old ? 'rusty' : 'game' }); };
  const pal = [C.cyan, C.pink, C.grn, C.vio, C.red, C.blue];
  for (let k = 0; k < 9; k++) { const x = 25 + k * .9; cab(x, 27, 1, pal[k % 6]); cab(x, 30.4, -1, pal[(k + 2) % 6]); cab(x + 9, 27, 1, pal[(k + 4) % 6]); if (k < 7) cab(x + 9, 30.4, -1, pal[(k + 1) % 6]); }
  cab(42.4, 23.6, 1, C.pink, true);
  // フードコートの机
  for (const [x, y] of [[26, 34], [28.6, 35.4], [26.4, 37]]) { solid(x - .22, y - .22, x + .22, y + .22, .2, .22, { col: [220, 200, 240] }); BOX(x - .03, y - .03, x + .03, y + .03, 0, .2, { tex: T.black }); for (const s of [-.5, .5]) { BOX(x + s - .1, y - .1, x + s + .1, y + .1, .1, .13, { col: s < 0 ? C.pink : C.cyan }); BOX(x + s - .02, y - .02, x + s + .02, y + .02, 0, .1, { tex: T.black }); } }
  // 出口の前の、並ぶためのロープ（南の窓の前）
  for (const y of [38.2, 39.3]) for (let x = 31; x <= 38; x += 1.4) { BOX(x - .02, y - .02, x + .02, y + .02, 0, .3, { col: [190, 180, 200] }); if (x < 37.5) BOX(x, y - .008, x + 1.4, y + .008, .26, .285, { col: [30, 16, 26] }); }
  // 窓の向こうに、沈む夕日（ひとつだけ）
  [[.14, .7], [.34, .66], [.46, .61], [.5, .56]].forEach(([a, z], i) => n(34 - a, 40.985, 34 + a, 40.995, z - (i ? 0 : .08), i < 3 ? z + .05 : z + .02, [255, 214 + i * 6, 130 + i * 18], 40));
  // 切符売り場の丸い柱
  solid(40.6, 35, 42.6, 37, 0, .7, { col: [70, 26, 36] }); for (const [z, c] of [[.72, C.red], [.82, C.vio]]) { n(40.5, 34.9, 42.7, 34.93, z, z + .03, c); n(40.5, 37.07, 42.7, 37.1, z, z + .03, c); n(40.5, 34.9, 40.53, 37.1, z, z + .03, c); n(42.67, 34.9, 42.7, 37.1, z, z + .03, c); }
  w.spawn = { x: 4, y: 19.2, a: 0 }; w.spawnPool = { x: 46, y: 18.6, a: 0 }; w.spawnArcade = { x: 30.9, y: 24, a: Math.PI / 2 };
  return w;
}
