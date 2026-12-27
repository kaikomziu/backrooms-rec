// ---------- Level 6（Lights Out：消灯）の地形 ----------
// ・造りは Level 0 によく似ている。ただし照明はすべて消え、壁紙も床も天井も真っ黒に煤けている
// ・つながり方は変わらない（いつ来ても同じ地形。変わるのは、どこに着くかだけ）
// ・床のところどころに穴が開いている（落ちると Level 8）
// ・上り階段（先は Level 5）と、潮の匂いのする扉（先は Level 7）がどこかにある
const T_L6STAIRS = 56, T_L6SEA = 57, T_L6DINE = 211;   // T_L6DINE：騒々しい声が聞こえるドア（Level 6.1η へ）
const l6DineTex = (() => { let t; return () => t ||= withMip(canvasTex(l6Walls[1], g => { g.fillStyle = '#1c1a18'; g.fillRect(28, 14, 72, 114); g.fillStyle = '#463426'; g.fillRect(32, 18, 64, 110); g.strokeStyle = '#2a1e16'; g.lineWidth = 3; g.strokeRect(40, 28, 48, 36); g.strokeRect(40, 76, 48, 42); g.fillStyle = '#b89a5c'; g.fillRect(86, 68, 5, 7); g.fillStyle = '#8a7048'; g.fillRect(33, 125, 62, 3); })); })();
const L6_SEED = 60606;          // 地形は固定

function buildLevel6(seed) {
  const R = mulberry32(L6_SEED), RS = mulberry32(seed);     // R：地形（固定） / RS：今回どこに着くか
  const MW = 64, MH = 64, B = 8, n = MW * MH, cx0 = 32, cy0 = 32;
  const ri = (a, b) => a + ((R() * (b - a + 1)) | 0);
  let map, dist;
  const set = (x, y) => { if (x > 0 && y > 0 && x < MW - 1 && y < MH - 1) map[y * MW + x] = T_WALL; };
  const clr = (x, y) => { if (x > 0 && y > 0 && x < MW - 1 && y < MH - 1) map[y * MW + x] = 0; };
  const seg = (x, y, len, horiz) => { for (let k = 0; k < len; k++) horiz ? set(x + k, y) : set(x, y + k); };

  // Level 0 と同じ作り方：8x8 の区画ごとに、柱の広間・壁の切れ端・入口つきの部屋・細い通路
  for (let tries = 0; ; tries++) {
    map = new Uint8Array(n);
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++)
      if (x === 0 || y === 0 || x === MW - 1 || y === MH - 1) map[y * MW + x] = T_WALL;
    for (let by = 0; by < MH / B; by++) for (let bx = 0; bx < MW / B; bx++) {
      const x0 = bx * B, y0 = by * B, t = R();
      if (t < .25) {
        for (let y = y0; y < y0 + B; y++) for (let x = x0; x < x0 + B; x++) if (x % 3 === 1 && y % 3 === 1 && R() < .8) set(x, y);
      } else if (t < .6) {
        for (let k = 0; k < 7; k++) seg(x0 + ri(0, B - 1), y0 + ri(0, B - 1), ri(2, 5), R() < .5);
      } else if (t < .85) {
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

  // ---- 階段と扉：通路に面した壁に埋める（位置は固定。互いに離す） ----
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const walls = [];
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
    const i = y * MW + x;
    if (map[i] !== T_WALL) continue;
    const f = N4.find(([dx, dy]) => dist[(y + dy) * MW + x + dx] >= 0);
    if (f) walls.push({ i, x, y, nx: f[0], ny: f[1] });
  }
  for (let k = walls.length - 1; k > 0; k--) { const j = (R() * (k + 1)) | 0; [walls[k], walls[j]] = [walls[j], walls[k]]; }
  const stairs = walls.find(w => w.x < 20 && w.y > 44);
  const sea = walls.find(w => w.x > 44 && w.y < 20);
  const dine = walls.find(w => w.x > 40 && w.y > 40 && w !== stairs && w !== sea);
  map[stairs.i] = T_L6STAIRS;
  map[sea.i] = T_L6SEA; if (dine) map[dine.i] = T_L6DINE;

  // ---- 落ちているメモ（固定の場所。前にここへ来た人の走り書き） ----
  const sprites = [], notes = [];
  for (let k = 0; k < 60 && notes.length < 9; k++) {
    const x = ri(1, MW - 2), y = ri(1, MH - 2);
    if (map[y * MW + x] || dist[y * MW + x] < 0) continue;
    const p = { x: x + .5, y: y + .5 };
    if (notes.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 8)) continue;
    notes.push(p);
    sprites.push({ x: p.x, y: p.y, w: .5, h: .5, tex: l6NoteSprite, r: 0, use: 'l6note', note: notes.length - 1, noShadow: true });
  }

  // 照明の並びは Level 0 と同じ。すべて消えている
  const w = createWorld({
    name: 'level6', MW, MH, map, rand: R, LR: 2, fogK: .07, eye: .5, fog: [0, 0, 0], ambient: .025, damp: 0,
    lightRadius: 1, lightPower: 0, wallVarRate: [.6, .85], ceilStainRate: .15,
    tex: { walls: l6WallTex, floor: l6FloorTex[0], floors: l6FloorTex, ceil: l6CeilTex, light: l6DeadLightTex, deadLight: l6DeadLightTex,
      doors: { [T_L6STAIRS]: l6StairsTex, [T_L6SEA]: l6SeaDoorTex, [T_L6DINE]: l6DineTex() } },
    // 床のところどころに、コードや配線が転がっている（列か行ごと、間隔をあけて）
    floorVarFn: (x, y) => ((y % 7 === 3 && (x * 5 + y) % 11 < 6) || (x % 9 === 4 && (y * 3 + x) % 13 < 5)) ? 2 : Math.sin(x * .9 + 3) * Math.sin(y * .8) > .7 ? 1 : 0,
    panelFn: (cx, cy) => cx % 3 === 1 && cy % 2 === 1 ? 1 : 0,
  });
  w.lightAbsorb = .12;    // 光は空気に吸われて遠くへ届かない
  w.lightBoost = 2.2;     // そのぶん近くは強く照らす（黒い壁紙の柄が見える）
  w.sprites = sprites;
  w.stairs = stairs; w.sea = sea;
  w.stairsDist = bfs(w, stairs.x + stairs.nx, stairs.y + stairs.ny);
  w.seaDist = bfs(w, sea.x + sea.nx, sea.y + sea.ny);
  w.dine = dine; w.dineDist = dine ? bfs(w, dine.x + dine.nx, dine.y + dine.ny) : null;
  w.baseFogK = w.fogK;
  // 床に開いた穴（先は Level 8）：まわりが広く空いている所だけに、離して開ける。場所は固定
  const RH = mulberry32(L6_SEED + 8);
  w.holes = [];
  for (let t = 0; t < 3000 && w.holes.length < 9; t++) {
    const x = 2 + ((RH() * (MW - 4)) | 0), y = 2 + ((RH() * (MH - 4)) | 0), i = y * MW + x;
    let ok = w.stairsDist[i] > 5 && w.seaDist[i] > 5 && !sprites.some(s => Math.hypot(s.x - x - .5, s.y - y - .5) < 2) && !w.holes.some(h => Math.hypot(h.x - x, h.y - y) < 10);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (map[(y + dy) * MW + x + dx]) ok = false;
    if (ok) { w.holes.push({ x, y }); w.floor[i] = F_HOLE; }
  }
  // 着く場所：階段からも扉からも遠い所（今回の種で決まる）
  let maxD = 0, maxS = 0;
  for (let i = 0; i < n; i++) { maxD = Math.max(maxD, w.stairsDist[i]); maxS = Math.max(maxS, w.seaDist[i]); }
  const cands = [];
  for (let i = 0; i < n; i++) if (!map[i] && !w.holes.some(h => Math.hypot(h.x - i % MW, h.y - ((i / MW) | 0)) < 3) && w.stairsDist[i] > maxD * .5 && w.seaDist[i] > maxS * .4) cands.push(i);
  const sp = cands.length ? cands[(RS() * cands.length) | 0] : cy0 * MW + cx0;
  w.spawn = { x: sp % MW + .5, y: ((sp / MW) | 0) + .5, a: RS() * Math.PI * 2 };
  return w;
}
