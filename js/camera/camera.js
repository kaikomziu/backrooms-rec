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

// 手持ちの揺れ。ゆっくり漂う揺れ（複数のサイン波）に、人が持っている感じの小さな動きを足す：
//   足を着いた衝撃 / 振り向いて止めたときの行き過ぎ / 走ったあとの息づかい / 立ち止まっているとき、たまに持ち直す
// 足す動きは「ばね」で作る（つつくと少し揺れて、すぐ収まる）。狙う向き cam.a は変えず、見え方だけを揺らす
const HAND_STILL = { yaw: 0, pitch: 0, roll: 0, jx: 0, jy: 0 };
const HAND = { t: 0, a: 0, v: 0, step: 0, breath: 0, grip: 6, yaw: [0, 0], pitch: [0, 0], roll: [0, 0] };   // ばねは [ずれ, 速さ]
function handSpring(s, w, dt, max) {     // w：揺れの速さ
  for (let n = 0; n < 2; n++) { s[1] += (-w * w * s[0] - .7 * w * s[1]) * dt / 2; s[0] += s[1] * dt / 2; }
  s[0] = Math.max(-max, Math.min(max, s[0]));
  return s[0];
}
function handMove(t) {
  const m = HAND, dt = Math.max(0, Math.min(.05, t - m.t)); m.t = t;
  let d = Math.atan2(Math.sin(cam.a - m.a), Math.cos(cam.a - m.a)); m.a = cam.a;
  if (Math.abs(d) > .5) d = 0;                                   // 場所を移ったときなどの、急な向きの変化は数えない
  if (!dt) return;
  // 振り向き：手は少し遅れて動き、止めると少し行き過ぎる
  const v0 = m.v; m.v += (Math.max(-5, Math.min(5, d / dt)) - m.v) * (1 - Math.exp(-dt * 14));
  m.yaw[1] -= (m.v - v0) * .04; m.roll[1] += (m.v - v0) * .018;
  // 足を着いた衝撃：左右の足で、傾く向きが変わる
  const st = Math.floor(cam.phase / Math.PI);
  if (st !== m.step) { m.step = st; if (walkAmt > .25) { m.pitch[1] += 30 * walkAmt; m.roll[1] += (st & 1 ? 1 : -1) * .035 * walkAmt; } }
  // 息づかい：走ると上がり、止まるとゆっくり落ち着く
  m.breath += ((walkAmt > 1.2 ? 1 : 0) - m.breath) * (1 - Math.exp(-dt * (walkAmt > 1.2 ? .5 : .28)));
  // 持ち直し
  if (walkAmt > .3) m.grip = Math.max(m.grip, 3); else if ((m.grip -= dt) < 0) {
    m.grip = 7 + Math.random() * 9; const k = .6 + Math.random() * .6;
    m.yaw[1] += (Math.random() < .5 ? -1 : 1) * .09 * k; m.pitch[1] += (Math.random() - .35) * 60 * k; m.roll[1] += (Math.random() - .5) * .1 * k;
  }
  handSpring(m.yaw, 10, dt, .02); handSpring(m.pitch, 15, dt, 6); handSpring(m.roll, 11, dt, .008);
}
function handheld(t) {
  if (SHOT.on) return { ...HAND_STILL, roll: SHOT.roll * Math.PI / 180 };   // 写真モード：手ぶれを止めて、決めた傾きだけ
  if (!settings.bob) return HAND_STILL;   // 画面の揺れ OFF：手ぶれも止める
  handMove(t);
  const w = .6 + walkAmt, m = HAND, j = 1.6 * (1 + walkAmt * .35);
  return {
    yaw: (Math.sin(t * .71) * .6 + Math.sin(t * 1.93 + 1) * .3 + Math.sin(t * 3.7) * .1) * .012 * w
         + Math.cos(cam.phase * .5) * .012 * walkAmt + Math.sin(t * 7.9) * Math.sin(t * 1.17) * .0011 * w + m.yaw[0],
    pitch: (Math.sin(t * .93 + 2) * .6 + Math.sin(t * 2.31) * .4) * 3.3 * w
         + Math.sin(t * 8.7 + 1) * Math.sin(t * .83) * .45 * w + Math.sin(t * 4.4) * 2.4 * m.breath + m.pitch[0],
    roll: (Math.sin(t * .53) * .7 + Math.sin(t * 1.31 + .5) * .3) * .008 * w + m.roll[0],
    jx: (Math.sin(t * 13.1) * .5 + Math.sin(t * 23.7) * .3) * j,
    jy: (Math.sin(t * 11.3 + 1) * .5 + Math.sin(t * 19.9) * .3) * j,
  };
}
