// ---------- Level 1（霧のかかったコンクリートの倉庫） ----------
// ・どこまでも続く倉庫。棚、太い柱、水たまり、床を這う霧
// ・ときどき照明がまとめて落ちる（停電）。暗い間は何かが歩き回る音がする
// ・物資の入った木箱が置かれていることがある
// ・どこかにある金属の扉から Level 2 へ
let level1 = null;
let blackout = { phase: 'none', t: 60 }, nextDrip = 1;

function enterLevel1(how) {
  level1 = buildLevel1((Math.random() * 1e9) | 0);
  world = level1; scene = 'level1';
  fxFilter = '';
  setLevelName('LEVEL 1');
  saveProgress('level1');            // タイトルの REWIND からここに戻れる
  placePlayer(level1.spawn);
  blackout = { phase: 'none', t: 45 + Math.random() * 40 };
  lightLevel = 1;
  doGlitch(.4);
  state = 'transition';
  if (how === 'pit') {
    // 穴の底：床に倒れた状態から、ゆっくり起き上がる
    cam.h = .06; cam.pitch = -H * .5;
    let t = 0;
    animFn = dt => {
      t += dt;
      const k = Math.min(1, Math.max(0, (t - .8) / 2.2));
      cam.h = .06 + (level1.eye - .06) * (1 - Math.pow(1 - k, 3));
      cam.pitch = -H * .5 * (1 - k);
      walkAmt = 1.4 * (1 - k);
      if (k >= 1) { animFn = null; state = 'game'; }
    };
    if (actx) setTimeout(rustle, 900);
    fadeTo(0, 1.6);
  } else {
    // 階段の下 / 巻き戻し：暗闇から目が慣れていく
    fadeTo(0, 2.2);
    setTimeout(() => { if (state === 'transition') state = 'game'; }, 900);
  }
  setTimeout(() => toast(how === 'rewind' ? '……テープはここから続いている。' : '霧が出ている。……倉庫だろうか。', 5), 2200);
}

function updateLevel1(dt) {
  updateBlackout(dt);

  // 天井からの水滴
  nextDrip -= dt;
  if (nextDrip < 0) { drip(); nextDrip = .8 + Math.random() * 2.5; }

  if (state !== 'game') return;
  const hit = touchingCell();
  if (hit && hit.t === T_L2DOOR) return openLevel2Door();
  const u = usableNear();
  setPrompt(u && u.use === 'crate' ? '[E] 木箱を開ける' : '');
}

// ---------- 停電 ----------
function updateBlackout(dt) {
  const b = blackout;
  b.t -= dt;
  if (b.phase === 'none') {
    // 普段：たまにちらつく
    updateFlicker(dt);
    if (b.t < 0) { b.phase = 'warn'; b.t = 2.2; }
  } else if (b.phase === 'warn') {
    // 前触れ：激しく点滅する
    lightLevel = Math.random() < .45 ? .1 : .9;
    if (humGain) humGain.gain.setValueAtTime(lightLevel * .07, actx.currentTime);
    if (b.t < 0) {
      b.phase = 'dark'; b.t = 8 + Math.random() * 6;
      if (actx) { noiseHit(.4, 'lowpass', 120, 1, .6); humGain.gain.setTargetAtTime(0, actx.currentTime, .05); }
      b.nextSound = 1.5;
    }
  } else if (b.phase === 'dark') {
    // 真っ暗：何かが歩き回る
    lightLevel = .04;
    b.nextSound -= dt;
    if (b.nextSound < 0) { Math.random() < .7 ? shuffleSteps() : growl(); b.nextSound = 2 + Math.random() * 3; }
    if (b.t < 0) { b.phase = 'back'; b.t = 1.4; }
  } else if (b.phase === 'back') {
    lightLevel = Math.random() < .6 ? 1 : .2;
    if (b.t < 0) {
      b.phase = 'none'; b.t = 70 + Math.random() * 60; lightLevel = 1;
      if (humGain) humGain.gain.setTargetAtTime(.07, actx.currentTime, .1);
    }
  }
}

// ---------- 木箱 ----------
const CRATE_LOOT = [
  { text: 'アーモンドウォーターの瓶が入っていた。一口飲んだ。', drink: true },
  { text: '缶詰がいくつか。ラベルは読めない言語で書かれている。' },
  { text: '懐中電灯が入っていた。……電池が切れている。' },
  { text: '空っぽだった。誰かが先に開けたらしい。' },
  { text: '紙切れが一枚。「灯りが消えたら、その場で動くな」' },
  { text: '湿った毛布が丸めて入っていた。' },
];
function openCrate(s) {
  s.tex = crateOpened; s.use = null;
  noiseHit(.25, 'bandpass', 600, 2, .3, .01);   // 蓋をこじ開ける音
  setTimeout(rustle, 250);
  const loot = CRATE_LOOT[(Math.random() * CRATE_LOOT.length) | 0];
  if (loot.drink) { setTimeout(gulp, 600); calm = 35; }
  toast(loot.text, 5);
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
    unlockMouse();
    showMsg('<div>LEVEL 2</div><div class="jp">金属の扉の向こうへ進んだ。<br>この先（Level 2）はまだ作られていません。</div><div class="k">PRESS ENTER</div>', backToTitle);
  }, 2200);
}
