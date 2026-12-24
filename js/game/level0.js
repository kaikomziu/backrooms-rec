// ---------- Level 0（本編） ----------
let level0 = null;      // 生成した Level 0（Manila Room にいる間も保持する）
let manilaDoor = null;  // 今どこかに出ている Manila Room の入口 { cx, cy, life, seen }
let manilaTimer = 0;    // 次に入口が現れるまでの秒数

function enterLevel0(fresh) {
  if (fresh || !level0) {
    level0 = buildLevel0(levelSeed()); level0.seed = lastSeed;
    manilaDoor = null;
    manilaTimer = 45 + Math.random() * 60;
  }
  world = level0; scene = 'level0';
  fxFilter = '';
  if (humGain && actx) humGain.gain.setTargetAtTime(.07, actx.currentTime, .3);   // Level 1005η の静けさを残さない
  setLevelName('LEVEL 0');
}

// ほかの階層から、新しい Level 0 に着く（位置決めと、暗転の解除まで）
function arriveLevel0() {
  enterLevel0(true); placePlayer(level0.spawn);
  lightLevel = 1; state = 'transition'; fadeTo(0, 2.2);
  setTimeout(() => { if (state === 'transition' && scene === 'level0') state = 'game'; }, 900);
}

function updateLevel0(dt) {
  // 階段・入口に触れた
  const hit = touchingCell();
  if (hit && hit.t === T_MANILA) return enterManila();
  // 穴に踏み込んだ
  const cx = Math.floor(cam.x), cy = Math.floor(cam.y);
  if (level0.floor[cy * level0.MW + cx] === F_HOLE) {
    const u = cam.x - cx, v = cam.y - cy;
    if (Math.min(u, v, 1 - u, 1 - v) > .12) return fallIntoPit(cx, cy);
  }
  const st = level0.pit[cy * level0.MW + cx] && level0.exits.find(e => e.pit && cx >= e.pit.x0 && cx < e.pit.x1 && cy >= e.pit.y0 && cy < e.pit.y1);
  if (st) return descendStairs(st);                          // 下り階段に足をかけた
  if (l0IntoVoid()) return;                                  // 踏み破った穴 → The Void
  if (l0TunUpdate(dt)) return;                               // 白いパネルの通路 → Level 8η
  updateManilaDoor(dt);
  l0Hints();
  // 端の改装された区画（白い壁・赤茶のカーペット）
  const z = level0.remodel;
  if (z && !level0.remodelSeen && cx >= z.x0 && cx <= z.x1 && cy >= z.y0 && cy <= z.y1) {
    level0.remodelSeen = true;
    toast('……ここだけ、壁が白く塗り直されている。カーペットも赤茶色だ。誰かが改装したのか？', 5.5);
  }
  // 青い光に包まれた部屋（ここで目を閉じると Level 1005η へ）
  const bz = level0.blueRoom;
  if (bz && !level0.blueSeen && cx >= bz.x0 && cx <= bz.x1 && cy >= bz.y0 && cy <= bz.y1) {
    level0.blueSeen = true;
    toast('……この部屋だけ、照明の光が青い。壁も床も、青い光に包まれている。なぜか、目を閉じたくなる。', 6);
  }
  setPrompt(useLabel());
}

// 初めて見つけた手がかりを、つぶやく
function l0Hints() {
  const w = level0, near = (x, y, r) => { const dx = x - cam.x, dy = y - cam.y, d = Math.hypot(dx, dy); return d < r && (dx * Math.cos(cam.a) + dy * Math.sin(cam.a)) / d > .7; };
  if (!w.arrowSeen && w.arrows.some(q => near(q.x + .5 + q.a * .5, q.y + .5 + q.b * .5, 2.4))) { w.arrowSeen = true; toast('壁に、赤いテープで矢印が貼ってある。……誰かが、下へ行ける所までの道を残したらしい。', 6); }
  else if (!w.weakSeen && w.weak.some(q => near(q.x + .5, q.y + .5, 2.6))) { w.weakSeen = true; toast('ここだけ、カーペットが裂けて、床が沈んでいる。強く踏んだら、抜けそうだ。', 5.5); }
}

// ---------- Manila Room の入口（不定期に、気づくとそこにある） ----------
function updateManilaDoor(dt) {
  if (!manilaDoor) {
    manilaTimer -= dt;
    if (manilaTimer < 0) spawnManilaDoor();
    return;
  }
  const d = manilaDoor;
  if (seen.manila && !d.seen) { d.seen = true; focus.t = 1.4; }   // カメラが勝手にピントを合わせ直す
  d.life -= dt;
  const dist = Math.hypot(d.cx + .5 - cam.x, d.cy + .5 - cam.y);
  // 見つけないまま時間が経つか、見つけたのに離れると、見ていない間に消える
  if (!seen.manila && ((!d.seen && d.life < 0) || (d.seen && dist > 14))) removeManilaDoor();
}

function spawnManilaDoor() {
  const w = level0, MW = w.MW;
  const fx = Math.cos(cam.a), fy = Math.sin(cam.a);
  const cands = [];
  for (let cy = 1; cy < w.MH - 1; cy++) for (let cx = 1; cx < MW - 1; cx++) {
    if (w.map[cy * MW + cx] !== T_WALL || w.cellTex.has(cy * MW + cx) || w.arrowWalls.has(cy * MW + cx)) continue;   // 改装区画の白い壁・矢印の貼ってある壁には出さない
    const dx = cx + .5 - cam.x, dy = cy + .5 - cam.y, d = Math.hypot(dx, dy);
    if (d < 3 || d > 9) continue;
    if ((dx * fx + dy * fy) / d > .5) continue;          // 今見ている方向には出さない
    const faces = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([ox, oy]) => {
      const j = (cy + oy) * MW + cx + ox;
      return !w.map[j] && !w.pit[j] && w.reach[j] >= 0;
    });
    if (!faces.length) continue;
    cands.push({ cx, cy, score: -Math.abs(d - 6) + Math.random() * 2 - (faces.length - 1) });
  }
  if (!cands.length) { manilaTimer = 15; return; }
  cands.sort((a, b) => b.score - a.score);
  const c = cands[0];
  w.map[c.cy * MW + c.cx] = T_MANILA;
  manilaDoor = { cx: c.cx, cy: c.cy, life: 100, seen: false };
}

function removeManilaDoor() {
  if (!manilaDoor) return;
  level0.map[manilaDoor.cy * level0.MW + manilaDoor.cx] = T_WALL;
  manilaDoor = null;
  manilaTimer = 60 + Math.random() * 90;
}

// ---------- 出口：Level 1 へ ----------
function descendStairs(e) {
  state = 'transition';
  setPrompt('');
  fadeTo(1, 2.2);
  for (let k = 0; k < 7; k++) setTimeout(() => stairStep(k), 250 + k * 470);
  animFn = dt => {
    // 段に合わせて、まっすぐ下りていく
    const s = Math.min(1, dt * 4), ta = Math.atan2(e.dy, e.dx); cam.a += Math.atan2(Math.sin(ta - cam.a), Math.cos(ta - cam.a)) * s;
    if (e.dx) { cam.x += e.dx * dt * .3; cam.y += (e.y + .5 - cam.y) * s; } else { cam.y += e.dy * dt * .3; cam.x += (e.x + .5 - cam.x) * s; }
    cam.h = Math.max(.14, cam.h - dt * .17);
    cam.pitch = Math.max(-45, cam.pitch - dt * 40);
    walkAmt = .8;
  };
  setTimeout(() => arriveLevel1('stairs'), 3800);
}

function fallIntoPit(cx, cy) {
  state = 'transition';
  setPrompt('');
  fallSound();
  const tx = cx + .5, ty = cy + .5;
  animFn = dt => {
    cam.x += (tx - cam.x) * Math.min(1, dt * 6);
    cam.y += (ty - cam.y) * Math.min(1, dt * 6);
    cam.h = Math.max(.02, cam.h - dt * .7);
    cam.pitch = Math.max(-PH * .6, cam.pitch - dt * 180);
    walkAmt = 2;
  };
  setTimeout(() => fadeTo(1, .5), 900);
  setTimeout(() => arriveLevel1('pit'), 2700);
}
