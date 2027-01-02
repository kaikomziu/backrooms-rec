// ---------- Level 1（霧のかかったコンクリートの倉庫） ----------
// ・壁も床もコンクリート。鉄筋がむき出しの所がある。蛍光灯、床を這う霧、結露した水たまり
// ・物資の入った木箱が、見ていない間に現れたり消えたりする。中身は役に立つ物と、意味の分からない物が混ざる
// ・照明がちらつき、ときどき長く消える。暗い間は影のようなものが現れる（光を嫌う）。物資が消えることもある
// ・壁の落書きは、見ていない間や暗い間に描き変わる
// ・着いた場所から The Hub へ行く手順がある（map.js の buildLevel1 を参照）
let level1 = null;
let blackout = { phase: 'none', t: 60 }, nextDrip = 1, crateT = 4, grafT = 1, shadowT = 0;
let route = null;   // The Hub への手順の進み具合

function enterLevel1(how) {
  level1 = buildLevel1(levelSeed()); level1.seed = lastSeed;
  world = level1; scene = 'level1';
  fxFilter = '';
  setLevelName('LEVEL 1');
  saveProgress('level1');            // タイトルの REWIND からここに戻れる
  route = { doorOpen: false, revealed: false, visitedB: false, failed: false };
  // The Hub の「1」の扉から来たときは、倉庫のどこかに出る。それ以外は、まっすぐな廊下の端に着く
  placePlayer(how === 'hub' ? level1.randomSpot() : level1.spawn);
  for (let k = 0; k < 18; k++) spawnCrate(true);
  blackout = { phase: 'none', t: 55 + Math.random() * 45 };
  lightLevel = 1;
  doGlitch(.4);
  state = 'transition';
  if (how === 'pit') {
    // 穴の底：床に倒れた状態から、ゆっくり起き上がる
    cam.h = .06; cam.pitch = -PH * .5;
    let t = 0;
    animFn = dt => {
      t += dt;
      const k = Math.min(1, Math.max(0, (t - .8) / 2.2));
      cam.h = .06 + (level1.eye - .06) * (1 - Math.pow(1 - k, 3));
      cam.pitch = -PH * .5 * (1 - k);
      walkAmt = 1.4 * (1 - k);
      if (k >= 1) { animFn = null; state = 'game'; }
    };
    if (actx) setTimeout(rustle, 900);
    fadeTo(0, 1.6);
  } else {
    // 階段の下 / 巻き戻し / The Hub から：暗闇から目が慣れていく
    fadeTo(0, 2.2);
    setTimeout(() => { if (state === 'transition') state = 'game'; }, 900);
  }
  const msg = how === 'rewind' ? '……テープはここから続いている。'
    : how === 'hub' ? '扉を抜けると、霧の立ち込める倉庫だった。'
    : '霧が低く立ち込めている。目の前に、まっすぐな廊下が続いている。';
  setTimeout(() => toast(msg, 5), 2200);
}

function updateLevel1(dt) {
  updateBlackout(dt);
  updateShadows(dt);
  updateCrates(dt);
  updateGraffiti(dt);

  // 天井からの水滴
  nextDrip -= dt;
  if (nextDrip < 0) { drip(); nextDrip = .8 + Math.random() * 2.5; }

  if (state !== 'game') return;
  updateRoute();
  const hit = touchingCell();
  if (hit && hit.t === T_L2DOOR) return openLevel2Door();
  setPrompt(useLabel());
}

// ---------- 停電 ----------
function updateBlackout(dt) {
  const b = blackout;
  b.t -= dt;
  if (b.phase === 'none') {
    // 普段：たまにちらつく
    updateFlicker(dt);
    // マルチプレイでは、停電は部屋の主が決めて全員に知らせる
    if (MP.active && !MP.isHost) b.t = Math.max(b.t, 5);
    if (b.t < 0) { b.phase = 'warn'; b.t = 2.4; mpSend({ t: 'bo' }); }
  } else if (b.phase === 'warn') {
    // 前触れ：激しく点滅する
    lightLevel = Math.random() < .45 ? .1 : .9;
    if (humGain) humGain.gain.setValueAtTime(lightLevel * .07, actx.currentTime);
    if (b.t < 0) {
      // 本当は数分〜数時間続くこともあるらしい。ここでは 30 秒前後
      b.phase = 'dark'; b.t = 24 + Math.random() * 18;
      if (actx) { noiseHit(.4, 'lowpass', 120, 1, .6); humGain.gain.setTargetAtTime(0, actx.currentTime, .05); }
      b.nextSound = 1.5; shadowT = 3 + Math.random() * 3;
      if (!vlight.on) setTimeout(() => state === 'game' && scene === 'level1' && toast('真っ暗だ。……ライトを点けないと。', 3.5), 1200);
    }
  } else if (b.phase === 'dark') {
    lightLevel = .035;
    b.nextSound -= dt;
    if (b.nextSound < 0) { Math.random() < .7 ? shuffleSteps() : growl(); b.nextSound = 2.5 + Math.random() * 3.5; }
    if (b.t < 0) { b.phase = 'back'; b.t = 1.4; }
  } else if (b.phase === 'back') {
    lightLevel = Math.random() < .6 ? 1 : .2;
    if (b.t < 0) {
      b.phase = 'none'; b.t = 80 + Math.random() * 70; lightLevel = 1;
      if (humGain) humGain.gain.setTargetAtTime(.07, actx.currentTime, .1);
      // 明かりが戻ると、影は残らない
      for (const s of level1.sprites) if (s.shadow) s.fade = true;
    }
  }
}

// ---------- 影のようなもの ----------
// 暗い間だけ現れて、ゆっくり近づいてくる。群れることはほとんどない。光を嫌い、ライトを向けると崩れて消える
// 触れられると、持ち物（ライトの電池）を少し持っていかれる
function inView(x, y, maxD = 14, half = .95) {
  const dx = x - cam.x, dy = y - cam.y, d = Math.hypot(dx, dy);
  if (d > maxD) return false;
  let a = Math.atan2(dy, dx) - cam.a;
  a = Math.atan2(Math.sin(a), Math.cos(a));
  return Math.abs(a) < half;
}
function updateShadows(dt) {
  const w = level1, list = w.sprites;
  if (blackout.phase === 'dark') {
    shadowT -= dt;
    const count = list.filter(s => s.shadow).length;
    if (shadowT < 0 && count < 2) {
      shadowT = 6 + Math.random() * 6;
      // 見ていない方向の、少し離れた所に現れる
      for (let k = 0; k < 60; k++) {
        const a = Math.random() * Math.PI * 2, d = 5 + Math.random() * 5;
        const x = cam.x + Math.cos(a) * d, y = cam.y + Math.sin(a) * d;
        if (solid(x, y) || inView(x, y, 20, .8)) continue;
        list.push({ x, y, w: .55, h: .95, tex: shadowSprite, shadow: true, alpha: 0 });
        break;
      }
    }
  }
  for (let i = list.length - 1; i >= 0; i--) {
    const s = list[i];
    if (!s.shadow) continue;
    const dx = cam.x - s.x, dy = cam.y - s.y, d = Math.hypot(dx, dy);
    // ライトを向けられている
    const lit = videoLight > .3 && d < 9 && inView(s.x, s.y, 9, .38);
    if (s.fade || lit) {
      s.alpha -= dt * (lit ? 1.4 : .8);
      if (lit && !s.hissed) { s.hissed = true; noiseHit(.6, 'highpass', 2500, 1, .12, .05); }
      if (lit) { s.x -= dx / d * dt * .8; s.y -= dy / d * dt * .8; }
      if (s.alpha <= 0) list.splice(i, 1);
      continue;
    }
    s.alpha = Math.min(1, s.alpha + dt * .5);
    // ゆっくり近づく（壁は避けて滑る）
    const sp = .75 * dt;
    const nx = s.x + dx / d * sp, ny = s.y + dy / d * sp;
    if (!solid(nx, s.y)) s.x = nx;
    if (!solid(s.x, ny)) s.y = ny;
    if (d < .7 && state === 'game') {
      list.splice(i, 1);
      doGlitch(.6); scream(); heartbeat(.35);
      const lost = Math.min(vlight.battery, .35);
      vlight.battery -= lost;
      toast(lost > .05 ? '何かが体をすり抜けた。……ライトの電池が、減っている。' : '何かが体をすり抜けていった。', 4.5);
    }
  }
}

// ---------- 木箱：見ていない間に現れたり消えたりする ----------
function spawnCrate(initial) {
  const w = level1, MW = w.MW;
  for (let k = 0; k < 200; k++) {
    const x = 1 + (Math.random() * (MW - 2) | 0), y = 1 + (Math.random() * (w.MH - 2) | 0), i = y * MW + x;
    if (w.map[i] || w.reach[i] < 0 || w.inRoute(x, y)) continue;
    if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => w.map[(y + dy) * MW + x + dx])) continue;   // 壁際に置く
    if (w.sprites.some(s => Math.hypot(s.x - x, s.y - y) < 3)) continue;
    if (!initial && (Math.hypot(x - cam.x, y - cam.y) < 5 || inView(x + .5, y + .5, 22))) continue;
    w.sprites.push({ x: x + .5 + (Math.random() - .5) * .3, y: y + .5 + (Math.random() - .5) * .3, w: .4, h: .3, tex: crateClosed, r: .26, use: 'crate' });
    return;
  }
}
function updateCrates(dt) {
  crateT -= dt;
  if (crateT > 0) return;
  crateT = 5 + Math.random() * 6;
  const list = level1.sprites;
  const crates = list.filter(s => s.tex === crateClosed || s.tex === crateOpened);
  // 停電中は、物資がよく消える
  const loseRate = blackout.phase === 'dark' ? .9 : .4;
  const hidden = crates.filter(s => !inView(s.x, s.y, 22) && Math.hypot(s.x - cam.x, s.y - cam.y) > 4);
  if (hidden.length && Math.random() < loseRate) list.splice(list.indexOf(hidden[(Math.random() * hidden.length) | 0]), 1);
  if (crates.length < 20 && Math.random() < .7) spawnCrate(false);
}

// 中身：役に立つ物と、意味の分からない物が一緒に入っている（開けてみるまで分からない）
const CRATE_USEFUL = [
  { name: '電池', battery: .6 },
  { name: 'アーモンドウォーターの瓶', drink: true },
  { name: '缶詰' },
  { name: '防水シート' },
  { name: '錆びたバール' },
  { name: '畳まれた作業着' },
  { name: '包帯と痛み止め' },
  { name: '電池', battery: .6 },
];
const CRATE_JUNK = [
  { name: '車の部品の詰め合わせ' },
  { name: 'クレヨンの箱' },
  { name: '使い終わった注射器', bad: true },
  { name: '端が焼け焦げた紙' },
  { name: '生きているネズミ', mouse: true },
  { name: '固まったまま動かないネズミ', bad: true },
  { name: '靴ひも' },
  { name: '小銭' },
  { name: '人の髪の束', bad: true },
];
const pick = a => a[(Math.random() * a.length) | 0];
SPRITE_USE.crate = s => openCrate(s);
function openCrate(s) {
  s.tex = crateOpened; s.use = null;
  noiseHit(.25, 'bandpass', 600, 2, .3, .01);   // 蓋をこじ開ける音
  setTimeout(rustle, 250);
  const items = [];
  if (Math.random() < .8) items.push(pick(CRATE_USEFUL));
  for (let k = 0, n = 1 + (Math.random() < .5 ? 1 : 0); k < n; k++) items.push(pick(CRATE_JUNK));
  items.sort(() => Math.random() - .5);
  let after = '';
  for (const it of items) {
    if (it.battery) { addBattery(it.battery); after = 'ライトの電池を入れ替えた。'; }
    if (it.drink) { setTimeout(gulp, 600); calm = 35; after = after || 'アーモンドウォーターを一口飲んだ。少し落ち着く。'; }
    if (it.mouse) setTimeout(() => { for (let k = 0; k < 3; k++) setTimeout(() => blip(3200 + Math.random() * 800, .04, 'triangle', .03), k * 90); }, 400);
    if (it.bad) setTimeout(() => heartbeat(.15), 500);
  }
  toast(`木箱の中：${items.map(i => i.name).join('、')}。${after}`, 5.5);
}

// ---------- 壁の落書き：見ていない間に描き変わる ----------
function updateGraffiti(dt) {
  grafT -= dt;
  if (grafT > 0) return;
  grafT = .5;
  const w = level1, now = performance.now() / 1000, dark = blackout.phase === 'dark';
  for (let k = 0; k < (dark ? 40 : 12); k++) {
    const i = (Math.random() * w.MW * w.MH) | 0;
    if (!w.graffiti[i] || w.inRoute(i % w.MW, (i / w.MW) | 0)) continue;
    if (!dark && now - w.seenAt[i] < 3) continue;          // 今見ている壁は変わらない
    if (Math.random() < .5) w.graffiti[i] = 1 + ((Math.random() * GRAFFITI.length) | 0);
  }
}

// ---------- 水たまりの水 ----------
// 霧や水たまりは、ただの水らしい。困ったときは、すすって喉を潤せる
FLOOR_USE.push({
  label: () => {
    if (scene !== 'level1') return '';
    const i = Math.floor(cam.y) * level1.MW + Math.floor(cam.x);
    if (level1.floorVar[i] !== level1.wetVar) return '';
    // 足元が本当に水たまりの所だけ（マスの中でも乾いた所がある）
    const ti = (((cam.y * TS) | 0) & TM) * TS + (((cam.x * TS) | 0) & TM);
    return puddleMask[ti] > 120 ? '[E] 水たまりの水をすする' : '';
  },
  use: () => {
    gulp(); calm = Math.max(calm, 15);
    toast('水たまりの水をすすった。冷たくて、何の味もしない。', 3.5);
  },
});

// ---------- エレベーター・階段 ----------
CELL_USE[T_ELEVATOR] = {
  label: () => scene === 'level1' ? '[E] エレベーターを呼ぶ' : scene === 'level2' ? '[E] エレベーターの「上」を押す' : '[E] エレベーターのボタンを押す',
  use: () => {
    blip(900, .05, 'square', .04);
    // Level 2：何度か押すと、たまに動く。上っていくと、二月駅（Level 20η）のホームに着く
    if (scene === 'level2' && Math.random() < .3) {
      state = 'transition'; setPrompt(''); setTimeout(() => { blip(1320, .25, 'sine', .07); noiseHit(.9, 'bandpass', 300, 2, .35, .1); toast('……扉が開いた。乗り込むと、エレベーターはゆっくりと上りはじめた。', 4); }, 900);
      setTimeout(() => { fadeTo(1, 1.4); noiseHit(3.5, 'lowpass', 90, 1, .3, .6); }, 2600); setTimeout(() => { if (scene === 'level2') { animFn = null; moveMul = 1; fxFilter = ''; enterLevel20n('l2'); } }, 5600); return;
    }
    if (scene !== 'level1') { setTimeout(() => toast(scene === 'level2' ? 'ボタンは光ったが、動く気配はない。……もう一度押せば、来るだろうか。' : 'ボタンを押しても反応しない。もう戻れないらしい。', 3.5), 1200); return; }
    rideElevator();
  },
};
// Level 1 のエレベーター：乗ると下へ降りていき、Level 2 に着く
function rideElevator() {
  state = 'transition'; setPrompt('');
  setTimeout(() => { blip(1320, .25, 'sine', .07); setTimeout(() => blip(1050, .35, 'sine', .07), 260); }, 1400);   // 到着のチャイム
  setTimeout(() => noiseHit(.9, 'bandpass', 300, 2, .35, .1), 1900);   // 扉が開く
  setTimeout(() => toast('エレベーターが来た。乗り込むと、扉が勝手に閉まった。', 3.5), 2300);
  setTimeout(() => fadeTo(1, 1.2), 2600);
  // 降りていく：低い唸りと揺れ
  for (let k = 0; k < 6; k++) setTimeout(() => noiseHit(1.2, 'lowpass', 80 + k * 6, 1, .35, .3), 3600 + k * 900);
  setTimeout(() => { animFn = null; enterLevel2('elevator'); }, 9200);
}
CELL_USE[T_STAIRWELL] = {
  label: () => { const s = stairDown(); return s ? '[E] 階段を下りる' : '[E] 階段を上る'; },
  use: c => {
    const down = level1.downStairs.has(c.i);
    state = 'transition'; setPrompt('');
    fadeTo(1, 1.4);
    for (let k = 0; k < 8; k++) setTimeout(() => stairStep(k), 200 + k * 380);
    // 上れば Level 0、下れば Level 2
    setTimeout(() => {
      if (scene !== 'level1') return;
      if (down) { enterLevel2('door'); return; }
      arriveLevel0();
      toast('階段を上りきると、黄ばんだ壁紙の部屋だった。', 4.5);
    }, 3400);
  },
};
// いま向き合っている階段が下りかどうか
function stairDown() { const h = level1 && level1.downStairs; if (!h) return false; for (let d = .3; d < 1.6; d += .15) { const i = Math.floor(cam.y + Math.sin(cam.a) * d) * level1.MW + Math.floor(cam.x + Math.cos(cam.a) * d); if (level1.map[i] === T_STAIRWELL) return h.has(i); } return false; }

// ---------- The Hub への手順 ----------
CELL_USE[T_STEELDOOR] = {
  label: () => '[E] 鉄の扉を開ける',
  use: c => {
    noiseHit(.7, 'bandpass', 260, 3, .5, .02);      // 重い扉が軋む
    setTimeout(() => noiseHit(.4, 'lowpass', 150, 1, .5), 500);
    level1.map[c.i] = 0; level1.nmask = null;
    mpCells([[c.i, 0]]);
    route.doorOpen = true;
  },
};
function updateRoute() {
  const r = level1.route;
  const cx = Math.floor(cam.x), cy = Math.floor(cam.y);
  // 行き止まりに着いた：振り返らないうちに、着いた場所の周りが変わる
  if (!route.revealed && cx === r.deadEnd[0] && cy === r.deadEnd[1]) {
    route.revealed = true;
    for (const [x, y] of r.seals) level1.map[y * level1.MW + x] = 0;
    level1.nmask = null;
    mpCells(r.seals.map(([x, y]) => [y * level1.MW + x, 0]));
    setTimeout(() => noiseHit(1.2, 'lowpass', 90, 1, .35, .3), 600);   // 遠くで何かが動いたような低い音
  }
}
CELL_USE[T_DOOR_A] = { label: () => '[E] 「A」の扉を開ける', use: c => letterDoorUse('A', c) };
CELL_USE[T_DOOR_B] = { label: () => '[E] 「B」の扉を開ける', use: c => letterDoorUse('B', c) };
function letterDoorUse(which, c) {
  const r = level1.route, inDup = c.cx > r.room.x1 + 5;
  state = 'transition'; setPrompt('');
  noiseHit(.5, 'bandpass', 320, 3, .4, .02);
  fadeTo(1, .6);
  setTimeout(() => {
    if (which === 'B') {
      // 先は、今いた部屋とまったく同じ部屋（入ってきた側に立っている）
      route.visitedB = true;
      placePlayer({ x: r.room.x0 + 2.5 + r.dup.dx, y: r.room.y0 + .6 + r.dup.dy, a: Math.PI / 2 });
      fadeTo(0, 1.2); state = 'game';
      if (!inDup) setTimeout(() => toast('……さっきと、同じ部屋？', 3), 1300);
    } else if (route.visitedB) {
      // B の先の部屋で A を開ける：The Hub へ
      doGlitch(.8);
      enterHub('a-door');
    } else {
      // 手順を守らずに A を開けた：倉庫のどこかに放り出される
      placePlayer(level1.randomSpot());
      doGlitch(.5);
      fadeTo(0, 1.4); state = 'game';
      setTimeout(() => toast('扉の先は、見覚えのない倉庫の一角だった。', 4), 1500);
    }
  }, 700);
}

// ---------- 出口：Level 2 へ ----------
function openLevel2Door() {
  state = 'transition';
  setPrompt('');
  noiseHit(.6, 'bandpass', 220, 3, .5, .02);     // 重い扉が軋む
  setTimeout(() => noiseHit(.5, 'lowpass', 140, 1, .7), 700);
  fadeTo(1, 1.4);
  animFn = dt => { cam.x += Math.cos(cam.a) * dt * .2; cam.y += Math.sin(cam.a) * dt * .2; walkAmt = .8; };
  setTimeout(() => {
    animFn = null;
    animFn = null;
    enterLevel2('door');
  }, 2200);
}
