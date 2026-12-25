// ---------- Level 0.2（Remodeled Mess：改装された惨状） ----------
// ・Level 0 の端の、改装された区画にある白い扉から来る。着いた所の白い扉で Level 0 に戻れる
// ・誰かが改装している最中のような音（ドリル・金づち・のこぎり）が、いつもどこか遠くで聞こえる。行っても誰もいない
// ・見ていない間に「改装」が進む：壁が塗り替わり、間仕切りが立ったり取り払われたりする（帰りの扉への道はふさがない）
// ・開けても石膏ボードでふさがれているだけの扉がある
let level02 = null;
let l02 = null;

function enterLevel02(how) {
  level02 = buildLevel02(levelSeed()); level02.seed = lastSeed;
  world = level02; scene = 'level02';
  fxFilter = '';
  setLevelName('LEVEL 0.2');
  saveProgress('level02');
  l02 = { workT: 6 + Math.random() * 6, remodelT: 25 + Math.random() * 20, lastWork: null, heard: 0, found: false, fakeSeen: 0 };
  placePlayer(level02.spawn);
  lightLevel = 1;
  if (humGain) humGain.gain.setTargetAtTime(.05, actx.currentTime, .4);
  state = 'transition';
  doGlitch(.4);
  fadeTo(0, 2);
  setTimeout(() => { if (state === 'transition') state = 'game'; }, 900);
  const msg = how === 'l01' ? '裂け目を抜けると、壁が白くなった。赤茶のカーペットに、塗りかけの壁。……あの赤い光は、もうどこにも無い。' : how === 'rewind' ? '……テープはここから続いている。'
    : '扉の先も、Level 0 に似ていた。ただ、壁は白く塗り直され、床は赤茶のカーペットに張り替えられている。……誰かが改装しかけて、そのまま放り出したみたいだ。';
  setTimeout(() => toast(msg, 6.5), 2100);
}

// 遠くの工事の音（pan：左右 / far：遠さ 0〜1）
function l02WorkSound(kind, pan, far) {
  if (!actx) return;
  const t0 = actx.currentTime, out = behindWall(pan, 2400 - far * 1900), vol = .5 * (1 - far * .7);
  const burst = (t, dur, type, freq, q, v) => {
    const s = actx.createBufferSource(); s.buffer = noiseBuf;
    const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = actx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 1.5, dur + .05);
  };
  if (kind === 'hammer') {                         // 金づち：コン、コン、コン
    const k = 3 + (Math.random() * 4 | 0);
    for (let i = 0; i < k; i++) burst(t0 + i * (.42 + Math.random() * .1), .12, 'bandpass', 900 + Math.random() * 200, 3, vol);
  } else if (kind === 'drill') {                   // 電動ドリル：唸りが上がって、止まる
    const o = actx.createOscillator(); o.type = 'sawtooth';
    const len = 1.2 + Math.random() * 1.5;
    o.frequency.setValueAtTime(80, t0); o.frequency.linearRampToValueAtTime(230, t0 + .3); o.frequency.setValueAtTime(230, t0 + len - .2); o.frequency.linearRampToValueAtTime(60, t0 + len);
    const g = actx.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol * .25, t0 + .15); g.gain.setValueAtTime(vol * .25, t0 + len - .2); g.gain.linearRampToValueAtTime(0, t0 + len);
    o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + len + .05);
  } else if (kind === 'saw') {                     // のこぎり：ザッ、ザッ
    for (let i = 0; i < 6; i++) burst(t0 + i * .32, .26, 'bandpass', i % 2 ? 2600 : 1800, 1.5, vol * .6);
  } else {                                         // 何かを引きずる・倒す
    burst(t0, .9, 'lowpass', 300, 1, vol * .8);
  }
}

// 見えていない遠くの場所（工事の音の出どころ）
function l02FarSpot(minD, maxD) {
  const w = level02, MW = w.MW;
  for (let t = 0; t < 80; t++) {
    const x = 2 + (Math.random() * (MW - 4) | 0), y = 2 + (Math.random() * (w.MH - 4) | 0);
    if (w.map[y * MW + x]) continue;
    const d = Math.hypot(x + .5 - cam.x, y + .5 - cam.y);
    if (d < minD || d > maxD || inView(x + .5, y + .5, maxD, .7)) continue;
    return { x, y, d };
  }
  return null;
}

function updateLevel02(dt) {
  if (!l02) return;
  const w = level02, MW = w.MW;
  // 工事の音
  l02.workT -= dt;
  if (l02.workT < 0) {
    const p = l02FarSpot(10, 26);
    if (p) {
      const rel = Math.atan2(p.y + .5 - cam.y, p.x + .5 - cam.x) - cam.a;
      l02WorkSound(['hammer', 'drill', 'saw', 'drag'][(Math.random() * 4) | 0], Math.sin(rel), Math.min(1, (p.d - 10) / 16));
      l02.lastWork = p; l02.heard++;
      if (l02.heard === 2) setTimeout(() => toast('……どこかで、誰かが工事をしている。', 4), 1500);
      // 音のした所に、さっきまでなかった道具が置かれる
      if (Math.random() < .5) {
        const PROPS = [[l02LadderSprite, .7, .75, .3], [l02CansSprite, .45, .3, .2], [l02WorkLightSprite, .45, .55, .15]];
        const [tex, ww, h, r] = PROPS[(Math.random() * PROPS.length) | 0];
        if (!w.sprites.some(s => Math.hypot(s.x - p.x - .5, s.y - p.y - .5) < 1.5)) w.sprites.push({ x: p.x + .5, y: p.y + .5, w: ww, h, tex, r, use: 'l02prop' });
      }
    }
    l02.workT = 7 + Math.random() * 10;
  }
  // 音のした所に着いても、誰もいない
  if (l02.lastWork && !l02.found && Math.hypot(l02.lastWork.x + .5 - cam.x, l02.lastWork.y + .5 - cam.y) < 2.2) {
    l02.found = true;
    toast('音がしたのは、このあたりのはずだ。……誰もいない。道具だけが、置きっぱなしになっている。', 5.5);
  }
  // 凍りついた部屋：息が白い。ラジオから雑音
  const ic = w.ice;
  if (ic) {
    const inside = cam.x > ic.ax && cam.x < ic.bx + 1 && cam.y > ic.ay && cam.y < ic.by + 1;
    if (inside && !l02.iceSeen) { l02.iceSeen = true; toast('……この部屋だけ、凍りついている。息が白い。真ん中に、古いラジオが置いてある。', 5.5); }
    l02.radioT = (l02.radioT || 0) - dt;
    const rd = Math.hypot((ic.ax + ic.bx) / 2 + .5 - cam.x, (ic.ay + ic.by) / 2 + .5 - cam.y);
    if (rd < 9 && l02.radioT < 0) { noiseHit(.5 + Math.random(), 'bandpass', 1400 + Math.random() * 1200, 1.5, .06 * (1 - rd / 9), .05); l02.radioT = .8 + Math.random() * 1.2; }
  }
  // 見ていない間に、改装が進む（マルチプレイでは地形がずれるので、塗り替えだけ）
  l02.remodelT -= dt;
  if (l02.remodelT < 0 && state === 'game') { l02Remodel(); l02.remodelT = 18 + Math.random() * 22; }

  if (state !== 'game') return;
  setPrompt(useLabel());
}

function l02Remodel() {
  const w = level02, MW = w.MW, map = w.map;
  const hidden = (x, y) => Math.hypot(x + .5 - cam.x, y + .5 - cam.y) > 7 && !inView(x + .5, y + .5, 30, .8);
  // 壁を塗り替える（剥がす・骨組みにする・白く塗る）
  for (let k = 0; k < 6; k++) {
    const x = 1 + (Math.random() * (MW - 2) | 0), y = 1 + (Math.random() * (w.MH - 2) | 0), i = y * MW + x;
    if (map[i] !== T_WALL || !hidden(x, y) || w.iceWalls.has(i)) continue;
    const r = Math.random();
    if (r < .4) w.cellTex.delete(i); else w.cellTex.set(i, l02WallTex[r < .7 ? 3 : r < .85 ? 4 : 2]);
  }
  if (typeof MP !== 'undefined' && MP.active) return;
  // 間仕切りを 1 枚立てる / 取り払う（帰りの扉と自分の間の道はふさがない）
  const sp = l02FarSpot(8, 24);
  if (!sp) return;
  const i = sp.y * MW + sp.x;
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  if (Math.random() < .5) {
    // 取り払う：外周でも扉でもない、見えていない壁
    for (let t = 0; t < 30; t++) {
      const [dx, dy] = N4[(Math.random() * 4) | 0], x = sp.x + dx * (1 + (Math.random() * 3 | 0)), y = sp.y + dy * (1 + (Math.random() * 3 | 0));
      if (x <= 0 || y <= 0 || x >= MW - 1 || y >= w.MH - 1) continue;
      const j = y * MW + x;
      if (map[j] !== T_WALL || !hidden(x, y) || w.iceWalls.has(j)) continue;
      map[j] = 0; w.cellTex.delete(j); w.nmask = null;
      return;
    }
  } else {
    // 立てる：短い間仕切り（2〜3 マス）。道がふさがるなら戻す
    const h = Math.random() < .5, len = 2 + (Math.random() * 2 | 0), put = [];
    for (let q = 0; q < len; q++) {
      const x = sp.x + (h ? q : 0), y = sp.y + (h ? 0 : q), j = y * MW + x;
      if (x <= 0 || y <= 0 || x >= MW - 1 || y >= w.MH - 1 || map[j] || !hidden(x, y) || (w.ice && x >= w.ice.ax && x <= w.ice.bx && y >= w.ice.ay && y <= w.ice.by)) break;
      if (w.sprites.some(s => Math.floor(s.x) === x && Math.floor(s.y) === y)) break;
      map[j] = T_WALL; put.push(j);
    }
    if (!put.length) return;
    // 帰りの扉へ行けなくなる・どこかが閉じ込められる（行ける広さが立てた分より減る）なら戻す
    const count = d => { let c = 0; for (let k = 0; k < d.length; k++) if (d[k] >= 0) c++; return c; };
    const px = Math.floor(cam.x), py = Math.floor(cam.y);
    const after = bfs(w, px, py);
    for (const j of put) map[j] = 0;
    const before = count(bfs(w, px, py));
    const ok = after[w.back.y * MW + 1] >= 0 && count(after) >= before - put.length;
    if (!ok) return;
    for (const j of put) map[j] = T_WALL;
    w.nmask = null;
  }
}

// ---------- 調べられる物 ----------
// Level 0 の改装区画の白い扉 → Level 0.2
CELL_USE[T_L02DOOR] = {
  label: () => '[E] 白い扉を開ける',
  use: () => {
    state = 'transition'; setPrompt('');
    noiseHit(.12, 'bandpass', 1800, 4, .15, .005);
    setTimeout(() => noiseHit(.5, 'bandpass', 420, 2, .2, .05), 120);
    fadeTo(1, .6);
    setTimeout(() => { animFn = null; enterLevel02('door'); }, 800);
  },
};
CELL_USE[T_L02BACK] = {
  label: () => '[E] 白い扉を開ける（Level 0 へ戻る）',
  use: () => {
    state = 'transition'; setPrompt('');
    noiseHit(.12, 'bandpass', 1800, 4, .15, .005);
    fadeTo(1, .5);
    setTimeout(() => {
      animFn = null;
      enterLevel0(false);
      const z = level0.remodel;
      placePlayer({ x: z.door.x + .5 + z.door.nx * 1.2, y: z.door.y + .5 + z.door.ny * 1.2, a: Math.atan2(z.door.ny, z.door.nx) });
      if (humGain) humGain.gain.setTargetAtTime(.07, actx.currentTime, .3);
      noiseHit(.3, 'bandpass', 300, 2, .15, .01);
      fadeTo(0, .8);
      state = 'game';
      toast('……黄色い壁紙の、いつもの Level 0 に戻ってきた。', 4);
    }, 700);
  },
};
CELL_USE[T_L02FAKE] = {
  label: c => level02.cellTex.get(c.i) === l02WallTex[2] ? '' : '[E] 扉を開ける',
  use: c => {
    const w = level02;
    if (w.cellTex.get(c.i) === l02WallTex[2]) return;
    noiseHit(.12, 'bandpass', 1800, 4, .15, .005);
    w.cellTex.set(c.i, l02DoorOpenTex);
    setTimeout(() => {
      w.cellTex.set(c.i, l02WallTex[2]);              // 扉の向こうは、石膏ボードでふさがれていた
      thump(0);
      l02.fakeSeen++;
      toast(l02.fakeSeen === 1 ? '扉の向こうは、石膏ボードでふさがれていた。……扉だけを残して、壁を作ったらしい。' : '……この扉も、ふさがれている。', 4.5);
    }, 350);
  },
};
// 凍りついた部屋のラジオ → Level 0.3
SPRITE_LABEL.l02radio = '[E] ラジオに触れる';
SPRITE_USE.l02radio = () => {
  state = 'transition'; setPrompt('');
  staticBurst(1.8, .3);
  doGlitch(1.2);
  toast('雑音が大きくなる。……体が、ラジオの中に吸い込まれていく。', 3);
  fadeTo(1, 1.4);
  setTimeout(() => { animFn = null; enterLevel03('radio'); }, 1900);
};
// 工事の音のあとに現れた道具だけ調べられる（一度調べたら、ただの置物）
SPRITE_LABEL.l02prop = '[E] 道具を調べる';
SPRITE_USE.l02prop = s => {
  delete s.use;
  toast(s.tex === l02CansSprite ? 'ペンキ缶のふたが開いている。……中のペンキは、まだ乾いていない。'
    : s.tex === l02WorkLightSprite ? '作業灯が点いたままだ。触ると、まだ温かい。'
    : '脚立が立てたままになっている。さっきまで、誰かが使っていたように。', 4.5);
};
