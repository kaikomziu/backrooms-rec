// ---------- Level 1005η（Foxrooms）の地形 ----------
// ・造りは Level 0 によく似ている。ただし壁も床も天井も、照明の光も青い
// ・ところどころの壁が黒くなっている（触れると The Void へ）
// ・床におもちゃの積み木（立体）が散らばっている（つまずいて転ぶと、来る前の階層へ戻る）
// ・ところどころに絵本が落ちている。一部の本は Level 11.111η につながっている（触れると移動）
const T_FXBLACK = 63;

function buildLevel1005(seed) {
  const R = mulberry32(seed);
  const MW = 64, MH = 64, B = 8, n = MW * MH, cx0 = 32, cy0 = 32;
  const ri = (a, b) => a + ((R() * (b - a + 1)) | 0);
  let map, dist;
  const set = (x, y) => { if (x > 0 && y > 0 && x < MW - 1 && y < MH - 1) map[y * MW + x] = T_WALL; };
  const clr = (x, y) => { if (x > 0 && y > 0 && x < MW - 1 && y < MH - 1) map[y * MW + x] = 0; };
  const seg = (x, y, len, horiz) => { for (let k = 0; k < len; k++) horiz ? set(x + k, y) : set(x, y + k); };

  // Level 0 と同じ作り方：区画ごとに、柱の広間・壁の切れ端・入口つきの部屋・細い通路
  for (let tries = 0; ; tries++) {
    map = new Uint8Array(n);
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++)
      if (x === 0 || y === 0 || x === MW - 1 || y === MH - 1) map[y * MW + x] = T_WALL;
    for (let by = 0; by < MH / B; by++) for (let bx = 0; bx < MW / B; bx++) {
      const x0 = bx * B, y0 = by * B, t = R();
      if (t < .3) {
        for (let y = y0; y < y0 + B; y++) for (let x = x0; x < x0 + B; x++) if (x % 3 === 1 && y % 3 === 1 && R() < .8) set(x, y);
      } else if (t < .65) {
        for (let k = 0; k < 6; k++) seg(x0 + ri(0, B - 1), y0 + ri(0, B - 1), ri(2, 5), R() < .5);
      } else if (t < .9) {
        const ax = x0 + 1, ay = y0 + 1, bx2 = x0 + B - 2, by2 = y0 + B - 2;
        seg(ax, ay, bx2 - ax + 1, true); seg(ax, by2, bx2 - ax + 1, true); seg(ax, ay, by2 - ay + 1, false); seg(bx2, ay, by2 - ay + 1, false);
        for (let k = 0; k < 2 + (R() < .5 ? 1 : 0); k++) {
          const side = ri(0, 3), p = ri(1, B - 4);
          if (side === 0) clr(ax + p, ay); else if (side === 1) clr(ax + p, by2); else if (side === 2) clr(ax, ay + p); else clr(bx2, ay + p);
        }
      } else {
        for (let y = y0; y < y0 + B; y += 2) for (let x = x0; x < x0 + B; x += 2) { set(x, y); if (R() < .6) R() < .5 ? set(x + 1, y) : set(x, y + 1); }
      }
    }
    for (let y = cy0 - 2; y <= cy0 + 2; y++) for (let x = cx0 - 2; x <= cx0 + 2; x++) map[y * MW + x] = 0;
    dist = bfs({ MW, MH, map }, cx0, cy0);
    let reach = 0, open = 0;
    for (let i = 0; i < n; i++) { if (!map[i]) open++; if (dist[i] >= 0) reach++; }
    if (reach > open * .8 || tries > 20) break;
  }
  for (let i = 0; i < n; i++) if (!map[i] && dist[i] < 0) map[i] = T_WALL;

  // ---- 黒くなっている壁：通路に面した壁を、ところどころ 2〜3 枚続けて黒く ----
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const faceWalls = [];
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
    const i = y * MW + x;
    if (map[i] === T_WALL && N4.some(([dx, dy]) => dist[(y + dy) * MW + x + dx] >= 0)) faceWalls.push(i);
  }
  const blacks = [];
  for (let k = 0; k < 9; k++) {
    const i = faceWalls[(R() * faceWalls.length) | 0], x = i % MW, y = (i / MW) | 0;
    if (Math.hypot(x - cx0, y - cy0) < 8 || blacks.some(b => Math.hypot(b.x - x, b.y - y) < 10)) continue;
    blacks.push({ x, y });
    map[i] = T_FXBLACK;
    for (const [dx, dy] of N4) if (R() < .5 && map[(y + dy) * MW + x + dx] === T_WALL) map[(y + dy) * MW + x + dx] = T_FXBLACK;
  }

  // ---- おもちゃの積み木（床に散らばる。立体） と 絵本 ----
  const boxes = [], sprites = [], toys = new Set();
  const COLS = [[220, 60, 50], [240, 200, 50], [60, 140, 220], [70, 180, 90], [240, 240, 240]];
  for (let k = 0; k < 260; k++) {
    const x = ri(1, MW - 2), y = ri(1, MH - 2), i = y * MW + x;
    if (map[i] || toys.has(i) || Math.hypot(x - cx0, y - cy0) < 3) continue;
    if (toys.size > 70) break;
    toys.add(i);
    const cnt = 2 + ((R() * 4) | 0);
    for (let q = 0; q < cnt; q++) {
      const px = x + .2 + R() * .6, py = y + .2 + R() * .6, s = .04 + R() * .025, st = R() < .25 ? 1 : 0;
      boxes.push({ x0: px - s, y0: py - s, x1: px + s, y1: py + s, z0: 0, z1: s * 1.6, col: COLS[(R() * COLS.length) | 0] });
      if (st) boxes.push({ x0: px - s * .8, y0: py - s * .8, x1: px + s * .8, y1: py + s * .8, z0: s * 1.6, z1: s * 3, col: COLS[(R() * COLS.length) | 0] });
    }
  }
  const books = [];
  for (let k = 0; k < 200 && books.length < 10; k++) {
    const x = ri(1, MW - 2), y = ri(1, MH - 2), i = y * MW + x;
    if (map[i] || toys.has(i) || books.some(b => Math.hypot(b.x - x, b.y - y) < 7)) continue;
    const px = x + .3 + R() * .4, py = y + .3 + R() * .4, a = R() < .5;
    const col = [[180, 60, 40], [60, 90, 170], [220, 170, 60], [90, 150, 90]][(R() * 4) | 0];
    boxes.push({ x0: px - (a ? .1 : .07), y0: py - (a ? .07 : .1), x1: px + (a ? .1 : .07), y1: py + (a ? .07 : .1), z0: 0, z1: .025, col });
    boxes.push({ x0: px - (a ? .09 : .06), y0: py - (a ? .06 : .09), x1: px + (a ? .09 : .06), y1: py + (a ? .06 : .09), z0: .025, z1: .028, col: [235, 230, 215] });
    const s = { x: px, y: py, w: .3, h: .3, tex: fxFoxSprite, hidden: true, r: 0, use: 'fxbook', portal: books.length % 3 === 1, book: books.length };
    sprites.push(s); books.push({ x, y, s });
  }

  const w = createWorld({
    name: 'level1005', MW, MH, map, rand: R, LR: 2, fogK: .06, eye: .5, fog: [8, 12, 52],
    wallVarRate: [.6, .85], ceilStainRate: .1,
    tex: { walls: fxWallTex, floor: fxFloorTex[0], floors: fxFloorTex, ceil: fxCeilTex, light: fxLightTex, deadLight: fxDeadLightTex,
      doors: { [T_FXBLACK]: fxBlackTex } },
    panelFn: (cx, cy) => lightPattern(cx, cy) ? (R() < .9 ? 2 : 1) : 0,
  });
  w.boxes = boxes; w.sprites = sprites; w.toys = toys; w.books = books; w.blacks = blacks;
  w.baseFogK = w.fogK;
  w.spawn = { x: cx0 + .5, y: cy0 + .5, a: R() * Math.PI * 2 };
  return w;
}
