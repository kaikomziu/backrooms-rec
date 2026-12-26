// ---------- 撮影者（カメラ）の動き ----------
// walk: 歩く / look: 立ち止まって左右を見回す（ときどきズーム）
// pitch：上下の視線（画面のピクセル）、h：目の高さ（床 0 〜 天井 1）
const cam = { x: 20.5, y: 20.5, a: 0, ta: 0, phase: 0, nextTurn: 5, mode: 'walk', look: null, nextLook: 9, zoom: 1, tzoom: 1, pitch: 0, h: .5 };
// タイトル背景用の初期状態に戻す
function resetTitleCam() {
  Object.assign(cam, { x: 20.5, y: 20.5, a: 0, ta: 0, phase: 0, nextTurn: 5, mode: 'walk', look: null, nextLook: 9, zoom: 1, tzoom: 1, pitch: 0, h: .5 });
}
let walkAmt = 0; // 歩いている度合い（揺れの強さに使う）

function castDist(a) {
  const dx = Math.cos(a), dy = Math.sin(a);
  for (let d = 0; d < 12; d += .1) if (solid(cam.x + dx * d, cam.y + dy * d)) return d;
  return 12;
}
// タイトル画面：撮影者が勝手にさまよう
function updateCam(dt) {
  // 人間っぽく、イーズしながら目標角へ向く
  let diff = Math.atan2(Math.sin(cam.ta - cam.a), Math.cos(cam.ta - cam.a));
  const turning = Math.abs(diff) > .05;
  cam.a += diff * (1 - Math.exp(-dt * (cam.mode === 'look' ? 1.4 : 2.0)));
  cam.zoom += (cam.tzoom - cam.zoom) * (1 - Math.exp(-dt * 1.2));

  if (cam.mode === 'look') {
    const L = cam.look;
    if (!turning) {
      L.wait -= dt;
      if (L.wait < 0) {
        L.i++;
        if (L.i >= L.seq.length) { cam.mode = 'walk'; cam.tzoom = 1; cam.nextLook = 14 + rnd() * 14; }
        else {
          cam.ta = L.base + L.seq[L.i];
          L.wait = .8 + rnd() * 1.4;
          // 何かを見つけたようにズームすることがある
          cam.tzoom = rnd() < .35 ? 1.5 + rnd() * .5 : 1;
          if (rnd() < .5) rustle();
        }
      }
    }
    walkAmt += (0 - walkAmt) * (1 - Math.exp(-dt * 3));
    return;
  }

  const fwd = castDist(cam.a);
  cam.nextTurn -= dt; cam.nextLook -= dt;
  if (!turning) {
    if (fwd < 1.8) {
      const l = castDist(cam.a - Math.PI / 2), r = castDist(cam.a + Math.PI / 2);
      cam.ta = cam.a + (l > r ? -1 : 1) * Math.PI / 2 * (l < 1.5 && r < 1.5 ? 2 : 1);
    } else if (cam.nextLook < 0) {
      cam.mode = 'look';
      cam.look = { base: cam.a, seq: [-.8 - rnd() * .5, .7 + rnd() * .6, 0], i: -1, wait: .5 };
      return;
    } else if (cam.nextTurn < 0) {
      const s = rnd() < .5 ? -1 : 1;
      if (castDist(cam.a + s * Math.PI / 2) > 3.5) cam.ta = cam.a + s * Math.PI / 2;
      cam.nextTurn = 4 + rnd() * 6;
    }
  }
  const speed = (turning ? .35 : .8) * dt;
  let moving = false;
  if (fwd > .7) {
    const nx = cam.x + Math.cos(cam.a) * speed, ny = cam.y + Math.sin(cam.a) * speed;
    if (!solid(nx, cam.y)) cam.x = nx;
    if (!solid(cam.x, ny)) cam.y = ny;
    const before = Math.floor(cam.phase / Math.PI);
    cam.phase += speed * 7;
    if (Math.floor(cam.phase / Math.PI) !== before) footstep();
    moving = true;
  }
  walkAmt += ((moving ? 1 : 0) - walkAmt) * (1 - Math.exp(-dt * 3));
}

// 手持ちの揺れ（複数のサイン波で不規則に）
const HAND_STILL = { yaw: 0, pitch: 0, roll: 0, jx: 0, jy: 0 };
function handheld(t) {
  if (SHOT.on) return { ...HAND_STILL, roll: SHOT.roll * Math.PI / 180 };   // 写真モード：手ぶれを止めて、決めた傾きだけ
  if (!settings.bob) return HAND_STILL;   // 画面の揺れ OFF：手ぶれも止める
  const w = .5 + walkAmt;
  return {
    yaw: (Math.sin(t * .71) * .6 + Math.sin(t * 1.93 + 1) * .3 + Math.sin(t * 3.7) * .1) * .012 * w
         + Math.cos(cam.phase * .5) * .012 * walkAmt,
    pitch: (Math.sin(t * .93 + 2) * .6 + Math.sin(t * 2.31) * .4) * 3.3 * w,
    roll: (Math.sin(t * .53) * .7 + Math.sin(t * 1.31 + .5) * .3) * .008 * w,
    jx: (Math.sin(t * 13.1) * .5 + Math.sin(t * 23.7) * .3) * 1.6,
    jy: (Math.sin(t * 11.3 + 1) * .5 + Math.sin(t * 19.9) * .3) * 1.6,
  };
}
