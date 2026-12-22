// ---------- Level 110η（エレベーター）の地形 ----------
// ・床 1.1m × 1.4m ほどの、11 人乗りのエレベーター。扉以外の面に手すり、扉の向かいには半分ほどを占める鏡
// ・すべて立体の箱で作る。鏡は、裏側に「左右が逆のかご」をもうひとつ作って映しているように見せる
// ・かごの中の座標（扉の中央の床が 0,0）：lx は扉に向かって右がプラス、ly は扉から奥へ
const L110 = { HW: .4, D: 1, DX0: -.32, DX1: .2, DH: .88, PY: .06 };   // 幅の半分 / 奥行き / 扉の左右の端 / 扉の高さ / 操作盤の面
// ボタンの場所 [lx, z]
const L110_BTN = { emg: [.3, .855], open: [.265, .8], close: [.335, .8], 7: [.335, .75], 6: [.265, .715], 5: [.335, .68], 4: [.265, .645], 3: [.335, .61], 2: [.265, .575], 1: [.335, .54] };

// かごを作る。P：扉の中央（床）の場所 / n：扉から外への向き / mirror：鏡の裏のかごも作るか
function l110Cabin(boxes, P, n, mirror) {
  const r = [-n[1], n[0]], d = [-n[0], -n[1]], { HW, D, DX0, DX1, DH, PY } = L110;
  const at = (lx, ly) => [P[0] + r[0] * lx + d[0] * ly, P[1] + r[1] * lx + d[1] * ly];
  const put = (b, lx0, ly0, lx1, ly1) => { const p = at(lx0, ly0), q = at(lx1, ly1); b.x0 = Math.min(p[0], q[0]); b.x1 = Math.max(p[0], q[0]); b.y0 = Math.min(p[1], q[1]); b.y1 = Math.max(p[1], q[1]); };
  const c = { P, n, at, boxes, btn: {}, parts: [], toLocal: (x, y) => [(x - P[0]) * r[0] + (y - P[1]) * r[1], (x - P[0]) * d[0] + (y - P[1]) * d[1]] };
  // 箱を置く（鏡の裏にも、向きを逆にして置く）。戻り値：[本物, 鏡の中]
  c.add = (lx0, ly0, lx1, ly1, z0, z1, o, noMirror) => {
    const pair = [Object.assign({ z0, z1 }, o)];
    if (mirror && !noMirror) pair.push(Object.assign({ z0, z1, L: .78, mir: true }, o, { flip: true }));
    pair.move = (a, b, e, f) => { put(pair[0], a, b, e, f); if (pair[1]) put(pair[1], a, 2 * D - f, e, 2 * D - b); };
    pair.set = o => pair.forEach(b => Object.assign(b, o));
    pair.move(lx0, ly0, lx1, ly1);
    c.boxes.push(...pair);
    return pair;
  };
  const felt = { tex: l110Felt }, steel = { tex: l110Steel }, trim = { tex: l110Trim }, brass = { col: [176, 150, 84] };
  // 床・天井・壁
  c.add(-HW, 0, HW, D, 0, .004, { tex: l110Carpet });
  c.add(-.27, .06, .22, .8, .004, .008, { tex: l110Mat });
  c.add(-HW, 0, HW, D, .985, .999, steel);
  c.add(-.2, .3, .2, .68, .975, .985, { col: [250, 250, 240], emit: 1.15 });          // 照明
  c.add(-.16, .8, .16, .9, .972, .985, { col: [70, 72, 72] });                          // エアコンの吹き出し口
  for (let k = 0; k < 3; k++) c.add(-.15, .815 + k * .028, .15, .823 + k * .028, .969, .972, { col: [170, 172, 170] });
  c.add(-.5, -.02, -HW, D, 0, 1, felt); c.add(HW, -.02, .5, D, 0, 1, felt);
  // 扉の面：左の枠・右の操作盤の柱・上の枠・敷居
  c.add(-.5, -.03, DX0, .03, 0, 1, steel); c.add(DX0 - .02, .03, DX0, .045, 0, DH, trim);
  c.add(DX1, -.03, .5, PY - .004, 0, 1, steel); c.add(DX1 - .004, .03, DX1 + .012, PY + .002, 0, DH, trim);
  c.add(DX0, -.03, DX1, .03, DH, 1, steel);
  c.add(DX0, -.03, DX1, .045, .004, .01, { col: [150, 150, 146] });
  // 操作盤・表示器・ボタン
  c.add(.225, PY - .004, .375, PY, .47, .955, { tex: l110PanelTex, fit: true });
  c.disp = c.add(.25, PY, .35, PY + .003, .888, .942, { tex: l110DispTex['--'], fit: true });
  for (const k in L110_BTN) { const [x, z] = L110_BTN[k], w = k === 'emg' ? .034 : .021; c.btn[k] = c.add(x - w, PY, x + w, PY + .006, z - .014, z + .014, { tex: l110BtnTex[k][0], fit: true }); }
  // 手すり（左右と奥）
  for (const s of [-1, 1]) {
    c.add(s * (HW - .05), .16, s * (HW - .03), D - .05, .37, .392, brass);
    for (const y of [.24, .82]) c.add(s * (HW - .045), y, s * HW, y + .02, .355, .375, trim);
  }
  c.add(-.34, D - .05, .34, D - .03, .37, .392, brass);
  for (const x of [-.28, .26]) c.add(x, D - .045, x + .02, D, .355, .375, trim);
  // 奥の壁：上の半分ほどが鏡
  if (mirror) {
    c.add(-HW, D - .006, HW, D + .006, 0, .45, felt, true); c.add(-HW, D - .006, HW, D + .006, .95, 1, felt, true);
    for (const s of [-1, 1]) c.add(s * (HW - .035), D - .006, s * HW, D + .006, .45, .95, felt, true);
    for (const z of [.445, .945]) c.add(-HW + .03, D - .01, HW - .03, D + .01, z, z + .01, trim, true);
    for (const s of [-1, 1]) c.add(s * (HW - .035), D - .01, s * (HW - .027), D + .01, .445, .955, trim, true);
  } else {
    c.add(-HW, D - .03, HW, D - .015, 0, 1, felt);
    c.add(-HW + .035, D - .034, HW - .035, D - .03, .45, .95, { tex: l110Mirror });
  }
  // 扉（中央から左右に開く）と注意書き
  const lf = c.add(DX0, 0, 0, .02, 0, DH, steel), rt = c.add(0, 0, DX1, .02, 0, DH, steel), mid = (DX0 + DX1) / 2, half = (DX1 - DX0) / 2;
  const st = [0, 1].map(k => c.add(0, .02, .01, .022, .47, .56, { tex: l110StickerTex[k], fit: true }));
  c.setDoor = open => {
    const e = half * open;
    lf.move(DX0, 0, mid - e - .002, .02); rt.move(mid + e + .002, 0, DX1, .02);
    lf.set({ hidden: open > .985 }); rt.set({ hidden: open > .985 });
    st[0].move(mid - e - .1, .02, mid - e - .025, .022); st[1].move(mid + e + .025, .02, mid + e + .1, .022);
    st.forEach(s => s.set({ hidden: half - e < .1 }));
  };
  c.setDoor(1);
  return c;
}
// かごの出入り口のあたりで、そこに立てないか（lx, ly はかごの中の座標）
function l110Blocked(lx, ly, open) {
  if (ly > L110.D - .13) return true;
  if (ly >= .2) return Math.abs(lx) > L110.HW - .13;
  if (ly > -.16) return !open || lx < L110.DX0 + .1 || lx > L110.DX1 - .1;
  return false;
}
// 扉を通りやすいように、少しだけ中央へ寄せる
function l110Guide(c, dt) {
  const [lx, ly] = c.toLocal(cam.x, cam.y);
  if (ly < -.6 || ly > .32 || Math.abs(lx) > .45) return;
  const to = Math.max(L110.DX0 + .13, Math.min(L110.DX1 - .13, lx)), p = c.at(lx + (to - lx) * Math.min(1, dt * 7 * walkAmt), ly);
  cam.x = p[0]; cam.y = p[1];
}

function buildLevel110(seed) {
  const MW = 8, MH = 8, map = new Uint8Array(MW * MH).fill(T_WALL);
  for (let y = 1; y <= 5; y++) for (const x of [3, 4]) map[y * MW + x] = 0;   // 北側（y 1〜2）は扉の外。外の見た目は着いた階層に合わせて変える
  const w = createWorld({
    name: 'level110', MW, MH, map, rand: mulberry32(seed), LR: 3, fogK: .015, eye: .73, fog: [40, 40, 38], ambient: .95, damp: 0,
    lightRadius: 1, lightPower: 0, wallVarRate: [1, 1], ceilStainRate: 0,
    tex: { walls: l4WallTex, floor: l4FloorTex[0], floors: [l4FloorTex[0]], ceil: l4CeilTex, light: l4LightTex, deadLight: l4EmptyFixtureTex, doors: { [T_L4WIN]: l4WinTex } },
    panelFn: () => 0,
  });
  w.boxes = [];
  w.cabin = l110Cabin(w.boxes, [4, 3], [0, -1], true);
  // 鏡に映る自分
  w.self = { x: 4, y: 4.5, w: .5, h: .84, tex: l110SelfSprite, r: 0, noShadow: true };
  w.sprites = [w.self];
  w.spawn = { x: 4, y: 3.62, a: -Math.PI / 2 };
  return w;
}
// 扉の外を、着いた階層の見た目にする
function l110Outside(w, at) {
  const l0 = at === 'level0';
  Object.assign(w.tex, l0 ? { walls: wallTex, floor: floorTex, floors: [floorTex], ceil: ceilTex } : { walls: l4WallTex, floor: l4FloorTex[0], floors: [l4FloorTex[0]], ceil: l4CeilTex });
  for (const x of [3, 4]) w.map[x] = l0 ? T_WALL : T_L4WIN;
}
