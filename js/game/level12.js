// ---------- Level 12（Matrix） ----------
// ・危険度 0/5。Level 11 から入り、外の時間で約 1 時間たつと Level 13 へ移る。それ以外のことは、誰も覚えていない
// ・中は、机と椅子がひとつずつ置かれた白い部屋。扉は無い。見ていないあいだに、少しずつ変わっていく
//   椅子が動く → 部屋が長くなる → 同じ机と椅子がもう一組 → どこまでも並ぶ（行列）→ 白く飛んで終わる
// ・時計は狂う。画面の文字は、時間がたつほど欠けていく。机に付けた印も消える
// ・中の情報は外へ持ち出せないので、記録（REWIND）に残さない。出るとテープの時間は入る前に戻り、時計だけが 1 時間進んでいる
// ・入口：Level 11 の内側の街で、壁へ外れ落ちる ／ 出口：約 1 時間後に Level 13（未作成。今は Level 11 へ戻る）
let level12 = null, l12 = null;
const L12_LEN = 165;                                         // ここにいる長さ（秒。外では約 1 時間）
const L12_CHAIR = { x: -.02, y: .46, a: -Math.PI / 2 };

function buildLevel12(seed) {
  const O = WT.C, w = { name: 'level12', white: true, open: true, MW: O * 2, MH: O * 2, map: new Uint8Array(0), nmask: new Uint8Array(1), LR: 1, fogK: .004, eye: .6, fog: [233, 233, 231], sprites: [], boxes: null, tex: {}, floor: new Uint8Array(0), floorVar: new Uint8Array(0),
    seed, sampleFn: () => .8, spawn: { x: O - 1.66, y: O + .1, a: 0 }, room: { x0: O - 1.95, x1: O + 1.38, y0: O - 1.3, y1: O + 1.3 }, seenW: [0, 0, 0, 0], sets: 0, marks: null, shadow: new Float32Array(WT.SN * WT.SN) };
  w.has = (i, j) => w.sets === 2 || (i === 0 && j === 0) || (w.sets === 1 && i === -1 && j === 0);
  w.srcT = [wtTable(true), wtTable(false)]; w.srcC = [wtChair(true), wtChair(false)];
  w.table = w.srcT.map(m => wtPlace(m, { x: 0, y: 0, a: .3 }, true));
  w.blockFn = (x, y, r) => {
    const R = w.room; if (x < R.x0 + r || x > R.x1 - r || y < R.y0 + r || y > R.y1 - r) return true;
    const i = Math.round((x - O) / WT.P), j = Math.round((y - O) / WT.P); if (!w.has(i, j)) return false;
    const u = x - O - i * WT.P, v = y - O - j * WT.P; return Math.hypot(u, v) < .2 + r * .8 || Math.hypot(u - w.ch.x, v - w.ch.y) < .07 + r * .8;
  };
  l12Chair(w, L12_CHAIR);
  return w;
}
function l12Chair(w, o) { w.ch = o; w.chair = w.srcC.map(m => wtPlace(m, o, false)); wtShadow([w.table[1], w.chair[1]], w.shadow); l12Uses(w); }
// 調べられる物：机と椅子（絵は描かないので hidden）
function l12Uses(w) {
  const O = WT.C, R = w.room; w.sprites = w.sprites.filter(s => !s.l12);
  for (let i = Math.ceil((R.x0 - O) / WT.P); i <= (R.x1 - O) / WT.P; i++) for (let j = Math.ceil((R.y0 - O) / WT.P); j <= (R.y1 - O) / WT.P; j++) if (w.has(i, j)) {
    const x = O + i * WT.P, y = O + j * WT.P;
    w.sprites.push({ l12: true, hidden: true, x, y, i, j, use: 'l12table' }, { l12: true, hidden: true, x: x + w.ch.x, y: y + w.ch.y, i, j, use: 'l12chair' });
  }
}

function enterLevel12(how) {
  const a = cam.a, back = scene === 'level11' && level11 ? { seed: level11.seed, x: cam.x, y: cam.y, a: a + Math.PI } : null;
  level12 = buildLevel12(levelSeed()); level12.seed = lastSeed;
  world = level12; scene = 'level12';
  animFn = null; fxFilter = ''; lightLevel = 1;
  setLevelName('LEVEL 12'); moveMul = .62;
  l12 = { t: 0, msg: {}, back, clock, tape: counter, rate: 1, rateT: 7, stage: 0, chairT: 16, sat: 0, name: 'LEVEL 12', nameT: 14, busy: false };
  placePlayer(level12.spawn); cam.pitch = -H * .1;           // 机と椅子が、ちょうど収まる向き
  l12Audio();
  if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .2);
  state = 'transition'; fadeTo(0, 2.6, '#fff');
  setTimeout(() => { if (scene === 'level12' && state === 'transition' && !l12.busy) state = 'game'; }, 1100);
}

// ---------- 文字が欠けていく ----------
function l12Text(s, k = 1) { const p = Math.max(0, (l12.t - 45) / 210) * k, slot = Math.floor(l12.t / 3); return [...s].map((c, i) => c !== '\n' && c !== ' ' && !(k < 1 && i < 4) && l9Hash(slot, i, s.length, 3) < p ? '■' : c).join(''); }
function l12Say(id, s, sec = 5) { if (l12.msg[id]) return false; l12.msg[id] = true; toast(l12Text(s), sec); return true; }

// ---------- 音：耳鳴りと、ごく低い唸り ----------
let l12Snd = null;
function l12Audio() {
  if (!actx || l12Snd) return;
  const osc = f => { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = f; g.gain.value = 0; o.connect(g); g.connect(bus); o.start(); return { o, g }; };
  l12Snd = { ring: osc(5200), low: osc(58) };
}
function l12Quiet() { if (l12Snd) for (const k in l12Snd) l12Snd[k].g.gain.setTargetAtTime(0, actx.currentTime, .2); }
function l12Step() { noiseHit(.05, 'bandpass', 1700 + Math.random() * 300, 1.4, .13); noiseHit(.08, 'lowpass', 210, 1, .2); setTimeout(() => noiseHit(.16, 'bandpass', 1500, 1.2, .035), 60); }

// ほかの階層・タイトルへ移ったとき（osd.js の setLevelName から）：狂った時計を直し、テープは入る前まで戻す
function l12Leave() { l12Quiet(); if (l12) { clock = l12.clock + (l12.done ? 3600 + Math.random() * 240 - 120 : l12.t); counter = l12.tape; l12 = null; } }

// ---------- 毎フレーム ----------
const l12Hid = (x, y, m = 1) => { const dx = x - cam.x, dy = y - cam.y, d = Math.hypot(dx, dy); return d > .3 && (dx * Math.cos(cam.a) + dy * Math.sin(cam.a)) / d < Math.cos(m); };   // 画面の外にあるか
function l12Clock(dt) {
  if ((l12.rateT -= dt) < 0) { l12.rateT = .6 + Math.random() * 3; l12.rate = pick([0, 0, 1, -1, -30, 45, -700, 900, 4000, -5200]); if (Math.random() < .25) clock = Math.random() * 86400; }
  if (l12.t > 7) { clock += dt * (l12.rate - 1); counter += dt * (l12.rate * .6 - 1); }
  clock = ((clock % 86400) + 86400) % 86400; if (counter < 0) counter += 35999;
}
function updateLevel12(dt) {
  if (!l12) return;
  const w = level12, R = w.room, O = WT.C, now = performance.now() / 1000, un = i => now - w.seenW[i] > .25;
  if (!l12.busy) l12Clock(dt);
  const end = Math.max(0, (l12.t - L12_LEN + 30) / 30);
  if (l12Snd) { const n = actx.currentTime; l12Snd.ring.g.gain.setTargetAtTime(.0022 + .012 * end * end, n, .4); l12Snd.low.g.gain.setTargetAtTime(.05 + .1 * end, n, .5); }
  w.fogK = (w.sets === 2 ? .075 : .004) + .55 * end * end;
  if (state !== 'game') return;
  l12.t += dt;
  const t = l12.t;
  if (t > 3.5) l12Say('in', '白い部屋だ。机と椅子が、ひとつずつ。……扉も、窓も、灯りも見当たらない。', 6);
  if (t > 11) l12Say('clock', '……カメラの時計が、おかしい。', 4);
  // 右下の階層名も、1 文字ずつ失われる
  if (t > l12.nameT) { l12.nameT = t + 9; const s = [...l12.name], c = s.map((v, i) => v !== '■' && v !== ' ' ? i : -1).filter(i => i >= 0); if (c.length) { s[pick(c)] = '■'; l12.name = s.join(''); $('levelName').textContent = l12.name; } }
  // ---- 見ていないあいだに変わる ----
  const cxs = O + w.ch.x, cys = O + w.ch.y, near = Math.hypot(cam.x - O, cam.y - O) < 2.2;
  if (t > l12.chairT && w.sets < 2 && near && l12Hid(cxs, cys)) {
    for (let k = 0; k < 20; k++) { const a = Math.random() * 6.283, r = .45 + Math.random() * .12, x = Math.cos(a) * r, y = Math.sin(a) * r; if (Math.hypot(O + x - cam.x, O + y - cam.y) < .5 || !l12Hid(O + x, O + y) || Math.hypot(x - w.ch.x, y - w.ch.y) < .25) continue; l12Chair(w, { x, y, a: a + Math.PI + (Math.random() - .5) * 1.4 }); l12.chairT = t + 14; l12.moved = true; break; }
  } else if (l12.moved && !l12Hid(cxs, cys, .6)) { l12.moved = false; l12Say('chair', '椅子の場所が、さっきとちがう。……動いた音は、しなかった。', 5); }
  if (w.marks && l12Hid(O + w.marks.i * WT.P, O + w.marks.j * WT.P, 1.1)) { w.marks = null; l12.wiped = true; }
  if (l12.stage === 0 && t > 34 && un(0)) { l12.stage = 1; R.x0 -= WT.P; l12Uses(w); }
  if (l12.stage === 1 && !un(0)) { l12.stage = 2; l12.stT = t; l12Say('long', '部屋が、長くなっている。……壁は、さっきまですぐ後ろにあったはずだ。', 5.5); }
  if (l12.stage === 2 && t > Math.max(58, l12.stT + 9) && un(0) && l12Hid(O - WT.P, O) && Math.hypot(cam.x - O + WT.P, cam.y - O) > .9) { l12.stage = 3; w.sets = 1; l12Uses(w); }
  if (l12.stage === 3 && !l12Hid(O - WT.P, O, .6)) { l12.stage = 4; l12.stT = t; l12Say('two', '同じ机と、同じ椅子が、もう一組ある。影の形まで、まったく同じだ。', 5.5); }
  // 壁を 1 枚ずつ、見ていないうちに遠ざける
  if (l12.stage === 4 && t > Math.max(84, l12.stT + 10)) {
    const far = [['x0', -11], ['x1', 11], ['y0', -11], ['y1', 11]]; let n = 0;
    far.forEach(([k, q], i) => { const v = O + (q + .5 * Math.sign(q)) * WT.P * .999; if (Math.abs(R[k] - O) < 20) { if (un(i)) { R[k] = v; w.sets = 2; l12.grid = true; } else n++; } });
    if (l12.grid) { l12.grid = false; l12Uses(w); }
    if (!n) l12.stage = 5;
  }
  if (w.sets === 2 && t > 92) l12Say('grid', '壁が、無い。……どこまでも、同じ机と椅子が並んでいる。', 6);
  if (t > L12_LEN - 34) l12Say('who', '……ここへ来る前、どこにいたのだったか。', 5);
  if (t > L12_LEN - 14) l12Say('white', '白く、かすんでいく。', 4.5);
  if (t > L12_LEN) return l12End();
  setPrompt(l12Text(useLabel(), .5));                         // 操作の案内は、読める程度に
}

// ---------- 触れるもの ----------
SPRITE_LABEL.l12table = '[E] 机に、ペンで印を付ける';
SPRITE_USE.l12table = s => {
  const w = level12, old = w.marks && w.marks.i === s.i && w.marks.j === s.j ? w.marks.n : 0, n = Math.min(5, old + 1); if (old === 5) return toast(l12Text('もう、五本。数えていれば、忘れずにいられるだろうか。'), 4);
  // 立っている側から見て、縦の線を並べる（5 本目は斜め）
  const a = Math.atan2(s.y - cam.y, s.x - cam.x), base = old ? w.marks.a : a, m = wtMesh();
  for (let k = 0; k < n; k++) {
    const L = k === 4 ? [[-.05, .055], [.13, -.05]] : [[k * .028, -.05], [k * .028 + .004, .05]], [p, q] = L.map(([u, v]) => [Math.cos(base) * (v - .3) - Math.sin(base) * (u - .04), Math.sin(base) * (v - .3) + Math.cos(base) * (u - .04)]), l = Math.hypot(q[0] - p[0], q[1] - p[1]), ex = -(q[1] - p[1]) / l * .0045, ey = (q[0] - p[0]) / l * .0045;
    wtPart(m, () => wtGrid(m, 1, 1, (u, v) => [p[0] + (q[0] - p[0]) * v + ex * (u * 2 - 1), p[1] + (q[1] - p[1]) * v + ey * (u * 2 - 1), .7575], [26, 28, 40]));
  }
  w.marks = { i: s.i, j: s.j, n, a: base, m: wtPlace(m, { x: 0, y: 0, a: 0 }, true) };
  noiseHit(.16, 'bandpass', 3200, 3, .07, .02);
  if (l12.wiped) { l12.wiped = false; toast(l12Text('さっき付けた印が、消えている。机は、真っ白なままだ。……もう一度、線を引いた。'), 5.5); }
  else if (n === 1) toast(l12Text('白い天板に、線を一本引いた。……ここにいた、という印。'), 4.5);
};
SPRITE_LABEL.l12chair = '[E] 椅子に座る';
SPRITE_USE.l12chair = () => {
  const w = level12, s = usableNear(), from = { x: cam.x, y: cam.y, a: cam.a, h: cam.h }, O = WT.C, x = O + s.i * WT.P + w.ch.x, y = O + s.j * WT.P + w.ch.y;
  let da = w.ch.a - cam.a; da = Math.atan2(Math.sin(da), Math.cos(da));
  state = 'transition'; setPrompt(''); rustle(); setTimeout(() => noiseHit(.1, 'bandpass', 900, 5, .1, .005), 700);
  let t = 0; animFn = dt => { t += dt; const q = t < 6 ? Math.min(1, t / 1.3) : Math.max(0, 1 - (t - 6) / 1.2), k = q * q * (3 - 2 * q); cam.x = from.x + (x - from.x) * k; cam.y = from.y + (y - from.y) * k; cam.h = from.h - .15 * k; if (t < 1.4) cam.a = from.a + da * k; if (t > 7.3) { animFn = null; cam.x = from.x; cam.y = from.y; cam.h = from.h; if (scene === 'level12' && state === 'transition' && !l12.busy) state = 'game'; } };
  setTimeout(() => { if (scene !== 'level12' || l12.busy) return; l12.t = Math.min(l12.t + 20, Math.max(l12.t, L12_LEN - 16)); toast(l12Text(['椅子に座った。硬くも、柔らかくもない。……どのくらい、こうしていたのだろう。', '座って、壁を見ていた。長い時間だった気も、一瞬だった気もする。', '……さっきも、ここに座っていた気がする。'][Math.min(2, l12.sat++)]), 5); }, 2600);
};
FLOOR_USE.push({
  label: () => { if (scene !== 'level12') return ''; const R = level12.room, x = cam.x + Math.cos(cam.a) * .45, y = cam.y + Math.sin(cam.a) * .45; return x < R.x0 || x > R.x1 || y < R.y0 || y > R.y1 ? '[E] 壁に触れる' : ''; },
  use: () => { noiseHit(.12, 'lowpass', 420, 1, .16, .02); toast(l12Text(pick(['冷たくも、温かくもない。……継ぎ目も、扉の跡も無い。', '叩いてみた。音が、吸い込まれるように消えた。', '壁から手を離すと、何に触れていたのか、もう思い出せなかった。'])), 4.5); },
});

// ---------- 約 1 時間後：Level 13 へ ----------
function l12End() {
  if (l12.busy) return;
  l12.busy = true; l12.done = true; state = 'transition'; setPrompt('');
  const pain = l12.pain !== undefined ? l12.pain : Math.random() < .08, sec = pain ? 1.9 : 2.2;   // ごくまれに、直前の途方もない苦痛だけが記憶に残る
  if (pain) {
    let t = 0; const a = cam.a, p = cam.pitch; staticBurst(1.8, .22); blip(3900, 1.8, 'sawtooth', .025); doGlitch(1.8);
    animFn = dt => { t += dt; cam.a = a + (Math.random() - .5) * .12 * t; cam.pitch = p + (Math.random() - .5) * 60 * t; fxFilter = `contrast(${1 + t}) saturate(0)`; };
    fadeTo(1, .5 + sec - .5, '#fff');
  } else fadeTo(1, sec, '#fff');
  setTimeout(() => {
    if (scene !== 'level12') return;
    animFn = null; fxFilter = ''; l12Quiet(); unlockMouse(); $('toast').classList.remove('show');
    showMsg(`<div>LEVEL 13</div><div class="jp">気がつくと、同じ扉の並ぶ廊下に立っていた。……ビルの壁に沈んでから、1 時間ほど過ぎている。<br>${pain ? 'そのあいだのことは、何も覚えていない。ただ、途方もなく痛かったことだけが、体に残っている。' : 'そのあいだのことは、何も覚えていない。テープのこの部分にも、何も映っていなかった。'}<br>この先（Level 13）は……まだ作られていません。</div><div class="k">PRESS ENTER</div>`, () => {
      if (scene !== 'level12') return;
      const b = l12.back; if (b) forcedSeed = b.seed;
      enterLevel11('lost');
      if (b) { placePlayer(b); level11.ccx = null; l11Stream(level11, 121, 6); l11Gather(level11); l11.px = cam.x; l11.py = cam.y; }
    });
  }, sec * 1000 + 500);
}
