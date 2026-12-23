// ---------- Level 53η（後悔） ----------
// ・暗闇の中の、廃れた駅のホーム。約 14℃。生き物はいない。星も月も無い。錆びた鉄の匂い
// ・ホームの照明以外は、暗闇を照らせない（ビデオライトも点かない）。重い空気が、少しずつ心を削る
// ・心が保たなくなると気を失い、ベンチで目を覚ます（電車に乗るまでは、ここで終わることができない）
// ・電車がときどき来る。乗ると、過去に過ちを犯した者は、いくつもの声に責め立てられる。過ちが多いほど酷い
//   アーモンドウォーターを飲むと落ち着く。最後まで耐えれば Level 3η・6η・9η・20η のどれか（20η だけ作成済み）。耐えられなければ、テープはそこで途切れる
// ・出口：たまに現れる地下への階段 → Level 8η / 暗い森を立ち止まらずに進み続ける → Level 17η / 線路を右へ走り続ける → Level → η
//         「One Good Turn Deserves Another」の電車 → Level 178η（過ちのない者だけ。そうでない者は Level 6 へ放り出される）
// ・入口：Level 20η（二月駅）の "Melancholic" の電車。Level 26η はまだ無い
let level53 = null, l53 = null;
const L53_LIGHT = 2.7;   // 灯りの真下だけがはっきり見え、外れるとすぐ暗くなる

// ---------- 過ち（このテープで、してしまったこと） ----------
const SIN_KEY = 'brrec-sins';
let sins = (() => { try { const a = JSON.parse(localStorage.getItem(SIN_KEY)); return Array.isArray(a) ? a.filter(s => typeof s === 'string') : []; } catch (e) { return []; } })();
function addSin(id) { sins.push(id); try { localStorage.setItem(SIN_KEY, JSON.stringify(sins)); } catch (e) { /* 残せなくても遊べる */ } }
function clearSins() { sins = []; try { localStorage.removeItem(SIN_KEY); } catch (e) { /* 同上 */ } }

// 責める声。過ちが多いほど、後ろの段の言葉になる
const L53_ABUSE = [
  ['「見てたよ」', '「忘れたつもり？」', '「言い訳は、もういい」', '「自分だけは悪くないと思ってるんだろ」'],
  ['「嘘つき」', '「卑怯者」', '「お前のせいだ」', '「平気な顔をして、よく乗れたな」', '「謝りもしなかったくせに」'],
  ['「最低だ」', '「恥を知れ！」', '「全部、お前がやったんだ！」', '「誰もお前を許さない！」', '「聞こえないふりをするな！」', '「お前の顔なんか、二度と見たくない！」'],
];
const L53_ABUSE_SIN = {
  bag: ['「その瓶、誰の鞄から取った？」', '「あの人は、戻ってくるつもりだったのに」', '「泥棒」'],
  steal: ['「店の酒に手を出しただろう」', '「出されたものだけじゃ、足りなかったのか」'],
  wall: ['「あの部屋の壁を壊したのは、お前だな」', '「本が、埃をかぶって泣いている」'],
};
const L53_THOUGHT = ['あのとき、ちがう言葉をかけていれば。', '……あれは、本当に仕方のないことだったのか？', '戻れるなら、どこからやり直せばいいのだろう。', '謝りそびれた人の顔が、浮かんで消えない。', '見て見ぬふりをした。そのことだけは、覚えている。'];

function enterLevel53(how) {
  level53 = buildLevel53(levelSeed()); level53.seed = lastSeed;
  world = level53; scene = 'level53';
  fxFilter = '';
  setLevelName('LEVEL 53η');
  saveProgress('level53');
  l53 = { mind: .85, items: 0, trainT: 32 + Math.random() * 12, train: null, trainN: 0, stairT: 70 + Math.random() * 60, stairLife: 0,
    sit: null, h: 0, busy: false, woods: 0, still: 0, woodMsg: 0, run: 0, runMsg: 0, px: 0, humT: 0, windT: 4, creakT: 14, thoughtT: 30, beatT: 0, rumbleT: 0,
    flickT: 4, ride: null, faints: 0, dead: false, msg: {} };
  level53.blockFn = l53Block;
  l53Hide();
  placePlayer(level53.spawn);
  cam.h = level53.eye + L53.H; l53.px = cam.x;
  lightLevel = L53_LIGHT; vlight.on = false;
  if (humGain) humGain.gain.setTargetAtTime(.022, actx.currentTime, .5);
  state = 'transition';
  doGlitch(.4);
  fadeTo(0, 3);
  setTimeout(() => { if (state === 'transition') state = 'game'; }, 1200);
  setTimeout(() => toast(how === 'rewind' ? '……テープはここから続いている。暗い、駅のホームだ。' : how === 'train' ? '電車を降りると、扉はすぐに閉まった。……暗い、廃れた駅のホームだ。錆びた鉄の匂いがする。' : '……駅のホームだ。錆びた鉄の匂い。吐く息が、かすかに白い。', 6), 2200);
  setTimeout(() => { if (scene === 'level53' && !l53.ride) toast('時計も案内板も、何も映していない。空には、月も星も無い。', 5); }, 9500);
}

// ---------- 段差 ----------
// ホームと地面のあいだは、歩いては越えられない（E で降りる・よじ登る）。止まっている電車にもぶつかる
function l53Block(x, y, r) {
  const here = l53Plat(cam.x, cam.y);
  if (here) return l53Plat(x - .06, y - .06) !== here || l53Plat(x + .06, y + .06) !== here;
  for (const [dx, dy] of [[-r, -r], [r, -r], [-r, r], [r, r]]) if (l53Plat(x + dx, y + dy)) return true;
  const t = l53.train;
  return !!(t && t.phase === 'stop' && y > 34 - r && y < 36 + r && Math.abs(x - t.x) < L53.CAR * L53.CARS / 2 + r);
}
// 森の木：ぶつかったら押し戻す（まっすぐ歩いていれば、自然に横へ避ける）
function l53Trees() {
  if (cam.y > L53.AY0 - 1 && cam.y < L53.BY1 + 1) return;
  for (const t of level53.trees) {
    const ty = Math.floor(cam.y / 8) * 8 + t.y, dx = cam.x - Math.floor(cam.x / 8) * 8 - t.x, dy = cam.y - ty, d = Math.hypot(dx, dy), R = t.r + .24;
    if (d >= R || ty > L53.AY0 - 1.2 && ty < L53.BY1 + 1.2) continue;
    const nx = d > .01 ? dx / d : 1, ny = d > .01 ? dy / d : 0;
    cam.x += nx * (R - d) + (Math.abs(nx) < .15 ? .02 : 0); cam.y += ny * (R - d);
  }
}
// 目の前の段差の先（越えられるなら、降り立つ場所）
function l53Step() {
  const dx = Math.cos(cam.a), dy = Math.sin(cam.a), here = l53Plat(cam.x, cam.y);
  for (let d = .1; d < .75; d += .05) if (l53Plat(cam.x + dx * d, cam.y + dy * d) !== here) {
    const x = cam.x + dx * (d + .3), y = cam.y + dy * (d + .3), to = l53Plat(x, y);
    if (to === here) return null;
    const q = PLAYER_R * .8;
    if (level53.boxes.some(b => b.solid && x > b.x0 - q && x < b.x1 + q && y > b.y0 - q && y < b.y1 + q)) return null;
    // ホームの奥の柵は越えられない
    if ((here === 1 || to === 1) && Math.min(y, cam.y) < L53.AY0) return null;
    if ((here === 2 || to === 2) && Math.max(y, cam.y) > L53.BY1) return null;
    const t = l53.train;
    if (!to && t && t.phase === 'stop' && y > 33.8 && y < 36.2 && Math.abs(x - t.x) < 16.3) return null;
    return { x, y, up: !!to, rail: !to && y > L53.AY1 - .1 && y < L53.BY0 + .1 };
  }
  return null;
}
function l53Climb(s) {
  const x0 = cam.x, y0 = cam.y, h0 = cam.h, h1 = level53.eye + (s.up ? L53.H : 0), T = s.up ? .9 : .5;
  let k = 0;
  state = 'transition'; setPrompt(''); l53.sit = null;
  if (s.up) rustle(); else setTimeout(() => { noiseHit(.2, 'bandpass', 900, 1, .3); noiseHit(.15, 'lowpass', 160, 1, .4); }, 420);
  animFn = dt => {
    k = Math.min(1, k + dt / T);
    cam.x = x0 + (s.x - x0) * k; cam.y = y0 + (s.y - y0) * k;
    cam.h = h0 + (h1 - h0) * (s.up ? Math.min(1, k * 1.5) : k * k);
    if (k >= 1) { animFn = null; if (state === 'transition') state = 'game'; }
  };
}

// ---------- 電車 ----------
function l53Hide() { for (const b of level53.train) b.hidden = true; }
function l53PlaceTrain() {
  const t = l53.train, L = t.phase === 'stop' ? .24 : .2;
  for (const b of level53.train) {
    b.x0 = t.x + b.dx0; b.x1 = t.x + b.dx1; b.L = L;
    b.hidden = !!b.plate && !t.special;
    if (b.side) b.tex = l53SideTex[t.phase === 'stop' ? 1 : 0];
  }
}
function l53CallTrain(special) {
  if (l53.train) return;
  l53.trainN++;
  l53.train = { phase: 'warn', t: 0, x: -40, v: 0, special: special ?? l53.trainN % 3 === 0 };
  toast('……レールが、かすかに鳴りはじめた。', 3.5);
}
function l53Horn() { for (const f of [311, 370]) blip(f, 1.1, 'sawtooth', .035); }
function l53UpdateTrain(dt) {
  const t = l53.train;
  if (!t) { l53.trainT -= dt; if (l53.trainT < 0) l53CallTrain(); return; }
  t.t += dt;
  const x0 = t.x, goal = L53.STOP;
  if (t.phase === 'warn') { if (t.t > 4) { t.phase = 'in'; t.t = 0; l53Horn(); } }
  else if (t.phase === 'in') {
    const p = Math.min(1, t.t / 10); t.x = goal - 104 * (1 - p) * (1 - p);
    if (t.t > 7 && !t.brake) { t.brake = true; noiseHit(2.8, 'bandpass', 3100, 14, .16, .5); }
    if (p >= 1) {
      t.phase = 'stop'; t.t = 0;
      noiseHit(.7, 'highpass', 2500, 1, .12, .02); setTimeout(() => thump(0), 350);
      if (l53Plat(cam.x, cam.y)) toast(t.special ? '電車が止まった。車体に「One Good Turn Deserves Another」の札。' : '電車が止まり、扉が開いた。行き先の表示は消えている。誰も降りてこない。', 5);
    }
  } else if (t.phase === 'stop') { if (t.t > 24) { t.phase = 'out'; t.t = 0; noiseHit(.6, 'highpass', 2200, 1, .1, .02); } }
  else { t.x = goal + 1.3 * t.t * t.t; if (t.x > 190) { l53.train = null; l53Hide(); l53.trainT = 38 + Math.random() * 25; return; } }
  l53PlaceTrain();
  t.v = (t.x - x0) / Math.max(dt, .001);
  // 走る音：近いほど大きく
  l53.rumbleT -= dt;
  if (Math.abs(t.v) > .2 && l53.rumbleT < 0) {
    l53.rumbleT = .2;
    const d = Math.max(0, Math.abs(cam.x - t.x) - 16), k = Math.exp(-d / 28) * Math.min(1, Math.abs(t.v) / 5);
    noiseHit(.5, 'lowpass', 190, 1, .4 * k + .01, .12); noiseHit(.3, 'bandpass', 700, 1, .1 * k + .002, .05);
  }
  // 線路の上にいて、はねられそうになった
  if (Math.abs(t.v) > .5 && !l53Plat(cam.x, cam.y) && cam.y > 33.9 && cam.y < 36.15 && cam.x > t.x - 16.2 && cam.x < t.x + 16.6) l53Struck();
}
function l53Struck() {
  if (state !== 'game' || noclip) return;
  l53Horn();
  l53Wake('強い光と、警笛。……とっさに目を閉じた。\n気がつくと、ホームのベンチに座っていた。夢だったのか？', '#fff');
}
// 気を失って、ベンチで目を覚ます
function l53Wake(msg, color = '#000') {
  state = 'transition'; setPrompt(''); animFn = null;
  l53.faints++;
  doGlitch(.9); staticBurst(.7, .25);
  fadeTo(1, color === '#fff' ? .15 : 1.4, color);
  setTimeout(() => {
    if (scene !== 'level53') return;
    l53.woods = l53.run = 0; l53.mind = Math.max(l53.mind, .5);
    l53SitOn(level53.benches[(Math.random() * 10) | 0]);
    state = 'game';
    fadeTo(0, 3);
    toast(msg, 6.5);
  }, 2300);
}

// ---------- ベンチ ----------
function l53SitOn(s) {
  placePlayer({ x: s.x, y: s.y + s.dir * .42, a: s.dir * Math.PI / 2 });
  cam.h = level53.eye + L53.H - .16;
  l53.sit = { x: cam.x, y: cam.y };
}
SPRITE_LABEL.l53bench = () => l53.sit ? l53DrinkLabel() : '[E] ベンチに座る';
SPRITE_USE.l53bench = s => {
  if (l53.sit) { if (l53DrinkLabel()) l53Drink(); return; }
  rustle(); l53SitOn(s);
  if (!l53.msg.bench) { l53.msg.bench = true; toast('冷えきったベンチに腰を下ろした。……少しだけ、息がつける。', 4.5); }
};

// ---------- 物資 ----------
const l53DrinkLabel = () => l53.items && l53.mind < .92 ? `[E] アーモンドウォーターを飲む（残り ${l53.items}）` : '';
function l53Drink() {
  l53.items--;
  l53.mind = Math.min(1, l53.mind + .45);
  noiseHit(.15, 'bandpass', 2400, 3, .08, .005); setTimeout(gulp, 250);
  toast(l53.ride && sins.length ? '一気に飲み干した。声が、少しだけ遠のく。' : 'アーモンドウォーターを飲んだ。胸のつかえが、少し下りた。', 3.5);
}
SPRITE_LABEL.l53water = '[E] アーモンドウォーターを取る';
SPRITE_USE.l53water = s => {
  level53.sprites = level53.sprites.filter(o => o !== s); level53.boxes = level53.boxes.filter(b => !s.boxes.includes(b));
  l53.items++; blip(1900, .05, 'sine', .04);
  toast(`アーモンドウォーターを手に入れた（${l53.items} 本）。気持ちが落ち着く飲み物だ。`, 4);
};
SPRITE_LABEL.l53bag = '[E] 誰かの鞄から、瓶を取る';
SPRITE_USE.l53bag = s => {
  s.use = ''; rustle();
  l53.items++; addSin('bag');
  toast(`鞄の中に、瓶が 1 本あった。名札は、指でこすれて読めない。……もらっていくことにした（${l53.items} 本）。`, 5);
};

// ---------- 地下への階段 ----------
function l53SetStairs(on) {
  const s = level53.stairs;
  s.on = on; l53.stairLife = 55; l53.stairT = 90 + Math.random() * 60;
  for (const b of s.boxes) { b.hidden = !on; b.solid = on; }
  s.sprite.use = on ? 'l53stairs' : '';
}
SPRITE_LABEL.l53stairs = '[E] 地下への階段を下りる';
SPRITE_USE.l53stairs = () => {
  for (let k = 0; k < 5; k++) setTimeout(() => stairStep(k), k * 380);
  state = 'transition'; setPrompt(''); animFn = null; fadeTo(1, 1.9); toast('階段は、思ったよりずっと長かった。下から、湿った冷たい空気が上がってくる。', 4);
  setTimeout(() => { if (scene !== 'level53') return; fxFilter = ''; moveMul = 1; enterLevel8n('l53'); }, 2500);
};

// まだ作っていない階層：メッセージのあと、ホームのベンチに戻る
function l53NotYet(name, text, wait = 1300) {
  state = 'transition'; setPrompt(''); animFn = null;
  fadeTo(1, wait / 1300);
  setTimeout(() => {
    if (scene !== 'level53') return;
    unlockMouse();
    showMsg(`<div>${name}</div><div class="jp">${text}</div><div class="k">PRESS ENTER</div>`, () => {
      l53Leave(); state = 'game'; fadeTo(0, 1.5);
      toast('……気がつくと、またホームのベンチに座っていた。', 4);
    });
  }, wait);
}
// 車内・森・線路から、ホームに戻す
function l53Leave() {
  world = level53; fxFilter = '';
  Object.assign(l53, { ride: null, train: null, trainT: 40 + Math.random() * 20, woods: 0, run: 0, mind: Math.max(.6, l53.mind) });
  l53Hide(); l53SetStairs(false);
  l53SitOn(level53.benches[(Math.random() * 10) | 0]);
}

// ---------- 乗車 ----------
// ホームから、開いている扉の前にいるか
function l53AtDoor() {
  const t = l53.train;
  if (!t || t.phase !== 'stop' || t.t > 23 || l53Plat(cam.x, cam.y) !== 1 || cam.y < 33.2 || Math.sin(cam.a) < .3) return false;
  const u = cam.x - (t.x - 16 + .1), k = Math.floor(u / 8), v = u - k * 8;
  return k >= 0 && k < 4 && (Math.abs(v - 1.95) < .75 || Math.abs(v - 5.85) < .75);
}
function l53Board() {
  const special = l53.train.special;
  state = 'transition'; setPrompt(''); l53.sit = null;
  noiseHit(.2, 'lowpass', 200, 1, .4); setTimeout(() => noiseHit(.7, 'highpass', 2400, 1, .12, .02), 700);
  if (special && !sins.length) return l53NotYet('LEVEL 178η', '座席は柔らかく、車内は暖かかった。声は、ひとつも聞こえない。いつの間にか、眠っていた。<br>この先（Level 178η）は……まだ作られていません。', 2200);
  fadeTo(1, 1);
  setTimeout(() => {
    if (scene !== 'level53') return;
    if (special) {                                  // ふさわしくない者は、危険な階層へ
      toast('「あなたの乗る電車ではありません」\n……床が、抜けた。', 4);
      doGlitch(1); staticBurst(.8, .35); fallSound();
      setTimeout(() => { if (scene === 'level53') enterLevel6('elevator'); }, 2600);
      return;
    }
    const car = buildL53Car(level53.seed);
    world = car;
    l53.ride = { t: 0, voiceT: 5, winT: 0, clackT: 0, len: 52, said: false, end: false };
    placePlayer(car.spawn);
    state = 'game';
    fadeTo(0, 1.5);
    toast('乗っているのは、自分だけだ。扉が閉まり、電車が動き出した。', 4);
  }, 1300);
}
function l53UpdateRide(dt) {
  const r = l53.ride, n = Math.min(sins.length, 6);
  r.t += dt;
  // 揺れ・継ぎ目の音・窓の外を流れる明かり
  cam.h = world.eye + Math.sin(r.t * 7) * .004 + Math.sin(r.t * 2.3) * .006;
  r.clackT -= dt;
  if (r.clackT < 0) { r.clackT = 1.05; noiseHit(.09, 'bandpass', 420, 2, .22); setTimeout(() => noiseHit(.09, 'bandpass', 380, 2, .2), 150); noiseHit(1.3, 'lowpass', 170, 1, .22, .4); }
  r.winT -= dt;
  if (r.winT < 0) { r.win = ((r.win || 0) + 1) % 3; r.winT = r.win ? .09 : 1.2 + Math.random() * 3; world.tex.walls.fill(l53CarWallTex[r.win]); }
  if (r.end) return;
  l53.mind -= dt * (.004 + n * .0085);
  r.voiceT -= dt;
  if (r.voiceT < 0) {
    if (!n) {
      r.voiceT = 18;
      toast(r.said ? '窓に映る自分の顔が、まっすぐこちらを見ている。' : '……何も聞こえない。レールの継ぎ目を踏む音だけが、続いている。', 5);
    } else {
      r.voiceT = Math.max(1.5, 5 - n * .6 - r.t * .035);
      const stage = Math.min(2, Math.floor((n - 1) / 2 + r.t / 32)), own = L53_ABUSE_SIN[sins[(Math.random() * sins.length) | 0]];
      const list = own && Math.random() < .4 ? own : L53_ABUSE[stage];
      const say = r.said ? list[(Math.random() * list.length) | 0] : 'どこからともなく、声がした。\n「……覚えてるよ。お前のしたこと」';
      toast(say, 2.6);
      for (let k = 0; k <= stage; k++) l5Voice(Math.random() * 2 - 1, .05 + stage * .04, .9 + Math.random() * .6, Math.random() < .5);
      if (stage) doGlitch(.08);
    }
    r.said = true;
  }
  if (l53.mind <= 0) return l53Dead();
  if (r.t > r.len) {
    r.end = true;
    noiseHit(2.5, 'bandpass', 3000, 14, .14, .5);
    const d = [3, 6, 9, 20][(Math.random() * 4) | 0];
    toast(n ? '声が、ぴたりと止んだ。電車が速度を落としていく。' : '電車が速度を落としていく。', 3);
    setTimeout(() => { if (scene !== 'level53' || l53.ride !== r) return; if (d === 20) { state = 'transition'; setPrompt(''); fadeTo(1, 1.2); return setTimeout(() => { if (scene === 'level53') { fxFilter = ''; enterLevel20n('l53'); } }, 1400); } l53NotYet(`LEVEL ${d}η`, `最後まで、耐えきった。扉が開き、見知らぬ場所の空気が流れ込んでくる。<br>この先（Level ${d}η）は……まだ作られていません。`); }, 2600);
  }
}
function l53Dead() {
  if (l53.dead) return;
  l53.dead = true;
  state = 'transition'; setPrompt('');
  for (let k = 0; k < 8; k++) setTimeout(() => { l5Voice(Math.random() * 2 - 1, .16, .8, k % 2 === 0); thump(Math.random() * 2 - 1); }, k * 170);
  doGlitch(1.5); staticBurst(1.4, .4);
  fadeTo(1, 1.3);
  setTimeout(() => {
    unlockMouse();
    showMsg('<div>SIGNAL LOST</div><div class="jp">「うるさい、黙れ」<br>誰もいない車内に向かって叫ぶ声を最後に、記録は途切れている。</div><div class="k">PRESS ENTER</div>',
      () => MP.active ? enterLevel53('rewind') : backToTitle());
  }, 2100);
}

// ---------- 毎フレーム ----------
function updateLevel53(dt) {
  if (!l53) return;
  if (cheat.admin && cheat.god) l53.mind = 1;
  lightLevel = l53.ride ? 1.15 : L53_LIGHT;
  // 心が弱るほど、色が抜けて暗く沈む
  const bad = Math.max(0, 1 - l53.mind / .55);
  fxFilter = bad > .02 ? `saturate(${(1 - bad * .75).toFixed(2)}) brightness(${(1 - bad * .25).toFixed(2)}) contrast(${(1 + bad * .2).toFixed(2)})` : '';
  if (state !== 'game') return;
  l53.beatT -= dt;
  if (bad > .3 && l53.beatT < 0) { l53.beatT = 1.5 - bad * .8; heartbeat(.12 + bad * .3); }
  if (l53.ride) { l53UpdateRide(dt); if (state === 'game') setPrompt(l53DrinkLabel()); return; }

  const w = level53, plat = l53Plat(cam.x, cam.y);
  // ---- 目の高さ（ホームの上・地面・座っているとき） ----
  if (l53.sit && Math.hypot(cam.x - l53.sit.x, cam.y - l53.sit.y) > .04) l53.sit = null;
  const h = w.eye + (plat ? L53.H : 0) - (l53.sit ? .16 : 0);
  cam.h += (h - cam.h) * (1 - Math.exp(-dt * 8));

  if (!plat && !noclip) l53Trees();
  l53UpdateTrain(dt);
  if (state !== 'game') return;

  // ---- 森：立ち止まらずに進み続けると Level 17η ----
  const north = cam.y < L53.AY0 - 1.5, inWoods = !plat && (north || cam.y > L53.BY1 + 1.5);
  if (inWoods) {
    const dy = cam.y - (l53.py ?? cam.y), away = north ? -dy : dy;
    if (walkAmt > .4 && away > -.001) { l53.woods += dt; l53.still = 0; }
    else if (walkAmt > .4) { l53.woods = Math.max(0, l53.woods - dt * 3); l53.still = 0; }
    else l53.still += dt;
    const lines = [[7, '足もとも見えない。枯れ葉を踏む音だけがする。'], [18, 'ホームの灯りが、もう見えない。……立ち止まってはいけない気がする。'], [30, 'すぐ後ろで、枝の折れる音がした。振り返らない。']];
    if (l53.woodMsg < 3 && l53.woods > lines[l53.woodMsg][0]) { if (l53.woodMsg === 2) l53Snap(); toast(lines[l53.woodMsg++][1], 4.5); }
    if (l53.still > 2.6 && l53.woods > 9) {          // 足がすくむと、元の場所に戻っている
      l53.woods = 0; l53.woodMsg = 0; l53.still = 0;
      placePlayer({ x: Math.max(L53.X0 + 2, Math.min(L53.X1 - 2, cam.x)), y: north ? L53.AY0 - 1 : L53.BY1 + 1, a: north ? Math.PI / 2 : -Math.PI / 2 });
      cam.h = w.eye;
      doGlitch(.5); staticBurst(.3, .12);
      toast('足がすくんだ。……目の前に、ホームの灯りがある。ずいぶん歩いたはずなのに。', 5);
    } else if (l53.woods > 42) return l53NotYet('LEVEL 17η', '暗闇が、ふいに途切れた。足もとの感触が変わっている。<br>この先（Level 17η）は……まだ作られていません。');
  } else if (l53.woods) { l53.woods = 0; l53.woodMsg = 0; }

  // ---- 線路：右（ホームから線路に向かって右）へ走り続けると Level → η ----
  const onRail = !plat && cam.y > L53.AY1 && cam.y < L53.BY0;
  if (onRail && cam.x < L53.X0) {
    const step = l53.px - cam.x;
    if (step < 0 || walkAmt > 1.15) l53.run = Math.max(0, l53.run + step);
    const lines = [[14, 'ホームの灯りが、後ろで小さくなっていく。'], [45, '走っても走っても、同じ枕木が続いている。……それでも、足を止めない。'], [80, '線路の先が、ほんの少しだけ明るい。']];
    if (l53.runMsg < 3 && l53.run > lines[l53.runMsg][0]) toast(lines[l53.runMsg++][1], 4.5);
    if (l53.run > 105) return l53NotYet('LEVEL → η', 'どこを過ぎたのか、分からない。気づくと線路は途切れ、矢印だけが先を指していた。<br>この先（Level → η）は……まだ作られていません。');
  } else if (cam.x > L53.X0) { l53.run = 0; l53.runMsg = 0; }
  if (onRail && cam.x > L53.X1 + 22 && !l53.msg.left) { l53.msg.left = true; toast('こちらの線路は、どこまで行っても何も変わらない。', 4.5); }

  // ---- 果ての無い線路と森：8 マスごとに同じなので、気づかれないように戻す ----
  if (cam.x < 12) cam.x += 8; else if (cam.x > L53.MW - 12) cam.x -= 8;
  if (cam.y < 8) cam.y += 8; else if (cam.y > L53.MH - 8) cam.y -= 8;
  l53.px = cam.x; l53.py = cam.y;
  // 遠くへ行くほど、ホームの灯りは闇に呑まれる
  const out = Math.max(0, L53.X0 - cam.x, cam.x - L53.X1);
  w.fogK = cheat.bright ? .012 : w.baseFogK + out * .007 + Math.min(.3, l53.woods * .014);

  // ---- 心 ----
  const rate = l53.sit ? (l53.mind < .75 ? -.012 : 0) : inWoods ? .008 : plat ? .0024 : .004;
  l53.mind = Math.max(0, l53.mind - dt * rate);
  if (l53.mind <= 0) return l53Wake('……どれだけ、こうしていたのだろう。\n気がつくと、ホームのベンチに座っていた。ここでは、終わることさえできないらしい。');
  l53.thoughtT -= dt;
  if (l53.thoughtT < 0) { l53.thoughtT = 32 + Math.random() * 25; if (l53.mind < .7) toast('（' + L53_THOUGHT[(Math.random() * L53_THOUGHT.length) | 0] + '）', 4.5); }

  // ---- 地下への階段：見ていないあいだに現れ、消える ----
  const s = w.stairs, sd = Math.hypot(s.x - cam.x, s.y - cam.y);
  const unseen = sd > 9 || (sd > 3 && Math.cos(cam.a) * (s.x + 1 - cam.x) + Math.sin(cam.a) * (s.y - cam.y) < -1);
  if (!s.on) { l53.stairT -= dt; if (l53.stairT < 0 && unseen) { l53SetStairs(true); l53Snap(); } }
  else { l53.stairLife -= dt; if (l53.stairLife < 0 && unseen) l53SetStairs(false); else if (sd < 7 && !l53.msg.stairs) { l53.msg.stairs = true; toast('ホームの端に、地下への階段がある。……さっきまで、こんなものは無かった。', 5); } }

  // ---- 音と、蛍光灯のちらつき ----
  l53.windT -= dt; if (l53.windT < 0) { l53.windT = 5 + Math.random() * 6; noiseHit(4, 'lowpass', 340, 1, plat ? .035 : .06, 1.8); }
  l53.creakT -= dt; if (l53.creakT < 0) { l53.creakT = 16 + Math.random() * 24; noiseHit(1.1, 'bandpass', 520 + Math.random() * 400, 18, .1, .3); }
  l53.flickT -= dt;
  if (l53.flickT < 0 && w.tubes.length) {
    if (l53.flick) { l53.flick.emit = 1.5; l53.flick = null; l53.flickT = Math.random() < .5 ? .08 : 3 + Math.random() * 6; }
    else { l53.flick = l53.lastTube && Math.random() < .6 ? l53.lastTube : w.tubes[(Math.random() * w.tubes.length) | 0]; l53.lastTube = l53.flick; l53.flick.emit = .25; l53.flickT = .06 + Math.random() * .1; }
  }
  setPrompt(useLabel());
}
function l53Snap() { noiseHit(.08, 'highpass', 1500, 2, .2, .002); }

// 足もとでできること：乗車・段差・飲む
FLOOR_USE.push({
  label: () => {
    if (scene !== 'level53' || !l53) return '';
    if (l53.ride) return l53DrinkLabel();
    if (l53AtDoor()) return '[E] 電車に乗る';
    const s = l53Step();
    if (s) return s.up ? '[E] ホームによじ登る' : s.rail ? '[E] 線路に降りる' : '[E] ホームから降りる';
    return l53DrinkLabel();
  },
  use: () => {
    if (l53.ride) return l53Drink();
    if (l53AtDoor()) return l53Board();
    const s = l53Step();
    if (s) return l53Climb(s);
    l53Drink();
  },
});
