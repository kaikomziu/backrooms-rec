// ---------- Level 2（Pipe Dreams） ----------
// ・壁と天井をパイプが這う、薄暗いコンクリートの通路。パイプには高熱の蒸気が流れていて、30℃を超える
// ・通路の構造は、見ていない間にときどき組み変わる
// ・長く（距離的に）歩き回るほどパイプが増え、暑くなる。行き着く先は……。だから、なるべく動かない方がいい
// ・ときどき円形の広い部屋があり、中央で柱時計のような機械が蒸気で回り続けている
let level2 = null;
let l2 = null;       // この階層の状態（歩いた距離・暑さ など）
const L2_DEATH = 560;   // これだけ歩くと、もう動けなくなる（m）

function enterLevel2(how) {
  level2 = buildLevel2(levelSeed()); level2.seed = lastSeed;
  world = level2; scene = 'level2';
  fxFilter = '';
  setLevelName('LEVEL 2');
  saveProgress('level2');
  l2 = { walked: 0, lastX: 0, lastY: 0, restructT: 14, steamT: 3, clankT: 5, densT: 2, warned: 0, tick: 0, clockSeen: false, dead: false };
  placePlayer(level2.spawn);
  l2Build(level2, 40);                           // 着いた場所のまわりは、先に組み立てておく
  l2.lastX = cam.x; l2.lastY = cam.y;
  lightLevel = 1;
  if (humGain) humGain.gain.setTargetAtTime(.025, actx.currentTime, .3);   // 電球の唸りは小さい。代わりに蒸気の音
  vlight.on = false;
  doGlitch(.4);
  state = 'transition';
  fadeTo(0, 2.4);
  setTimeout(() => { if (state === 'transition') state = 'game'; }, 1000);
  const msg = how === 'rewind' ? '……テープはここから続いている。'
    : how === 'door' ? '重い扉の先は、むっとする熱気の通路だった。壁という壁を、パイプが這っている。'
    : how === 'gate' ? '正面玄関の外は、外ではなかった。むっとする熱気の通路だ。壁という壁を、パイプが這っている。'
    : 'エレベーターの扉が開いた。むっとする熱気。壁という壁を、パイプが這っている。';
  setTimeout(() => toast(msg, 5.5), 2300);
}

function updateLevel2(dt) {
  if (!l2 || l2.dead) return;
  const w = level2;
  // 歩いた距離（その場で向きを変えるだけなら増えない）
  const step = Math.hypot(cam.x - l2.lastX, cam.y - l2.lastY);
  if (step < 2) l2.walked += step;              // 瞬間移動（開発用など）は数えない
  l2.lastX = cam.x; l2.lastY = cam.y;
  const k = Math.min(1, l2.walked / L2_DEATH);  // 0〜1：パイプの密度と暑さ

  // 暑さ：画面が熱でゆらぎ、足が重くなる
  const temp = 31 + k * 24;
  moveMul = 1 - .5 * k * k;
  const wob = k > .35 ? Math.sin(performance.now() * .003) * (k - .35) * 6 : 0;
  fxFilter = k > .1 ? `sepia(${(k * .45).toFixed(2)}) saturate(${(1 + k * .5).toFixed(2)}) hue-rotate(${wob.toFixed(1)}deg)` : '';
  const steps = [[.2, '……暑い。汗が止まらない。'], [.45, '気のせいか、パイプが増えている。通路も狭くなってきた。'],
    [.7, '息が苦しい。これ以上、歩き回らない方がいい。'], [.88, '熱い。パイプに触れた所が焼けるように痛い。']];
  if (l2.warned < steps.length && k >= steps[l2.warned][0]) { toast(steps[l2.warned][1], 4.5); l2.warned++; }
  if (k > .7) { l2.tick -= dt; if (l2.tick < 0) { heartbeat(.1 + k * .2); l2.tick = 1.4 - k * .6; } }
  if (k >= 1 && state === 'game') return boiled();
  w.temp = temp;

  // パイプの密度：見ていない通路から、少しずつ太く・多くなっていく
  l2.densT -= dt;
  if (l2.densT < 0) {
    l2.densT = 1.5;
    const base = k * 3.4;
    for (let t = 0; t < 24; t++) {
      const i = (Math.random() * w.edges.length) | 0, e = w.edges[i], v = Math.max(0, Math.min(3, Math.floor(base + Math.random() * 1.2 - .3)));
      if (v <= w.dens[i] || !l2Unseen(w, e)) continue;
      w.dens[i] = v; e.part.ok = false;
    }
  }
  l2Build(w);

  // 構造の組み変わり
  l2.restructT -= dt;
  if (l2.restructT < 0) { l2.restructT = 10 + Math.random() * 12 - k * 6; restructureLevel2(k); }

  // 蒸気の音・配管の軋み・機械の時計
  l2.steamT -= dt;
  if (l2.steamT < 0) { steamHiss(.3 + Math.random() * .4); l2.steamT = 3 + Math.random() * 6 - k * 2; }
  l2.clankT -= dt;
  if (l2.clankT < 0) { thump((Math.random() - .5) * 1.6); if (Math.random() < .5) setTimeout(() => thump((Math.random() - .5) * 1.6), 180); l2.clankT = 4 + Math.random() * 8; }
  updateClocks(dt);

  if (state !== 'game') return;
  setPrompt(useLabel());
}

// 蒸気の噴き出す音
function steamHiss(vol = .4) {
  if (!actx) return;
  noiseHit(1.2 + Math.random(), 'highpass', 2200 + Math.random() * 1500, .7, .05 * vol * 4, .15);
}

// 通路が、離れていて見えていないか
function l2Unseen(w, e) {
  return e.cells.every(c => { const x = c % w.MW + .5, y = ((c / w.MW) | 0) + .5; return Math.hypot(x - cam.x, y - cam.y) > 7 && !inView(x, y, 30, 1.0); });
}

// ---------- 構造の組み変わり ----------
// 見えていない、離れた所の通路を 1〜2 本閉じて、別の所を開ける（どこにも行けなくならないように確かめる）
function restructureLevel2(k) {
  if (MP.active && !MP.isHost) return;          // マルチプレイでは部屋の主だけが組み替え、全員に知らせる
  const w = level2;
  const movable = w.edges.filter(e => !e.fixed && l2Unseen(w, e));
  if (!movable.length) return;
  let changed = false;
  // 閉じる（パイプが増えるほど、閉じる方が多くなる＝狭くなる）
  const opens = movable.filter(e => e.open);
  for (let t = 0; t < 1 + (Math.random() < k ? 1 : 0) && opens.length; t++) {
    const e = opens.splice((Math.random() * opens.length) | 0, 1)[0];
    for (const c of e.cells) w.map[c] = T_WALL;
    // 着いた場所から全部の節点に行けるか（行けなくなるなら戻す）
    if (!level2Connected()) { for (const c of e.cells) w.map[c] = 0; continue; }
    e.open = false; changed = true; l2Dirty(w, e);
  }
  // 開ける
  const closed = movable.filter(e => !e.open);
  for (let t = 0; t < (Math.random() < .6 - k * .4 ? 2 : 1) && closed.length; t++) {
    const e = closed.splice((Math.random() * closed.length) | 0, 1)[0];
    if (e.cells.some(c => w.map[c] !== T_WALL)) continue;    // 扉や棚になった壁はそのまま
    for (const c of e.cells) w.map[c] = 0;
    e.open = true; changed = true; l2Dirty(w, e);
  }
  if (changed) {
    w.nmask = null; bakeLight(w);
    mpL2Edges();   // 通路の開け閉めを全員に（'0'/'1' の並び）
  }
}
function level2Connected() {
  const w = level2, d = bfs(w, Math.floor(cam.x), Math.floor(cam.y));
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) if (d[(3 + j * 6) * w.MW + 3 + i * 6] < 0) return false;
  return true;
}

// ---------- 柱時計のような機械 ----------
function updateClocks(dt) {
  const f = Math.floor(performance.now() / 1000 * 2) % 12;   // 0.5 秒ごとに 1 コマ
  for (const s of level2.sprites) {
    if (!s.clock) continue;
    const d = Math.hypot(s.x - cam.x, s.y - cam.y);
    if (d < 9 && s.lastF !== f) {
      s.lastF = f;
      blip(f % 2 ? 1400 : 1100, .03, 'triangle', .05 * (1 - d / 9));      // カチ、コチ
      if (f === 0) setTimeout(() => steamHiss(.25 * (1 - d / 9)), 100);
    }
    if (!l2.clockSeen && d < 7 && inView(s.x, s.y, 8, .5)) {
      l2.clockSeen = true;
      toast('円形の広い部屋。中央で、柱時計のような機械が蒸気の力で回り続けている。', 5);
    }
  }
}
SPRITE_LABEL.l2down = '[E] 階段を下りる';
SPRITE_USE.l2down = () => CELL_USE[T_L2STAIRS].use();
SPRITE_LABEL.clock = '[E] 機械を調べる';
SPRITE_USE.clock = () => {
  const lines = ['真鍮の文字盤。数字はない。針だけが、ゆっくり回っている。', '触れると熱い。中で歯車が噛み合う音がする。',
    '何を数えているのかは分からない。止まる気配はない。'];
  toast(lines[(Math.random() * lines.length) | 0], 4);
};

// ---------- 壁の飾り ----------
CELL_USE[T_L2LOCK] = {
  label: () => '[E] 扉を開ける',
  use: () => { noiseHit(.15, 'bandpass', 500, 4, .3); setTimeout(() => noiseHit(.15, 'bandpass', 480, 4, .25), 160); toast('鍵がかかっている。びくともしない。', 3); },
};
CELL_USE[T_VENT] = {
  label: () => '[E] 換気ダクトを覗く',
  use: () => { steamHiss(.6); toast('熱い風が吹き出してくる。奥は真っ暗で、何も見えない。', 3.5); },
};
CELL_USE[T_L2SHELF] = {
  label: () => '[E] 棚を調べる',
  use: () => { rustle(); toast(pick(['錆びたレンチと、配管の継ぎ手が転がっている。', '古い圧力計。針は振り切れたままだ。', '焼け焦げた軍手が片方だけある。'] ), 3.5); },
};

// ---------- 茹で上がる ----------
function boiled() {
  l2.dead = true;
  state = 'transition'; setPrompt('');
  moveMul = 0;
  doGlitch(1.2); staticBurst(1.4, .3);
  fadeTo(1, 2.5);
  setTimeout(() => {
    unlockMouse();
    moveMul = 1; fxFilter = '';
    // マルチプレイでは、着いた場所からやり直す（部屋からは抜けない）
    const again = () => { placePlayer(level2.spawn); l2.walked = 0; l2.warned = 0; l2.dead = false; l2.lastX = cam.x; l2.lastY = cam.y; fadeTo(0, 1.5); state = 'game'; lockMouse(); };
    showMsg('<div>SIGNAL LOST</div><div class="jp">パイプに囲まれて、もう一歩も動けない。<br>熱気の中で、テープはここで途切れている。</div><div class="k">PRESS ENTER</div>', MP.active ? again : backToTitle);
  }, 2800);
}
