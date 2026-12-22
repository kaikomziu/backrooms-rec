// ---------- Level 53η（後悔）の地形 ----------
// ・廃れた駅のホーム。線路をはさんで向かいにもホームがある。ホームは線路や地面より一段高い（本当の段差）
// ・x が線路の向き。線路に向かって立つと（南＝y が増える方を向くと）、右が x の減る方
// ・ホームの外は真っ暗な森。森も線路も同じ並びが 8 マスごとに繰り返し、果てが無い（端に近づくと、気づかれないように 8 マス戻す）
const L53 = { MW: 128, MH: 72, X0: 40, X1: 88,   // ホームの端
  AY0: 30, AY1: 34,                                // こちらのホーム（A）
  BY0: 38, BY1: 41,                                // 向かいのホーム（B）
  H: .3, STOP: 66, CAR: 8, CARS: 4 };              // ホームの高さ / 電車の止まる位置（中央） / 1 両の長さ / 両数

// どのホームの上か（0：地面・線路 / 1：A / 2：B）
const l53Plat = (x, y) => x < L53.X0 || x > L53.X1 ? 0 : y >= L53.AY0 && y < L53.AY1 ? 1 : y >= L53.BY0 && y <= L53.BY1 ? 2 : 0;

function buildLevel53(seed) {
  const R = mulberry32(seed), { MW, MH, X0, X1, AY0, AY1, BY0, BY1, H: PH } = L53;
  const map = new Uint8Array(MW * MH);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (!x || !y || x === MW - 1 || y === MH - 1) map[y * MW + x] = T_WALL;
  const boxes = [], sprites = [], BOX = (x0, y0, x1, y1, z0, z1, o) => { const b = Object.assign({ x0, y0, x1, y1, z0, z1 }, o); boxes.push(b); return b; };
  const steel = { tex: l53Steel }, dark = { col: [44, 42, 40] };

  // ---- ホーム（床・黄色い線・屋根・柱・梁） ----
  const lamps = new Uint8Array(MW * MH), tubes = [];
  for (const [y0, y1, edge, back, ly] of [[AY0, AY1, AY1, AY0, 32], [BY0, BY1, BY0, BY1, 39]]) {
    const out = edge === y1 ? -1 : 1;              // 縁から見て、ホームの内側の向き
    BOX(X0, y0, X1, y1, 0, PH, { tex: l53Asphalt, map: true });
    BOX(X0, Math.min(edge + out * .42, edge + out * .54), X1, Math.max(edge + out * .42, edge + out * .54), PH, PH + .004, { tex: l53Yellow, map: true });
    BOX(X0 + 1, y0 + .1, X1 - 1, y1 - .1, 1.66, 1.72, { tex: l53Roof, map: true });
    for (let x = X0 + 2; x <= X1 - 2; x += 4) {
      const py = edge + out * .85;
      BOX(x - .06, py - .06, x + .06, py + .06, PH, 1.66, { ...steel, solid: true });
      BOX(x - .09, py - .09, x + .09, py + .09, PH, PH + .06, dark);
      BOX(x - .04, y0 + .1, x + .04, y1 - .1, 1.56, 1.66, steel);
    }
    // 蛍光灯：線路の側に 1 列、奥まで続く。ところどころ切れている
    for (let x = X0 + 3; x < X1 - 2; x += 3) {
      const on = R() < .84, cy = ly + .5;
      BOX(x - .75, cy - .06, x + .75, cy + .06, 1.5, 1.55, { col: [120, 120, 112] });
      const t = BOX(x - .7, cy - .025, x + .7, cy + .025, 1.47, 1.5, on ? { col: [246, 250, 240], emit: 1.5 } : { col: [70, 72, 70] });
      if (on) { lamps[ly * MW + x] = 1; tubes.push(t); }
    }
    // 奥の柵
    const fy = back - out * .1;
    for (const z of [.52, .68, .84]) BOX(X0, fy - .012, X1, fy + .012, z, z + .025, { col: [128, 130, 122] });
    for (let x = X0; x <= X1; x += 2) BOX(x - .02, fy - .02, x + .02, fy + .02, PH, .88, { col: [116, 118, 110] });
    BOX(X0, fy - .03, X1, fy + .03, PH, PH + .001, { ...dark, solid: true, hidden: true });
  }

  // ---- レール（2 本の線路） ----
  for (const cy of [35, 37]) for (const d of [-.3, .3]) for (let x = 0; x < MW; x += 8)
    BOX(x, cy + d - .025, x + 8, cy + d + .025, 0, .055, { col: [196, 186, 174] });

  // ---- ベンチ（背中合わせの 2 列） ----
  const benches = [];
  const bench = (x, y, dir) => {                   // dir：座る向き（1：線路の方 / -1：奥の方）
    for (let k = 0; k < 3; k++) BOX(x - .6, y - .13 + k * .09, x + .6, y - .06 + k * .09, .46, .485, { tex: l53Wood });
    for (let k = 0; k < 2; k++) BOX(x - .6, y - dir * .17 - .015, x + .6, y - dir * .17 + .015, .53 + k * .1, .6 + k * .1, { tex: l53Wood });
    for (const s of [-.5, .5]) BOX(x + s - .02, y - .13, x + s + .02, y + .13, PH, .46, dark);
    BOX(x - .6, y - .17, x + .6, y + .13, PH, .47, { solid: true, hidden: true });
    const s = { x, y, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: 'l53bench', dir };
    sprites.push(s); benches.push(s);
  };
  for (const x of [46, 54, 62, 70, 78]) { bench(x, 31.05, -1); bench(x, 31.4, 1); }
  for (const x of [50, 66, 80]) bench(x, 40.2, -1);

  // ---- 物資：ベンチに置かれた瓶（誰のものでもない）と、置き忘れられた鞄（誰かのもの） ----
  const spots = [46, 54, 62, 70, 78];
  for (let k = spots.length - 1; k > 0; k--) { const j = (R() * (k + 1)) | 0; [spots[k], spots[j]] = [spots[j], spots[k]]; }
  const bottle = (x, y, z) => {
    const bs = [BOX(x - .025, y - .025, x + .025, y + .025, z, z + .09, { col: [196, 206, 200] }), BOX(x - .012, y - .012, x + .012, y + .012, z + .09, z + .115, { col: [70, 110, 160] })];
    sprites.push({ x, y, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: 'l53water', boxes: bs });
  };
  bottle(spots[0] + .4, 31.45, .485); bottle(spots[1] - .4, 31.45, .485); bottle(66.35, 40.15, .485);
  for (const [x, y] of [[spots[2] + .85, 31.5], [spots[3] - .85, 31.5], [50.9, 40.2]]) {
    const c = [[92, 58, 38], [58, 66, 82], [96, 40, 44]][(R() * 3) | 0];
    BOX(x - .16, y - .07, x + .16, y + .07, PH, PH + .22, { col: c, solid: true });
    BOX(x - .05, y - .012, x + .05, y + .012, PH + .22, PH + .25, dark);
    sprites.push({ x, y, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: 'l53bag' });
  }

  // ---- 駅名標・つり看板・映らない案内表示器・ごみ箱 ----
  for (const x of [51, 75]) {
    BOX(x - .8, AY0 + .2, x + .8, AY0 + .24, .72, 1.2, { tex: l53NameTex, fit: true });
    for (const s of [-.75, .75]) BOX(x + s - .025, AY0 + .24, x + s + .025, AY0 + .28, PH, 1.24, steel);
  }
  BOX(63.2, BY1 - .24, 64.8, BY1 - .2, .72, 1.2, { tex: l53NameTex, fit: true });
  for (const x of [44, 60, 76]) {
    BOX(x - .05, 32.95, x + .05, 33.75, 1.12, 1.42, { tex: l53DeadLcd, fit: true });
    BOX(x + 2.98, 30.7, x + 3.02, 31.7, 1.18, 1.44, { tex: l53HangTex, fit: true });
    for (const [px, py] of [[x, 33.1], [x, 33.6], [x + 3, 30.9], [x + 3, 31.5]]) BOX(px - .012, py - .012, px + .012, py + .012, 1.42, 1.66, dark);
  }
  for (const x of [57.6, 73.6]) BOX(x, 30.3, x + .3, 30.55, PH, .66, { tex: l53Steel, solid: true });

  // ---- 地下への階段（たまにだけ現れる） ----
  const sx = 82.5, stairs = { on: false, x: sx, y: 31, boxes: [
    BOX(sx, 30.35, sx + 2.6, 31.65, PH, 1.3, { tex: l53Asphalt, hidden: true }),
    BOX(sx - .03, 30.35, sx, 31.65, PH, 1.3, { tex: l53StairTex, fit: true, hidden: true }),
  ] };
  stairs.sprite = { x: sx, y: 31, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: '' };
  sprites.push(stairs.sprite);

  // ---- 森：同じ並びが 8x8 マスごとに繰り返す ----
  const trees = [];
  for (let k = 0; k < 40 && trees.length < 7; k++) {
    const t = { x: .5 + R() * 7, y: .5 + R() * 7, r: .06 + R() * .07 };
    if (trees.every(o => Math.hypot(o.x - t.x, o.y - t.y) > 1.5)) trees.push(t);
  }
  for (let ty = 0; ty < MH; ty += 8) for (let tx = 0; tx < MW; tx += 8) for (const t of trees) {
    const x = tx + t.x, y = ty + t.y;
    if (y > AY0 - 1.2 && y < BY1 + 1.2) continue;
    BOX(x - t.r, y - t.r, x + t.r, y + t.r, 0, 3.2, { tex: l53Bark });   // 当たり判定は l53Trees（暗くて見えないので、横へすべって避ける）
  }

  // ---- 電車（4 両。update で動かす） ----
  const train = [], { CAR, CARS } = L53;
  for (let k = 0; k < CARS; k++) {
    const off = (k - CARS / 2) * CAR + .1, len = CAR - .2;
    const add = (dx0, y0, dx1, y1, z0, z1, o) => { const b = BOX(0, y0, 0, y1, z0, z1, { hidden: true, ...o }); b.dx0 = off + dx0; b.dx1 = off + dx1; b.moving = true; train.push(b); return b; };
    add(0, 34.12, len, 35.88, .1, 1.36, { tex: l53SideTex[0], fit: true, rep: 2, side: true });
    add(.05, 34.3, len - .05, 35.7, 1.36, 1.41, { col: [92, 92, 88] });
    add(.3, 34.4, len - .3, 35.6, .02, .1, { col: [20, 20, 20] });
    if (k === CARS - 1) add(len, 34.14, len + .02, 35.86, .12, 1.34, { tex: l53FrontTex, fit: true });
    if (!k) add(-.02, 34.14, 0, 35.86, .12, 1.34, { tex: l53FrontTex, fit: true });
    for (const p of [0, 1]) {                        // 「One Good Turn / Deserves Another」の札（ホーム側。左右の読み順は線路を向いて左から）
      const a = len / 2 + (p ? -.72 : 0);
      add(a, 34.09, a + .72, 34.12, 1.16, 1.3, { tex: l53PlateTex[p], fit: true, plate: true });
    }
  }

  const w = createWorld({
    name: 'level53', MW, MH, map, rand: R, LR: 2, fogK: .045, eye: .5, fog: [2, 3, 5], ambient: .018, damp: 0,
    lightRadius: 5, lightPower: 1.5, wallVarRate: [1, 1], ceilStainRate: 0,
    tex: { walls: [l53BlackTex, l53BlackTex, l53BlackTex], floor: l53SoilTex, floors: [l53SoilTex, ...l53TrackTex], ceil: [l53BlackTex, l53BlackTex], light: l53BlackTex, deadLight: l53BlackTex, doors: {} },
    floorVarFn: (x, y) => y >= AY1 && y < BY0 ? 1 + (y & 1) : 0,
    panelFn: (x, y) => lamps[y * MW + x] ? 2 : 0,
  });
  w.noCeil = true; w.sky = [2, 3, 6]; w.boxFar = 46;
  w.baseFogK = w.fogK;
  Object.assign(w, { boxes, sprites, trees, train, stairs, tubes, benches });
  w.spawn = { x: 48.5, y: 32.3, a: .12 };            // ホームの端の方から、奥まで見通す
  return w;
}

// ---------- 走っている電車の中 ----------
function buildL53Car(seed) {
  const R = mulberry32(seed), MW = 14, MH = 4;
  const map = new Uint8Array(MW * MH).fill(T_WALL), boxes = [];
  for (let y = 1; y <= 2; y++) for (let x = 1; x < MW - 1; x++) map[y * MW + x] = 0;
  const BOX = (x0, y0, x1, y1, z0, z1, o) => boxes.push(Object.assign({ x0, y0, x1, y1, z0, z1 }, o));
  for (const x of [1.3, 5.3, 9.3]) for (const s of [0, 1]) {   // 両側の長い座席
    const y0 = s ? 2.62 : 1, y1 = s ? 3 : 1.38;
    BOX(x, y0, x + 3.2, y1, .08, .2, { col: [104, 34, 38], solid: true });
    BOX(x, s ? 2.9 : 1, x + 3.2, s ? 3 : 1.1, .2, .42, { col: [92, 30, 34] });
    for (const e of [-.03, 3.2]) BOX(x + e, y0, x + e + .03, y1, .05, .5, { col: [120, 118, 108] });
  }
  for (const y of [1.42, 2.58]) {
    BOX(1, y - .01, MW - 1, y + .01, .84, .86, { col: [150, 150, 144], map: true });
    for (let x = 1.6; x < MW - 1.2; x += .5) { BOX(x - .006, y - .006, x + .006, y + .006, .74, .84, { col: [120, 112, 96] }); BOX(x - .035, y - .012, x + .035, y + .012, .69, .74, { col: [176, 170, 150] }); }
  }
  const faceTex = new Map();
  for (const y of [1, 2]) { faceTex.set((y * MW) * 4 + 1, l53CarDoorTex); faceTex.set((y * MW + MW - 1) * 4, l53CarDoorTex); }
  for (const x of [4, 8, 12]) { faceTex.set(x * 4 + 3, l53CarDoorTex); faceTex.set((3 * MW + x) * 4 + 2, l53CarDoorTex); }
  const w = createWorld({
    name: 'level53car', MW, MH, map, rand: R, LR: 3, fogK: .05, eye: .52, fog: [6, 6, 5], ambient: .16, damp: 0, lightRadius: 3, lightPower: .7,
    wallVarRate: [1, 1], ceilStainRate: 0,
    tex: { walls: [l53CarWallTex[0], l53CarWallTex[0], l53CarWallTex[0]], floor: l53CarFloorTex, floors: [l53CarFloorTex], ceil: [l53CarCeilTex, l53CarCeilTex], light: l53CarLightTex, deadLight: l53CarCeilTex, doors: {} },
    panelFn: (x, y) => y === 1 && x % 2 === 0 ? 2 : 0,
  });
  w.boxes = boxes; w.faceTex = faceTex; w.sprites = [];
  w.spawn = { x: 4.5, y: 2, a: 0 };
  return w;
}
