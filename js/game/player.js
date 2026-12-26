// ---------- プレイヤー操作（一人称・手持ちカメラ） ----------
const keys = {};
let mouseDX = 0, mouseDY = 0;
const PLAYER_R = .22;
const WALK_SPEED = 1.3, RUN_SPEED = 2.3;
let moveMul = 1;   // 階層の状態で足が重くなる（Level 2 の暑さなど）
let noclip = false, speedMul = 1; // 開発用（dev.noclip() / dev.speed()）

// その位置に立てるか（壁・入口・置物）
function blockedAt(x, y) {
  if (noclip) return x < .5 || y < .5 || x > world.MW - .5 || y > world.MH - .5;
  const r = PLAYER_R;
  if (solid(x - r, y - r) || solid(x + r, y - r) || solid(x - r, y + r) || solid(x + r, y + r)) return true;
  if (world.blockFn && world.blockFn(x, y, r)) return true;   // 段差（ホームの縁など）
  for (const s of world.sprites) if (s.r && Math.hypot(s.x - x, s.y - y) < s.r + r * .8) return true;
  if (world.objs && objBlocked(world, x, y, r * .8)) return true;   // OBJ のモデル
  // 立体の箱（机・カウンターなど）
  if (world.boxes) { const q = r * .8; for (const b of world.boxes) if (b.solid && x > b.x0 - q && x < b.x1 + q && y > b.y0 - q && y < b.y1 + q) return true; }
  return false;
}

function updatePlayer(dt) {
  // 視点（マウス、または ←→）
  const sens = .0008 + settings.sens * .00035;
  cam.a += mouseDX * sens;
  cam.pitch = Math.max(-PH * .45, Math.min(PH * .45, cam.pitch - mouseDY * sens * 170));
  mouseDX = mouseDY = 0;
  if (keys.ArrowLeft) cam.a -= dt * 1.9;
  if (keys.ArrowRight) cam.a += dt * 1.9;
  cam.ta = cam.a;

  // 移動
  // キーボードと、タッチのスティック（倒した量に比例）を合わせる
  const fwd = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + touchMove.y;
  const str = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + touchMove.x;
  const run = !GEST.low && (keys.ShiftLeft || keys.ShiftRight || touchMove.run);
  let moving = false;
  const len = Math.hypot(fwd, str);
  if (len > .01) {
    const sp = (run ? RUN_SPEED : WALK_SPEED) * (GEST.low ? .5 : 1) * speedMul * moveMul * dt / Math.max(1, len);
    const dx = Math.cos(cam.a), dy = Math.sin(cam.a);
    const mx = (dx * fwd - dy * str) * sp, my = (dy * fwd + dx * str) * sp;
    const ox = cam.x, oy = cam.y;
    if (!blockedAt(cam.x + mx, cam.y)) cam.x += mx;
    if (!blockedAt(cam.x, cam.y + my)) cam.y += my;
    const moved = Math.hypot(cam.x - ox, cam.y - oy);
    if (moved > 1e-4) {
      const before = Math.floor(cam.phase / Math.PI);
      cam.phase += moved * (run ? 5 : 6);
      if (Math.floor(cam.phase / Math.PI) !== before) footstep();
      moving = true;
    }
  }
  walkAmt += ((moving ? (run ? 1.6 : 1) : 0) - walkAmt) * (1 - Math.exp(-dt * 4));
}

// すぐ隣にある特別な壁（階段・入口）
function touchingCell() {
  const r = PLAYER_R + .1;
  for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) {
    const t = cellAt(world, cam.x + dx, cam.y + dy);
    if (TRIGGERS.has(t)) return { t, cx: Math.floor(cam.x + dx), cy: Math.floor(cam.y + dy) };
  }
  return null;
}

// 目の前の壁（1 マス以内）。{ t:種類, cx, cy, i:マス番号, d:距離 } か null
function facingCell(maxD = 1.25) {
  const dx = Math.cos(cam.a), dy = Math.sin(cam.a);
  for (let d = .1; d <= maxD; d += .05) {
    const x = cam.x + dx * d, y = cam.y + dy * d;
    if (!solid(x, y)) continue;
    const cx = Math.floor(x), cy = Math.floor(y);
    return { t: cellAt(world, x, y), cx, cy, i: cy * world.MW + cx, d };
  }
  return null;
}
// 調べられる壁の登録：CELL_USE[種類] = { label: c => 案内文（空なら調べられない）, use: c => 実行 }
// 各階層のファイルが自分の壁の種類を登録する
const CELL_USE = {};
// 調べられる置物の案内文：SPRITE_LABEL[use] = 文字列 または s => 文字列
const SPRITE_LABEL = { pamphlet: '[E] パンフレットを読む', water: '[E] アーモンドウォーターを飲む', crate: '[E] 木箱を開ける' };
// 今 E で何ができるかの案内（なければ ''）
function useLabel() {
  const s = usableNear();
  if (s) { const l = SPRITE_LABEL[s.use]; return typeof l === 'function' ? l(s) : l || ''; }
  const c = facingCell(), u = c && CELL_USE[c.t];
  if (u && u.label(c)) return u.label(c);
  return FLOOR_USE.map(f => f.label()).find(l => l) || '';
}
// 足元でできること（水たまりの水をすする など）：{ label: () => 案内文 or '', use: () => 実行 }
const FLOOR_USE = [];
// E / 「調べる」ボタン
function interact() {
  const s = usableNear();
  if (s) { (SPRITE_USE[s.use] || (() => {}))(s); return; }
  const c = facingCell(), u = c && CELL_USE[c.t];
  if (u && u.label(c)) { u.use(c); return; }
  const f = FLOOR_USE.find(f => f.label());
  if (f) f.use();
}
// 置物を調べたときの処理：SPRITE_USE[use] = s => 実行
const SPRITE_USE = {};

// 目の前にある、調べられる置物
function usableNear() {
  const fx = Math.cos(cam.a), fy = Math.sin(cam.a);
  // いちばん近いものを選ぶ（店のカウンターのように、置物が重なって並ぶ所があるので）
  let best = null, bd = 1.55;
  for (const s of world.sprites) {
    if (!s.use) continue;
    const dx = s.x - cam.x, dy = s.y - cam.y, d = Math.hypot(dx, dy);
    if (d < bd && (dx * fx + dy * fy) / d > .3) { best = s; bd = d; }
  }
  return best;
}
