// ---------- Level 6（Lights Out：消灯） ----------
// ・ここの空気は、あらゆる光を吸い込んでしまう。ビデオライトを点けても、手の届くくらいしか照らせない
// ・造りは Level 0 によく似ているが、照明はすべて消え、壁紙も床も真っ黒に煤けている。気温はいつも 16℃ くらい
// ・知り合いの呼び声・何かが這う音・囁き・息づかいが、いつも聞こえる（幻聴）
// ・自分の体が本当にあるのか、不安が募っていく。不安が限界を超えると、テープはそこで途切れる。壁に触れると少し落ち着く
// ・ごくまれに、明かりが点いたように見えることがある（幻覚かもしれない）
// ・床のところどころにコードや配線が転がっている。引っかかって転ぶと、まれに Level 6.1 へ
// ・上り階段で Level 5 へ戻れる（上からかすかにジャズが聞こえる）。潮の匂いがする扉の先は Level 7。床の穴に落ちると Level 8
// ・壁に触れていると、まれに手が壁の中へ沈む。そこへ体を預けると外れ落ちて Level 9
let level6 = null;
let l6 = null;
let l6ForceFall = false;   // 開発用：転んだら必ず Level 6.1 へ

const L6_NOTES = [
  '「右手を壁につけたまま歩け。手を離すな。離したら、自分がどこにいるのか分からなくなる」',
  '「声に返事をするな。あれは、あいつの声じゃない」',
  '「上の方から音楽が聞こえたら、そっちへ。階段がある。ホテルに戻れる」',
  '「潮の匂いがしたら、扉が近い。扉の先は、ここよりはましだと聞いた」',
  '「ライトは無駄だ。光が、空気に食われる」',
  '「自分の手が見えないのが、こんなに怖いとは思わなかった。指を数えろ。10 本ある。たぶん」',
  '「一度だけ、明かりが点いた。黄色い部屋だと思っていたのに、壁は真っ黒だった。見なければよかった」',
  '「ここで転ぶな。転んだやつは、起き上がったら別の場所にいたらしい」',
  '「冷たい風が足もとから来たら止まれ。床に穴がある。落ちた音は、最後まで聞こえなかった」',
  '（文字がかすれて読めない。紙の裏に、手の形の汚れが付いている）',
];
const L6_FEAR_MSG = [[.22, '自分の手が見えない。……本当に、そこにあるのか？'], [.45, '息が浅い。自分の体が、自分のものじゃない気がする。'],
  [.7, '頭の中で、誰かがずっと喋っている。……いや、自分の声だ。'], [.88, 'もう立っていられない。どっちが上かも分からない。']];
const L6_TOUCH = ['湿った壁紙。Level 0 と同じ手ざわりだ。', '壁紙の継ぎ目を、指でなぞる。', '壁紙がざらついている。指先に、煤のような粉が付いた。'];

function enterLevel6(how) {
  level6 = buildLevel6(levelSeed()); level6.seed = lastSeed;
  world = level6; scene = 'level6';
  fxFilter = ''; moveMul = 1;
  setLevelName('LEVEL 6');
  saveProgress('level6');
  l6 = { fear: 0, warned: 0, still: 0, halluT: 6 + Math.random() * 4, musicT: 1, seaT: 2, touchT: 0, tick: 0, breathT: 3,
    flashT: 45 + Math.random() * 50, flash: 0, flashes: 0, lightOn: false, lightMsg: false, musicMsg: false, seaMsg: false, dead: false, ghost: null };
  placePlayer(level6.spawn);
  lightLevel = 1;
  if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .4);   // 蛍光灯の唸りも無い
  state = 'transition';
  doGlitch(.5);
  fadeTo(0, 2.6);
  setTimeout(() => { if (state === 'transition') state = 'game'; }, 1000);
  const msg = how === 'rewind' ? '……テープはここから続いている。真っ暗で、何も映っていない。'
    : how === 'stairs' ? '階段を下りきると、何も見えなくなった。振り返っても、階段はもう無い。ひんやりした空気。'
    : how === 'hole' ? '……いつのまにか、落ちるのをやめていた。固い床がある。上を見ても、穴の口は見えない。真っ暗だ。'
    : how === 'door' ? '扉をくぐると、真っ暗だった。振り返ると、扉はもう無い。'
    : 'エレベーターの扉が開いた。外は真っ暗だ。降りると、扉は音もなく閉まった。';
  setTimeout(() => toast(msg, 6), 2200);
  setTimeout(() => { if (scene === 'level6') toast('……何も見えない。自分の手も。どこかで、誰かが囁いている。', 5); }, 9000);
}

// ---------- 幻聴 ----------
// 何かが這う音：爪で床を引っかくような音が、左右をゆっくり移る
function l6Crawl() {
  if (!actx) return;
  const p0 = Math.random() * 2 - 1, p1 = Math.max(-1, Math.min(1, p0 + (Math.random() - .5) * 1.6));
  for (let k = 0; k < 7; k++) {
    setTimeout(() => {
      const out = behindWall(p0 + (p1 - p0) * k / 6, 2400);
      const t = actx.currentTime, s = actx.createBufferSource(); s.buffer = noiseBuf;
      const f = actx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800 + Math.random() * 1500; f.Q.value = 4;
      const g = actx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .04); g.gain.exponentialRampToValueAtTime(.001, t + .25);
      s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random(), .3);
    }, k * (220 + Math.random() * 160));
  }
}
// 息づかい：すぐ後ろ（左右どちらか）で、吸って、吐く
function l6Breath(vol = .08, pan = (Math.random() < .5 ? -.7 : .7)) {
  if (!actx) return;
  const out = behindWall(pan, 1400);
  [0, 1.1].forEach((d, k) => {
    const t = actx.currentTime + d, s = actx.createBufferSource(); s.buffer = noiseBuf;
    const f = actx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = k ? 700 : 1100; f.Q.value = .8;
    const g = actx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .45); g.gain.linearRampToValueAtTime(0, t + .95);
    s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random(), 1);
  });
}
// 知り合いの呼び声：くぐもった二音の「おーい」
function l6Call() {
  if (!actx) return;
  const pan = Math.random() * 2 - 1, out = behindWall(pan, 900), t = actx.currentTime;
  [[0, 1.2, 300], [1.4, .7, 250]].forEach(([d, len, f0]) => {
    const o = actx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(f0, t + d); o.frequency.linearRampToValueAtTime(f0 * .82, t + d + len);
    const bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 650; bp.Q.value = 3;
    const g = actx.createGain(); g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.08, t + d + .15); g.gain.linearRampToValueAtTime(0, t + d + len);
    o.connect(bp); bp.connect(g); g.connect(out); o.start(t + d); o.stop(t + d + len + .05);
  });
}
function l6Hallucinate() {
  l6.hallN = (l6.hallN || 0) + 1; if (l6.hallN > 3 && Math.random() < .1 && tgVoice()) return;      // 自分の声（The T4g G 4M3 η への入口。leveltag.js）
  const r = Math.random();
  if (r < .3) { l5Voice(Math.random() * 2 - 1, .03 + Math.random() * .03, 1 + Math.random()); if (Math.random() < .3) toast(pick(['すぐ耳元で、誰かが囁いた。', '囁き声。何を言っているのかは分からない。']), 3.5); }
  else if (r < .5) { l6Crawl(); if (Math.random() < .35) toast(pick(['何かが、床を這っている音がする。', 'カリ、カリ……爪で床を引っかくような音。']), 3.5); }
  else if (r < .7) { l6Breath(); if (Math.random() < .4) toast('すぐ後ろで、誰かが息をしている。', 3.5); }
  else if (r < .88) { l6Call(); toast(pick(['……おーい。', '知っている声に、名前を呼ばれた気がした。', '「こっちだよ」と、母の声がした。……そんなはずはない。']), 4); }
  else { for (let k = 0; k < 4; k++) setTimeout(() => stairStep(k), 600 + k * 480); toast('自分の足音に、もうひとつの足音が重なっている。', 4); }
  l6.fear = Math.min(1, l6.fear + .015);
}

// 上からかすかに聞こえるジャズ（階段の近くほど大きい）
function l6Music(d) {
  if (!actx) return;
  const st = level6.stairs, a = Math.atan2(st.y + .5 - cam.y, st.x + .5 - cam.x) - cam.a;
  const pan = Math.max(-1, Math.min(1, Math.sin(a))), vol = .09 * Math.pow(1 - d / 34, 2);
  const out = behindWall(pan, 700), t = actx.currentTime, root = [48, 53, 46, 43][(Math.random() * 4) | 0];
  for (const iv of [0, 4, 7, 10]) {
    const o = actx.createOscillator(), g = actx.createGain(); o.type = 'triangle';
    o.frequency.value = 440 * 2 ** ((root + 12 + iv - 69) / 12);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0005, t + 1.6);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + 1.7);
  }
}
// 扉の向こうの波の音（扉の近くほど大きい）
function l6Waves(d) {
  if (!actx) return;
  const sd = level6.sea, a = Math.atan2(sd.y + .5 - cam.y, sd.x + .5 - cam.x) - cam.a;
  const out = behindWall(0, 500, a), t = actx.currentTime, vol = .25 * Math.pow(1 - d / 20, 2);
  const s = actx.createBufferSource(); s.buffer = noiseBuf;
  const g = actx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 1.4); g.gain.linearRampToValueAtTime(0, t + 3.8);
  s.connect(g); g.connect(out); s.start(t, Math.random(), 4);
}

// ごくまれに、一瞬だけ明かりが点く
function l6Flash() {
  const w = level6;
  l6.flashes++;
  blip(120, .25, 'square', .05);
  l6.flash = .45;
  // 明かりの中に、誰かが立っている（気がする）
  const fx = Math.cos(cam.a), fy = Math.sin(cam.a);
  let d = 1.5; while (d < 6 && !solid(cam.x + fx * (d + .5), cam.y + fy * (d + .5))) d += .5;
  if (d > 2.5) { l6.ghost = { x: cam.x + fx * d, y: cam.y + fy * d, w: .55, h: .95, tex: shadowSprite, shadow: true, alpha: .9 }; w.sprites.push(l6.ghost); }
  setTimeout(() => { if (scene === 'level6') { blip(140, .15, 'square', .04); l6.flash = .25; } }, 650);
  setTimeout(() => {
    if (scene !== 'level6') return;
    if (l6.ghost) { w.sprites = w.sprites.filter(s => s !== l6.ghost); l6.ghost = null; }
    heartbeat(.3); doGlitch(.3);
    l6.fear = Math.min(1, l6.fear + .06);
    toast(l6.flashes === 1 ? '一瞬、明かりが点いた。……Level 0 によく似た部屋だった。壁紙も床も、真っ黒に塗りつぶされていた。' : '……また明かりが点いた、気がした。', 6);
  }, 1100);
}

function updateLevel6(dt) {
  if (!l6 || l6.dead) return;
  const w = level6, MW = w.MW;
  const ci = Math.floor(cam.y) * MW + Math.floor(cam.x);

  // 床の穴：近づくと、下から冷たい風。踏み外すと Level 8 へ落ちる
  if (state === 'game') {
    const u = cam.x % 1, v = cam.y % 1;
    if (w.floor[ci] === F_HOLE && Math.min(u, v, 1 - u, 1 - v) > .14 && !noclip) return l6Fall();
    if (w.holes.some(h => Math.hypot(h.x + .5 - cam.x, h.y + .5 - cam.y) < 2.4)) {
      if (!l6.holeNear) { l6.holeNear = true; noiseHit(2.4, 'bandpass', 300, .8, .16, .8); toast('足もとから、冷たい風が吹き上げてくる。……床が、どこかで途切れている。', 4.5); }
    } else l6.holeNear = false;
  }

  // 床のコード：踏み越えるとき、たまに足を引っかけて転ぶ
  if (ci !== l6.cell) {
    const prev = l6.cell; l6.cell = ci;
    if (prev !== undefined && state === 'game' && w.floorVar[ci] === 2 && walkAmt > .3) {
      if (!l6.cableMsg && vlight.on) { l6.cableMsg = true; toast('足元に、コードや配線が何本も転がっている。', 3.5); }
      const run = walkAmt > 1.2;
      if (Math.random() < (run ? .22 : .08)) return l6Trip();
    }
  }

  // 明るさ：ふだんは真っ暗。一瞬の明かりのときだけ見える
  if (l6.flash > 0) { l6.flash -= dt; lightLevel = 16; w.fogK = .05; }
  else { lightLevel = typeof cheat !== 'undefined' && cheat.bright ? 30 : 1; w.fogK = lightLevel > 1 ? .05 : w.baseFogK; }
  if (state === 'game') { l6.flashT -= dt; if (l6.flashT < 0) { l6.flashT = 70 + Math.random() * 80; if (Math.random() < .5) l6Flash(); } }

  // ライト：点けても光が吸われる
  if (vlight.on && !l6.lightOn && !l6.lightMsg) { l6.lightMsg = true; toast('ライトを点けた。……光が、空気に吸い込まれていく。手の届く所しか見えない。', 5); }
  l6.lightOn = vlight.on;

  // 幻聴
  l6.halluT -= dt;
  if (l6.halluT < 0 && state === 'game') { l6Hallucinate(); l6.halluT = 5 + Math.random() * 7 - l6.fear * 3; }
  // 自分の息づかい（不安が強いほど速く、大きく）
  l6.breathT -= dt;
  if (l6.breathT < 0) { l6Breath(.02 + l6.fear * .06, 0); l6.breathT = 3.2 - l6.fear * 1.6; }

  // 階段の方から聞こえるジャズ・扉の向こうの波の音
  const md = w.stairsDist[ci], sd = w.seaDist[ci];
  l6.musicT -= dt;
  if (l6.musicT < 0) {
    l6.musicT = 2.4 + Math.random() * .8;
    if (md >= 0 && md < 34) { l6Music(md); if (!l6.musicMsg && md < 26) { l6.musicMsg = true; toast('上の方から、かすかに音楽が聞こえる。……ジャズだ。', 5); } }
  }
  l6.seaT -= dt;
  if (l6.seaT < 0) {
    l6.seaT = 4 + Math.random() * 2;
    if (sd >= 0 && sd < 20) { l6Waves(sd); if (!l6.seaMsg && sd < 12) { l6.seaMsg = true; toast('……潮の匂いがする。どこかで、波の音。', 5); } }
  }

  // 騒々しい声が聞こえるドア
  const dd = w.dineDist ? w.dineDist[ci] : -1; l6.dineT = (l6.dineT || 0) - dt;
  if (l6.dineT < 0) { l6.dineT = .35 + Math.random() * .6; if (dd >= 0 && dd < 15) { const a = Math.atan2(w.dine.y + .5 - cam.y, w.dine.x + .5 - cam.x) - cam.a; l5Voice(Math.sin(a) * .8, .07 * Math.pow(1 - dd / 15, 1.5), .4 + Math.random() * .8, Math.random() < .5); if (!l6.dineMsg && dd < 9) { l6.dineMsg = true; toast('……大勢の話し声と、笑い声が聞こえる。すぐ近くの、壁の向こうだ。', 5); } } }

  // 不安：暗闇にいるだけで募っていく。立ち止まる・ライトを消している と速い。壁のそばでは少しゆっくり
  if (state === 'game') {
    l6.still = walkAmt > .1 ? 0 : l6.still + dt;
    const nearWall = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => solid(cam.x + dx * .75, cam.y + dy * .75));
    let rate = 1 / 300 * (vlight.on ? .7 : 1.2) * (nearWall ? .6 : 1) * (l6.still > 6 ? 1.6 : 1);
    l6.fear = Math.min(1, l6.fear + dt * rate);
    l6.touchT -= dt;
  }
  const k = l6.fear;
  const steps = L6_FEAR_MSG;
  if (l6.warned < steps.length && k >= steps[l6.warned][0]) { toast(steps[l6.warned][1], 4.5); l6.warned++; }
  if (l6.warned > 0 && k < steps[l6.warned - 1][0] - .12) l6.warned--;
  if (k > .5) { l6.tick -= dt; if (l6.tick < 0) { heartbeat(.08 + k * .2); l6.tick = 1.6 - k * .8; } }
  if (k > .6) cam.a += swayK() * (Math.sin(performance.now() * .031) * (k - .6) * .003);     // 手が震える
  moveMul = 1 - .3 * Math.max(0, k - .6) / .4;
  if (k >= 1 && state === 'game') return l6Dead();

  if (state !== 'game') return;
  setPrompt(useLabel());
}

// ---------- 床の穴に落ちる：Level 8 へ ----------
function l6Fall() {
  state = 'transition'; setPrompt('');
  noiseHit(1.6, 'bandpass', 500, .7, .4, .5);
  toast('足もとの床が、無かった。', 2);
  let v = 0;
  animFn = dt => { v += dt * 2.2; cam.h -= v * dt; cam.pitch = Math.min(90, cam.pitch + dt * 90); };
  fadeTo(1, .8);
  setTimeout(() => { animFn = null; cam.pitch = 0; lightLevel = 1; moveMul = 1; fxFilter = ''; enterLevel8('fall'); }, 2200);
}

// ---------- 壁の中へ外れ落ちる：Level 9 へ ----------
function l6Through() {
  state = 'transition'; setPrompt('');
  rustle(); noiseHit(1.4, 'lowpass', 300, 1, .5, .3); doGlitch(.9); staticBurst(.5, .15);
  const dx = Math.cos(cam.a), dy = Math.sin(cam.a); let t = 0;
  animFn = dt => { t += dt; cam.x += dx * dt * .35; cam.y += dy * dt * .35; if (t > .5) cam.h -= dt * .5; };
  fadeTo(1, 1.1);
  setTimeout(() => { animFn = null; lightLevel = 1; moveMul = 1; fxFilter = ''; voidSlip() ? enterVoid('noclip') : enterLevel9('noclip'); }, 2000);
}

// ---------- コードに引っかかって転ぶ ----------
function l6Trip() {
  state = 'transition'; setPrompt('');
  const away = Math.random() < (typeof l6ForceFall !== 'undefined' && l6ForceFall ? 1 : .35);
  noiseHit(.15, 'bandpass', 1400, 3, .15);                          // コードが引っ張られる音
  const h0 = cam.h;
  let t = 0;
  animFn = dt => { t += dt; cam.h = Math.max(.12, h0 - t * 1.8); cam.pitch = Math.min(60, t * 160); };
  setTimeout(() => { thump(0); noiseHit(.4, 'lowpass', 140, 1, .9, .005); staticBurst(.25, .2); doGlitch(.5); }, 230);
  if (away) {
    fadeTo(1, .6);
    setTimeout(() => { animFn = null; cam.h = h0; cam.pitch = 0; enterLevel61('fall'); }, 1700);
    return;
  }
  setTimeout(() => {
    let k = 0;
    animFn = dt => { k += dt; cam.h = Math.min(h0, .12 + k * .5); cam.pitch = Math.max(0, 60 - k * 80); if (k > .8) { animFn = null; cam.h = h0; cam.pitch = 0; state = 'game'; } };
    l6.fear = Math.min(1, l6.fear + .06);
    toast(pick(['足元のコードに引っかかって、転んだ。……膝が痛い。', '転んだ。床に這いつくばって、手探りで起き上がる。']), 4);
  }, 900);
}

// ---------- 不安に呑まれる ----------
function l6Dead() {
  l6.dead = true;
  state = 'transition'; setPrompt('');
  moveMul = 0;
  for (let k = 0; k < 4; k++) setTimeout(() => l5Voice(Math.random() * 2 - 1, .06, 1.5), k * 400);
  fadeTo(1, 2.5);
  setTimeout(() => {
    unlockMouse();
    moveMul = 1; fxFilter = ''; lightLevel = 1;
    const again = () => { placePlayer(level6.spawn); l6.fear = 0; l6.warned = 0; l6.dead = false; fadeTo(0, 1.5); state = 'game'; lockMouse(); };
    showMsg('<div>SIGNAL LOST</div><div class="jp">暗闇の中で、自分の輪郭が分からなくなった。<br>テープはここで途切れている。</div><div class="k">PRESS ENTER</div>', MP.active ? again : backToTitle);
  }, 2800);
}

// ---------- 調べられる物 ----------
// 壁に触れる（Level 6 のときだけ）：少し落ち着く
CELL_USE[T_WALL] = {
  label: c => scene !== 'level6' ? '' : c.i === l6.soft ? '[E] 沈む壁に、体を預ける' : '[E] 壁に触れる',
  use: c => {
    if (c.i === l6.soft) return l6Through();
    noiseHit(.15, 'lowpass', 400, 1, .12);
    if (l6.touchT > 0) { toast('壁に手をついている。……まだ、ここにいる。', 2.5); return; }
    l6.touchT = 12;
    if (l6.forceSoft || Math.random() < .16) { l6.forceSoft = false; l6.soft = c.i; noiseHit(.5, 'lowpass', 240, 1, .25, .1); toast('触れたはずの手が、壁の中へ沈んだ。……向こう側は、濡れた夜の匂いがする。', 5.5); return; }
    l6.fear = Math.max(0, l6.fear - .18);
    const v = level6.wallVar[c.i] % L6_TOUCH.length;
    toast(`壁に触れた。${L6_TOUCH[v]}……少し、落ち着いた。`, 4);
  },
};
SPRITE_LABEL.l6note = '[E] 落ちている紙を拾う';
SPRITE_USE.l6note = s => {
  noiseHit(.2, 'bandpass', 2600, 2, .08);
  const t = L6_NOTES[s.note % L6_NOTES.length];
  toast(vlight.on ? `紙切れだ。ライトを近づけて、やっと読めた。${t}` : '紙切れだ。……暗くて読めない。ライトを近づければ、読めるかもしれない。', 6.5);
};
CELL_USE[T_L6STAIRS] = {
  label: () => '[E] 階段を昇る',
  use: () => {
    state = 'transition'; setPrompt('');
    fadeTo(1, 1.4);
    for (let k = 0; k < 8; k++) setTimeout(() => stairStep(k), k * 260);
    setTimeout(() => { lightLevel = 1; moveMul = 1; enterLevel5('up'); }, 2300);
  },
};
CELL_USE[T_L6DINE] = {
  label: () => '[E] 騒々しい声が聞こえるドアを開ける',
  use: () => {
    state = 'transition'; setPrompt(''); noiseHit(.12, 'bandpass', 1500, 4, .16, .005); for (let k = 0; k < 12; k++) setTimeout(() => l5Voice(Math.random() * 1.6 - .8, .05, .5 + Math.random(), Math.random() < .5), k * 110);
    fadeTo(1, 1.2, '#fff'); setTimeout(() => { if (scene !== 'level6') return; lightLevel = 1; moveMul = 1; enterLevel61n('l6'); }, 1700);
  },
};
CELL_USE[T_L6SEA] = {
  label: () => '[E] 扉を開ける',
  use: () => {
    state = 'transition'; setPrompt('');
    noiseHit(.12, 'bandpass', 1800, 4, .15, .005);
    setTimeout(() => noiseHit(1.1, 'bandpass', 240, 2.5, .3, .1), 220);
    fadeTo(1, 1.3);
    // 扉の先は Level 7（浸水した家の部屋の中）
    setTimeout(() => { lightLevel = 1; enterLevel7('door'); }, 1500);
  },
};
