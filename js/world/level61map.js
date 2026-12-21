// ---------- Level 6.1（The Snackrooms：暗闇に点在する、古めかしい小さなバー）の地形 ----------
// ・平らなコンクリートのような地面が、暗闇の中にどこまでも続く。空は見えない
// ・1950 年代のような小さなバー・パブ・ダイナーが、間をあけて点在している。店の中と近くだけは明かりが届く
// ・机・カウンター・椅子・人の体は、立体の箱（world.boxes）で作る。頭は黒い煙
// ・店の裏口（STAFF ONLY）の先は Level 11、暗闇のどこかにある「-206」の下り道の先は Level -206
const T_L61SHELF = 58, T_L61BACK = 59, T_L61SEWER = 60;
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
  const R = mulberry32(seed);
  const MW = 100, MH = 100, n = MW * MH;
  const map = new Uint8Array(n);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (x === 0 || y === 0 || x === MW - 1 || y === MH - 1) map[y * MW + x] = T_WALL;
  const floorVar = new Uint8Array(n), ceilMask = new Uint8Array(n), lamps = new Uint8Array(n);
  const faceTex = new Map(), boxes = [], sprites = [], bars = [];
  const names = L61_NAMES.slice();
  for (let k = names.length - 1; k > 0; k--) { const j = (R() * (k + 1)) | 0; [names[k], names[j]] = [names[j], names[k]]; }
  const BOX = (x0, y0, x1, y1, z0, z1, o) => { const b = Object.assign({ x0, y0, x1, y1, z0, z1 }, o); boxes.push(b); return b; };
  const wood = woodFloorTex.near;

  // ---- 店：4x4 に並べ、少しずつずらす ----
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const bx = 6 + i * 24 + ((R() * 5) | 0), by = 6 + j * 24 + ((R() * 5) | 0);
    const kind = (R() * 3) | 0, name = names[bars.length];
    const bar = { bx, by, x0: bx, y0: by, x1: bx + 11, y1: by + 9, name, kind, idx: bars.length, back: R() < .5 };
    bars.push(bar);
    const inside = (x, y) => x > bx && x < bx + 10 && y > by && y < by + 8;
    for (let y = by; y <= by + 8; y++) for (let x = bx; x <= bx + 10; x++) {
      const i0 = y * MW + x;
      if (inside(x, y)) { floorVar[i0] = kind === 1 ? 1 : 2; ceilMask[i0] = 1; continue; }
      map[i0] = y === by && x > bx && x < bx + 10 ? T_L61SHELF : T_WALL;
    }
    const door = (by + 8) * MW + bx + 5;
    map[door] = 0; floorVar[door] = floorVar[(by + 7) * MW + bx + 5]; ceilMask[door] = 1;
    if (bar.back) map[(by + 2) * MW + bx + 10] = T_L61BACK;
    // 面ごとの絵：内側は店の壁、外側はレンガ（南の面に窓と看板）
    const sign = l61SignTex(name);
    for (let y = by; y <= by + 8; y++) for (let x = bx; x <= bx + 10; x++) {
      const i0 = y * MW + x;
      if (!map[i0]) continue;
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy], face) => {
        const nx = x + dx, ny = y + dy;
        let t;
        if (inside(nx, ny) || (nx === bx + 5 && ny === by + 8)) t = map[i0] === T_L61SHELF ? l61ShelfTex : map[i0] === T_L61BACK ? l61StaffDoorTex : l61InWallTex[kind];
        else if (dy === 1 && y === by + 8) t = x === bx + 4 ? sign : (x === bx + 2 || x === bx + 8) ? l61WindowTex : l61BrickTex;
        else t = (dx && (y === by + 4) && R() < .7) ? l61WindowTex : l61BrickTex;
        faceTex.set(i0 * 4 + face, t);
      });
    }
    // 照明：カウンターとテーブルの上のペンダントライト、入口の外の灯り
    for (const [lx, ly] of [[bx + 3, by + 2], [bx + 6, by + 2], [bx + 2, by + 6], [bx + 8, by + 6]]) lamps[ly * MW + lx] = 1;
    lamps[(by + 9) * MW + bx + 5] = 1;
    // 戸口の上の梁
    BOX(bx + 5, by + 8, bx + 6, by + 9, .8, 1, { tex: l61Brick, ts: 64 });

    // ---- カウンター（前板・天板）と、背の高い丸椅子 ----
    const cy0 = by + 2.6, cy1 = by + 3.15;
    BOX(bx + 1, cy0, bx + 7.6, cy1, 0, .36, { tex: l61PanelTex, ts: 128, solid: true });
    BOX(bx + 1, cy0 - .08, bx + 7.75, cy1 + .1, .36, .39, { tex: wood, ts: 64 });
    for (let k = 0; k < 5; k++) {
      const sx = bx + 1.8 + k * 1.35, sy = by + 3.75;
      BOX(sx - .15, sy - .15, sx + .15, sy + .15, 0, .02, { tex: l61ChromeTex, ts: 128 });
      BOX(sx - .03, sy - .03, sx + .03, sy + .03, .02, .25, { tex: l61ChromeTex, ts: 128 });
      BOX(sx - .17, sy - .17, sx + .17, sy + .17, .25, .28, { tex: l61VinylTex, ts: 128, solid: true });
      if (R() < .45) l61Person(boxes, sprites, sx, sy, 0, 'stool', L61_PALS[(R() * L61_PALS.length) | 0], 'l61talk', { bar: bar.idx });
    }
    // カウンターの上の酒瓶とグラス
    for (let k = 0; k < 6; k++) {
      const px = bx + 1.3 + R() * 6, py = cy0 + .1 + R() * .3, tall = R() < .5;
      BOX(px - .03, py - .03, px + .03, py + .03, .39, tall ? .5 : .43, { col: tall ? [[40, 110, 50], [150, 90, 30], [110, 30, 30]][(R() * 3) | 0] : [200, 210, 210] });
    }
    // ---- テーブルと椅子 ----
    for (const tx of [bx + 2.6, bx + 7.6]) {
      const ty = by + 6.2;
      BOX(tx - .5, ty - .4, tx + .5, ty + .4, .26, .29, { tex: wood, ts: 64, solid: true });
      BOX(tx - .05, ty - .05, tx + .05, ty + .05, .02, .26, { tex: l61ChromeTex, ts: 128 });
      BOX(tx - .25, ty - .25, tx + .25, ty + .25, 0, .02, { tex: l61ChromeTex, ts: 128 });
      for (const side of [-1, 1]) {
        const cx = tx + side * .8;
        BOX(cx - .2, ty - .2, cx + .2, ty + .2, .15, .18, { tex: l61VinylTex, ts: 128, solid: true });
        BOX(cx - .04, ty - .04, cx + .04, ty + .04, 0, .15, { tex: l61ChromeTex, ts: 128 });
        const bkx = cx + side * .18;
        BOX(bkx - .025, ty - .2, bkx + .025, ty + .2, .18, .4, { tex: l61VinylTex, ts: 128 });
        if (R() < .55) l61Person(boxes, sprites, cx - side * .02, ty, side < 0 ? 3 : 2, 'chair', L61_PALS[(R() * L61_PALS.length) | 0], 'l61talk', { bar: bar.idx });
      }
      // テーブルの上の皿とコーヒー
      BOX(tx - .14, ty - .14, tx + .14, ty + .14, .29, .3, { tex: l61PlateTex, ts: 128 });
      BOX(tx + .2, ty - .05, tx + .27, ty + .02, .29, .33, { col: [230, 226, 216] });
    }
    // ---- ペンダントライト（光る笠と、天井から下がるコード） ----
    for (const [lx, ly] of [[bx + 3.5, by + 2.85], [bx + 6.5, by + 2.85], [bx + 2.6, by + 6.2], [bx + 7.6, by + 6.2]]) {
      BOX(lx - .17, ly - .17, lx + .17, ly + .17, .76, .84, { col: [230, 180, 100], emit: 1.1 });
      BOX(lx - .012, ly - .012, lx + .012, ly + .012, .84, 1, { col: [30, 26, 22] });
    }
    // ---- 奥：黒い煙の冷蔵庫・黒い炎のゴミ箱・ジュークボックス ----
    BOX(bx + 8.3, by + 1.05, bx + 9.6, by + 1.75, 0, .62, { tex: l61SteelTex, ts: 128, solid: true });
    sprites.push({ x: bx + 8.95, y: by + 1.95, w: .7, h: .6, tex: shadowSprite, shadow: true, alpha: .8, r: 0, noShadow: true, use: 'l61fridge' });
    BOX(bx + 9.15, by + 3.7, bx + 9.55, by + 4.1, 0, .25, { tex: l61SteelTex, ts: 256, col: [90, 92, 96], solid: true });
    sprites.push({ x: bx + 9.35, y: by + 3.9, w: .45, h: .7, tex: l61BlackFlame[0], r: 0, noShadow: true, flame: true, use: 'l61trash' });
    BOX(bx + 9.1, by + 6.6, bx + 9.7, by + 7.5, 0, .46, { col: [190, 110, 60], emit: .55, solid: true });
    BOX(bx + 9.08, by + 6.62, bx + 9.72, by + 7.48, .46, .52, { tex: l61ChromeTex, ts: 128, emit: .5 });
    // ---- 店の人：バーテンダーと料理人 ----
    bar.staff = l61Person(boxes, sprites, bx + 4.4, by + 2.3, 1, 'stand', L61_BARTENDER, 'l61staff', { bar: bar.idx });
    bar.cook = l61Person(boxes, sprites, bx + 7.9, by + 1.6, 3, 'stand', L61_COOK, 'l61cook', { bar: bar.idx });
    bar.counterY = cy0;
  }

  // ---- 暗闇の中の「-206」の下り道（小さなコンクリートの囲い） ----
  let sewer = null;
  for (let t = 0; t < 200 && !sewer; t++) {
    const sx = 4 + ((R() * (MW - 10)) | 0), sy = 4 + ((R() * (MH - 10)) | 0);
    let ok = true;
    for (let y = sy - 3; y <= sy + 4 && ok; y++) for (let x = sx - 3; x <= sx + 5 && ok; x++) if (map[y * MW + x] || ceilMask[y * MW + x]) ok = false;
    if (!ok || bars.some(b => Math.hypot(b.bx + 5 - sx, b.by + 4 - sy) < 9)) continue;
    for (let y = sy; y <= sy + 1; y++) for (let x = sx; x <= sx + 2; x++) map[y * MW + x] = T_WALL;
    map[(sy + 1) * MW + sx + 1] = T_L61SEWER;
    sewer = { x: sx + 1, y: sy + 1, nx: 0, ny: 1 };
  }

  const w = createWorld({
    name: 'level61', MW, MH, map, rand: R, LR: 2, fogK: .05, eye: .5, fog: [0, 0, 0], ambient: 0,
    lightRadius: 5, lightPower: 2.4, wallVarRate: [1, 1], ceilStainRate: 0,
    tex: { walls: [l61BrickTex, l61BrickTex, l61BrickTex], floor: l61GroundTex, floors: [l61GroundTex, l61CheckerTex, woodFloorTex], ceil: [l61CeilTex, l61CeilTex],
      light: l61LightTex, deadLight: l61CeilTex, doors: { [T_L61SHELF]: l61ShelfTex, [T_L61BACK]: l61StaffDoorTex, [T_L61SEWER]: l61SewerTex } },
    floorVarFn: (x, y) => floorVar[y * MW + x],
    panelFn: (cx, cy) => lamps[cy * MW + cx] ? 2 : 0,
  });
  // 店の中は暖かい明かりで満ちている（ambient を店の中だけ足す）。外へは少しだけ漏れる
  const LR = w.LR, LW = MW * LR;
  for (const m of [w.lmap, w.fmap]) for (let j = 0; j < MH * LR; j++) for (let i = 0; i < LW; i++) {
    const idx = j * LW + i;
    if (m[idx] < 0) continue;
    const px = (i + .5) / LR, py = (j + .5) / LR;
    let add = 0;
    for (const b of bars) {
      const dx = Math.max(b.x0 + 1 - px, 0, px - b.x1), dy = Math.max(b.y0 + 1 - py, 0, py - (b.y1 - .2));
      const d = Math.hypot(dx, dy);
      if (d === 0) add = Math.max(add, .45); else if (d < 3) add = Math.max(add, .12 * Math.exp(-d));
    }
    m[idx] += add;
  }
  w.faceTex = faceTex; w.ceilMask = ceilMask; w.boxes = boxes; w.sprites = sprites;
  w.bars = bars; w.sewer = sewer;
  w.baseFogK = .05;
  // 着く場所：どこかの店から少し離れた暗闇（店の明かりがかすかに届かないくらい）
  const b0 = bars[(R() * bars.length) | 0];
  let sp = null;
  for (let t = 0; t < 100 && !sp; t++) {
    const a = R() * Math.PI * 2, d = 8 + R() * 3, x = b0.bx + 5.5 + Math.cos(a) * d, y = b0.by + 4.5 + Math.sin(a) * d;
    if (x < 2 || y < 2 || x > MW - 2 || y > MH - 2) continue;
    if (map[(y | 0) * MW + (x | 0)] || ceilMask[(y | 0) * MW + (x | 0)]) continue;
    if (bars.some(b => x > b.x0 - 1 && x < b.x1 + 1 && y > b.y0 - 1 && y < b.y1 + 1)) continue;
    sp = { x, y, a: Math.atan2(b0.by + 4.5 - y, b0.bx + 5.5 - x) + (R() - .5) * 1.2 };
  }
  w.spawn = sp || { x: 2.5, y: 2.5, a: 0 };
  return w;
}
