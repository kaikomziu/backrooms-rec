// ---------- Level 0.3（The Icy Rooms：凍りついた部屋）の地形 ----------
// ・造りは Level 0 とほとんど同じ。ただし何もかもが青白く凍り、氷の塊やつららがある
// ・壁の通気口から、霜の霧が吹き出し続けている
// ・Backrooms Remodeling Co. の作業員が残したヒーター・工具箱・ノートパソコン（メールログ）がある
// ・オフィスのような木の扉から出られる（先は Level 4）
const T_L03VENT = 54, T_L03EXIT = 55;

function buildLevel03(seed) {
  const R = mulberry32(seed);
  const MW = 64, MH = 64, B = 8, n = MW * MH, sx = 32, sy = 32;
  const ri = (a, b) => a + ((R() * (b - a + 1)) | 0);
  let map, dist;
  const set = (x, y) => { if (x > 0 && y > 0 && x < MW - 1 && y < MH - 1) map[y * MW + x] = T_WALL; };
  const clr = (x, y) => { if (x > 0 && y > 0 && x < MW - 1 && y < MH - 1) map[y * MW + x] = 0; };
  const seg = (x, y, len, horiz) => { for (let k = 0; k < len; k++) horiz ? set(x + k, y) : set(x, y + k); };
  const icy = new Uint8Array((MW / B) * (MH / B));     // 氷がひどい区画

  for (let tries = 0; ; tries++) {
    map = new Uint8Array(n);
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++)
      if (x === 0 || y === 0 || x === MW - 1 || y === MH - 1) map[y * MW + x] = T_WALL;
    for (let by = 0; by < MH / B; by++) for (let bx = 0; bx < MW / B; bx++) {
      const x0 = bx * B, y0 = by * B, t = R();
      icy[by * (MW / B) + bx] = R() < .25 ? 1 : 0;
      if (t < .25) {                         // 柱の並ぶ広間
        for (let y = y0; y < y0 + B; y++) for (let x = x0; x < x0 + B; x++) if (x % 3 === 1 && y % 3 === 1 && R() < .8) set(x, y);
      } else if (t < .6) {                   // 壁の切れ端が散らばる
        for (let k = 0; k < 7; k++) seg(x0 + ri(0, B - 1), y0 + ri(0, B - 1), ri(2, 5), R() < .5);
      } else if (t < .85) {                  // 入口つきの部屋
        const ax = x0 + 1, ay = y0 + 1, bx2 = x0 + B - 2, by2 = y0 + B - 2;
        seg(ax, ay, bx2 - ax + 1, true); seg(ax, by2, bx2 - ax + 1, true); seg(ax, ay, by2 - ay + 1, false); seg(bx2, ay, by2 - ay + 1, false);
        for (let k = 0; k < 2 + (R() < .5 ? 1 : 0); k++) {
          const side = ri(0, 3), p = ri(1, B - 4);
          if (side === 0) clr(ax + p, ay); else if (side === 1) clr(ax + p, by2); else if (side === 2) clr(ax, ay + p); else clr(bx2, ay + p);
        }
      } else {                               // 細い通路
        for (let y = y0; y < y0 + B; y += 2) for (let x = x0; x < x0 + B; x += 2) { set(x, y); if (R() < .6) R() < .5 ? set(x + 1, y) : set(x, y + 1); }
      }
    }
    for (let y = sy - 2; y <= sy + 2; y++) for (let x = sx - 2; x <= sx + 2; x++) map[y * MW + x] = 0;
    dist = bfs({ MW, MH, map }, sx, sy);
    let reach = 0, open = 0;
    for (let i = 0; i < n; i++) { if (!map[i]) open++; if (dist[i] >= 0) reach++; }
    if (reach > open * .8 || tries > 20) break;
  }
  for (let i = 0; i < n; i++) if (!map[i] && dist[i] < 0) map[i] = T_WALL;
  const isIcy = (x, y) => icy[((y / B) | 0) * (MW / B) + ((x / B) | 0)];

  // 通路に面した壁
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const walls = [];
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
    const i = y * MW + x;
    if (map[i] !== T_WALL) continue;
    const f = N4.find(([dx, dy]) => dist[(y + dy) * MW + x + dx] >= 0);
    if (f) walls.push({ i, x, y, nx: f[0], ny: f[1] });
  }
  for (let k = walls.length - 1; k > 0; k--) { const j = (R() * (k + 1)) | 0; [walls[k], walls[j]] = [walls[j], walls[k]]; }
  let maxD = 0; for (let i = 0; i < n; i++) maxD = Math.max(maxD, dist[i]);
  const front = wl => dist[(wl.y + wl.ny) * MW + wl.x + wl.nx];

  // ---- 出口：遠くの壁に、オフィスのような扉 ----
  const exitW = walls.find(wl => front(wl) > maxD * .8) || walls[0];
  map[exitW.i] = T_L03EXIT;
  // ---- 通気口 ----
  const vents = [];
  for (const wl of walls) {
    if (vents.length >= 16) break;
    if (map[wl.i] !== T_WALL || front(wl) < 6 || vents.some(v => Math.hypot(v.x - wl.x, v.y - wl.y) < 8)) continue;
    map[wl.i] = T_L03VENT; vents.push(wl);
  }
  // ---- 氷に覆われた壁 ----
  const cellTex = new Map();
  for (const wl of walls) if (map[wl.i] === T_WALL && (isIcy(wl.x, wl.y) ? R() < .6 : R() < .06)) cellTex.set(wl.i, l03WallTex[3]);

  // ---- 置物 ----
  const sprites = [];
  const taken = (x, y, d) => sprites.some(s => s.r && Math.hypot(s.x - x, s.y - y) < d);
  const freeSpot = (minD = 4, icyOnly = false) => {
    for (let t = 0; t < 80; t++) {
      const x = ri(1, MW - 2), y = ri(1, MH - 2), i = y * MW + x;
      if (map[i] || dist[i] < minD || (icyOnly && !isIcy(x, y)) || taken(x + .5, y + .5, 1.8)) continue;
      return { x: x + .5, y: y + .5 };
    }
    return null;
  };
  // 作業員の宿営地：ヒーター（あたたまれる）と工具箱
  const heaters = [];
  for (let k = 0; k < 7; k++) {
    const p = freeSpot(6);
    if (!p) continue;
    sprites.push({ x: p.x, y: p.y, w: .45, h: .5, tex: l03HeaterSprite, r: .22, lit: 1.4, use: 'l03heater' });
    heaters.push(p);
    if (R() < .7) sprites.push({ x: p.x + .7, y: p.y + .3, w: .5, h: .3, tex: l03ToolboxSprite, r: .2 });
  }
  // ノートパソコン（メールログ）
  for (let k = 0; k < 8; k++) {
    const p = freeSpot(3);
    if (p) sprites.push({ x: p.x, y: p.y, w: .55, h: .45, tex: l03LaptopSprite, r: .25, use: 'l03mail' });
  }
  // 氷の塊・つらら
  for (let k = 0; k < 40; k++) {
    const p = freeSpot(3, k < 28);
    if (p) sprites.push({ x: p.x + (R() - .5) * .4, y: p.y + (R() - .5) * .4, w: .6 + R() * .6, h: .3 + R() * .25, tex: l03IceSprite, r: .3 });
  }
  for (let k = 0; k < 40; k++) {
    const x = ri(1, MW - 2), y = ri(1, MH - 2);
    if (map[y * MW + x] || dist[y * MW + x] < 0) continue;
    sprites.push({ x: x + .2 + R() * .6, y: y + .2 + R() * .6, w: .6 + R() * .5, h: 1, tex: l03IcicleSprite, r: 0, noShadow: true });
  }

  // ---- 照明：Level 0 と同じ並び。凍って切れているものが多い ----
  const grid = new Uint8Array(n);
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++)
    if (x % 3 === 1 && y % 2 === 1) grid[y * MW + x] = R() < (isIcy(x, y) ? .45 : .8) ? 2 : 1;

  const w = createWorld({
    name: 'level03', MW, MH, map, rand: R, LR: 3, fogK: .05, eye: .5, fog: [96, 150, 156], ambient: .55,
    lightRadius: 5, lightPower: 1.7, wallVarRate: [.45, .8], ceilStainRate: .2,
    tex: { walls: [l03WallTex[0], l03WallTex[1], l03WallTex[2]], floor: l03FloorTex[0], floors: l03FloorTex, ceil: l03CeilTex,
      light: l03LightTex, deadLight: l03DeadLightTex, doors: { [T_L03VENT]: l03VentTex, [T_L03EXIT]: l03ExitTex } },
    floorVarFn: (x, y) => (isIcy(x, y) ? Math.sin(x * 1.3 + y * .7) > -.3 : Math.sin(x * .9 + seed % 13) * Math.sin(y * .8) > .75) ? 1 : 0,
    panelFn: (cx, cy) => grid[cy * MW + cx],
  });
  w.cellTex = cellTex;
  w.sprites = sprites;
  w.vents = vents;
  w.heaters = heaters;
  w.exit = exitW;
  w.spawn = { x: sx + .5, y: sy + .5, a: R() * Math.PI * 2 };
  return w;
}
