// ---------- Level 3（Electrical Station） ----------
// ・艶のあるレンガの壁にパイプと機械。通路は見ていない間にときどき組み変わる。気温は 30〜40℃
// ・機械は電源につながっていないのに動き続けている。中には、近くを通ると破裂するものがある（赤いランプが目印）
// ・電気室は真っ暗。発電機だけが回っている。古いコンピューターの印字のとおりにブレーカーを入れると明かりが点く
// ・電気室を 3 つ（L3_NEED）点けると、反対側の端の「非常口」の錠が外れる
// ・ここの物を壊そうとすると、パイプが破裂する（バルブを回すと蒸気が噴き出す）
let level3 = null;
let l3 = null;
const L3_SIDE = ['右', '中', '左'];      // ブレーカーの位置（部屋の中から奥の壁を見たとき。西から順に）

function enterLevel3(how) {
  level3 = buildLevel3(levelSeed()); level3.seed = lastSeed;
  world = level3; scene = 'level3';
  fxFilter = 'sepia(.14) saturate(1.12)';
  setLevelName('LEVEL 3');
  saveProgress('level3');
  l3 = { restructT: 18, hissT: 4, clankT: 3, crackT: 2, genT: 0, buzzT: 3, open: false, dead: false, roomSeen: false, machineSeen: false, valve: 0, hintT: 9 };
  placePlayer(level3.spawn);
  lightLevel = 1;
  if (humGain) humGain.gain.setTargetAtTime(.06, actx.currentTime, .3);    // 機械の唸りが止まない
  vlight.on = false;
  doGlitch(.4);
  state = 'transition';
  fadeTo(0, 2.4);
  setTimeout(() => { if (state === 'transition') state = 'game'; }, 1000);
  const msg = how === 'rewind' ? '……テープはここから続いている。'
    : how === 'door' ? '扉の先は、艶のあるレンガの通路だった。機械の唸りが止まない。……34℃。'
    : '階段を下りきると、艶のあるレンガの通路に出た。機械の唸りが止まない。……34℃。';
  setTimeout(() => toast(msg, 5.5), 2300);
}

function updateLevel3(dt) {
  if (!l3 || l3.dead) return;
  const w = level3;
  const now = performance.now() / 1000;

  // ---- 電気室：ブレーカーが印字どおりなら明かりが点く ----
  let lit = 0, changed = false;
  for (const r of w.rooms) {
    const bits = r.brk.reduce((b, i, k) => b | (w.map[i] === T_L3BRK1 ? 1 << k : 0), 0);
    const on = bits === r.pattern;
    if (on !== r.powered) {
      r.powered = on; changed = true;
      w.lightGrid[r.center] = on ? 2 : 1;
      if (on) {
        noiseHit(.5, 'lowpass', 120, 1, .6, .005); blip(60, .8, 'sawtooth', .05);
        const count = w.rooms.filter(q => q.powered).length;
        toast(`ガコン、と重い音。第${r.no}電気室の明かりが点いた。（電気室 ${Math.min(count, L3_NEED)}/${L3_NEED}）`, 4.5);
      }
    }
    if (r.powered) lit++;
  }
  if (!l3.open && lit >= L3_NEED) {
    l3.open = true; changed = true;
    w.map[w.exit.i] = T_L3EXIT1;
    // 通路の消えていた灯りも点く
    for (let i = 0; i < w.MW * w.MH; i++) if (w.lightGrid[i] === 1) w.lightGrid[i] = 2;
    w.ambient = .36;
    setTimeout(() => { thump(0); noiseHit(1.2, 'lowpass', 90, 1, .7, .01); }, 600);
    setTimeout(() => toast('通路の灯りが一斉に点いた。……どこか遠くで、重い錠が外れる音がした。ブザーが鳴っている。', 6), 1400);
  }
  if (changed) { w.nmask = null; bakeLight(w); }

  // 錠が外れたら、非常口のブザーが鳴り続ける（音のする方へ行けば出口）
  if (l3.open) {
    l3.buzzT -= dt;
    if (l3.buzzT < 0) {
      l3.buzzT = 2.6;
      const dx = w.exit.x - cam.x, dy = w.exit.y - cam.y, d = Math.hypot(dx, dy);
      const rel = Math.atan2(dy, dx) - cam.a;
      l3Buzz(Math.sin(rel) * .9, Math.max(.02, .16 / (1 + d * .06)));
    }
  }

  // ---- 機械 ----
  for (const s of w.sprites) {
    if (s.gen) {
      s.tex = l3GenFrames[Math.floor(now * 12) % 4];
      continue;
    }
    if (!s.machine || s.wreck) continue;
    const d = Math.hypot(s.x - cam.x, s.y - cam.y);
    const blink = Math.sin(now * (s.hostile ? 7 : 2.5) + s.ph) > 0;
    if (s.hostile) {
      // 近くにいるほど熱を持つ。走って通り抜ければ間に合うかもしれない
      if (d < 2.2 && state === 'game') s.heat += dt * (2.3 - d) * .55;
      else s.heat = Math.max(0, s.heat - dt * .4);
      s.tex = s.heat > .2 && Math.sin(now * (10 + s.heat * 30)) > 0 ? l3Machine.hot : blink ? l3Machine.ha : l3Machine.hb;
      if (s.heat > .2) { s.beepT = (s.beepT || 0) - dt; if (s.beepT < 0) { blip(1800 + s.heat * 900, .05, 'square', .05); s.beepT = .45 - s.heat * .35; } }
      if (s.heat >= 1) explodeMachine(s, false);
    } else s.tex = blink ? l3Machine.a : l3Machine.b;
    if (!l3.machineSeen && d < 5 && inView(s.x, s.y, 6, .4)) {
      l3.machineSeen = true;
      toast('どこにもつながっていない機械が、唸りを上げて動いている。……赤いランプのものには、近づかない方がいい気がする。', 6);
    }
  }

  // ---- 電気室に初めて入ったとき ----
  if (!l3.roomSeen) {
    const r = w.rooms.find(r => cam.x > r.x0 + 2 && cam.x < r.x0 + 5 && cam.y > r.y0 + 2 && cam.y < r.y0 + 5);
    if (r) { l3.roomSeen = true; toast('電気室。真っ暗だ。発電機だけが、どこにもつながらずに回り続けている。奥の壁にブレーカーが並んでいる。', 6); }
  }

  // ---- 構造の組み変わり（見ていない、離れた所の通路）----
  l3.restructT -= dt;
  if (l3.restructT < 0) { l3.restructT = 16 + Math.random() * 12; restructureLevel3(); }

  // ---- 音：パイプを流れる熱い液体・機械の雑音・発電機 ----
  l3.hissT -= dt;
  if (l3.hissT < 0) { steamHiss(.2 + Math.random() * .3); l3.hissT = 4 + Math.random() * 6; }
  l3.clankT -= dt;
  if (l3.clankT < 0) { if (Math.random() < .5) machine(); else thump((Math.random() - .5) * 1.6); l3.clankT = 5 + Math.random() * 7; }
  l3.crackT -= dt;
  if (l3.crackT < 0) { noiseHit(.06, 'highpass', 4000, 1, .05); if (Math.random() < .5) setTimeout(() => noiseHit(.05, 'highpass', 5000, 1, .04), 70); l3.crackT = 1.5 + Math.random() * 5; }
  l3.genT -= dt;
  if (l3.genT < 0) {
    l3.genT = .6;
    let near = 99;
    for (const r of w.rooms) near = Math.min(near, Math.hypot(r.x0 + 3.5 - cam.x, r.y0 + 3.5 - cam.y));
    if (near < 7) noiseHit(.6, 'lowpass', 70 + Math.random() * 10, 2, .25 * (1 - near / 7), .05);
  }
  l3.hintT -= dt;
  if (l3.hintT < 0 && l3.hintT > -1) { l3.hintT = -9; toast('緑の「非常口」の札が、どこかへ案内している。', 4); }

  if (state !== 'game') return;
  setPrompt(useLabel());
}

// 非常口のブザー（左右に振って、遠いほど小さく）
function l3Buzz(pan, vol) {
  if (!actx) return;
  const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain(), p = actx.createStereoPanner(), f = actx.createBiquadFilter();
  o.type = 'square'; o.frequency.value = 220; f.type = 'lowpass'; f.frequency.value = 900; p.pan.value = pan;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.setValueAtTime(vol, t + .7); g.gain.linearRampToValueAtTime(0, t + .75);
  o.connect(f); f.connect(g); g.connect(p); p.connect(master); o.start(t); o.stop(t + .8);
}

// ---------- 機械の破裂 ----------
function explodeMachine(s, remote) {
  s.wreck = true; s.tex = l3Machine.wreck; s.heat = 0;
  const d = Math.hypot(s.x - cam.x, s.y - cam.y), k = Math.max(0, 1 - d / 14);
  noiseHit(1.4, 'lowpass', 160, 1, .9 * k + .05, .003);
  noiseHit(.5, 'bandpass', 1500, 1, .5 * k, .003);
  staticBurst(.6, .3 * k);
  doGlitch(.3 + k);
  if (!remote) mpSend({ t: 'ev', k: mpKey(), ev: 'boom', i: s.id });
  if (d < 2.4 && state === 'game') blasted();
}
// 他の人の所で機械が破裂した
function mpOnEvent(m) {
  if (m.ev === 'boom' && world === level3 && level3) {
    const s = level3.sprites.find(s => s.id === m.i);
    if (s && !s.wreck) explodeMachine(s, true);
  }
}
function blasted() {
  l3.dead = true;
  state = 'transition'; setPrompt('');
  moveMul = 0;
  doGlitch(1.4); staticBurst(1.6, .35);
  fadeTo(1, .4);
  setTimeout(() => {
    unlockMouse();
    moveMul = 1;
    const again = () => { placePlayer(level3.spawn); l3.dead = false; fadeTo(0, 1.5); state = 'game'; lockMouse(); };
    showMsg('<div>SIGNAL LOST</div><div class="jp">すぐ横の機械が、破裂した。<br>テープはここで途切れている。</div><div class="k">PRESS ENTER</div>', MP.active ? again : backToTitle);
  }, 2200);
}

// ---------- 構造の組み変わり ----------
function restructureLevel3() {
  if (MP.active && !MP.isHost) return;
  const w = level3, MW = w.MW;
  const far = e => e.cells.every(c => {
    const x = c % MW + .5, y = ((c / MW) | 0) + .5;
    return Math.hypot(x - cam.x, y - cam.y) > 7 && !inView(x, y, 30, 1.0);
  });
  const movable = w.edges.filter(e => !e.fixed && far(e));
  if (!movable.length) return;
  let changed = false;
  const opens = movable.filter(e => e.open);
  for (let t = 0; t < 2 && opens.length; t++) {
    const e = opens.splice((Math.random() * opens.length) | 0, 1)[0];
    for (const c of e.cells) w.map[c] = T_WALL;
    if (!level3Connected()) { for (const c of e.cells) w.map[c] = 0; continue; }
    e.open = false; changed = true;
  }
  const closed = movable.filter(e => !e.open);
  for (let t = 0; t < 2 && closed.length; t++) {
    const e = closed.splice((Math.random() * closed.length) | 0, 1)[0];
    if (e.cells.some(c => w.map[c] !== T_WALL)) continue;
    for (const c of e.cells) w.map[c] = 0;
    e.open = true; changed = true;
  }
  if (changed) { w.nmask = null; bakeLight(w); mpL2Edges(w); }
}
function level3Connected() {
  const w = level3, d = bfs(w, Math.floor(cam.x), Math.floor(cam.y));
  for (let j = 0; j < w.N; j++) for (let i = 0; i < w.N; i++) if (d[(w.O + j * w.S) * w.MW + w.O + i * w.S] < 0) return false;
  return true;
}

// ---------- 調べられるもの ----------
const l3RoomOf = (key, i) => level3.rooms.find(r => key === 'brk' ? r.brk.includes(i) : r[key] === i);
const l3BrkUse = {
  label: c => { const r = l3RoomOf('brk', c.i), k = r.brk.indexOf(c.i); return `[E] ${L3_SIDE[k]}のブレーカーを${c.t === T_L3BRK1 ? '下げる' : '上げる'}`; },
  use: c => {
    const r = l3RoomOf('brk', c.i), k = r.brk.indexOf(c.i), up = c.t !== T_L3BRK1;
    level3.map[c.i] = up ? T_L3BRK1 : T_L3BRK0; level3.nmask = null;
    mpCells([[c.i, level3.map[c.i]]]);
    noiseHit(.12, 'bandpass', 900, 3, .45, .002); setTimeout(() => noiseHit(.08, 'highpass', 3500, 1, .12), 40);
    toast(`${L3_SIDE[k]}のブレーカーを${up ? '上げた' : '下げた'}。`, 1.6);
  },
};
CELL_USE[T_L3BRK0] = l3BrkUse;
CELL_USE[T_L3BRK1] = l3BrkUse;
CELL_USE[T_L3PC] = {
  label: () => '[E] 古いコンピューターを調べる',
  use: c => {
    const r = l3RoomOf('pc', c.i), p = r.pattern, ud = k => (p >> k) & 1 ? '上' : '下';
    for (let k = 0; k < 6; k++) setTimeout(() => noiseHit(.04, 'bandpass', 2400, 4, .12), k * 70);   // 印字の音
    toast(`テープのリールが回っている。垂れた印字の紙：『BREAKER　左：${ud(2)}　中：${ud(1)}　右：${ud(0)}』`, 7);
  },
};
CELL_USE[T_L3MON] = {
  label: () => '[E] 監視モニターを見る',
  use: () => toast(pick(MP.active && MP.peers.size
    ? ['どこかの通路が映っている。……映像の中を、カメラを持った誰かが歩いている。', '四つの画面のうち一つに、この部屋が映っている。']
    : ['どこかの通路が映っている。……今、何かが横切った？', '四つの画面のうち一つに、この部屋が映っている。自分の背中が見える。', '砂嵐。ときどき、レンガの通路が一瞬だけ映る。']), 5),
};
CELL_USE[T_L3BARS] = {
  label: () => '[E] 鉄格子の奥を覗く',
  use: () => { noiseHit(.2, 'bandpass', 700, 5, .2); toast(pick(['独房だ。誰もいない。壁に、日数を数える線が刻まれている。', '錆びた簡易ベッドと、空のバケツ。鍵は外からしか開かない。', '格子の奥は真っ暗だ。……何かが動いた気がしたが、たぶん気のせいだ。']), 4); },
};
CELL_USE[T_L3SIGN] = {
  label: () => '[E] 札を読む',
  use: c => toast(level3.signText.get(c.i) || '文字がかすれて読めない。', 3.5),
};
CELL_USE[T_L3VALVE] = {
  label: () => '[E] バルブを回す',
  use: () => {
    l3.valve++;
    if (l3.valve > 2) { toast('これ以上はやめておこう。', 2.5); return; }
    // ここの物を壊そうとすると、すぐにパイプが破裂する
    steamHiss(1); noiseHit(.4, 'lowpass', 140, 1, .6, .005); doGlitch(.8); staticBurst(.5, .2);
    toast(l3.valve === 1 ? 'バルブを回した途端、継ぎ目から蒸気が噴き出した。……ここの物は、いじらない方がいい。' : '天井の方で、何かが軋んだ。パラパラと埃が落ちてくる。', 4.5);
  },
};
CELL_USE[T_L3UP] = {
  label: () => '[E] 階段を上る',
  use: () => { stairStep(0); setTimeout(() => stairStep(1), 380); toast('上りの階段は、途中で崩れたレンガに塞がれていた。', 3.5); },
};
CELL_USE[T_L3EXIT0] = {
  label: () => '[E] 非常口を開ける',
  use: () => {
    noiseHit(.15, 'bandpass', 500, 4, .3); setTimeout(() => noiseHit(.15, 'bandpass', 480, 4, .25), 160);
    const n = level3.rooms.filter(r => r.powered).length;
    toast(`びくともしない。錠は電気で動いているらしい。横の表示：「電源断　電気室 ${n}/${L3_NEED}」`, 5);
  },
};
CELL_USE[T_L3EXIT1] = {
  label: () => '[E] 非常口を開ける',
  use: () => {
    state = 'transition'; setPrompt('');
    noiseHit(.12, 'bandpass', 1800, 4, .15, .005);
    setTimeout(() => noiseHit(1.1, 'bandpass', 240, 2.5, .3, .1), 220);
    fadeTo(1, 1.3);
    const back = { x: cam.x, y: cam.y, a: cam.a };
    animFn = dt => { cam.x += Math.cos(cam.a) * dt * .15; cam.y += Math.sin(cam.a) * dt * .15; walkAmt = .7; };
    setTimeout(() => {
      animFn = null;
      unlockMouse();
      showMsg('<div>LEVEL 4</div><div class="jp">非常口の先へは進めなかった。<br>この先（Level 4）は……まだ作られていません。</div><div class="k">PRESS ENTER</div>', () => {
        placePlayer(back); state = 'game'; fadeTo(0, .9); lockMouse();
      });
    }, 1600);
  },
};
SPRITE_LABEL.gen = '[E] 発電機を調べる';
SPRITE_USE.gen = s => {
  const r = level3.rooms[s.room];
  toast(r.powered ? '発電機。この部屋の明かりは、これで点いている。' : '発電機。どこにもつながっていないのに、唸りを上げて回り続けている。触れると熱い。', 4);
};
SPRITE_LABEL.machine = s => s.wreck ? '[E] 残骸を調べる' : '[E] 機械を調べる';
SPRITE_USE.machine = s => {
  if (s.wreck) { toast('黒焦げの残骸。まだ熱い。', 3); return; }
  toast(s.hostile ? '計器の針が、こちらに合わせるように震えている。……離れた方がいい。' : '計器の針が振り切れたまま、何かを数えている。電源の線は、どこにもつながっていない。', 4);
};

// ---------- Level 2 から下りる階段 ----------
CELL_USE[T_L2STAIRS] = {
  label: () => '[E] 階段を下りる',
  use: () => {
    state = 'transition'; setPrompt('');
    fadeTo(1, 2.2);
    for (let k = 0; k < 7; k++) setTimeout(() => stairStep(k), 250 + k * 470);
    animFn = dt => {
      cam.x += Math.cos(cam.a) * dt * .15; cam.y += Math.sin(cam.a) * dt * .15;
      cam.h = Math.max(.2, cam.h - dt * .1); cam.pitch = Math.max(-45, cam.pitch - dt * 40); walkAmt = .8;
    };
    setTimeout(() => { animFn = null; moveMul = 1; fxFilter = ''; enterLevel3('stairs'); }, 3800);
  },
};
