// ---------- ワールド（マップ・照明・テクスチャ・置物の組） ----------
// map の値：0 = 通路 / 1 = 壁 / 2 = （使っていない）/ 3 = Manila Room の入口 / 4 = Level 0 への出入口
//           5 = 倉庫の棚（ただの壁） / 6 = Level 2 への扉
//           7 = 鉄の扉（開けられる） / 8・9 = 紺色の扉 A・B / 10 = エレベーター / 11 = 上り階段
//           12 = The Hub の茶色い扉（番号つき） / 13 = The Hub の黒い扉
const T_WALL = 1, T_STAIRS = 2, T_MANILA = 3, T_EXIT = 4, T_SHELF = 5, T_L2DOOR = 6;
const T_STEELDOOR = 7, T_DOOR_A = 8, T_DOOR_B = 9, T_ELEVATOR = 10, T_STAIRWELL = 11, T_HUBDOOR = 12, T_BLACKDOOR = 13;
const T_L02DOOR = 51; // Level 0 の端の改装された区画にある白い扉（先は Level 0.2）
const TRIGGERS = new Set([T_STAIRS, T_MANILA, T_EXIT, T_L2DOOR]); // 触れると何かが起きる壁
// floor の値：0 = 普通 / 1 = 穴
const F_CRACK = 2;   // 踏み割った床（Level 0。thevoid.js）
const F_HOLE = 1;

let world = null; // 今いるワールド

function solidIn(w, x, y) {
  if (w.open) return x < 0 || y < 0 || x >= w.MW || y >= w.MH;   // マス目の壁が無い階層（Level 9）。当たり判定は blockFn だけ
  if (x < 0 || y < 0 || x >= w.MW || y >= w.MH) return true;
  return w.map[(y | 0) * w.MW + (x | 0)] !== 0;
}
const solid = (x, y) => solidIn(world, x, y);
const cellAt = (w, x, y) => (x < 0 || y < 0 || x >= w.MW || y >= w.MH) ? T_WALL : w.map[(y | 0) * w.MW + (x | 0)];

// 壁の境界線（横 MH+1 本・縦 MW+1 本）ごとに壁の種類を決める。pick() → 種類番号
function makeLineVar(w, pick) {
  const lv = { h: new Uint8Array(w.MH + 1), v: new Uint8Array(w.MW + 1), seenH: new Float32Array(w.MH + 1), seenV: new Float32Array(w.MW + 1) };
  for (let i = 0; i <= w.MH; i++) lv.h[i] = pick();
  for (let i = 0; i <= w.MW; i++) lv.v[i] = pick();
  w.lineVar = lv;
  return lv;
}

// panelFn(cx, cy) → 0:照明なし 1:消えた照明 2:点灯中
function createWorld(o) {
  const R = o.rand || rnd;
  // eye：目の高さ（低いほど天井が高く見える） / fog：遠くが沈んでいく色
  const w = Object.assign({ sprites: [], LR: 6, fogK: .06, wallVarRate: [.6, .85], ceilStainRate: .12, eye: .5, fog: [26, 22, 11] }, o);
  const n = w.MW * w.MH;
  w.floor = w.floor || new Uint8Array(n);
  w.floorVar = new Uint8Array(n);
  if (w.floorVarFn) for (let i = 0; i < n; i++) w.floorVar[i] = w.floorVarFn(i % w.MW, (i / w.MW) | 0);
  w.wallVar = new Uint8Array(n); w.ceilVar = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const r = R();
    w.wallVar[i] = r < w.wallVarRate[0] ? 0 : r < w.wallVarRate[1] ? 1 : 2;
    w.ceilVar[i] = R() < w.ceilStainRate ? 1 : 0;
  }
  w.lightGrid = new Uint8Array(n);
  for (let cy = 0; cy < w.MH; cy++) for (let cx = 0; cx < w.MW; cx++)
    if (!w.map[cy * w.MW + cx]) w.lightGrid[cy * w.MW + cx] = w.panelFn(cx, cy);
  bakeLight(w);
  return w;
}

// 幅優先探索で、各マスへの歩数を求める（-1 = 行けない）
function bfs(w, sx, sy) {
  const { MW, MH, map } = w;
  const dist = new Int32Array(MW * MH).fill(-1);
  const q = new Int32Array(MW * MH);
  let h = 0, t = 0;
  const s = sy * MW + sx;
  if (map[s]) return dist;
  dist[s] = 0; q[t++] = s;
  while (h < t) {
    const i = q[h++], x = i % MW, y = (i / MW) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= MW || ny >= MH) continue;
      const j = ny * MW + nx;
      if (map[j] || dist[j] >= 0) continue;
      dist[j] = dist[i] + 1; q[t++] = j;
    }
  }
  return dist;
}

const lightPattern = (cx, cy) => ((cx % 3) + 3) % 3 === 1 && ((cy % 2) + 2) % 2 === 1;
// floors / ceil / lights の 1・2 番は、端の改装された区画（Level 0.2 のような見た目）用
// floors / ceil / lights の 3 番は、青い光に包まれた部屋（Level 1005η への入口）用
const level0Tex = { walls: wallTex, floor: floorTex, floors: [floorTex, l02FloorTex[0], l02FloorTex[1], l0BlueFloorTex],
  ceil: [...ceilTex, l02CeilTex, l0BlueCeilTex], light: lightTex, deadLight: deadLightTex,
  lights: [lightTex, lightTex, l02LightTex, l0BlueLightTex], deadLights: [deadLightTex, deadLightTex, l02DeadLightTex, deadLightTex],
  doors: { [T_MANILA]: manilaDoorTex, [T_L02DOOR]: l02DoorTex } };

// ---------- タイトル背景用の小さな Level 0 ----------
function buildTitleWorld() {
  const MW = 40, MH = 40, map = new Uint8Array(MW * MH);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++)
    if (x === 0 || y === 0 || x === MW - 1 || y === MH - 1) map[y * MW + x] = 1;
  for (let i = 0; i < 150; i++) {
    const x = 2 + (rnd() * (MW - 4)) | 0, y = 2 + (rnd() * (MH - 4)) | 0;
    const len = 2 + (rnd() * 6) | 0, horiz = rnd() < .5;
    for (let k = 0; k < len; k++) {
      const xx = horiz ? x + k : x, yy = horiz ? y : y + k;
      if (xx > 0 && yy > 0 && xx < MW - 1 && yy < MH - 1) map[yy * MW + xx] = 1;
    }
  }
  for (let i = 0; i < 60; i++) map[(2 + (rnd() * (MH - 4)) | 0) * MW + (2 + (rnd() * (MW - 4)) | 0)] = 1;
  for (let y = 18; y <= 22; y++) for (let x = 18; x <= 22; x++) map[y * MW + x] = 0;
  return createWorld({ name: 'title', MW, MH, map, tex: level0Tex, panelFn: (cx, cy) => lightPattern(cx, cy) ? 2 : 0 });
}

// 本編の Level 0 は js/world/level0map.js

// ---------- The Manila Room（一辺 約10m の正方形の部屋） ----------
function buildManila() {
  const MW = 7, MH = 7, map = new Uint8Array(MW * MH);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++)
    if (x === 0 || y === 0 || x === MW - 1 || y === MH - 1) map[y * MW + x] = T_WALL;
  // 入口は 2 つ。どちらも Level 0 に繋がっている
  map[3 * MW + 0] = T_EXIT;
  map[3 * MW + 6] = T_EXIT;
  const manilaWalls = [manilaWallTex, manilaWallTex, manilaWallTex];
  const w = createWorld({
    name: 'manila', MW, MH, map, LR: 8, fogK: .03, ambient: .5, lightPower: 1.3, damp: .05, ceilStainRate: 0,
    tex: { walls: manilaWalls, floor: woodFloorTex, ceil: [manilaCeilTex, manilaCeilTex], light: bigLightTex, deadLight: bigLightTex,
      doors: { [T_EXIT]: manilaExitTex } },
    panelFn: (cx, cy) => (cx === 2 || cx === 4) && (cy === 2 || cy === 4) ? 2 : 0,
  });
  // 小さな木のテーブル・椅子・アーモンドウォーターのサーバー
  w.sprites = [
    { x: 3.5, y: 3.5, w: .62, h: .3, tex: tableSprite, r: .42, use: 'pamphlet' },
    { x: 2.75, y: 3.5, w: .26, h: .34, tex: chairSprite, r: .16 },
    { x: 4.25, y: 3.5, w: .26, h: .34, tex: chairSprite, r: .16 },
    { x: 3.5, y: 2.72, w: .26, h: .34, tex: chairSprite, r: .16 },
    { x: 3.5, y: 4.3, w: .26, h: .34, tex: chairSprite, r: .16 },
    { x: 5.55, y: 1.45, w: .24, h: .5, tex: coolerSprite, r: .2, use: 'water' },
  ];
  w.spawnW = { x: 1.5, y: 3.5, a: 0 };          // 西の入口から入った所
  w.spawnE = { x: 5.5, y: 3.5, a: Math.PI };    // 東の入口から入った所
  return w;
}

// ---------- Level 1（霧のかかった、コンクリートの巨大な倉庫） ----------
// ・倉庫・普通の部屋・廊下・階段・エレベーターなど、区画ごとに作りが違う（構造は変化しない）
// ・着いた場所は、まっすぐな廊下の端。廊下の先に鉄の扉、その先は行き止まり
// ・行き止まりまで行って戻ると、着いた場所の左右に道が現れる（The Hub への手順）
//   左 → 右 → 左 → 右 と進むと、紺色の扉「A」「B」のある小部屋に出る
// Level 1 は js/world/level1map.js

const titleWorld = buildTitleWorld();
world = titleWorld;
