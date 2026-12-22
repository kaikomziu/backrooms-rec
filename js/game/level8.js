// ---------- Level 8（The Cave System：洞窟網） ----------
// ・石灰岩の中に、恐らく無限に広がる洞窟。空間が双曲的にゆがんでいて、来た道を戻っても同じ所に出るとは限らない
// ・危険度 5/5（※原作にいる蜘蛛は、作者の希望でこのゲームには一切出さない）
// ・液体酸素の泉（近づくと凍える）/ 酸の川（飛び石で渡る）/ タールの地底湖（沈む）/ アーモンドウォーターの滴る鍾乳石群（飲むと回復）/ 落石
// ・入口：Level 6 の床の穴 / Level 7 の洞窟にある水の無い横穴
// ・出口：明るい「出口」→ Level 10（未作成）/ コンクリートの通路 → Level 9/ 冠水した所に潜る → Level 7
let level8 = null, l8 = null;

const L8_NOTES = [
  '「天井の低い所では、頭より先に音を聞け。岩が軋んだら、その場を離れろ」',
  '「目印に石を積みながら進んだ。角を曲がって、すぐ戻った。石が、無い。ここは紙の上に描けるような形をしていない」',
  '「黄色い川に靴を入れるな。底が溶けた。平らな石が 3 つ、水面から出ている」',
  '「青白く光る泉を見つけた。綺麗だった。指を入れた仲間の手は、触れたら砕けた」',
  '「黒い湖は、歩けそうに見える。歩けない。もがくほど沈む。落ちたら、すぐ岸へ」',
  '「白い鍾乳石から滴っている水は、アーモンドの味がする。ここで唯一、信じていい水だ」',
  '「水の溜まった広間に潜ったやつは戻らなかった。潮の匂いだけが残っている」',
  '「風を感じたら、そっちだ。外の光が見える通路がひとつある」',
];

function enterLevel8(how) {
  level8 = buildLevel8(levelSeed()); level8.seed = lastSeed;
  world = level8; scene = 'level8';
  fxFilter = ''; moveMul = 1;
  setLevelName('LEVEL 8');
  saveProgress('level8');
  l8 = { hp: 1, cold: 0, sink: 0, dead: false, dripT: 1, creakT: 12, rockT: 40 + Math.random() * 30, rock: null, rocks: 0, bubT: 0, windT: 2, tick: 0, msg: {}, px: 0, py: 0, jumps: 0 };
  placePlayer(level8.spawn);
  l8.px = cam.x; l8.py = cam.y;
  cam.h = l8Ground(cam.x, cam.y) + level8.eye;
  lightLevel = 1;
  if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .4);
  // 真っ暗なので、電池があればライトは点けておく。ほとんど無ければ少しだけ残しておく
  if (vlight.battery < .35) vlight.battery = .35;
  vlight.on = true;
  state = 'transition';
  doGlitch(.5);
  fadeTo(0, 2.4);
  if (how === 'fall') { thump(0); noiseHit(.6, 'lowpass', 140, 1, .9, .005); }
  setTimeout(() => { if (state === 'transition') state = 'game'; }, 1000);
  const msg = how === 'rewind' ? '……テープはここから続いている。湿った岩の匂い。'
    : how === 'fall' ? '長く落ちて、岩の上に叩きつけられた。……見上げても、落ちてきた穴はどこにも無い。'
    : how === 'cave' ? '乾いた横穴を這って進むと、急に広くなった。……振り返ると、後ろにはただ岩があった。'
    : '真っ暗な洞窟の中だ。水の滴る音が、遠くで反響している。';
  setTimeout(() => { if (scene === 'level8') toast(msg, 6); }, 2000);
  setTimeout(() => { if (scene === 'level8') toast('洞窟が、いくつにも枝分かれして続いている。近くに、誰かの鞄が落ちている。', 5.5); }, 9000);
}

const l8Ground = (x, y) => caveAt(level8.cave, level8.cave.hf, x, y);
// 足もとの液体（0:なし 1:水 2:液体酸素 3:酸 4:タール）
const l8Liquid = (x, y) => l8Ground(x, y) < LIQ_LEVEL - .02 ? level8.cave.liq[caveIdx(level8.cave, x, y)] : 0;
const l8Dist = o => Math.hypot(o.x - cam.x, o.y - cam.y);
function l8Say(id, text, sec = 5) { if (l8.msg[id]) return; l8.msg[id] = true; toast(text, sec); }

// ---------- 音 ----------
function l8Step() {
  if (l8Liquid(cam.x, cam.y)) { noiseHit(.3, 'bandpass', 700 + Math.random() * 500, 1, .2, .03); return; }
  noiseHit(.08, 'bandpass', 1500 + Math.random() * 900, 1.4, .16);
  noiseHit(.14, 'lowpass', 200, 1, .3);
  setTimeout(() => noiseHit(.35, 'bandpass', 1000, 1.2, .045), 210);     // 岩に跳ね返る
  setTimeout(() => noiseHit(.4, 'bandpass', 800, 1.2, .02), 460);
}
function l8Creak(vol = .2) {
  noiseHit(1.6, 'lowpass', 90, 2, vol * 2, .5);
  for (let k = 0; k < 4; k++) setTimeout(() => noiseHit(.08, 'bandpass', 500 + Math.random() * 700, 5, vol), 200 + k * 170 + Math.random() * 120);
}

function updateLevel8(dt) {
  if (!l8 || l8.dead) return;
  const w = level8, c = w.cave;
  // ---- 双曲空間：曲がり角の真ん中を越えたら、同じ形の別の曲がり角へ移す ----
  for (const p of w.portals) for (const [x, y, dx, dy] of [[p.ax, p.ay, p.bx - p.ax, p.by - p.ay], [p.bx, p.by, p.ax - p.bx, p.ay - p.by]]) {
    if (Math.abs(cam.y - y) < 1 && Math.abs(cam.x - x) < 1 && (l8.px < x) !== (cam.x < x) && Math.abs(l8.px - cam.x) < .5) {
      cam.x += dx; cam.y += dy; l8.px = cam.x; l8.py = cam.y; l8.jumps++;
      if (l8.jumps === 2) setTimeout(() => { if (scene === 'level8') toast('……おかしい。この道は、さっきと違う所へ続いている。', 5); }, 6000);
      break;
    }
  }
  l8.px = cam.x; l8.py = cam.y;
  // ---- 目の高さ：足もとの起伏に合わせる。天井が低ければかがむ ----
  const g = l8Ground(cam.x, cam.y), top = caveAt(c, c.hc, cam.x, cam.y), liq = l8Liquid(cam.x, cam.y);
  if (!animFn) {
    const h = Math.max(LIQ_LEVEL + .1, Math.min(g + w.eye - l8.sink * .3, top - .12));
    cam.h += (h - cam.h) * (1 - Math.exp(-dt * 9));
  }
  l8Rockfall(dt);
  if (state !== 'game') return;

  // ---- 環境の音 ----
  l8.dripT -= dt;
  if (l8.dripT < 0) { l8.dripT = l8Dist(w.almond) < 5 ? .25 + Math.random() * .5 : 1 + Math.random() * 3; l7Drip(true); }
  l8.creakT -= dt;
  if (l8.creakT < 0) { l8.creakT = 25 + Math.random() * 35; l8Creak(.07); }
  const dE = l8Dist(w.exitEnd), dC = l8Dist(w.conEnd);
  l8.windT -= dt;
  if (l8.windT < 0) { l8.windT = 2.6; if (dE < 16) noiseHit(3.2, 'bandpass', 420, .7, .1 * (1 - dE / 16), 1.4); if (dC < 7) noiseHit(2.8, 'lowpass', 110, 2, .12, .8); }

  // ---- 近づいたときのようす ----
  if (dE < 12) l8Say('wind', '……風だ。どこかから、暖かい空気が流れてくる。');
  if (dE < 6.5) l8Say('light', '通路の先が、明るい。外の光だ。', 4);
  if (dC < 7) l8Say('con', '岩の壁が、途中からコンクリートに変わっている。誰かが造った通路だ。');
  if (l8Dist(w.acid) < 3.6) l8Say('acid', '黄色く濁った川だ。鼻を刺す匂い。……水面から、平らな石が 3 つ顔を出している。', 6);
  if (l8Dist(w.tar) < 3.4) l8Say('tar', '真っ黒な、丸い湖。波ひとつ立たない。……タールだ。岸に沿って歩いたほうがいい。', 6);
  if (l8Dist(w.almond) < 3.6) l8Say('almond', '白い鍾乳石が、びっしりと下がっている。滴る水から、甘いアーモンドの匂いがする。', 6);
  if (l8Dist(w.water) < 3.4) l8Say('water', 'この広間は水に浸かっている。……かすかに、潮の匂い。', 5);

  // ---- 液体 ----
  let mul = 1, dmg = 0;
  if (liq === 1) mul = .65;
  if (liq === 3) {
    mul = .8; dmg += dt * .42;
    l8.bubT -= dt; if (l8.bubT < 0) { l8.bubT = .25; noiseHit(.3, 'highpass', 4000, 1, .12, .02); }
    l8Say('burn', '靴の底が、音を立てて溶けていく。早く上がらないと！', 3);
  }
  if (liq === 4) {
    const before = l8.sink; l8.sink = Math.min(1, l8.sink + dt / 7); mul = .42 - l8.sink * .16;
    if (before < .05 && l8.sink >= .05) toast('足が、タールに取られた。……沈んでいく。', 3);
    if (before < .6 && l8.sink >= .6) { heartbeat(.6); toast('もう膝まで浸かっている。岸へ！', 3); }
    if (l8.sink >= 1) return l8Dead('黒いタールが、胸まで上がってきた。<br>もがいた跡は、すぐに平らになった。');
  } else l8.sink = Math.max(0, l8.sink - dt * .5);
  // 液体酸素：近づくだけで凍える。触れれば、ひとたまりもない
  const dO = l8Dist(w.oxy);
  if (dO < 3.6) l8Say('oxy', '青白く光る泉。白い冷気が、足もとを這ってくる。……水ではない。近づくと、息が凍る。', 6);
  l8.cold = Math.max(0, Math.min(1, l8.cold + dt * (dO < 2.3 ? .13 : -.12)));
  if (l8.cold > .7) dmg += dt * .1;
  if (liq === 2) dmg += dt * .9;

  if (dmg && !cheat.god) l8.hp -= dmg; else l8.hp = Math.min(1, l8.hp + dt * .006);
  if (l8.hp <= 0) return l8Dead(liq === 3 ? '酸の川の中で、立っていられなくなった。<br>カメラだけが、岸の岩に引っかかって残っていた。' : liq === 2 || l8.cold > .7 ? '指先から、感覚が無くなっていった。<br>最後の映像は、霜で真っ白に曇っている。' : '岩の床に倒れたまま、もう起き上がれなかった。<br>水の滴る音だけが、録音され続けている。');
  moveMul = mul * (l8.hp < .35 ? .75 : 1) * (1 - l8.cold * .25);
  fxFilter = (l8.cold > .02 ? `hue-rotate(${(l8.cold * 25).toFixed(0)}deg) brightness(${(1 + l8.cold * .25).toFixed(2)}) ` : '') + (l8.hp < .5 ? `sepia(${((.5 - l8.hp) * 1.2).toFixed(2)}) contrast(${(1 + (.5 - l8.hp) * .4).toFixed(2)})` : '');
  if (l8.hp < .5) { l8.tick -= dt; if (l8.tick < 0) { l8.tick = .6 + l8.hp; heartbeat(.3); } }

  // ---- 出口 ----
  if (dE < .9) return l8NotYet('LEVEL 10', '眩しさに目を細めながら、洞窟の外へ出た。乾いた風と、どこまでも続く草の匂い。<br>この先（Level 10）は……まだ作られていません。', '……瞬きをすると、また洞窟の暗がりに立っていた。', w.exitEnd, '#fff');
  if (dC < .9) return l8ToSuburb();
  setPrompt(useLabel());
}

// ---------- 落石 ----------
// 岩が軋んだら、その場を離れる。2 秒後に、軋んだときに立っていた所へ落ちてくる
function l8Rockfall(dt) {
  const w = level8, r = l8.rock;
  if (r) {
    r.t += dt;
    if (r.t < 2) { if (Math.random() < dt * 9) noiseHit(.06, 'highpass', 2500, 1, .07); return; }
    r.z -= (r.v += dt * 7) * dt;
    r.box.forEach(([b, h]) => { b.z0 = r.z + h; b.z1 = b.z0 + b.sz; b.hidden = false; });
    if (r.z > r.g) return;
    w.boxes = w.boxes.filter(b => !r.box.some(o => o[0] === b));
    l8.rock = null;
    thump(0); noiseHit(1.1, 'lowpass', 170, 1, 1, .005); noiseHit(.6, 'bandpass', 900, 1, .3); doGlitch(.25);
    setTimeout(() => noiseHit(1.4, 'lowpass', 240, 1, .25, .05), 300);
    // 落ちた岩が、床に小さな山になって残る
    const c = w.cave, R = .36;
    for (let y = ((r.y - R) * c.RES) | 0; y <= (r.y + R) * c.RES; y++) for (let x = ((r.x - R) * c.RES) | 0; x <= (r.x + R) * c.RES; x++) {
      const d = Math.hypot((x + .5) / c.RES - r.x, (y + .5) / c.RES - r.y) / R, i = y * c.GW + x;
      if (d < 1) c.hf[i] += (.1 + .06 * Math.sin(x * 2.3) * Math.sin(y * 1.9)) * (1 - d * d);
    }
    if (l8Dist(r) < .55 && state === 'game' && !cheat.god) {
      l8.hp -= .5; cam.pitch = -30; heartbeat(.6);
      if (l8.hp <= 0) return l8Dead('岩の軋む音のあと、映像は大きく揺れて、横倒しになった。');
      toast('落ちてきた岩が、肩を打った。……息が、できない。', 4);
    } else if (l8.rocks === 1) toast('さっきまで立っていた所に、岩が落ちた。', 3.5);
    return;
  }
  if (state !== 'game') return;
  l8.rockT -= dt;
  if (l8.rockT > 0) return;
  // 液体の上・明るい出口・つなぎ目の曲がり角（形をそろえておく必要がある）には落とさない
  const near = w.portals.some(p => Math.hypot(cam.x - p.ax, cam.y - p.ay) < 5 || Math.hypot(cam.x - p.bx, cam.y - p.by) < 5);
  if (near || w.cave.liq[caveIdx(w.cave, cam.x, cam.y)] || l8Dist(w.exitEnd) < 7 || l8Dist(w.conEnd) < 7 || l8.rocks > 11) { l8.rockT = 6; return; }
  l8.rockT = 45 + Math.random() * 45;
  l8DropRock();
}
function l8DropRock() {
  const w = level8, c = w.cave, x = cam.x, y = cam.y, box = [];
  for (const [ox, oy, s, h] of [[0, 0, .11, 0], [.09, .06, .07, .12], [-.08, -.05, .06, .16], [.03, -.09, .05, .05]]) {
    const b = { x0: x + ox - s, x1: x + ox + s, y0: y + oy - s, y1: y + oy + s, z0: 0, z1: 0, sz: s * 1.7, tex: l8RockTex.near, hidden: true, L: .1 };
    box.push([b, h]); w.boxes.push(b);
  }
  l8.rock = { x, y, t: 0, z: caveAt(c, c.hc, x, y) - .1, v: 0, g: l8Ground(x, y), box };
  l8.rocks++;
  l8Creak(.35);
  toast(l8.rocks === 1 ? '頭の上で、岩が軋んだ。……ここから離れろ！' : '……また、岩が軋んでいる。', 2.2);
}

// ---------- コンクリートの通路の先：Level 9 へ ----------
function l8ToSuburb() {
  state = 'transition'; setPrompt('');
  toast('足音の響きが変わった。夜の空気と、遠くの街灯。', 3);
  fadeTo(1, 1.8);
  for (let k = 0; k < 4; k++) setTimeout(() => stairStep(k), k * 420);
  setTimeout(() => { if (scene === 'level8') { moveMul = 1; fxFilter = ''; enterLevel9('con'); } }, 2400);
}

// ---------- 未作成の階層へ ----------
function l8NotYet(name, text, back, end, color = '#000') {
  state = 'transition'; setPrompt('');
  fadeTo(1, 1.2, color);
  setTimeout(() => {
    if (scene !== 'level8') return;
    unlockMouse();
    showMsg(`<div>${name}</div><div class="jp">${text}</div><div class="k">PRESS ENTER</div>`, () => {
      // 通路の入口のほうへ少し戻す
      placePlayer({ x: end.x - end.dx * 3.6, y: end.y - end.dy * 3.6, a: Math.atan2(-end.dy, -end.dx) });
      l8.px = cam.x; l8.py = cam.y;
      state = 'game'; fadeTo(0, 1.4); toast(back, 4.5);
    });
  }, 1300);
}
function l8Dead(text) {
  if (l8.dead) return;
  l8.dead = true;
  state = 'transition'; setPrompt('');
  noiseHit(.8, 'lowpass', 160, 1, .7, .01); doGlitch(1);
  const h0 = cam.h; let t = 0;
  animFn = dt => { t += dt; cam.h = Math.max(l8Ground(cam.x, cam.y) + .1, LIQ_LEVEL + .05, h0 - t * .35); };
  fadeTo(1, 1.6);
  setTimeout(() => {
    animFn = null; moveMul = 1; fxFilter = '';
    unlockMouse();
    showMsg(`<div>SIGNAL LOST</div><div class="jp">${text}</div><div class="k">PRESS ENTER</div>`, () => MP.active ? enterLevel8('rewind') : backToTitle());
  }, 2200);
}

// ---------- 調べられるもの ----------
const l8Bag = () => scene === 'level8' && l8 ? level8.bags.find(b => l8Dist(b) < .85) : null;
FLOOR_USE.push({
  label: () => { const b = l8Bag(); return b ? b.open ? '[E] メモを読み返す' : '[E] 落ちている鞄を調べる' : ''; },
  use: () => {
    const b = l8Bag(), note = L8_NOTES[(b.note * 3 + level8.seed) % L8_NOTES.length | 0];
    rustle();
    if (!b.open) { b.open = true; addBattery(.6); toast(`鞄の中に、電池が残っていた。ライトに入れた。\nメモもある。${note}`, 8); } else toast(note, 6);
  },
});
FLOOR_USE.push({
  label: () => scene === 'level8' && l8Dist(level8.almond) < 3 ? '[E] 滴るアーモンドウォーターを飲む' : '',
  use: () => { gulp(); l8.hp = Math.min(1, l8.hp + .5); l8.cold = 0; toast(l8.hp > .95 ? '鍾乳石から滴る水を、手のひらに受けて飲んだ。甘い。体の痛みが引いていく。' : '甘い水が、体に染みわたる。……少し、楽になった。', 4); },
});
FLOOR_USE.push({
  label: () => scene === 'level8' && l8Liquid(cam.x, cam.y) === 1 && l8Dist(level8.water) < 1.9 ? '[E] 息を止めて、水の底へ潜る' : '',
  use: () => {
    state = 'transition'; setPrompt('');
    noiseHit(1.2, 'lowpass', 500, 1, .5, .02);
    toast('冷たい水の底に、横穴が続いている。……奥が、青緑に光っている。', 4);
    let t = 0; const h0 = cam.h;
    animFn = dt => { t += dt; cam.h = Math.max(LIQ_LEVEL + .02, h0 - t * .3); };
    fadeTo(1, 1.8);
    for (let k = 1; k < 4; k++) setTimeout(l7Stroke, k * 800);
    setTimeout(() => { animFn = null; fxFilter = ''; moveMul = 1; enterLevel7('dive'); }, 3600);
  },
});
// Level 7 の洞窟：水面より高い所にある、乾いた横穴
CELL_USE[T_L7DRY] = {
  label: () => '[E] 水の無い横穴に這い上がる',
  use: () => {
    state = 'transition'; setPrompt('');
    l7Stroke(); setTimeout(rustle, 500); setTimeout(rustle, 1100);
    fadeTo(1, 1.4);
    setTimeout(() => { moveMul = 1; enterLevel8('cave'); }, 1900);
  },
};
