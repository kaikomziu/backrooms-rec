// ---------- Level 7（Thalassophobia：海洋恐怖症） ----------
// ・Level 6 の潮の匂いがする扉を開けると、浸水した家の部屋の中に出る
// ・外は、どこまでも続く明るい海。泳いで進む。ときどき家が浮かび、ときどき鍾乳洞がある
// ・海の上に長くいると、水の下を巨大な影が通る。近づいてきたら、家か洞窟の中へ逃げ込む（追いつかれると引きずり込まれる）
// ・部屋の「EXIT」の扉 → Level 4 / 部屋のベッドで眠る → Level 178（作ると眠れるようになる） / 洞窟の奥の入口 → Level 37（そこから外れ落ちると、この海の上空に出る） / 洞窟の水の無い横穴 → Level 8
let level7 = null, l7 = null;

function enterLevel7(how) {
  level7 = buildLevel7(levelSeed()); level7.seed = lastSeed;
  world = level7; scene = 'level7';
  fxFilter = '';
  setLevelName('LEVEL 7');
  moveMul = .8;                 // 泳いで進むので、歩くより少し遅い
  saveProgress('level7');
  l7 = { waveT: 1, dripT: 2, groanT: 30 + Math.random() * 30, openT: 0, shadow: null, chase: false, warned: false, dead: false,
    frame: 0, frameT: 0, bobT: 0, zone: 1, seaMsg: false, caveMsg: false, houseMsg: false, slept: false };
  // Level 8 の水の底から来たときは、洞窟の中に浮かび上がる
  const cv = how === 'dive' && level7.caves[0];
  if (cv) { l7.zone = 2; l7.caveMsg = true; }
  // Level 37 から外れ落ちたときは、家も洞窟も無い海の上へ
  let sky = null; if (how === 'sky' || how === 'sea') for (let k = 0; k < 400 && !sky; k++) { const x = 24 + Math.random() * 80, y = 24 + Math.random() * 80; let ok = true; for (let j = -3; j <= 3 && ok; j++) for (let i = -3; i <= 3; i++) { const q = ((y | 0) + j) * level7.MW + (x | 0) + i; if (level7.map[q] || level7.zone[q]) { ok = false; break; } } if (ok) sky = { x, y, a: Math.random() * 6.28 }; }
  placePlayer(sky || (cv ? { x: Math.floor(cv.cx) + .5, y: Math.floor(cv.cy) + .5, a: Math.random() * 6.28 } : level7.spawn));
  lightLevel = 1;
  if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .4);
  state = 'transition';
  doGlitch(.4);
  if (sky && how === 'sea') { l7.zone = 0; l7.seaMsg = true; }
  if (sky && how === 'sky') {                                                          // 白い霧の中を落ちて、海へ
    const L = l7; let t = 0, hit = false; l7.zone = 0; l7.seaMsg = true; cam.h = .97; cam.pitch = -70; fadeTo(1, .01, '#dfe8ea');
    animFn = dt => { t += dt; if (t < 1.8) { cam.h = .97; cam.a += dt * .5; } else { cam.h = Math.max(.12, .97 - (t - 1.8) ** 2 * 1.6); cam.pitch = -70 + Math.min(70, (t - 1.8) * 60); if (!hit && cam.h < .3) { hit = true; noiseHit(1.3, 'lowpass', 700, 1, .8, .01); noiseHit(.8, 'bandpass', 2200, .8, .3, .02); } if (t > 3.6) { cam.h += (level7.eye - cam.h) * .2; } } if (t > 4.2) { animFn = null; cam.pitch = 0; if (state === 'transition' && l7 === L) state = 'game'; } };
    noiseHit(2, 'bandpass', 900, .5, .3, .4); setTimeout(() => { if (scene === 'level7' && l7 === L) fadeTo(0, 1.6, '#dfe8ea'); }, 300);
  } else {
    fadeTo(0, 2.4);
    setTimeout(() => { if (state === 'transition') state = 'game'; }, 1000);
  }
  const msg = how === 'rewind' ? '……テープはここから続いている。水の音がする。'
    : how === 'l17' ? '水の中で、体が裏返った。……顔を出すと、もう船の廊下ではなかった。浸水した、知らない家の部屋だ。'
    : how === 'sea' ? '波にもまれて、どちらが上かも分からなくなった。……やっと顔を出すと、船は、どこにも無い。海だけだ。'
    : how === 'dive' ? '息が切れる寸前で、水面に顔を出した。……青緑に光る鍾乳洞の中だ。潜ってきた穴は、もう見えない。'
    : how === 'sky' ? '水の底の、その下は、空だった。……白い霧の中を落ちて、海に叩きつけられた。息は、できる。'
    : '扉の向こうに、足場は無かった。冷たい水に落ちた。……浸水した部屋の中だ。振り返っても、扉はもう無い。';
  setTimeout(() => toast(msg, 6.5), how === 'sky' ? 4400 : 2200);
  setTimeout(() => { if (scene === 'level7') toast('胸まで水に浸かっている。底に足が届かない。泳ぐしかない。', 5); }, 9500);
}

// 泳ぐ音（足音の代わり）
function l7Stroke() {
  noiseHit(.35, 'lowpass', 420 + Math.random() * 200, 1, .22, .05);
  noiseHit(.25, 'bandpass', 1600 + Math.random() * 900, 1.2, .06, .04);
}
// 波の音：外では大きく、家の中ではこもって小さい
function l7Wave(inside) {
  if (!actx) return;
  const t = actx.currentTime, s = actx.createBufferSource(); s.buffer = noiseBuf;
  const f = actx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = inside ? 260 : 520 + Math.random() * 300;
  const g = actx.createGain(), vol = inside ? .05 : .13, len = 2.4 + Math.random() * 1.6;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + len * .45); g.gain.linearRampToValueAtTime(0, t + len);
  const p = actx.createStereoPanner ? actx.createStereoPanner() : null;
  s.connect(f); f.connect(g);
  if (p) { p.pan.value = Math.random() * 1.6 - .8; g.connect(p); p.connect(bus); } else g.connect(bus);
  s.start(t, Math.random(), len + .1);
}
// しずくの音（家の中・洞窟）
function l7Drip(echo) {
  if (!actx) return;
  const t = actx.currentTime, f0 = 900 + Math.random() * 900;
  const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine';
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 2.2, t + .05);
  g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.0005, t + .15);
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + .2);
  if (echo) setTimeout(() => blip(f0 * 1.8, .08, 'sine', .012), 260);
}
// 遠くの、低いうなり（何か大きなものが水の下にいる）
function l7Groan(vol = .12) {
  if (!actx) return;
  const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain(), lp = actx.createBiquadFilter();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(46 + Math.random() * 10, t); o.frequency.linearRampToValueAtTime(34, t + 4.5);
  lp.type = 'lowpass'; lp.frequency.value = 160;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 1.5); g.gain.linearRampToValueAtTime(0, t + 5);
  o.connect(lp); lp.connect(g); g.connect(bus); o.start(t); o.stop(t + 5.1);
}

function updateLevel7(dt) {
  if (!l7) return;
  const w = level7, MW = w.MW;
  // 波の絵を入れ替えて、水面を揺らす
  l7.frameT += dt;
  if (l7.frameT > .22) { l7.frameT = 0; l7.frame = (l7.frame + 1) % 4; w.tex.floors[0] = w.tex.floor = l7WaterTex[l7.frame]; }
  // 浮かんで、上下にゆれる
  l7.bobT += dt;
  if (state === 'game' && !animFn) cam.h = w.eye + Math.sin(l7.bobT * 1.4) * .012 * swayK();
  const ci = Math.floor(cam.y) * MW + Math.floor(cam.x), z = w.zone[ci];
  // 霧の色：海の上は白っぽく明るい。家や洞窟の中では暗い色に変わる（中が白くかすまないように）
  const tf = z === 0 ? [170, 184, 190] : z === 2 ? [6, 26, 24] : [14, 15, 15];
  const kf = 1 - Math.exp(-dt * 2.5);
  for (let i = 0; i < 3; i++) w.fog[i] += (tf[i] - w.fog[i]) * kf;
  // 海の果て：端に近づくほど霧が濃くなり、何も見えなくなる
  const edge = Math.min(cam.x, cam.y, w.MW - cam.x, w.MH - cam.y);
  if (cheat.bright) w.fogK = .01; else w.fogK = w.baseFogK + Math.max(0, 16 - edge) * .03;
  if (edge < 10 && !l7.edgeMsg) { l7.edgeMsg = true; toast('霧が濃くなってきた。この先には、何も無い気がする。', 4); }
  if (z !== l7.zone) {
    l7.zone = z;
    if (z === 0 && !l7.seaMsg) { l7.seaMsg = true; toast('外は、見渡すかぎりの海だった。水平線は霧にかすんでいる。……底が、まったく見えない。', 6); }
    if (z === 2 && !l7.caveMsg) { l7.caveMsg = true; toast('岩の中に、青緑の鍾乳洞が続いている。水が天井の光を照り返している。', 5); }
    if (z === 1 && !l7.houseMsg && l7.seaMsg) { l7.houseMsg = true; toast('浮かんでいる家に入った。……中も水浸しだ。', 4); }
  }
  if (state !== 'game') return;

  // 環境の音
  l7.waveT -= dt;
  if (l7.waveT < 0) { l7.waveT = 1.4 + Math.random() * 1.4; l7Wave(z !== 0); }
  l7.dripT -= dt;
  if (l7.dripT < 0) { l7.dripT = .8 + Math.random() * 2.5; if (z !== 0) l7Drip(z === 2); }
  l7.groanT -= dt;
  if (l7.groanT < 0) { l7.groanT = 40 + Math.random() * 40; l7Groan(z === 0 ? .14 : .06); }

  // ---- 水の下の影 ----
  // 海の上（家・洞窟の外）に 35 秒以上いると、遠くに巨大な影が現れて、ゆっくり近づいてくる
  if (z === 0) l7.openT += dt; else l7.openT = Math.max(0, l7.openT - dt * 2);
  const sh = l7.shadow;
  if (!sh && l7.openT > 35 && !cheat.god) {
    const a = cam.a + Math.PI * (.5 + Math.random());
    l7.shadow = { x: cam.x + Math.cos(a) * 16, y: cam.y + Math.sin(a) * 16, r: 5.5, k: .85, sx: 1, sy: 1, speed: .55, life: 0, leaving: false };
    w.floorDark = l7.shadow;
    l7Groan(.2); heartbeat(.4);
    toast('……水の下を、何か大きな影が動いている。', 4);
  } else if (sh) {
    sh.life += dt;
    const dx = cam.x - sh.x, dy = cam.y - sh.y, d = Math.hypot(dx, dy);
    // 家か洞窟に入ると、影は諦めて去っていく
    if (z !== 0 && !sh.leaving) { sh.leaving = true; toast('影は、家の下でしばらく漂ってから、深みへ沈んでいった。', 4); }
    if (sh.leaving) {
      sh.k -= dt * .25; sh.x -= dx / d * dt * .8; sh.y -= dy / d * dt * .8;
      if (sh.k <= 0) { l7.shadow = null; w.floorDark = null; l7.openT = 0; l7.warned = false; }
    } else {
      sh.speed = Math.min(1.15, .55 + sh.life * .012);
      sh.x += dx / d * sh.speed * dt; sh.y += dy / d * sh.speed * dt;
      // 体の向きに合わせて楕円にする（進む向きに長い）
      const ax = Math.abs(dx / d), ay = Math.abs(dy / d);
      sh.sx = .35 + .65 * ay; sh.sy = .35 + .65 * ax;
      if (d < 8 && !l7.warned) { l7.warned = true; heartbeat(.6); toast('影が、すぐそこまで来ている。……家か洞窟へ！', 3.5); }
      if (d < 8 && Math.random() < dt * 1.2) heartbeat(.35 + (8 - d) * .05);
      if (d < 1.1) l7Dead();
    }
  }
}

// 引きずり込まれる
function l7Dead() {
  if (l7.dead) return;
  l7.dead = true;
  state = 'transition'; setPrompt('');
  noiseHit(1.2, 'lowpass', 200, 1, .9, .01); l7Groan(.3);
  let t = 0; const h0 = cam.h;
  animFn = dt => { t += dt; cam.h = h0 - t * .5; cam.pitch = Math.min(80, t * 120); };
  doGlitch(1.2);
  fadeTo(1, .9);
  setTimeout(() => {
    animFn = null;
    unlockMouse();
    showMsg('<div>SIGNAL LOST</div><div class="jp">足をつかまれ、水の中へ引きずり込まれた。<br>カメラには、どこまでも青い暗闇だけが映っていた。</div><div class="k">PRESS ENTER</div>',
      () => MP.active ? enterLevel7('rewind') : backToTitle());
  }, 2000);
}

// 部屋の「EXIT」の扉：Level 4 へ
CELL_USE[T_L7EXIT] = {
  label: () => scene === 'level7' && level7.zone[Math.floor(cam.y) * level7.MW + Math.floor(cam.x)] === 1 ? '[E] 「EXIT」の扉を開ける' : '',
  use: () => {
    state = 'transition'; setPrompt('');
    noiseHit(.15, 'bandpass', 1500, 3, .2, .005);
    setTimeout(() => noiseHit(.8, 'lowpass', 300, 1, .3, .05), 200);
    fadeTo(1, 1.2);
    setTimeout(() => { moveMul = 1; enterLevel4('door'); }, 1500);
  },
};
// 部屋の「BUFFET」の扉：Level 6.1η へ
CELL_USE[T_L7DINE] = {
  label: () => scene === 'level7' && level7.zone[Math.floor(cam.y) * level7.MW + Math.floor(cam.x)] === 1 ? '[E] 「BUFFET」の扉を開ける' : '',
  use: () => { state = 'transition'; setPrompt(''); toast('扉のすきまから、温かい匂いがする。……水は、敷居のところで止まっている。', 4); noiseHit(.15, 'bandpass', 1500, 3, .2, .005); setTimeout(() => noiseHit(.8, 'lowpass', 300, 1, .3, .05), 200); fadeTo(1, 1.3, '#fff'); setTimeout(() => { if (scene !== 'level7') return; moveMul = 1; enterLevel61n('l7'); }, 1800); },
};
// ベッドで眠る：Level 178（まだ無いあいだは、ベッドに「眠る」を出さない）
SPRITE_LABEL.l7bed = '[E] ベッドで眠る';
SPRITE_USE.l7bed = () => {
  state = 'transition'; setPrompt('');
  const back = { x: cam.x, y: cam.y, a: cam.a };
  toast('濡れたベッドに体を横たえた。波の音を聞いているうちに、まぶたが重くなっていく……', 4);
  fadeTo(1, 3);
  setTimeout(() => {
    l20Gate('Level 178', '眠りの底で、どこか別の場所へ流されていく。', () => {
      placePlayer(back); state = 'game'; fadeTo(0, 1.2);
      toast('……目が覚めた。まだ水の中の部屋にいる。', 4);
    }, 'l7');
  }, 3200);
};
// 洞窟の奥の入口：Level 37
CELL_USE[T_L7HOLE] = {
  label: () => '[E] 奥の入口に入る',
  use: () => {
    state = 'transition'; setPrompt('');
    noiseHit(1, 'lowpass', 300, 1, .3, .1);
    toast('入口の奥から、温かい湯気と、塩素の匂いがする。', 2.5);
    fadeTo(1, 1.8);
    setTimeout(() => { if (scene === 'level7') { moveMul = 1; enterLevel37('cave'); } }, 2000);
  },
};
