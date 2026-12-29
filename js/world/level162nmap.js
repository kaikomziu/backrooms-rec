// ---------- Level 162η（ネオンパラダイス）の地形 ----------
// ・32×32 マスの 1 区画を 3×3 に並べ、歩くと 1 区画ぶん送り返す（js/game/level162n.js）。どこまで行っても続く
// ・区画の中身：通路（0・15・16 の筋）／ 北西と南東はカラオケルーム ／ 北東は物置・空き部屋・番号の扉の部屋 ／ 南西は大広間・階段・トイレ
// ・床は黒く光っていて、壁と照明が映る。ネオンのにじみは w.neonGlow
const R162 = { P: 32, MW: 96, MH: 96, D: 240 };
const C162 = { red: [255, 36, 52], pink: [255, 60, 170], blue: [50, 90, 255], cyan: [60, 220, 255], vio: [150, 60, 255], yel: [255, 210, 60], grn: [70, 255, 130], white: [255, 240, 235] };
// 番号の扉：to 行き先（作ってあるものだけ置く）
const R162_NUM = [['Level 1', '1'], ['Level 4', '4'], ['Level 11', '11'], ['Level 37', '37'], ['Level 399', '399']];
let r162T = null;
function r162Tex() {
  if (r162T) return r162T; const a = makeFbm(14), z = k => (rnd() - .5) * k;
  const T = fn => { const e = new Uint8Array(TS * TS), t = makeTex((x, y) => { const c = fn(x, y), v = a(x, y) * 6 + z(5); e[y * TS + x] = c[3] || 0; return c[3] ? c : [c[0] + v, c[1] + v, c[2] + v]; }), m = withMip(t); m.near.emit = e; m.far.emit = e; return m; };
  const mix = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
  const cove = (base, top, x, y) => { if (y < 4) return [...mix(top, C162.white, .4), 255]; const k = Math.max(0, 1 - (y - 4) / 58) ** 2, c = mix(base, top, k * .85); return [c[0], c[1], c[2], k * 180]; };
  // 字や絵は canvas に描いて取り込む。明るい色の画素は光る
  const draw = (base, f) => { const cv = document.createElement('canvas'); cv.width = cv.height = TS; const g = cv.getContext('2d'); g.translate(TS, 0); g.scale(-1, 1); f(g); const p = g.getImageData(0, 0, TS, TS).data; return T((x, y) => { const i = (y * TS + x) * 4, al = p[i + 3] / 255, b = base(x, y); if (al < .4) return b; const c = [p[i], p[i + 1], p[i + 2]]; return [...c, Math.max(...c) > 180 ? 225 : 40]; }); };
  const wallC = (x, y) => y > 92 ? cove([52, 10, 20], C162.red, x, 40) : cove([30, 8, 22], C162.red, x, y);
  const word = (s, col, font, rot = -.08, yy = 66) => g => { g.translate(64, yy); g.rotate(rot); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = '#2a0614'; g.strokeText(s, 0, 0); g.fillStyle = col; g.fillText(s, 0, 0); };
  const note = (g, x, y, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 7, 5, -.4, 0, 7); g.fill(); g.fillRect(x + 4, y - 24, 3, 24); g.fillRect(x + 4, y - 24, 12, 4); };
  const door = (x, y, frame, inner, lab, lc) => draw((u, v) => u > 30 && u < 98 && v > 18 ? (u < 34 || u > 94 || v < 22 ? [...frame, 230] : inner(u, v)) : cove([30, 8, 22], C162.red, u, v), g => { if (!lab) return; g.fillStyle = lc; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold ${lab.length > 3 ? 17 : 24}px sans-serif`; g.fillText(lab, 64, 46); });
  const check = (u, v) => (u >> 3) + (v >> 3) & 1 ? [22, 60, 190, 90] : [8, 16, 56];
  const walls = [
    T((x, y) => cove([34, 8, 24], C162.red, x, y)),                                                   // 0 通路
    T((x, y) => y > 70 && y < 74 ? [...C162.pink, 230] : cove((x >> 2) + (y >> 2) & 1 ? [16, 10, 18] : [26, 14, 26], C162.red, x, y)),   // 1 カラオケ
    draw(wallC, word('ネオン', '#ff4fc3', 'bold italic 38px sans-serif')),                             // 2 落書き
    draw(wallC, g => { word('PARADISE', '#40e8ff', 'bold 24px monospace', .1, 58)(g); note(g, 36, 96, '#ffe14a'); note(g, 84, 88, '#ff5a5a'); }),   // 3
    draw(wallC, word('歌え!!', '#ffe14a', '900 42px serif', -.16)),                                   // 4
    T((x, y) => x % 32 < 1 || y % 32 < 1 ? [70, 50, 66] : cove([120, 104, 116], C162.pink, x, y)),     // 5 ふつうの部屋
    T((x, y) => x > 18 && x < 110 && y > 30 && y < 96 ? (x < 22 || x > 106 || y < 34 || y > 92 ? [210, 170, 80, 120] : [40 + 200 * Math.max(0, 1 - Math.hypot(x - 46, y - 56) / 30), 30 + 90 * Math.max(0, 1 - Math.hypot(x - 84, y - 70) / 34), 90, 80]) : cove([26, 14, 26], C162.red, x, y)),   // 6 絵画
    door(0, 0, C162.blue, check, '', ''),                                                             // 7 青い市松の戸（カラオケの戸口わき）
    door(0, 0, C162.grn, () => [40, 12, 30], 'EXIT', '#5aff8a'),                                       // 8
    door(0, 0, C162.cyan, () => [14, 40, 70], '銭湯', '#8af0ff'),                                      // 9
    T((x, y) => (x % 21 < 1 || y % 21 < 1) ? [70, 80, 110] : cove([150, 170, 200], C162.blue, x, y)),  // 10 トイレ
    ...R162_NUM.map(([, n]) => door(0, 0, C162.pink, () => [30, 10, 34], n, '#ffd0ff'))];              // 11〜
  return r162T = { walls,
    floors: [T((x, y) => x % 32 < 1 || y % 32 < 1 ? [70, 22, 40] : [22, 10, 20]),                      // 0 通路
      T((x, y) => (x * 37 + y * 91 + x * y) % 211 < 2 ? [210, 70, 130] : [20, 10, 16]),                 // 1 カラオケの敷物
      T((x, y) => x % 64 < 1 || (x + (y >> 4) * 40) % 80 < 1 || y % 16 < 1 ? [50, 30, 36] : [96, 62, 66]),   // 2 部屋の板
      T((x, y) => (x >> 5) + (y >> 5) & 1 ? [150, 40, 90] : [24, 14, 30]),                             // 3 大広間の市松
      T((x, y) => x % 16 < 1 || y % 16 < 1 ? [110, 126, 160] : [180, 200, 226])],                      // 4 トイレ
    ceils: [T(() => [60, 8, 14]), T((x, y) => x % 64 < 3 ? [30, 4, 8] : [110, 10, 20]), T(() => [52, 34, 44]), T(() => [20, 8, 24])],
    white: makeTex(() => [255, 255, 255]), black: makeTex(() => [26, 14, 24]), soft: makeTex((x, y) => { const v = 232 + a(x, y) * 16 - (x % 32 < 2 ? 40 : 0); return [v, v, v]; }), check: makeTex((x, y) => (x >> 4) + (y >> 4) & 1 ? [40, 90, 240] : [14, 28, 90]) };
}

function buildLevel162n(seed) {
  const T = r162Tex(), R = mulberry32(seed + 162), { P, MW, MH, D } = R162, K = l20Kit(), { boxes, sprites } = K, map = new Uint8Array(MW * MH).fill(D), parts = [], doors = {};
  T.walls.forEach((t, i) => doors[D + i] = t);
  const w = createWorld({ name: 'level162n', MW, MH, map, rand: R, LR: 3, eye: .5, fogK: .05, fog: [26, 4, 14], ambient: .6, lightRadius: 1, lightPower: 1, damp: 0, tex: { walls: [T.walls[0], T.walls[0], T.walls[0]], floor: T.floors[0], floors: T.floors, ceil: T.ceils, ceils: T.ceils, light: T.walls[0], deadLight: T.walls[0], doors }, panelFn: () => 0 });
  Object.assign(w, { ryokan: true, water: true, reflect: .26, neonGlow: true, boxes, sprites, parts, panes: [], beams: [], wraiths: [], solids: [], ceilMask: new Uint8Array(MW * MH).fill(1), boxMin: 1.2, zone: new Uint8Array(MW * MH) });
  const L = new Float32Array(MW * MH).fill(.6);
  // 1 区画ぶんを、9 回くり返して作る（乱数は区画ごとに同じ順で引くので、どの区画も同じ中身になる）
  for (let by = 0; by < 3; by++) for (let bx = 0; bx < 3; bx++) {
    const ox = bx * P, oy = by * P, Q = mulberry32(seed + 1620), qq = (a, b) => a + Q() * (b - a), has = l20Has;
    const set = (x, y, k) => { map[(y + oy) * MW + x + ox] = D + k; };
    const fill = (x0, y0, x1, y1, f, c, v, z) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = (y + oy) * MW + x + ox; map[i] = 0; w.floorVar[i] = f; w.ceilVar[i] = c; L[i] = v; w.zone[i] = z; } };
    const BOX = (x0, y0, x1, y1, z0, z1, o) => K.BOX(x0 + ox, y0 + oy, x1 + ox, y1 + oy, z0, z1, { far: 20, ...o }), solid = (x0, y0, x1, y1, z0, z1, o) => BOX(x0, y0, x1, y1, z0, z1, { solid: true, ...o });
    const n = (x0, y0, x1, y1, z0, z1, col) => BOX(x0, y0, x1, y1, z0, z1, { col, emit: 1.3, far: 24 }), use = (x, y, o, m) => K.use(x + ox, y + oy, 'r162', { o, ...m });
    // ---- 通路（区画のふちと真ん中） ----
    fill(0, 0, P - 1, 0, 0, 0, .7, 0); fill(0, 15, P - 1, 16, 0, 0, .72, 0); fill(0, 0, 0, P - 1, 0, 0, .7, 0); fill(15, 0, 16, P - 1, 0, 0, .72, 0);
    // 通路の壁の落書き
    for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) { const r = Q(); if (map[(y + oy) * MW + x + ox] === D && (x === 14 || x === 17 || y === 14 || y === 17 || x === 1 || x === 31 || y === 1 || y === 31) && r < .16) set(x, y, 2 + (r * 1000 | 0) % 3); }
    for (let x = 2; x < P; x += 3) { n(x - .2, 15.9, x + .2, 16.1, .985, .99, C162.red); n(x - .2, .4, x + .2, .6, .985, .99, C162.pink); }
    for (let y = 3; y < P; y += 3) { n(15.9, y - .2, 16.1, y + .2, .985, .99, C162.red); n(.4, y - .2, .6, y + .2, .985, .99, C162.pink); }
    for (let x = 0; x < P; x += 4) { n(x, 15.001, Math.min(P, x + 4), 15.03, .9, .915, C162.pink); n(x, 16.97, Math.min(P, x + 4), 16.999, .9, .915, C162.blue); }
    // ---- カラオケルーム ----
    const karaoke = (x0, y0, x1, y1, doorX, doorY, tone) => {
      fill(x0, y0, x1, y1, 1, 1, .82, 1); for (let x = x0 - 1; x <= x1 + 1; x++) for (const y of [y0 - 1, y1 + 1]) if (map[(y + oy) * MW + x + ox] === D) set(x, y, 1); for (let y = y0 - 1; y <= y1 + 1; y++) for (const x of [x0 - 1, x1 + 1]) if (map[(y + oy) * MW + x + ox] === D) set(x, y, 1);
      set(doorX - 1, doorY, 7); set(x0 + 1, y0 - 1, 6); set(x1 - 1, y1 + 1, 6); fill(doorX, doorY, doorX, doorY, 1, 1, .6, 1);   // 戸口は、絵のあとに開ける
      // 天井の赤い段と、レールの照明
      BOX(x0, y0, x1 + 1, y0 + .7, .9, 1, { col: [150, 14, 24], emit: .75 }); n(x0, y0 + .7, x1 + 1, y0 + .73, .9, .915, tone); n(x0, y1 + .97, x1 + 1, y1 + 1, .9, .915, tone); n(x0, y0, x0 + .03, y1 + 1, .9, .915, C162.blue);
      for (let x = x0 + 1; x < x1 + 1; x += 1.3) { BOX(x - .02, y0 + 1.5, x + .02, y0 + 1.54, .9, 1, { tex: T.black }); BOX(x - .06, y0 + 1.46, x + .06, y0 + 1.58, .84, .9, { col: [90, 60, 40] }); n(x - .04, y0 + 1.48, x + .04, y0 + 1.56, .83, .84, C162.white); }
      BOX(x0 + 1, y0 + 1.5, x1, y0 + 1.53, .97, .99, { tex: T.black });
      const mx = (x0 + x1 + 1) / 2, my = (y0 + y1 + 1) / 2;
      // ソファ（白）と、赤い腰かけ
      const sofa = (a, b, c, d, bx0, by0, bx1, by1) => { solid(a, b, c, d, 0, .16, { tex: T.soft, col: [236, 214, 206] }); BOX(bx0, by0, bx1, by1, .16, .36, { tex: T.soft, col: [236, 214, 206] }); };
      sofa(x0 + .05, y0 + .9, x0 + .65, y1 - .2, x0 + .05, y0 + .9, x0 + .22, y1 - .2); { const south = doorY > y1, a = x0 + (south ? 3.1 : 1.2), b = south ? x1 + .95 : x1 - .6; sofa(a, y1 + .35, b, y1 + .95, a, y1 + .78, b, y1 + .95); }   // 戸口が南なら、ソファーは横へよける
      for (const s of [-.45, .35]) solid(mx + 1.3, my + s, mx + 1.65, my + s + .35, 0, .14, { tex: T.soft, col: [220, 40, 50] });
      // テーブル・デンモク・マイク
      solid(mx - .7, my - .3, mx + .7, my + .3, .2, .225, { col: [70, 30, 24] }); BOX(mx - .05, my - .05, mx + .05, my + .05, 0, .2, { tex: T.black });
      BOX(mx - .45, my - .12, mx - .15, my + .12, .225, .245, { tex: T.black }); n(mx - .43, my - .1, mx - .17, my + .1, .245, .247, C162.cyan);
      for (const s of [.2, .38]) { BOX(mx + s - .015, my - .1, mx + s + .015, my + .06, .225, .25, { col: [180, 180, 190] }); BOX(mx + s - .028, my + .06, mx + s + .028, my + .12, .225, .275, { tex: T.black }); }
      use(mx - .3, my, 'denmoku', { room: [mx + ox, my + oy] });
      // テレビ（戸口が北の部屋では、戸口をよけて左へ）
      const tx = doorY < y0 ? x0 + 1.05 : mx;
      BOX(tx - .8, y0, tx + .8, y0 + .05, .34, .82, { tex: T.black }); n(tx - .72, y0 + .051, tx + .72, y0 + .056, .38, .78, [24, 30, 110]); n(tx - .5, y0 + .057, tx + .5, y0 + .06, .56, .6, C162.yel); n(tx - .35, y0 + .057, tx + .35, y0 + .06, .47, .5, C162.white);
      // ミラーボール（歌うと光が回る）
      BOX(mx - .008, my - .008, mx + .008, my + .008, .9, 1, { tex: T.black }); for (const [r, a, b] of [[.07, .76, .9], [.11, .79, .87], [.13, .815, .845]]) BOX(mx - r, my - r, mx + r, my + r, a, b, { tex: T.soft, col: [150, 150, 175] });
      // 観葉植物と、丸い時計
      const px = x1 + .7, py = y0 + .35; solid(px - .12, py - .12, px + .12, py + .12, 0, .18, { col: [120, 70, 40] }); for (let k = 0; k < 5; k++) BOX(px + qq(-.2, .06), py + qq(-.2, .06), px + qq(.08, .22), py + qq(.08, .22), .18 + k * .09, .23 + k * .09, { col: [30, 100 + k * 12, 50] });
      for (const [i, c] of [C162.red, C162.white, C162.blue, C162.yel].entries()) n(x1 + .965, y1 - .5 + i * .06, x1 + .99, y1 - .44 + i * .06, .5, .66, c);
    };
    karaoke(2, 2, 6, 5, 4, 1, C162.red); karaoke(9, 2, 13, 5, 11, 1, C162.pink); karaoke(2, 9, 6, 12, 4, 14, C162.pink); karaoke(9, 9, 13, 12, 11, 14, C162.red);
    fill(4, 13, 4, 13, 1, 1, .55, 1); fill(11, 13, 11, 13, 1, 1, .55, 1);
    karaoke(19, 19, 23, 22, 21, 18, C162.red); karaoke(26, 19, 29, 22, 28, 18, C162.pink); karaoke(19, 26, 23, 29, 21, 30, C162.pink); karaoke(26, 26, 29, 29, 28, 30, C162.red); for (const [x, y] of [[21, 17], [28, 17], [21, 31], [28, 31]]) fill(x, y, x, y, 1, 1, .6, 1);
    // ---- 大小の部屋（北東） ----
    const room = (x0, y0, x1, y1, ...gate) => { fill(x0, y0, x1, y1, 2, 2, .42, 0); for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) if (map[(y + oy) * MW + x + ox] === D) set(x, y, 5); for (const [dx, dy] of gate) fill(dx, dy, dx, dy, 2, 2, .5, 0); };
    room(19, 2, 23, 6, [18, 4], [17, 4]); room(19, 9, 23, 13, [21, 14]); room(26, 2, 29, 6, [30, 4], [31, 4]); room(26, 9, 29, 13, [30, 11], [31, 11]);
    // 物置
    for (let k = 0; k < 16; k++) { const x = qq(19.2, 22.4), y = qq(2.2, 3.4) + (k > 9 ? 2.6 : 0), s = qq(.2, .5), h = qq(.14, .5); solid(x, y, x + s, y + s * .7, 0, h, { col: [[96, 60, 46], [70, 66, 90], [130, 120, 120]][k % 3] }); if (k % 4 === 0) BOX(x + .05, y + .05, x + s - .05, y + s * .5, h, h + .16, { col: [150, 110, 80] }); }
    use(21.5, 4.2, 'supply', { id: `${bx},${by},a` });
    // 椅子がひとつだけの部屋
    { const x = 28, y = 4.4; BOX(x - .13, y - .13, x + .13, y + .13, .2, .23, { col: [170, 40, 40] }); for (const [a, b] of [[-.12, -.12], [.1, -.12], [-.12, .1], [.1, .1]]) BOX(x + a, y + b, x + a + .02, y + b + .02, 0, .2, { tex: T.black }); solid(x - .13, y + .1, x + .13, y + .13, .23, .5, { col: [150, 34, 34] }); n(x - .3, y - .3, x + .3, y + .3, .002, .004, [70, 20, 30]); use(x, y - .2, 'chair'); }
    // 何も無い部屋には、物資だけ
    solid(20, 11, 20.4, 11.4, 0, .1, { col: [180, 170, 150] }); use(20.2, 11.2, 'supply', { id: `${bx},${by},b` });
    // 番号の扉の部屋：南の壁と東の壁に並ぶ
    { let k = 0; for (const [i, [to]] of R162_NUM.entries()) { if (!has(to)) continue; const [x, y] = [[26, 14], [27, 14], [28, 14], [30, 10], [30, 12]][k++]; set(x, y, 11 + i); } set(29, 14, 8); if (has('Level -178 η')) set(30, 9, 9); n(26, 13.96, 30, 13.99, .9, .92, C162.pink); }
    // ---- 大広間・階段・トイレ（南西） ----
    fill(2, 18, 11, 29, 3, 3, .5, 2); fill(1, 23, 1, 24, 0, 0, .6, 2); for (let y = 17; y <= 30; y++) for (const x of [1, 12]) if (map[(y + oy) * MW + x + ox] === D) set(x, y, 1);
    for (const [x, y] of [[4, 20], [9, 20], [4, 27], [9, 27]]) { solid(x - .2, y - .2, x + .2, y + .2, 0, 1, { tex: T.check, emit: .7 }); }
    for (let x = 2.5; x < 12; x += 1.5) for (let y = 18.5; y < 30; y += 1.6) n(x - .2, y - .2, x + .2, y + .2, .985, .99, [C162.red, C162.blue, C162.pink, C162.yel, C162.grn][Q() * 5 | 0]);
    for (const [x, y] of [[2.1, 18.1], [10.9, 18.1], [2.1, 29.2], [10.9, 29.2]]) { solid(x, y, x + 1, y + .7, 0, .8, { tex: T.black }); for (const z of [.2, .52]) n(x + .25, y + .701, x + .75, y + .704, z, z + .2, [60, 60, 90]); }
    use(6.5, 23.5, 'hall');
    // 階段（大広間の東から、上の段へ）
    for (let k = 0; k < 8; k++) { solid(13 + .001, 18 + k * .45, 14.95, 18.45 + k * .45, 0, .08 + k * .11, { col: [66, 30, 50] }); n(13, 18 + k * .45, 14.95, 18.02 + k * .45, .065 + k * .11, .08 + k * .11, C162.pink); }
    fill(13, 18, 14, 22, 0, 0, .6, 0); use(14, 17.6, 'stairs');
    // トイレ
    fill(13, 25, 14, 29, 4, 2, .8, 0); for (let y = 24; y <= 30; y++) for (let x = 12; x <= 15; x++) if (map[(y + oy) * MW + x + ox] === D || map[(y + oy) * MW + x + ox] === D + 1) set(x, y, 10); fill(15, 27, 15, 27, 4, 2, .8, 0);
    for (const y of [26.2, 27.4, 28.6]) { solid(13, y - .2, 13.35, y + .2, .2, .3, { col: [236, 240, 250] }); BOX(13, y - .25, 13.02, y + .25, .42, .72, { col: [160, 200, 240], emit: .7 }); n(13, y - .27, 13.03, y + .27, .72, .735, C162.cyan); } use(13.6, 27.4, 'toilet');
    // 通路の「外れ落ちる」継ぎ目
    if (has('Level 0')) { n(15.3, 8.2, 16.7, 8.24, .001, .006, C162.vio); n(15.3, 8.55, 16.7, 8.58, .001, .006, C162.vio); }
    // 案内の人たちの休み場（通路の交わる所）
    { const x = 17.6, y = 14.4; fill(17, 13, 18, 14, 1, 1, .7, 0); solid(x - .5, y - .35, x + .5, y - .1, 0, .34, { col: [60, 24, 50] }); n(x - .5, y - .09, x + .5, y - .085, .3, .34, C162.yel); solid(x - .12, y + .05, x + .12, y + .25, .2, .62, { col: [44, 30, 60] }); BOX(x - .08, y + .08, x + .08, y + .22, .62, .76, { col: [214, 170, 140] }); n(x - .13, y + .251, x + .13, y + .255, .42, .46, C162.cyan); use(x, y + .45, 'guide'); }
  }
  { const LW = w.LW, LH = w.LH, LR = w.LR; for (let j = 0; j < LH; j++) for (let i = 0; i < LW; i++) { const x = (i + .5) / LR, y = (j + .5) / LR; w.lmap[j * LW + i] = w.fmap[j * LW + i] = L[(y | 0) * MW + (x | 0)] * (.9 + .12 * Math.cos(x * 2.1) * Math.cos(y * 2.1)); } }
  w.spawn = { x: P + 4.5, y: P + 4.9, a: -Math.PI / 2 }; w.spawnHall = { x: P + 16, y: P + 8, a: Math.PI / 2 };
  return w;
}
