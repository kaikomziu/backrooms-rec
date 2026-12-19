// ---------- プレイヤー操作（一人称・手持ちカメラ） ----------
const keys = {};
let mouseDX = 0, mouseDY = 0;
const PLAYER_R = .22;
const WALK_SPEED = 1.3, RUN_SPEED = 2.3;
let noclip = false, speedMul = 1; // 開発用（dev.noclip() / dev.speed()）

// その位置に立てるか（壁・入口・置物）
function blockedAt(x, y) {
  if (noclip) return x < .5 || y < .5 || x > world.MW - .5 || y > world.MH - .5;
  const r = PLAYER_R;
  if (solid(x - r, y - r) || solid(x + r, y - r) || solid(x - r, y + r) || solid(x + r, y + r)) return true;
  for (const s of world.sprites) if (s.r && Math.hypot(s.x - x, s.y - y) < s.r + r * .8) return true;
  return false;
}

function updatePlayer(dt) {
  // 視点（マウス、または ←→）
  const sens = .0008 + settings.sens * .00035;
  cam.a += mouseDX * sens;
  cam.pitch = Math.max(-H * .45, Math.min(H * .45, cam.pitch - mouseDY * sens * 170));
  mouseDX = mouseDY = 0;
  if (keys.ArrowLeft) cam.a -= dt * 1.9;
  if (keys.ArrowRight) cam.a += dt * 1.9;
  cam.ta = cam.a;

  // 移動
  // キーボードと、タッチのスティック（倒した量に比例）を合わせる
  const fwd = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + touchMove.y;
  const str = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + touchMove.x;
  const run = keys.ShiftLeft || keys.ShiftRight || touchMove.run;
  let moving = false;
  const len = Math.hypot(fwd, str);
  if (len > .01) {
    const sp = (run ? RUN_SPEED : WALK_SPEED) * speedMul * dt / Math.max(1, len);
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

// 目の前にある、調べられる置物
function usableNear() {
  const fx = Math.cos(cam.a), fy = Math.sin(cam.a);
  for (const s of world.sprites) {
    if (!s.use) continue;
    const dx = s.x - cam.x, dy = s.y - cam.y, d = Math.hypot(dx, dy);
    if (d < 1.55 && (dx * fx + dy * fy) / d > .3) return s;
  }
  return null;
}
