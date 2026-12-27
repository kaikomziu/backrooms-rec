// ---------- Level 7（Thalassophobia：海洋恐怖症）の地形 ----------
// ・どこまでも続く、明るい海。空は白っぽく曇っていて、遠くは霧にかすむ
// ・ときどき家が浮かんでいる。中はほとんど浸水していて、家具が半分沈んでいる
// ・ときどき青緑の鍾乳洞がある。奥の入口の先は Level 37、水の無い横穴の先は Level 8
// ・ある家の部屋には「EXIT」と書かれた扉があり、先は Level 4。部屋のベッドで眠ると Level 178（作るまでは、眠れない）
const T_L7EXIT = 61, T_L7HOLE = 62, T_L7DINE = 212;   // T_L7DINE：部屋の「BUFFET」の扉（Level 6.1η へ）
const l7DineTex = (() => { let t; return () => t ||= withEmit(bfDoorTex(l7InWall[0], 'BUFFET', '#0a2230', '#ffe08a', true), (x, y, r, g, b) => (r > 240 && g > 200 ? 200 : 0)); })();

function buildLevel7(seed) {
  const R = mulberry32(seed);
  const MW = 128, MH = 128, n = MW * MH;
  const map = new Uint8Array(n);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (x === 0 || y === 0 || x === MW - 1 || y === MH - 1) map[y * MW + x] = T_WALL;
  const ceilMask = new Uint8Array(n), zone = new Uint8Array(n);   // zone：0 海 / 1 家の中 / 2 洞窟
  const faceTex = new Map(), cellTex = new Map(), boxes = [], sprites = [], houses = [], caves = [];
  const BOX = (x0, y0, x1, y1, z0, z1, o) => { const b = Object.assign({ x0, y0, x1, y1, z0, z1 }, o); boxes.push(b); return b; };
  const wood = woodFloorTex.near, cloth = l61ClothTex;
  const FACES = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  // 4x4 の区画に、家（11 軒くらい）と洞窟（2 つ）を置く。残りは何もない海
  const slots = [];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) slots.push([i, j]);
  for (let k = slots.length - 1; k > 0; k--) { const q = (R() * (k + 1)) | 0; [slots[k], slots[q]] = [slots[q], slots[k]]; }
  const kinds = slots.map((_, k) => k < 2 ? 'cave' : k < 13 ? 'house' : 'sea');

  slots.forEach(([i, j], k) => {
    const ox = 2 + i * 31, oy = 2 + j * 31;
    if (kinds[k] === 'house') {
      const w = 8 + ((R() * 5) | 0), h = 7 + ((R() * 4) | 0);
      const hx = ox + 3 + ((R() * (26 - w)) | 0), hy = oy + 3 + ((R() * (26 - h)) | 0);
      const house = { x0: hx, y0: hy, x1: hx + w, y1: hy + h, idx: houses.length, beds: [] };
      houses.push(house);
      const inside = (x, y) => x > hx && x < hx + w && y > hy && y < hy + h;
      for (let y = hy; y <= hy + h; y++) for (let x = hx; x <= hx + w; x++) {
        const i0 = y * MW + x;
        ceilMask[i0] = 1;
        if (inside(x, y)) { zone[i0] = 1; continue; }
        map[i0] = T_WALL;
      }
      // 間仕切り（広い家だけ）
      let part = -1;
      if (w >= 10) {
        part = hx + (w >> 1);
        const gap = hy + 1 + ((R() * (h - 1)) | 0);
        for (let y = hy + 1; y < hy + h; y++) if (y !== gap) map[y * MW + part] = T_WALL;
      }
      // 海へ出入りできる戸口（1〜2 か所）
      const ring = [];
      for (let x = hx + 2; x < hx + w - 1; x++) { ring.push([x, hy, 0, 1]); ring.push([x, hy + h, 0, -1]); }
      for (let y = hy + 2; y < hy + h - 1; y++) { ring.push([hx, y, 1, 0]); ring.push([hx + w, y, -1, 0]); }
      for (let k2 = ring.length - 1; k2 > 0; k2--) { const q = (R() * (k2 + 1)) | 0; [ring[k2], ring[q]] = [ring[q], ring[k2]]; }
      const doors = 1 + (R() < .5 ? 1 : 0);
      for (let d = 0; d < doors; d++) { const [x, y] = ring[d]; if (x !== part) { map[y * MW + x] = 0; zone[y * MW + x] = 1; } }
      const rest = ring.slice(doors).filter(([x]) => x !== part);
      // 窓
      const win = new Set();
      for (const [x, y] of rest) if (R() < .4) win.add(y * MW + x);
      house.win = win;
      // EXIT の扉（家によっては）
      house.exit = null;
      if (houses.length % 4 === 2 && rest.length) {
        const cand = rest.find(([x, y]) => !win.has(y * MW + x));
        if (cand) { map[cand[1] * MW + cand[0]] = T_L7EXIT; house.exit = { x: cand[0], y: cand[1], nx: cand[2], ny: cand[3] }; }
      }
      // 「BUFFET」の扉（3 軒に 1 軒。EXIT の扉とは別の壁）
      if (houses.length % 3 === 1) { const c = rest.find(([x, y]) => !win.has(y * MW + x) && map[y * MW + x] === T_WALL); if (c) { map[c[1] * MW + c[0]] = T_L7DINE; house.dine = { x: c[0], y: c[1], nx: c[2], ny: c[3] }; } }
      // 面ごとの絵
      for (let y = hy; y <= hy + h; y++) for (let x = hx; x <= hx + w; x++) {
        const i0 = y * MW + x;
        if (!map[i0]) continue;
        FACES.forEach(([dx, dy], face) => {
          const nx = x + dx, ny = y + dy;
          const into = inside(nx, ny);
          let t;
          if (map[i0] === T_L7EXIT) t = into ? l7ExitTex : l7ClapTex;
          else if (map[i0] === T_L7DINE) t = into ? l7DineTex() : l7ClapTex;
          else if (win.has(i0)) t = into ? l7WinInTex : l7WinOutTex;
          else if (into) t = R() < .12 ? l7FrameTex : l7InWallTex[(x + y) % 2];
          else t = l7ClapTex;
          faceTex.set(i0 * 4 + face, t);
        });
      }
      // 屋根（外から見ると、壁の上に屋根が載っている）
      const roof = { col: [86, 80, 76], tex: wood, ts: 48 };
      BOX(hx - .25, hy - .25, hx + w + 1.25, hy + h + 1.25, 1, 1.07, roof);
      BOX(hx + .4, hy + .6, hx + w + .6, hy + h + .4, 1.07, 1.16, roof);
      BOX(hx + 1.2, hy + 1.6, hx + w - .2, hy + h - .6, 1.16, 1.24, roof);
      const chx = hx + 1.5 + R() * (w - 3);
      BOX(chx, hy + 1.5, chx + .5, hy + 2, 1.1, 1.45, { tex: l61Brick, ts: 64 });

      // 家具（半分沈んでいる）
      const rooms = part > 0 ? [[hx + 1, part - 1], [part + 1, hx + w - 1]] : [[hx + 1, hx + w - 1]];
      const taken = [house.exit, house.dine].filter(Boolean).flatMap(d => [1, -1].map(k => [d.x + d.nx * k, d.y + d.ny * k, d.x + d.nx * k + 1, d.y + d.ny * k + 1]));   // 扉の前は空けておく
      const free = (x0, y0, x1, y1) => taken.every(b => x1 < b[0] - .2 || x0 > b[2] + .2 || y1 < b[1] - .2 || y0 > b[3] + .2);
      const place = (rx0, rx1, wdt, dep) => {
        for (let t = 0; t < 20; t++) {
          const x0 = rx0 + .15 + R() * Math.max(0, rx1 - rx0 + 1 - wdt - .3), y0 = hy + 1.15 + R() * Math.max(0, h - 1 - dep - .3);
          if (free(x0, y0, x0 + wdt, y0 + dep)) { taken.push([x0, y0, x0 + wdt, y0 + dep]); return [x0, y0]; }
        }
        return null;
      };
      rooms.forEach(([rx0, rx1], ri) => {
        // ベッド（眠れる）
        if (ri === 0 || R() < .4) {
          const p = place(rx0, rx1, 1.2, 2);
          if (p) {
            const [x0, y0] = p;
            BOX(x0, y0, x0 + 1.2, y0 + 2, -.25, .04, { tex: wood, ts: 64, solid: true });
            BOX(x0 + .06, y0 + .06, x0 + 1.14, y0 + 1.94, .04, .1, { tex: cloth, col: [210, 206, 196], ts: 128 });
            BOX(x0 + .15, y0 + .12, x0 + 1.05, y0 + .45, .1, .14, { tex: cloth, col: [230, 228, 220], ts: 128 });
            BOX(x0, y0 - .06, x0 + 1.2, y0, -.25, .36, { tex: wood, ts: 64 });
            const s = { x: x0 + .6, y: y0 + 1, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: 'l7bed' };
            if (l20Has('Level 178')) { sprites.push(s); house.beds.push(s); }
          }
        }
        // テーブルと椅子
        if (R() < .8) {
          const p = place(rx0, rx1, 1.1, .8);
          if (p) {
            const [x0, y0] = p;
            BOX(x0, y0, x0 + 1.1, y0 + .8, .04, .08, { tex: wood, ts: 64, solid: true });
            for (const [lx, ly] of [[x0 + .05, y0 + .05], [x0 + .97, y0 + .05], [x0 + .05, y0 + .67], [x0 + .97, y0 + .67]]) BOX(lx, ly, lx + .08, ly + .08, -.3, .04, { tex: wood, ts: 64 });
            for (const s of [-1, 1]) {
              const cx = x0 + .55 + s * .75, cy = y0 + .2 + R() * .3;
              BOX(cx - .18, cy - .18, cx + .18, cy + .18, -.06, -.02, { tex: wood, ts: 64 });
              const bx = cx + s * .16;
              BOX(bx - .025, cy - .18, bx + .025, cy + .18, -.02, .22, { tex: wood, ts: 64 });
            }
          }
        }
        // 箪笥・棚
        if (R() < .7) {
          const p = place(rx0, rx1, .9, .45);
          if (p) { const [x0, y0] = p; BOX(x0, y0, x0 + .9, y0 + .45, -.3, .5, { tex: wood, ts: 48, col: [150, 120, 100], solid: true }); BOX(x0 - .03, y0 - .03, x0 + .93, y0 + .48, .5, .53, { tex: wood, ts: 48 }); }
        }
        // ソファ
        if (R() < .4) {
          const p = place(rx0, rx1, 1.6, .7);
          if (p) {
            const [x0, y0] = p, col = [[120, 60, 50], [70, 90, 80], [120, 110, 80]][(R() * 3) | 0];
            BOX(x0, y0, x0 + 1.6, y0 + .7, -.2, .05, { tex: cloth, col, ts: 128, solid: true });
            BOX(x0, y0, x0 + 1.6, y0 + .16, .05, .25, { tex: cloth, col, ts: 128 });
          }
        }
        // 浮いている物（本・木箱・板きれ）
        for (let q = 0; q < 4; q++) {
          const x = rx0 + .3 + R() * (rx1 - rx0 + .4), y = hy + 1.3 + R() * (h - 1.6), s = .08 + R() * .15;
          if (!free(x - s, y - s, x + s, y + s)) continue;
          BOX(x - s, y - s * .7, x + s, y + s * .7, -.03, .015 + R() * .02, { col: [[140, 110, 70], [90, 70, 50], [180, 170, 150]][(R() * 3) | 0] });
        }
      });
    } else if (kinds[k] === 'cave') {
      // 岩のかたまり（楕円）の中に、うねった通路と、鍾乳石の広間
      const cx = ox + 15, cy = oy + 15, rx = 10 + R() * 2, ry = 8 + R() * 2;
      const cave = { cx, cy, rx, ry, cells: [] };
      caves.push(cave);
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + (R() - .5) * .12;
        if (q > 1) continue;
        const i0 = y * MW + x;
        map[i0] = T_WALL; ceilMask[i0] = 1; cellTex.set(i0, l7RockTex);
      }
      // 通路：外の端から中心へ、ふらつきながら掘る
      const a0 = R() * Math.PI * 2;
      let px = cx + Math.cos(a0) * (rx + 1), py = cy + Math.sin(a0) * (ry + 1);
      const dig = (x, y) => { const i0 = (y | 0) * MW + (x | 0); if (map[i0] === T_WALL && cellTex.get(i0) === l7RockTex) { map[i0] = 0; zone[i0] = 2; cave.cells.push(i0); } };
      for (let s = 0; s < 120; s++) {
        const d = Math.hypot(cx - px, cy - py);
        if (d < 1) break;
        const a = Math.atan2(cy - py, cx - px) + Math.sin(s * .35) * .9;
        px += Math.cos(a) * .5; py += Math.sin(a) * .5;
        dig(px, py); dig(px + .6, py); dig(px, py + .6);
      }
      for (let y = -3; y <= 3; y++) for (let x = -4; x <= 4; x++) if ((x / 4.2) ** 2 + (y / 3.2) ** 2 < 1) dig(cx + x, cy + y);
      // 奥の入口（広間の端の岩）
      for (let x = Math.floor(cx + 5); x < cx + rx; x++) {
        const i0 = Math.floor(cy) * MW + x;
        if (map[i0] === T_WALL) { map[i0] = T_L7HOLE; cellTex.delete(i0); cave.hole = { x, y: Math.floor(cy) }; break; }
      }
      // 水面より高い所に開いた、乾いた横穴（先は Level 8）：広間のまわりの岩のどこか
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0]]) {
        let x = Math.floor(cx), y = Math.floor(cy), k = 0;
        while (k < 8 && map[y * MW + x] === 0) { x += dx; y += dy; k++; }
        const i0 = y * MW + x;
        if (k > 6 || map[i0] !== T_WALL) continue;
        map[i0] = T_L7DRY; cellTex.delete(i0); cave.dry = { x, y, nx: -dx, ny: -dy };
        break;
      }
      // 鍾乳石（天井から）と石筍（水から）
      for (const i0 of cave.cells) {
        if (R() > .35) continue;
        const x = i0 % MW + .2 + R() * .6, y = ((i0 / MW) | 0) + .2 + R() * .6, s = .05 + R() * .06, len = .15 + R() * .3;
        const rock = { col: [120, 230, 200], tex: l7Rock, ts: 64 };
        BOX(x - s, y - s, x + s, y + s, 1 - len * .5, 1, rock);
        BOX(x - s * .6, y - s * .6, x + s * .6, y + s * .6, 1 - len * .85, 1 - len * .5, rock);
        BOX(x - s * .25, y - s * .25, x + s * .25, y + s * .25, 1 - len, 1 - len * .85, rock);
        if (R() < .3) { BOX(x - s * 1.2, y - s * 1.2, x + s * 1.2, y + s * 1.2, -.2, len * .4, rock); BOX(x - s * .5, y - s * .5, x + s * .5, y + s * .5, len * .4, len * .7, rock); }
      }
    }
  });

  const w = createWorld({
    name: 'level7', MW, MH, map, rand: R, LR: 2, fogK: .035, eye: .3, fog: [14, 15, 15], ambient: .9,
    lightRadius: 1, lightPower: 0, wallVarRate: [1, 1], ceilStainRate: 0,
    tex: { walls: [l7HazeTex, l7HazeTex, l7HazeTex], floor: l7WaterTex[0], floors: [l7WaterTex[0]], ceil: [l7CeilTex, l7CaveCeilTex],
      light: l7CeilTex, deadLight: l7CeilTex, doors: { [T_L7EXIT]: l7ExitTex, [T_L7HOLE]: l7HoleTex, [T_L7DINE]: l7DineTex(), [T_L7DRY]: l7DryTex } },
    floorVarFn: () => 0,
    panelFn: () => 0,
  });
  w.faceTex = faceTex; w.cellTex = cellTex; w.ceilMask = ceilMask; w.boxes = boxes; w.sprites = sprites;
  w.zone = zone; w.houses = houses; w.caves = caves;
  w.water = true; w.reflect = .45; w.sky = [250, 262, 272]; w.skyLow = [170, 184, 190];
  w.baseFogK = .035;
  for (const c of caves) for (const i0 of c.cells) w.ceilVar[i0] = 1;
  // 明るさ：海の上は明るい。家の中は薄暗く、窓の近くだけ明るい。洞窟は青緑に薄暗い
  const LR = w.LR, LW = MW * LR;
  for (const m of [w.lmap, w.fmap]) for (let j = 0; j < MH * LR; j++) for (let i = 0; i < LW; i++) {
    const idx = j * LW + i;
    if (m[idx] < 0) continue;
    const px = (i + .5) / LR, py = (j + .5) / LR, z = zone[(py | 0) * MW + (px | 0)];
    if (z === 2) { m[idx] = .55; continue; }
    const hs = houses.find(hh => px > hh.x0 && px < hh.x1 + 1 && py > hh.y0 && py < hh.y1 + 1);
    if (!hs) continue;
    let L = .42;
    for (const wi of hs.win) { const d = Math.hypot(wi % MW + .5 - px, ((wi / MW) | 0) + .5 - py); if (d < 4) L += .25 * (1 - d / 4); }
    m[idx] = Math.min(.9, L);
  }
  // 着く場所：EXIT の無い家の中
  const hs = houses.filter(hh => !hh.exit);
  const h0 = hs.length ? hs[(R() * hs.length) | 0] : houses[0];
  let sp = null;
  for (let t = 0; t < 200 && !sp; t++) {
    const x = h0.x0 + 1.3 + R() * (h0.x1 - h0.x0 - 1.6), y = h0.y0 + 1.3 + R() * (h0.y1 - h0.y0 - 1.6);
    if (solidIn(w, x, y) || boxes.some(b => b.solid && x > b.x0 - .35 && x < b.x1 + .35 && y > b.y0 - .35 && y < b.y1 + .35)) continue;
    sp = { x, y, a: R() * Math.PI * 2 };
  }
  w.spawn = sp || { x: 64.5, y: 64.5, a: 0 };
  if (typeof pfPut7 === 'function') pfPut7(w, seed);   // 黄色いアヒル（Level Fun へ）
  return w;
}
