// ---------- Level 1005η（Foxrooms） ----------
// ・Level 0 の、青い光に包まれた部屋で 10 秒ほど目を閉じると来る
// ・Level 0 によく似ているが、何もかもが青い。ほとんど無音で、どこからか子どもの小さな笑い声が聞こえる
// ・微弱な電波が通っていて、カメラがときどき何かの放送を拾う
// ・ふだんは安全（危険度 1/5）。ときどき階層が「活性化」し、照明が深い青に沈み、狐のような影が追ってくる（危険度 5/5）
// ・出口：黒くなっている壁に当たる → The Void（未作成） / 転ぶ（積み木につまずく） → 来る前の階層へ戻る / 一部の絵本 → Level 11.111η（未作成）
let level1005 = null, fx = null;

const FX_BOOKS = [
  '<h3>きつねの こ</h3><p>あおい へやに、きつねの こが すんでいました。<br>きつねの こは、かくれんぼが だいすき。</p><p>「みつけたら、こんどは きみが おにだよ」</p>',
  '<h3>おやすみの じかん</h3><p>めを とじて、じゅう かぞえたら、<br>あおい ひかりの へやに いけるよ。</p><p>（最後のページは、ちぎり取られている）</p>',
  '<h3>（落書き帳）</h3><p>クレヨンで、青い部屋と、耳のとがった子どもが何人も描かれている。</p><p>すみに、たどたどしい字で「あそぼ」。</p>',
];

function enterLevel1005(how) {
  // 戻る先（転んだとき）：来る前の階層。Level 0 から来たなら、その Level 0 の青い部屋へ
  const from = how === 'eyes' ? 'level0' : null;
  level1005 = buildLevel1005(levelSeed()); level1005.seed = lastSeed;
  world = level1005; scene = 'level1005';
  fxFilter = '';
  setLevelName('LEVEL 1005η');
  saveProgress('level1005');
  fx = { from, laughT: 6 + Math.random() * 6, radioT: 15 + Math.random() * 15, actT: 90 + Math.random() * 90, active: 0, fox: null,
    cell: undefined, blackHit: false, dead: false, actMsg: false, toyMsg: false, warned: false };
  placePlayer(level1005.spawn);
  lightLevel = 1;
  if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .6);   // 蛍光灯の唸りすら聞こえない
  state = 'transition';
  doGlitch(.6); staticBurst(.6, .2);
  fadeTo(0, 3);
  setTimeout(() => { if (state === 'transition') state = 'game'; }, 1200);
  const msg = how === 'rewind' ? '……テープはここから続いている。画面が青い。'
    : '……目を開けると、何もかもが青かった。壁も、床も、天井の明かりも。さっきまでの蛍光灯の唸りが、聞こえない。';
  setTimeout(() => toast(msg, 6.5), 2400);
  setTimeout(() => { if (scene === 'level1005') toast('静かすぎる。……遠くで、子どもが笑ったような気がした。', 5); }, 11000);
}

// 子どもの小さな笑い声（くすくす）。near：近いほど大きく、こもらない
function fxLaugh(near = 0) {
  if (!actx) return;
  const pan = Math.random() * 2 - 1, out = behindWall(pan, 900 + near * 3000), t0 = actx.currentTime;
  const n = 4 + ((Math.random() * 4) | 0), f0 = 420 + Math.random() * 160, vol = .03 + near * .07;
  for (let k = 0; k < n; k++) {
    const t = t0 + k * (.11 + Math.random() * .03);
    const o = actx.createOscillator(), bp = actx.createBiquadFilter(), g = actx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * (1 + k * .02), t); o.frequency.linearRampToValueAtTime(f0 * .86, t + .08);
    bp.type = 'bandpass'; bp.frequency.value = 1900 + Math.random() * 500; bp.Q.value = 5;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0005, t + .09);
    o.connect(bp); bp.connect(g); g.connect(out); o.start(t); o.stop(t + .1);
  }
}
// 微弱な電波：ザーッという雑音の中に、途切れ途切れの音楽か声
function fxRadio() {
  if (!actx) return;
  staticBurst(1.6, .07);
  const t = actx.currentTime;
  [523, 659, 784, 659].forEach((f, k) => {
    const o = actx.createOscillator(), g = actx.createGain(), bp = actx.createBiquadFilter();
    o.type = 'square'; o.frequency.value = f; bp.type = 'bandpass'; bp.frequency.value = 1200; bp.Q.value = 2;
    const s = t + .3 + k * .28;
    g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(Math.random() < .3 ? 0 : .012, s + .02); g.gain.linearRampToValueAtTime(0, s + .24);
    o.connect(bp); bp.connect(g); g.connect(bus); o.start(s); o.stop(s + .26);
  });
  doGlitch(.25);
}

function updateLevel1005(dt) {
  if (!fx) return;
  const w = level1005, MW = w.MW;
  if (cheat.bright) w.fogK = .03; else w.fogK = fx.active ? .16 : w.baseFogK;
  if (state !== 'game') return;

  // 笑い声・電波
  fx.laughT -= dt;
  if (fx.laughT < 0) { fx.laughT = fx.active ? 1.5 + Math.random() * 2.5 : 12 + Math.random() * 18; fxLaugh(fx.active ? .6 : 0); }
  fx.radioT -= dt;
  if (fx.radioT < 0) {
    fx.radioT = 30 + Math.random() * 40; fxRadio();
    if (!fx.radioMsg) { fx.radioMsg = true; toast('カメラが、何かの電波を拾った。……すぐに途切れた。', 4); }
  }

  // ---- 活性化 ----
  if (!fx.active) {
    fx.actT -= dt;
    if (fx.actT < 0 && !cheat.god) fxActivate();
  } else {
    fx.active -= dt;
    lightLevel = .55 + Math.sin(performance.now() * .013) * .05;
    const f = fx.fox;
    if (f) {
      const dx = cam.x - f.x, dy = cam.y - f.y, d = Math.hypot(dx, dy);
      const sp = 1.05 * dt;
      // 壁をよけながら近づく（ぶつかる軸は動かない）
      const nx = f.x + dx / d * sp, ny = f.y + dy / d * sp;
      if (!solid(nx, f.y)) f.x = nx;
      if (!solid(f.x, ny)) f.y = ny;
      if (d < 4 && !fx.warned) { fx.warned = true; heartbeat(.6); }
      if (d < 6 && Math.random() < dt * 1.5) heartbeat(.3 + (6 - d) * .06);
      if (d < .7) return fxDead();
    }
    if (fx.active <= 0) fxCalm();
  }

  // ---- 黒くなっている壁に当たる → The Void ----
  let touch = false;
  for (const [ox, oy] of [[.36, 0], [-.36, 0], [0, .36], [0, -.36]]) {
    const cx = Math.floor(cam.x + ox), cy = Math.floor(cam.y + oy);
    if (w.map[cy * MW + cx] === T_FXBLACK) touch = true;
  }
  if (touch) return fxVoid();
  fx.safe = { x: cam.x, y: cam.y, a: cam.a };   // 黒い壁に触れていない、最後の場所

  // ---- 積み木につまずく → 来る前の階層へ ----
  const ci = Math.floor(cam.y) * MW + Math.floor(cam.x);
  if (ci !== fx.cell) {
    const prev = fx.cell; fx.cell = ci;
    if (prev !== undefined && w.toys.has(ci) && walkAmt > .3) {
      if (!fx.toyMsg) { fx.toyMsg = true; toast('床に、おもちゃの積み木が散らばっている。', 3); }
      if (Math.random() < (walkAmt > 1.2 ? .35 : .12)) return fxTrip();
    }
  }
}

function fxActivate() {
  const w = level1005;
  fx.active = 45 + Math.random() * 30; fx.warned = false;
  // 狐は、見えない所（少し離れた通路）から現れる
  const d = bfs(w, Math.floor(cam.x), Math.floor(cam.y));
  const c = [];
  for (let i = 0; i < d.length; i++) if (d[i] >= 9 && d[i] <= 14) c.push(i);
  const i = c.length ? c[(Math.random() * c.length) | 0] : 0;
  fx.fox = { x: i % w.MW + .5, y: ((i / w.MW) | 0) + .5, w: .5, h: .62, tex: fxFoxSprite, r: 0, shadow: true, noShadow: true };
  w.sprites.push(fx.fox);
  blip(80, .6, 'sine', .08); staticBurst(.8, .25); doGlitch(.8);
  fxLaugh(1);
  toast(fx.actMsg ? '……また、明かりが深い青に沈んだ。' : '照明が、一斉に深い青へ沈んだ。笑い声が、すぐ近くで聞こえる。……何かが、こちらを探している。', 5);
  fx.actMsg = true;
}
function fxCalm() {
  const w = level1005;
  fx.active = 0;
  if (fx.fox) { w.sprites = w.sprites.filter(s => s !== fx.fox); fx.fox = null; }
  fx.actT = 120 + Math.random() * 120;
  lightLevel = 1;
  toast('明かりが元に戻った。笑い声も、遠ざかっていった。', 4);
}
function fxDead() {
  if (fx.dead) return;
  fx.dead = true;
  state = 'transition'; setPrompt('');
  fxLaugh(1); setTimeout(() => fxLaugh(1), 300);
  doGlitch(1.2); staticBurst(1.2, .5);
  fadeTo(1, .5);
  setTimeout(() => {
    unlockMouse();
    showMsg('<div>SIGNAL LOST</div><div class="jp">「みーつけた」<br>耳元で、子どもの声がした。</div><div class="k">PRESS ENTER</div>',
      () => MP.active ? enterLevel1005('rewind') : backToTitle());
  }, 1500);
}
// 黒い壁：The Void（未作成）
function fxVoid() {
  state = 'transition'; setPrompt('');
  const s = fx.safe || level1005.spawn, back = { x: s.x, y: s.y, a: cam.a + Math.PI };
  staticBurst(.8, .3); doGlitch(.8);
  fadeTo(1, .5);
  setTimeout(() => {
    unlockMouse();
    showMsg('<div>THE VOID</div><div class="jp">黒い壁に触れた瞬間、体が壁の中へ吸い込まれていった。何も無い、真っ白な虚無。<br>この先（The Void）は……まだ作られていません。</div><div class="k">PRESS ENTER</div>', () => {
      // 触れる前の場所へ、壁に背を向けて戻す
      placePlayer(back); state = 'game'; fadeTo(0, .9);
    });
  }, 900);
}
// 転ぶ：来る前の階層へ戻る
function fxTrip() {
  state = 'transition'; setPrompt('');
  noiseHit(.15, 'bandpass', 2400, 3, .12);                       // 積み木が転がる音
  const h0 = cam.h; let t = 0;
  animFn = dt => { t += dt; cam.h = Math.max(.12, h0 - t * 1.8); cam.pitch = Math.min(60, t * 160); };
  setTimeout(() => { thump(0); staticBurst(.5, .3); doGlitch(.8); }, 230);
  fadeTo(1, .6);
  setTimeout(() => {
    animFn = null; cam.h = h0; cam.pitch = 0;
    if (fx.from === 'level0' && level0 && level0.blueRoom) {
      enterLevel0(false);
      const b = level0.blueRoom;
      let p = null;
      for (let y = b.y0; y <= b.y1 && !p; y++) for (let x = b.x0; x <= b.x1 && !p; x++) if (!level0.map[y * level0.MW + x] && level0.reach[y * level0.MW + x] >= 0) p = { x: x + .5, y: y + .5, a: 0 };
      placePlayer(p || level0.spawn);
    } else {
      enterLevel0(true); placePlayer(level0.spawn);
    }
    lightLevel = 1;
    if (humGain && actx) humGain.gain.setTargetAtTime(.07, actx.currentTime, .3);
    state = 'game';
    doGlitch(.5);
    fadeTo(0, 1.5);
    setTimeout(() => toast('……転んだはずみに、床をすり抜けた気がした。黄色い壁紙。蛍光灯の唸り。Level 0 に戻っている。', 6), 1200);
  }, 1700);
}

// 絵本
SPRITE_LABEL.fxbook = '[E] 絵本を読む';
SPRITE_USE.fxbook = s => {
  if (s.portal) {
    state = 'transition'; setPrompt('');
    const back = { x: cam.x, y: cam.y, a: cam.a };
    toast('絵本を開いた。……ページの中の絵が、動いた。', 3);
    staticBurst(.6, .2); doGlitch(.6);
    fadeTo(1, 1.2);
    setTimeout(() => {
      unlockMouse();
      showMsg('<div>LEVEL 11.111η</div><div class="jp">ページの中へ、吸い込まれていく。<br>この先（Level 11.111η）は……まだ作られていません。</div><div class="k">PRESS ENTER</div>', () => {
        placePlayer(back); state = 'game'; fadeTo(0, .9);
      });
    }, 1500);
    return;
  }
  openReader([FX_BOOKS[s.book % FX_BOOKS.length]], 0);
};

// ---------- Level 0 の青い光の部屋で、目を閉じる ----------
const inBlueRoom = () => {
  if (scene !== 'level0' || !level0 || !level0.blueRoom) return false;
  const b = level0.blueRoom, x = Math.floor(cam.x), y = Math.floor(cam.y);
  return x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1;
};
FLOOR_USE.push({
  label: () => inBlueRoom() ? '[E] 目を閉じる' : '',
  use: () => {
    state = 'transition'; setPrompt('');
    fadeTo(1, 1.5);
    toast('青い光の中で、目を閉じた。……ゆっくり、十まで数える。', 4);
    let k = 0;
    const count = () => {
      k++;
      if (k <= 10) { blip(300 + k * 20, .05, 'sine', .015); setTimeout(count, 950); return; }
      enterLevel1005('eyes');
    };
    setTimeout(count, 1500);
  },
});
