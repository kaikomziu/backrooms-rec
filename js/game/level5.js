// ---------- Level 5（The Hotel） ----------
// ・果てしなく続く高級ホテル。どこからともなく、いつもジャズが流れている
// ・人間に悪意を持ち、擬態する烏賊のようなものが棲んでいる（姿は見えない）。
//   背後で囁く・肩を叩く・壁に顔が浮く・遠くの話し声・荷物が消える・曲がり角の向こうに誰かいる・
//   絵の目が追う・機械の中から声がする・眠っているとそばに誰かいる・そして「ロビー」へ来るよう促してくる
// ・「ロビー」から戻ってきた人は知られていない（LOBBY の扉に入ると、テープはそこで途切れる）
// ・壁の隙間には巨大な蛾が巣を作っていることがある。隙間を広げてはいけない
// ・ビバリールームの中央（シャンデリアと麻雀卓）へは、なぜか近づけない。吊られた袋に銅貨が入っている
// ・ボイラールームは暑く乾いていて、ところどころ蒸気で前が見えない
// ・エレベーターで別の階へ。階段を下りると Level 6（まだ作られていない）
let level5 = null;
let l5 = null;
let l5Floor = 0;
const l5Now = () => performance.now() / 1000;

function enterLevel5(how) {
  level5 = buildLevel5(levelSeed()); level5.seed = lastSeed;
  world = level5; scene = 'level5';
  l5Floor = level5.floorNo;
  fxFilter = '';
  setLevelName('LEVEL 5');
  saveProgress('level5');
  l5 = { evT: 14 + Math.random() * 10, corner: null, face: null, ringing: 0, ringT: 0, moths: [], mothT: 0, coins: l5 ? l5.coins : 0,
    bevHint: false, steamHint: false, boilHint: false, bevSeen: false, dead: false, faceSeen: false, gapPeek: new Set(), lastLook: new Map() };
  placePlayer(level5.spawn);
  lightLevel = 1;
  if (humGain) humGain.gain.setTargetAtTime(.01, actx.currentTime, .5);
  doGlitch(.4);
  state = 'transition';
  fadeTo(0, 2.2);
  setTimeout(() => { if (state === 'transition') state = 'game'; }, 1000);
  setTimeout(l5JazzStart, 600);
  const msg = how === 'rewind' ? '……テープはここから続いている。どこかでジャズが鳴っている。'
    : how === 'door' ? '扉の先は、豪華なホテルのエントランスだった。どこからともなく、ジャズが聞こえる。'
    : how === 'floor' ? `エレベーターの扉が開いた。${l5Floor} 階。……さっきと同じような、ホテルのエントランスだ。`
    : 'エレベーターの扉が開くと、そこは豪華なホテルのエントランスだった。どこからともなく、ジャズが聞こえる。';
  setTimeout(() => toast(msg, 5.5), 2200);
}

// ---------- ジャズ（どこで鳴っているのか分からない） ----------
let l5Jazz = null;
function l5JazzStart() {
  if (!actx || l5Jazz || scene !== 'level5') return;
  const out = actx.createGain(); out.gain.value = 0;
  const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;     // 壁越しのような、こもった音
  const hp = actx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 70;
  out.connect(lp); lp.connect(hp); hp.connect(bus);
  out.gain.setTargetAtTime(.55, actx.currentTime, 2);
  const q = 60 / 126;   // 1 拍
  // Bb の ii-V-I-VI（Cm7 F7 Bbmaj7 G7）を繰り返す
  const prog = [[48, [0, 3, 7, 10]], [53, [0, 4, 7, 10]], [46, [0, 4, 7, 11]], [43, [0, 4, 7, 10]]];
  const mtof = m => 440 * 2 ** ((m - 69) / 12);
  const tone = (t, m, dur, type, vol, bend = 0) => {
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.setValueAtTime(mtof(m), t);
    if (bend) o.frequency.linearRampToValueAtTime(mtof(m) * (1 + bend), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .05);
  };
  const cym = (t, vol, dur = .3) => {
    const s = actx.createBufferSource(); s.buffer = noiseBuf;
    const f = actx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6500;
    const g = actx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random(), dur + .05);
  };
  const J = { out, next: actx.currentTime + .15, beat: 0, mel: 70 };
  J.timer = setInterval(() => {
    if (!actx) return;
    if (scene !== 'level5') { l5JazzStop(); return; }
    while (J.next < actx.currentTime + .4) {
      const t = J.next, b = J.beat, bar = (b >> 2) % 4, bt = b % 4;
      const [root, ch] = prog[bar], nextRoot = prog[(bar + 1) % 4][0];
      // ウォーキングベース
      const bm = bt === 0 ? root : bt === 3 ? nextRoot + (Math.random() < .5 ? 1 : -1) : root + ch[1 + ((Math.random() * 3) | 0)];
      tone(t, bm - 12, q * .95, 'triangle', .3);
      // ライドシンバル（スウィング）
      cym(t, bt % 2 ? .05 : .035);
      if (bt % 2) cym(t + q * 2 / 3, .025, .15);
      if (bt % 2) cym(t, .02, .06);   // ハイハット
      // ピアノのコンピング
      if (Math.random() < .4) {
        const tt = t + (Math.random() < .5 ? 0 : q * 2 / 3);
        for (const iv of ch) tone(tt, root + 12 + iv, q * .5, 'triangle', .045);
      }
      // ヴィブラフォンのようなメロディ（コードの音の近くを漂う）
      if (Math.random() < .5) {
        const tones = ch.map(iv => root + 24 + iv).concat([root + 26, root + 33]);
        let best = tones[0];
        for (const m of tones) if (Math.abs(m - J.mel + (Math.random() - .5) * 6) < Math.abs(best - J.mel)) best = m;
        J.mel = best;
        tone(t, best, q * 1.2, 'sine', .07);
        if (Math.random() < .4) tone(t + q * 2 / 3, best + (Math.random() < .5 ? 2 : -1), q * .6, 'sine', .05);
      }
      J.next += q; J.beat++;
    }
  }, 90);
  l5Jazz = J;
}
function l5JazzStop() {
  if (!l5Jazz) return;
  const J = l5Jazz; l5Jazz = null;
  clearInterval(J.timer);
  J.out.gain.setTargetAtTime(0, actx.currentTime, .4);
  setTimeout(() => J.out.disconnect(), 2500);
}

// ---------- 囁き・話し声（人の声のような、くぐもったノイズ） ----------
function l5Voice(pan, vol, len = 1.2, low = false) {
  if (!actx) return;
  const t0 = actx.currentTime;
  const s = actx.createBufferSource(); s.buffer = noiseBuf;
  const f = actx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = low ? 3 : 6;
  const g = actx.createGain(), p = actx.createStereoPanner ? actx.createStereoPanner() : null;
  g.gain.setValueAtTime(0, t0);
  for (let k = 0; k < len * 7; k++) {                     // 音節のように区切る
    const t = t0 + k / 7;
    f.frequency.setValueAtTime((low ? 300 : 900) + Math.random() * (low ? 400 : 1800), t);
    g.gain.setValueAtTime(Math.random() < .2 ? 0 : vol * (.5 + Math.random() * .5), t);
  }
  g.gain.setValueAtTime(0, t0 + len);
  s.connect(f); f.connect(g);
  if (p) { p.pan.value = pan; g.connect(p); p.connect(bus); } else g.connect(bus);
  s.start(t0, Math.random(), len + .1);
}

function updateLevel5(dt) {
  if (!l5) return;
  const w = level5, MW = w.MW;
  if (!l5Jazz && actx && state === 'game') l5JazzStart();
  const ci = Math.floor(cam.y) * MW + Math.floor(cam.x), z = w.zone[ci];

  // 絵の目が、こちらを追う
  for (const p of w.paintings) {
    const dx = cam.x - (p.x + .5), dy = cam.y - (p.y + .5), d = Math.hypot(dx, dy);
    if (d > 9) continue;
    const side = (dx * p.ny - dy * p.nx) / d;
    const look = side > .3 ? -1 : side < -.3 ? 1 : 0;
    if (l5.lastLook.get(p.i) !== look) { l5.lastLook.set(p.i, look); w.cellTex.set(p.i, l5PortraitTex[look + 1]); }
  }

  // ビバリールーム：中央へは近づけない
  if (z === Z5_BEV) {
    if (!l5.bevSeen) { l5.bevSeen = true; toast('四方の壁一面に、扉が並んでいる。中央では巨大なシャンデリアが、麻雀卓を照らしている。', 5.5); }
    const dx = cam.x - w.bev.cx, dy = cam.y - w.bev.cy, d = Math.hypot(dx, dy);
    if (d < 6) {
      cam.x = w.bev.cx + dx / d * 6; cam.y = w.bev.cy + dy / d * 6;
      if (!l5.bevHint) { l5.bevHint = true; doGlitch(.5); toast('中央へ近づこうとすると、頭に霧がかかったようになって、足が勝手に止まる。', 5); }
      else if (Math.random() < dt * 2) doGlitch(.12);
    }
  }
  // ボイラールーム：暑く乾いている。蒸気の近くは前が見えない
  let fogT = z === Z5_BEV ? .02 : .055, fogC = [44, 30, 16];
  if (z === Z5_BOILER) {
    if (!l5.boilHint) { l5.boilHint = true; toast('ボイラールームだ。むっとするほど暑い。パイプの中を、熱いアーモンドウォーターが流れている。', 5); }
    fogT = .09; fogC = [70, 62, 50];
    for (const s of w.steam) {
      const d = Math.hypot(s.x - cam.x, s.y - cam.y);
      if (d < 2.8) {
        fogT = Math.max(fogT, .55 - d * .15); fogC = [200, 198, 190];
        if (!l5.steamHint) { l5.steamHint = true; steamHiss && steamHiss(); toast('機械から蒸気が噴き出していて、前がほとんど見えない。', 4); }
      }
    }
  }
  w.fogK += (fogT - w.fogK) * (1 - Math.exp(-dt * 2));
  for (let k = 0; k < 3; k++) w.fog[k] += (fogC[k] - w.fog[k]) * (1 - Math.exp(-dt * 2));

  // 電話が鳴っている
  if (l5.ringing > 0) {
    l5.ringing -= dt; l5.ringT -= dt;
    if (l5.ringT < 0) { l5.ringT = 2; blip(1100, .4, 'square', .025); setTimeout(() => blip(1100, .4, 'square', .025), 450); }
  }

  // 蛾：隙間から次々と出てきて、追ってくる
  if (l5.moths.length) {
    l5.mothT -= dt;
    for (const m of l5.moths) {
      const dx = cam.x - m.x, dy = cam.y - m.y, d = Math.hypot(dx, dy);
      const sp = 2.9 + Math.sin(l5Now() * 9 + m.ph) * .8;
      m.x += dx / d * sp * dt + Math.cos(l5Now() * 7 + m.ph) * dt * .8; m.y += dy / d * sp * dt + Math.sin(l5Now() * 6 + m.ph) * dt * .8;
      m.h = .45 + Math.sin(l5Now() * 18 + m.ph) * .08;
      if (d < .55 && state === 'game' && !l5.dead) l5Dead('moth');
    }
    if (Math.random() < dt * 1.5) l5Laugh();
    if (l5.mothT < 0) { w.sprites = w.sprites.filter(s => !l5.moths.includes(s)); l5.moths = []; }
  }

  // 曲がり角の向こうの誰か：近づくと消える
  if (l5.corner) {
    const c = l5.corner, d = Math.hypot(c.x - cam.x, c.y - cam.y);
    c.life -= dt;
    c.alpha = Math.min(.85, c.alpha + dt * 2);
    if (d < 4.5 || c.life < 0 || !inView(c.x, c.y, 14, 1)) { w.sprites = w.sprites.filter(s => s !== c); l5.corner = null; }
  }
  // 壁の顔：しばらくすると、ただの壁紙に戻る
  if (l5.face && (l5.face.t -= dt) < 0) { w.cellTex.delete(l5.face.i); l5.face = null; }

  if (state !== 'game') return;
  // 烏賊のようなもの：姿を見せずに、こちらを惑わせてくる
  l5.evT -= dt;
  if (l5.evT < 0) { l5.evT = 16 + Math.random() * 22; l5Event(z); }
  setPrompt(useLabel());
}

// force：起こす現象を指定する（開発用：dev.l5ev('face') など）
function l5Event(z, force) {
  const w = level5, MW = w.MW;
  const evs = ['whisper', 'tap', 'face', 'voices', 'item', 'corner', 'phone', 'pa'];
  if (z === Z5_BOILER) evs.push('machine', 'machine');
  const ev = force || pick(evs);
  if (ev === 'whisper') {
    l5Voice(pick([-.8, .8]), .09, 1.4);
    toast(pick(['背後で、誰かが囁いた。振り向いても、誰もいない。', '耳元で、何かを囁かれた。……「ロビーへ」と聞こえた気がする。']), 4.5);
  } else if (ev === 'tap') {
    thump(0); doGlitch(.25);
    toast('……肩を、とん、と叩かれた。振り向いても、誰もいない。', 4.5);
  } else if (ev === 'face') {
    // 見えている壁の面（壁のマスの、廊下側の手前の点で確かめる）
    const cand = w.walls.filter(c => !w.cellTex.has(c.i) && inView(c.x + .5 + c.nx * .55, c.y + .5 + c.ny * .55, 10, .7) && Math.hypot(c.x + .5 - cam.x, c.y + .5 - cam.y) > 2.5);
    if (!cand.length) { l5.evT = 3; return; }
    const i = pick(cand).i;
    w.cellTex.set(i, l5FaceTex); l5.face = { i, t: 6 };
    if (!l5.faceSeen) { l5.faceSeen = true; setTimeout(() => toast('壁紙に……人の顔が浮き出ている。じっと、こちらを見ている。', 5), 700); }
  } else if (ev === 'voices') {
    l5Voice((Math.random() - .5) * 1.6, .035, 3, true);
    toast('遠くで、誰かが喋っている声がする。何人もいるようだ。', 4);
  } else if (ev === 'item') {
    if (vlight.battery > .25) { vlight.battery = Math.max(.05, vlight.battery - .25); toast('……ライトの電池が、いつの間にか減っている。誰かが抜き取ったように。', 5); }
    else { l5.evT = 3; return; }
  } else if (ev === 'corner') {
    // 見えている廊下の先の、少し離れた所に誰かが立つ
    const cand = [];
    for (let k = 0; k < 200; k++) {
      const a = cam.a + (Math.random() - .5) * 1.1, d = 6 + Math.random() * 5;
      const x = cam.x + Math.cos(a) * d, y = cam.y + Math.sin(a) * d;
      const i = Math.floor(y) * MW + Math.floor(x);
      if (x < 1 || y < 1 || x > MW - 1 || y > w.MH - 1 || w.map[i] || !inView(x, y, 12, .5)) continue;
      cand.push({ x: Math.floor(x) + .5, y: Math.floor(y) + .5 });
      if (cand.length > 4) break;
    }
    if (!cand.length) { l5.evT = 3; return; }
    const c = pick(cand);
    l5.corner = { x: c.x, y: c.y, w: .55, h: .95, tex: shadowSprite, shadow: true, alpha: 0, life: 3.5 };
    w.sprites.push(l5.corner);
  } else if (ev === 'phone') {
    l5.ringing = 9; l5.ringT = 0;
    toast('どこかで電話が鳴っている。', 3);
  } else if (ev === 'pa') {
    noiseHit(.3, 'bandpass', 1200, 2, .08);
    setTimeout(() => l5Voice(0, .05, 2.2), 300);
    toast(pick(['館内放送：「……お客様にお知らせいたします。ロビーにて、お連れ様がお待ちです」', '館内放送：「ご宿泊のお客様。チェックアウトの手続きは、ロビーにて承っております」']), 6);
  } else if (ev === 'machine') {
    l5Voice(0, .05, 1.6, true);
    toast('機械の中から、声がした。……人が入れる大きさではないのに。', 4.5);
  }
}

// 蛾の笑い声
function l5Laugh() {
  for (let k = 0; k < 5; k++) setTimeout(() => noiseHit(.08, 'bandpass', 2400 + Math.random() * 800, 8, .12, .005), k * 110);
}

// ---------- テープが途切れる ----------
function l5Dead(kind) {
  l5.dead = true;
  state = 'transition'; setPrompt('');
  moveMul = 0;
  const text = kind === 'lobby'
    ? 'ロビーの扉を開けると、静かな声が「お待ちしておりました」と言った。<br>「ロビー」から戻ってきた人は、知られていない。'
    : '壁の穴から、巨大な蛾が次々と出てきた。<br>あれらは、笑っていた。';
  if (kind === 'lobby') { blip(1320, .5, 'sine', .05); setTimeout(() => blip(990, .8, 'sine', .05), 400); fadeTo(1, 1.6); }
  else { doGlitch(1.4); staticBurst(1.6, .35); fadeTo(1, .4); }
  setTimeout(() => {
    unlockMouse();
    moveMul = 1;
    level5.sprites = level5.sprites.filter(s => !l5.moths.includes(s)); l5.moths = [];
    const again = () => { placePlayer(level5.spawn); l5.dead = false; fadeTo(0, 1.5); state = 'game'; lockMouse(); };
    showMsg(`<div>SIGNAL LOST</div><div class="jp">${text}<br>テープはここで途切れている。</div><div class="k">PRESS ENTER</div>`, MP.active ? again : backToTitle);
  }, kind === 'lobby' ? 2600 : 2200);
}

// ---------- 調べられる物 ----------
CELL_USE[T_L5RDOOR] = {
  label: c => '[E] 客室の扉を開ける',
  use: c => {
    const d = level5.rdoors.get(c.i);
    if (!d) return;
    if (d.locked) {
      noiseHit(.15, 'bandpass', 700, 4, .25);
      toast(pick([`${d.no} 号室。鍵がかかっている。`, `${d.no} 号室。鍵がかかっている。……中から、テレビの音がする。`, `${d.no} 号室。鍵がかかっている。中から、自分とそっくりの声で「開けて」と聞こえた。`]), 4.5);
      return;
    }
    noiseHit(.5, 'bandpass', 420, 2, .2, .05);
    level5.map[c.i] = 0; level5.cellTex.delete(c.i); level5.nmask = null;
    toast(`${d.no} 号室。鍵は開いていた。ベッドはきれいに整えられている。`, 4);
  },
};
CELL_USE[T_L5PAINT] = { label: () => '[E] 絵を見る', use: () => toast(pick(['古い肖像画。……目が、こちらの動きを追っている。', '肖像画の目は、どこから見てもこちらを見ている。', '額縁の金箔に、指の跡ひとつない。']), 4) };
CELL_USE[T_L5PHONE] = {
  label: () => l5 && l5.ringing > 0 ? '[E] 鳴っている電話に出る' : '[E] 受話器を取る',
  use: () => {
    if (l5.ringing > 0) {
      l5.ringing = 0;
      setTimeout(() => l5Voice(0, .06, 2), 300);
      toast('「……フロントでございます。お客様、ロビーへお越しください。お連れ様がお待ちです」', 6);
    } else toast(pick(['受話器の向こうでも、同じジャズが鳴っている。', 'ツー、という音の奥で、誰かが息をしている。', '受話器からは何も聞こえない。']), 4);
  },
};
CELL_USE[T_L5SIGN] = { label: () => '[E] 案内板を見る', use: () => toast('金色の案内板。「LOBBY」の矢印。……どの案内板も、こちらをそこへ誘っている気がする。', 4.5) };
CELL_USE[T_L5LOBBY] = {
  label: () => '[E] ロビーへ入る',
  use: () => l5Dead('lobby'),
};
CELL_USE[T_L5PILLAR] = { label: () => '', use: () => {} };
CELL_USE[T_L5PIPE] = {
  label: () => '[E] パイプに触れる',
  use: () => { noiseHit(.6, 'highpass', 3000, 1, .2, .01); doGlitch(.2); toast('熱い！ 中を、煮えたぎったアーモンドウォーターが流れている。', 4); },
};
CELL_USE[T_L5GAP] = {
  label: c => l5 && l5.gapPeek.has(c.i) ? '[E] 隙間を広げる（やめたほうがいい）' : '[E] 壁の隙間を覗く',
  use: c => {
    if (!l5.gapPeek.has(c.i)) {
      l5.gapPeek.add(c.i);
      noiseHit(1.2, 'bandpass', 180, 2, .1, .3);
      toast('厚さ 10cm ほどの壁のはずなのに、奥が深い。……何か大きなものが羽ばたいている。巣だ。壁を壊してはいけない。', 6);
      return;
    }
    // 巣を壊してしまった
    const w = level5, MW = w.MW, x = c.cx + .5, y = c.cy + .5;
    noiseHit(.5, 'lowpass', 300, 1, .5, .005);
    w.map[c.i] = 0; w.cellTex.delete(c.i); w.nmask = null;
    for (let k = 0; k < 6; k++) {
      const m = { x, y, w: 1, h: .45, tex: l5MothSprite, noShadow: true, ph: k * 1.7 };
      setTimeout(() => { if (!l5.dead && scene === 'level5') { w.sprites.push(m); l5.moths.push(m); } }, k * 350);
    }
    l5.mothT = 10;
    l5Laugh();
    toast('穴から、巨大な蛾が次々と這い出してきた！', 3);
  },
};
CELL_USE[T_L5BDOOR] = {
  label: () => '[E] 扉を開ける',
  use: c => {
    const w = level5, MW = w.MW;
    const inside = w.zone[(c.cy - Math.round(Math.sin(cam.a))) * MW + c.cx - Math.round(Math.cos(cam.a))] === Z5_BEV
      || (cam.x > w.bev.x0 && cam.x < w.bev.x1 + 1 && cam.y > w.bev.y0 && cam.y < w.bev.y1 + 1);
    state = 'transition'; setPrompt('');
    noiseHit(.4, 'bandpass', 380, 2, .2, .05);
    fadeTo(1, .35);
    setTimeout(() => {
      if (!inside) {
        // 外から：ビバリールームの中の、その扉の前に出る
        const nx = c.cx === w.bev.x0 ? 1 : c.cx === w.bev.x1 ? -1 : 0, ny = c.cy === w.bev.y0 ? 1 : c.cy === w.bev.y1 ? -1 : 0;
        placePlayer({ x: c.cx + .5 + nx * .9, y: c.cy + .5 + ny * .9, a: Math.atan2(ny, nx) });
      } else {
        // 中から：ほとんどはメインルームか、ボイラールームのどこかに出る
        const want = Math.random() < .3 ? Z5_BOILER : 0, cand = [];
        for (let k = 0; k < 4000 && cand.length < 30; k++) {
          const i = (Math.random() * w.map.length) | 0;
          if (w.map[i] || w.zone[i] !== want) continue;
          if (want === Z5_BOILER && w.floorVar[i] !== 3) continue;
          if (blockedAtW(w, i % MW + .5, ((i / MW) | 0) + .5)) continue;
          cand.push(i);
        }
        const i = pick(cand);
        placePlayer({ x: i % MW + .5, y: ((i / MW) | 0) + .5, a: Math.random() * 6.28 });
        toast('扉の先は、まるで別の場所だった。振り返っても、扉はもうない。', 4);
      }
      fadeTo(0, .5); state = 'game';
    }, 450);
  },
};
function blockedAtW(w, x, y) { return w.sprites.some(s => s.r && Math.hypot(s.x - x, s.y - y) < s.r + .3); }
CELL_USE[T_L5ELEV] = {
  label: () => '[E] エレベーターに乗る',
  use: () => {
    state = 'transition'; setPrompt('');
    blip(1320, .3, 'sine', .06);
    setTimeout(() => noiseHit(.9, 'bandpass', 300, 2, .3, .1), 300);
    fadeTo(1, .8);
    setTimeout(() => noiseHit(2.5, 'lowpass', 90, 1, .3, .5), 900);
    setTimeout(() => { l5JazzStop(); enterLevel5('floor'); }, 3200);
  },
};
CELL_USE[T_L5STAIRS] = {
  label: () => '[E] 階段を下りる',
  use: () => {
    state = 'transition'; setPrompt('');
    const back = { x: cam.x, y: cam.y, a: cam.a };
    fadeTo(1, 1.4);
    for (let k = 0; k < 6; k++) setTimeout(() => stairStep(k), k * 260);
    setTimeout(() => {
      unlockMouse();
      showMsg('<div>LEVEL 6</div><div class="jp">階段は、闇の中へ続いていた。<br>この先（Level 6）は……まだ作られていません。</div><div class="k">PRESS ENTER</div>', () => {
        placePlayer(back); state = 'game'; fadeTo(0, .9); lockMouse();
      });
    }, 1700);
  },
};
SPRITE_LABEL.bag = s => s.empty > l5Now() ? '' : '[E] 吊られた袋を調べる';
SPRITE_USE.bag = s => {
  if (s.empty > l5Now()) return;
  s.empty = l5Now() + 60;
  l5.coins++;
  noiseHit(.12, 'bandpass', 3200, 6, .12);
  toast(`布の袋の中の白いプラスチックの箱に、純銅の硬貨が入っていた。（銅貨 ${l5.coins} 枚）`, 4.5);
};
SPRITE_LABEL.bell = '[E] 呼び鈴を鳴らす';
SPRITE_USE.bell = () => {
  blip(2400, .9, 'sine', .07); blip(3600, .6, 'sine', .03);
  setTimeout(() => { l5Voice(0, .04, 1.2); toast('受付には誰もいない。……奥から「少々お待ちください。ロビーへご案内いたします」と声がした。', 5.5); }, 1400);
};
SPRITE_LABEL.bed = '[E] ベッドで休む';
SPRITE_USE.bed = s => {
  state = 'transition'; setPrompt(''); fadeTo(1, 1.2);
  setTimeout(() => {
    // 目を覚ますと、ベッドのそばに誰かが立っている
    const c = { x: s.x + (Math.random() < .5 ? .9 : -.9), y: s.y + .9, w: .55, h: .95, tex: shadowSprite, shadow: true, alpha: .85 };
    level5.sprites.push(c);
    fadeTo(0, .4); heartbeat(.3);
    setTimeout(() => { level5.sprites = level5.sprites.filter(q => q !== c); doGlitch(.4); state = 'game'; toast('少し眠った。……目を開けた瞬間、ベッドのそばに誰かが立っていた。瞬きしたら、消えていた。', 6); }, 700);
  }, 3500);
};
SPRITE_LABEL.shelf = '[E] 本棚を見る';
SPRITE_USE.shelf = () => toast(pick(['本棚。背表紙の文字は、どれも読めない。', '宿泊者名簿が挟まっていた。最後の行に、自分の名前が書いてある。', '古い革の本。開くと、どのページにもホテルの見取り図が描かれている。全部違う。']), 4.5);
SPRITE_LABEL.machine = '[E] 機械に耳を当てる';
SPRITE_USE.machine = s => {
  if (s.steam) { steamHiss && steamHiss(); toast('蒸気が噴き出している。熱い。', 3); return; }
  if (Math.random() < .3) { l5Voice(0, .05, 1.5, true); toast('機械の中から、くぐもった声で「ロビーへ」と聞こえた。', 4.5); }
  else { machine(); toast(pick(['低い唸り。まだ動いている。', '止まっている。中で、何かがカラカラと転がった。']), 3.5); }
};
