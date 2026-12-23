// ---------- Level 6.1（The Snackrooms：古めかしい、小さなバー）の地形 ----------
// ・店は 1 軒だけ。中は暖かく明るい。店の名前・壁と床・客の顔ぶれは、種ごとに変わる
//   広間（カウンター・厨房・ボックス席・テーブル・玉突き台・ジュークボックス）→ 東の廊下 → 裏口 ／ 北に物置 ／ 南に洗面所
// ・机・カウンター・椅子・人の体は、立体の箱（world.boxes）で作る。頭は黒い煙
// ・表の扉も裏口（STAFF ONLY）も、出ると Level 11。物置の「-206」の下り階段の先は Level -206
const T_L61SHELF = 58, T_L61BACK = 59, T_L61SEWER = 60, T_L61FRONT = 96;
const L61_NAMES = ['THE BLUE OWL', "RUBY'S", 'LUCKY STAR', 'THE COPPER KETTLE', 'DINER 51', 'STARDUST', 'THE RED LANTERN', "MILLIE'S",
  'THE GOLDEN HOUR', "OLD TOM'S", 'THE NIGHTJAR', "CHERRY'S DINER", 'THE LAST CALL', 'HARBOR LIGHTS', 'THE VELVET ROOM', "MABEL'S"];

// 人の形を箱で組む。dir：0 北(-y)を向く 1 南 2 西 3 東 / pose：'stand' 立つ・'stool' 丸椅子に座る・'chair' 椅子に座る
function l61Person(boxes, sprites, x, y, dir, pose, pal, use, extra) {
  const fx = dir === 2 ? -1 : dir === 3 ? 1 : 0, fy = dir === 0 ? -1 : dir === 1 ? 1 : 0;   // 前
  const sx = -fy, sy = fx;                                                                  // 横
  // 体の中心から（横 s, 前 f）の位置に、横幅 hs・奥行き hf の箱
  const B = (s, f, hs, hf, z0, z1, col) => {
    const cx = x + sx * s + fx * f, cy = y + sy * s + fy * f;
    const ax = Math.abs(sx) * hs + Math.abs(fx) * hf, ay = Math.abs(sy) * hs + Math.abs(fy) * hf;
    boxes.push({ x0: cx - ax, y0: cy - ay, x1: cx + ax, y1: cy + ay, z0, z1, tex: l61ClothTex, col, ts: 256 });
  };
  const seat = pose === 'stool' ? .28 : pose === 'chair' ? .17 : 0;
  if (pose === 'stand') {
    B(-.065, 0, .05, .06, 0, .3, pal.pants); B(.065, 0, .05, .06, 0, .3, pal.pants);           // 脚
    B(0, 0, .16, .09, .3, .52, pal.shirt);                                                      // 胴
    B(-.2, 0, .04, .05, .32, .51, pal.arm); B(.2, 0, .04, .05, .32, .51, pal.arm);              // 腕
    B(0, 0, .05, .05, .52, .55, pal.skin);                                                      // 首
  } else {
    const top = seat + .2;
    B(-.065, .14, .05, .14, seat, seat + .05, pal.pants); B(.065, .14, .05, .14, seat, seat + .05, pal.pants);   // 腿
    B(-.065, .27, .045, .045, 0, seat, pal.pants); B(.065, .27, .045, .045, 0, seat, pal.pants);                  // すね
    B(0, -.02, .16, .09, seat + .04, top, pal.shirt);
    B(-.2, .06, .04, .09, seat + .08, top - .02, pal.arm); B(.2, .06, .04, .09, seat + .08, top - .02, pal.arm);
    B(0, -.02, .05, .05, top, top + .03, pal.skin);
  }
  // 煙の頭の絵は、21/64 の所が首の付け根に来るように高さを決める
  const neck = pose === 'stand' ? .55 : seat + .23;
  const s = Object.assign({ x, y, w: .5, h: neck / (1 - 21 / 64), tex: l61Smoke[0], r: 0, noShadow: true, smoke: true, ph: Math.random() * 3, use }, extra || {});
  sprites.push(s);
  return s;
}

const L61_PALS = [
  { shirt: [70, 74, 84], pants: [50, 50, 56], arm: [70, 74, 84], skin: [200, 160, 130] },      // 灰色の背広
  { shirt: [120, 84, 50], pants: [70, 52, 36], arm: [120, 84, 50], skin: [180, 130, 100] },     // 茶色の背広
  { shirt: [170, 40, 50], pants: [170, 40, 50], arm: [210, 170, 140], skin: [210, 170, 140] },  // 赤いワンピース
  { shirt: [40, 120, 120], pants: [40, 120, 120], arm: [40, 120, 120], skin: [190, 150, 120] }, // 青緑のワンピース
  { shirt: [200, 190, 160], pants: [60, 60, 70], arm: [200, 190, 160], skin: [160, 110, 80] },  // ベージュのカーディガン
  { shirt: [90, 60, 110], pants: [40, 40, 50], arm: [90, 60, 110], skin: [220, 180, 150] },     // 紫のセーター
];
const L61_BARTENDER = { shirt: [36, 36, 40], pants: [30, 30, 34], arm: [228, 226, 218], skin: [200, 160, 130] };   // 白いシャツに黒いベスト
const L61_COOK = { shirt: [232, 230, 222], pants: [220, 218, 210], arm: [232, 230, 222], skin: [190, 150, 120] };

function buildLevel61(seed) {
  const R = mulberry32(seed), MW = 25, MH = 15, n = MW * MH, map = new Uint8Array(n).fill(T_WALL), floorVar = new Uint8Array(n), lamps = new Uint8Array(n), faceTex = new Map(), boxes = [], sprites = [];
  const kind = (R() * 3) | 0, name = L61_NAMES[(R() * L61_NAMES.length) | 0], wood = woodFloorTex.near, at = (x, y) => y * MW + x;
  const BOX = (x0, y0, x1, y1, z0, z1, o) => { const b = { x0, y0, x1, y1, z0, z1, ...o }; boxes.push(b); return b; };
  const use = (x, y, id, o) => { const s = { x, y, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: id, ...o }; sprites.push(s); return s; };
  const who = () => L61_PALS[(R() * L61_PALS.length) | 0], guest = (x, y, dir, pose) => l61Person(boxes, sprites, x, y, dir, pose, who(), 'l61talk');
  const chrome = { tex: l61ChromeTex, ts: 128 }, vinyl = { tex: l61VinylTex, ts: 128 }, top = { tex: wood, ts: 64 }, dark = { col: [78, 48, 28] };
  // ---- 部屋 ----
  const room = (x0, y0, x1, y1, f) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { map[at(x, y)] = 0; floorVar[at(x, y)] = f; } }, main = kind === 1 ? 1 : 2;
  room(3, 4, 17, 12, main); room(17, 7, 23, 8, 2); room(18, 3, 22, 6, 0); room(19, 6, 20, 7, 0); room(19, 9, 22, 11, 1); room(20, 8, 21, 9, 1);
  for (let x = 4; x < 11; x++) map[at(x, 3)] = T_L61SHELF;
  map[at(9, 12)] = T_L61FRONT; map[at(23, 7)] = T_L61BACK; map[at(20, 2)] = T_L61SEWER;
  // 面ごとの絵（0:西 1:東 2:北 3:南）。南と西に、すりガラスの窓
  for (const x of [4, 6, 7, 11, 12, 14, 15]) faceTex.set(at(x, 12) * 4 + 2, l61GlassTex[kind]); for (const y of [5, 7]) faceTex.set(at(2, y) * 4 + 1, l61GlassTex[kind]);
  faceTex.set(at(2, 9) * 4 + 1, l61SignTex(name));
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { if (map[at(x, y)] !== T_WALL || x < 17) continue; const wash = y >= 8 && y <= 11 && x >= 18, st = y <= 6; for (let f = 0; f < 4; f++) { const nx = x + [-1, 1, 0, 0][f], ny = y + [0, 0, -1, 1][f]; if (nx < 17) continue; faceTex.set(at(x, y) * 4 + f, wash && ny >= 8 ? l61InWallTex[1] : st && ny <= 6 ? l61BrickTex : l61InWallTex[0]); } }
  for (const [x0, y0, x1, y1] of [[17, 7, 17.3, 8], [19, 6, 20, 6.3], [20, 8.7, 21, 9]]) BOX(x0, y0, x1, y1, .82, 1, dark);

  // ---- カウンター（前板・天板）と、背の高い丸椅子 ----
  const cy0 = 5.6, cy1 = 6.15, bar = { name, kind, idx: 0, counterY: cy0, x0: 3, x1: 11.2 };
  BOX(3, cy0, 11.05, cy1, 0, .36, { tex: l61PanelTex, ts: 128, solid: true }); BOX(3, cy0 - .08, 11.2, cy1 + .1, .36, .39, top);
  for (let k = 0; k < 6; k++) {
    const x = 3.9 + k * 1.3, y = 6.75; BOX(x - .15, y - .15, x + .15, y + .15, 0, .02, chrome); BOX(x - .03, y - .03, x + .03, y + .03, .02, .25, chrome); BOX(x - .17, y - .17, x + .17, y + .17, .25, .28, { ...vinyl, solid: true });
    if (k !== 3 && R() < .5) guest(x, y, 0, 'stool');
  }
  for (let k = 0; k < 9; k++) { const x = 3.3 + R() * 6, y = cy0 + .06 + R() * .12, tall = R() < .5; BOX(x - .03, y - .03, x + .03, y + .03, .39, tall ? .5 : .43, { col: tall ? [[40, 110, 50], [150, 90, 30], [110, 30, 30]][(R() * 3) | 0] : [200, 210, 210] }); }
  BOX(10.35, 5.68, 10.75, 6, .39, .54, { tex: l61SteelTex, ts: 256, col: [176, 140, 84] }); BOX(10.4, 5.7, 10.7, 5.78, .54, .62, { col: [40, 34, 26] });                                  // レジ
  for (const [x, c] of [[9.5, [176, 60, 44]], [9.86, [214, 160, 90]]]) { BOX(x - .15, 5.72, x + .15, 6.02, .39, .41, { col: [226, 224, 216] }); BOX(x - .12, 5.75, x + .12, 5.99, .41, .46, { col: c }); }   // パイ
  use(9.7, 5.95, 'l61pie');
  // ---- 厨房：黒い煙の冷蔵庫・焼き台・黒い炎のゴミ箱 ----
  BOX(12.4, 6.05, 16.98, 6.5, 0, .4, { tex: l61PanelTex, ts: 128, solid: true }); BOX(12.34, 6, 16.98, 6.56, .4, .43, top); for (const x of [13.2, 14.4, 15.6]) BOX(x - .14, 6.14, x + .14, 6.42, .43, .445, { tex: l61PlateTex, ts: 128 });
  BOX(11.3, 4.05, 12.6, 4.7, 0, .66, { tex: l61SteelTex, ts: 128, solid: true }); sprites.push({ x: 11.95, y: 4.95, w: .7, h: .6, tex: shadowSprite, shadow: true, alpha: .8, r: 0, noShadow: true, use: 'l61fridge' });
  BOX(13, 4.05, 15.1, 4.65, 0, .36, { tex: l61SteelTex, ts: 128, solid: true }); BOX(13.05, 4.1, 15.05, 4.6, .36, .38, { col: [40, 40, 42] }); for (let k = 0; k < 4; k++) BOX(13.25 + k * .45, 4.28, 13.45 + k * .45, 4.46, .38, .4, { col: [120, 66, 40] }); BOX(12.9, 4.02, 15.2, 4.7, .78, .98, { tex: l61SteelTex, ts: 128 });
  BOX(16.2, 4.4, 16.6, 4.8, 0, .25, { tex: l61SteelTex, ts: 256, col: [90, 92, 96], solid: true }); sprites.push({ x: 16.4, y: 4.6, w: .45, h: .7, tex: l61BlackFlame[0], r: 0, noShadow: true, flame: true, use: 'l61trash' });
  bar.staff = l61Person(boxes, sprites, 7.8, 5.15, 1, 'stand', L61_BARTENDER, 'l61staff'); bar.cook = l61Person(boxes, sprites, 14.05, 5.15, 0, 'stand', L61_COOK, 'l61cook');
  // ---- 窓ぎわのボックス席 ----
  const cup = (x, y, z) => { BOX(x - .035, y - .035, x + .035, y + .035, z, z + .04, { col: [230, 226, 216] }); }, plate = (x, y, z) => BOX(x - .13, y - .13, x + .13, y + .13, z, z + .012, { tex: l61PlateTex, ts: 128 });
  for (const tx of [4.4, 7.1, 11.8, 14.6]) {
    BOX(tx - .36, 10.95, tx + .36, 11.96, .26, .29, { ...top, solid: true }); BOX(tx - .05, 11.4, tx + .05, 11.5, 0, .26, chrome); plate(tx, 11.25, .29); cup(tx + .22, 11.6, .29); BOX(tx - .06, 11.84, tx + .06, 11.92, .29, .37, { col: [190, 40, 36] });
    for (const d of [-1, 1]) { const cx = tx + d * .78; BOX(cx - .24, 10.95, cx + .24, 11.98, 0, .17, { ...vinyl, solid: true }); const bx = cx + d * .27; BOX(bx - .05, 10.93, bx + .05, 11.98, 0, .5, { ...vinyl, solid: true }); BOX(bx - .06, 10.91, bx + .06, 11.98, .5, .525, dark); if (R() < .5) guest(cx, 11.35, d < 0 ? 3 : 2, 'chair'); }
  }
  // ---- 丸テーブル ----
  for (const tx of [5.4, 9.2]) {
    const ty = 8.85; BOX(tx - .4, ty - .4, tx + .4, ty + .4, .26, .29, { ...top, solid: true }); BOX(tx - .05, ty - .05, tx + .05, ty + .05, .02, .26, chrome); BOX(tx - .25, ty - .25, tx + .25, ty + .25, 0, .02, chrome); plate(tx - .1, ty + .05, .29); cup(tx + .2, ty - .15, .29);
    for (const d of [-1, 1]) { const cx = tx + d * .72; BOX(cx - .2, ty - .2, cx + .2, ty + .2, .15, .18, { ...vinyl, solid: true }); BOX(cx - .04, ty - .04, cx + .04, ty + .04, 0, .15, chrome); BOX(cx + d * .18 - .025, ty - .2, cx + d * .18 + .025, ty + .2, .18, .4, vinyl); if (R() < .5) guest(cx - d * .02, ty, d < 0 ? 3 : 2, 'chair'); }
  }
  // ---- 玉突き台 ----
  BOX(12.6, 8.25, 14.5, 9.25, .08, .28, { ...dark, solid: true }); BOX(12.68, 8.33, 14.42, 9.17, .28, .3, { col: [30, 116, 70] }); for (const [x0, y0, x1, y1] of [[12.56, 8.21, 14.54, 8.33], [12.56, 9.17, 14.54, 9.29], [12.56, 8.33, 12.68, 9.17], [14.42, 8.33, 14.54, 9.17]]) BOX(x0, y0, x1, y1, .28, .33, { col: [104, 62, 34] }); for (const x of [12.7, 14.4]) for (const y of [8.35, 9.15]) BOX(x - .06, y - .06, x + .06, y + .06, 0, .08, dark);
  bar.balls = [[236, 232, 220], [220, 180, 40], [40, 70, 170], [190, 40, 36], [110, 50, 120], [230, 120, 40], [30, 110, 60], [24, 24, 26]].map(col => { const x = 12.85 + R() * 1.4, y = 8.5 + R() * .5; return BOX(x - .024, y - .024, x + .024, y + .024, .3, .348, { col }); }); use(13.55, 8.75, 'l61pool');
  // ---- ジュークボックス・コート掛け・柱時計 ----
  BOX(3.02, 8.3, 3.5, 9.1, 0, .46, { col: [200, 116, 62], emit: .6, solid: true }); BOX(3.02, 8.32, 3.52, 9.08, .46, .53, { ...chrome, emit: .5 }); BOX(3.5, 8.4, 3.52, 9, .3, .43, { col: [255, 236, 170], emit: 1.1 }); for (let k = 0; k < 3; k++) BOX(3.5, 8.38 + k * .24, 3.525, 8.52 + k * .24, .06, .26, { col: [[255, 90, 120], [90, 230, 220], [255, 200, 70]][k], emit: 1 }); use(3.4, 8.7, 'l61juke');
  BOX(16.55, 11.55, 16.6, 11.6, 0, .72, dark); for (const [x, c] of [[16.42, [60, 54, 50]], [16.72, [128, 96, 62]]]) BOX(x - .07, 11.5, x + .07, 11.66, .32, .66, { tex: l61ClothTex, ts: 256, col: c });
  BOX(16.86, 9.9, 16.98, 10.2, .5, .86, dark); BOX(16.84, 9.94, 16.86, 10.16, .62, .82, { col: [236, 230, 210], L: .7 }); BOX(16.83, 10.04, 16.84, 10.06, .72, .8, { col: [20, 20, 20] }); use(16.8, 10.05, 'l61clock');
  // ---- 廊下・物置・洗面所 ----
  for (let k = 0; k < 7; k++) { const y = 3.02 + (k % 2) * .5, x = k < 4 ? 18.02 : 21.4, z = k < 4 ? (k >> 1) * .3 : ((k - 4) >> 1) * .3; BOX(x, y, x + .56, y + .46, z, z + .28, { tex: wood, ts: 128, col: [190 - k * 8, 160 - k * 8, 120], solid: true }); }
  for (const z of [.2, .45, .7]) BOX(21.55, 4.3, 21.98, 5.9, z, z + .025, dark); for (const y of [4.3, 5.88]) BOX(21.55, y, 21.98, y + .03, 0, .75, { ...dark, solid: true }); for (let k = 0; k < 14; k++) { const z = [.225, .475, .725][k % 3], y = 4.45 + (k / 14) * 1.35; BOX(21.65, y, 21.78, y + .12, z, z + .15, { col: [[170, 60, 40], [200, 180, 120], [60, 100, 90], [90, 70, 120]][(R() * 4) | 0] }); } use(21.6, 5.1, 'l61cans');
  for (const [x, c] of [[19.92, [255, 90, 210]], [21.04, [80, 240, 250]]]) BOX(x, 3.01, x + .05, 3.05, 0, .92, { col: c, emit: 1.3 });                                                                    // 下り階段の両わきの、光る線
  BOX(21.55, 9.2, 21.98, 9.95, .28, .36, { col: [232, 232, 226], solid: true }); BOX(21.62, 9.3, 21.92, 9.85, .355, .365, { col: [170, 176, 176] }); BOX(21.96, 9.2, 21.985, 9.95, .46, .86, { col: [150, 176, 180], L: .8 }); BOX(21.86, 9.56, 21.97, 9.6, .38, .44, chrome); use(21.7, 9.58, 'l61mirror');
  BOX(19.02, 10.1, 19.06, 10.98, .1, .8, { col: [70, 110, 104] }); BOX(19.05, 10.3, 19.5, 10.7, 0, .18, { col: [234, 234, 228], solid: true }); BOX(19.05, 10.28, 19.18, 10.72, .18, .4, { col: [234, 234, 228] });
  // ---- 明かり ----
  const lamp = (x, y, z = .76, r = .17) => { BOX(x - r, y - r, x + r, y + r, z, z + .08, { col: [255, 206, 126], emit: 1.15 }); BOX(x - .012, y - .012, x + .012, y + .012, z + .08, 1, { col: [30, 26, 22] }); lamps[at(x | 0, y | 0)] = 1; };
  for (const x of [4.5, 7.2, 9.9, 14.2]) lamp(x, x > 12 ? 6.3 : 5.9); for (const x of [4.4, 7.1, 11.8, 14.6]) lamp(x, 11.4); for (const x of [5.4, 9.2, 13.55]) lamp(x, 8.8, x > 12 ? .7 : .76, x > 12 ? .24 : .17); for (const [x, y] of [[18.5, 7.5], [21.5, 7.5], [20, 4.5], [20.5, 10]]) lamp(x, y, .86, .1);

  const w = createWorld({
    name: 'level61', MW, MH, map, rand: R, LR: 4, fogK: .012, eye: .5, fog: [40, 27, 16], ambient: .62, lightRadius: 4.5, lightPower: 1.5, wallVarRate: [1, 1], ceilStainRate: 0,
    tex: { walls: [l61InWallTex[kind], l61InWallTex[kind], l61InWallTex[kind]], floor: l61CheckerTex, floors: [woodFloorTex, l61CheckerTex, woodFloorTex], ceil: [l61CeilTex, l61CeilTex], light: l61LightTex, deadLight: l61CeilTex,
      doors: { [T_L61SHELF]: l61ShelfTex, [T_L61BACK]: l61StaffDoorTex, [T_L61SEWER]: l61SewerTex, [T_L61FRONT]: l61FrontTex[kind] } },
    floorVarFn: (x, y) => floorVar[at(x, y)], panelFn: (x, y) => lamps[at(x, y)] ? 2 : 0,
  });
  w.faceTex = faceTex; w.boxes = boxes; w.sprites = sprites; w.bar = bar;
  w.spawn = { x: 9.5, y: 11.1, a: -Math.PI / 2 - .12 }; w.spawnBack = { x: 22.3, y: 7.5, a: Math.PI }; w.spawnCellar = { x: 20.5, y: 3.7, a: Math.PI / 2 };
  return w;
}
