// ---------- Level 5η（遠い昔の思い出） ----------
// ・植物の生い茂る森と、点在する人工物。昼も木に遮られて薄暗い。気温はいつも 28〜30℃ で、ときどき水を飲む必要がある（倒れはしない。足が重くなるだけ）
// ・人工物は、どれも壊せない。見ていると、なぜか懐かしい
// ・定住する人たちは親切で、水や手当を分けてくれる。1 つだけの神社で二礼二拍一礼をすると、心が落ち着く
// ・夜だけ、全身黒ずくめの人が、ひとり、遠くに立つ。動かない。灯りや人のそばには出ない。すぐ近くまで寄ったときだけ、連れていかれる（l5nDead）
// ・入口：Level 4η の二礼二拍一礼 ／ Level 8η の苔むした石のドア ／ Level 3η（未作成）
// ・出口：js/world/level5nmap.js の L5N_EXITS（行き先の階層がまだ無いものは出ない。作ると現れる）
let level5n = null, l5n = null;
const L5N_T = { day: 260, dusk: 26, night: 170, dawn: 26 }, L5N_CY = 482;

function enterLevel5n(how) {
  const seed = levelSeed(), w = buildLevel5n(seed); w.seed = seed; level5n = w; world = w; scene = 'level5n'; animFn = null; fxFilter = ''; moveMul = 1;
  const L = l5n = { how, t: 0, clock: how === 'devnight' ? L5N_T.day + L5N_T.dusk + 1 : 20, msg: {}, walk: 0, busy: false, amb: 1, bird: 6, homeT: 45, water: 1, off: 0, dn: 0, talk: {}, gave: {}, sin: 0, calm: 0, rev: false, sit: null, man: { cd: 22, t: 0 }, step: -1, bow: 0, prayed: 0 };
  w.blockFn = l5nBlock; setLevelName('LEVEL 5η'); saveProgress('level5n'); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; l5nSort(w); l5nTime(0, true); if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .5);
  state = 'transition'; doGlitch(.25); fadeTo(0, 2.4); setTimeout(() => { if (scene === 'level5n' && l5n === L && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  const m = { l4n: '顔を上げると、森の中に立っていた。……手を打った音が、まだ耳に残っている。', l8n: '石のドアの先は、暗い森だった。湿った土と、草の匂い。……振り返ると、ドアはもう無い。', rewind: '……テープはここから続いている。暗い森の、トンネルの前だ。', devnight: '夜の森。……遠くの灯りだけが、道を教えてくれる。' };
  setTimeout(() => { if (scene === 'level5n' && l5n === L) toast(m[how] || '木漏れ日の、落ち葉の道。石のトンネルの向こうに、もう一つ、同じトンネルが見える。', 5.5); }, 1700);
}
const l5nSay = (id, s, sec = 5) => { if (l5n.msg[id]) return false; l5n.msg[id] = true; toast(s, sec); return true; };
const l5nH = (x, y) => Math.max(0, vlH(level5n.vale, x, y)), l5nDist = (x, y) => { const w = level5n, N = L5N.N, q = w.MW * N; return w.dist[Math.min(q - 1, Math.max(0, y * N | 0)) * q + Math.min(q - 1, Math.max(0, x * N | 0))]; };
// 立てる所：急な土手は登れない。木の幹にはぶつかる
function l5nBlock(x, y) {
  const w = level5n, h = l5nH(x, y); if (x < 2 || y < 2 || x > w.MW - 2 || y > w.MH - 2) return true;
  const dx = x - cam.x, dy = y - cam.y, d = Math.hypot(dx, dy); if (d > 1e-5) { const q = .3, a = l5nH(x + dx / d * q, y + dy / d * q); if (a - l5nH(cam.x, cam.y) > .3 && a - h > .16) return true; } if (h - l5nH(cam.x, cam.y) > .34) return true;
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const b = w.buck.get(((y | 0) + j) * w.MW + (x | 0) + i); if (b) for (const [a, c, r] of b) { const e = Math.hypot(x - a, y - c); if (e < r + .17 && e < Math.hypot(cam.x - a, cam.y - c)) return true; } } return false;
}
function l5nStep() {
  const w = level5n, f = w.floorVar[(cam.y | 0) * w.MW + (cam.x | 0)], off = l5nDist(cam.x, cam.y) > 0;
  if (off) { noiseHit(.2, 'highpass', 2100 + Math.random() * 1300, .8, .1, .015); noiseHit(.12, 'lowpass', 220, 1, .2); } else if (f === 2) { noiseHit(.06, 'bandpass', 1200 + Math.random() * 300, 1.6, .14); noiseHit(.1, 'lowpass', 200, 1, .22); } else { noiseHit(.13, 'bandpass', 1900 + Math.random() * 900, .9, .1, .008); noiseHit(.12, 'lowpass', 230, 1, .22); if (Math.random() < .5) noiseHit(.14, 'highpass', 2800, .8, .05, .02); }
}

// ================= 昼と夜 =================
const l5nNight = c => { const { day, dusk, night, dawn } = L5N_T, s = (a, b) => l20Sm(a, b, c); return s(day, day + dusk) * (1 - s(day + dusk + night, L5N_CY)); };
function l5nTime(dt, now) {
  const L = l5n, w = level5n; L.clock = MP.active ? (Date.now() / 1000) % L5N_CY : (L.clock + dt) % L5N_CY; const n = L.night = l5nNight(L.clock); lightLevel = 1 - .6 * n;
  w.fog[0] = 15 + 33 * n; w.fog[1] = 23 + 41 * n; w.fog[2] = 13 + 75 * n;   // 夜は、青い靄を背に黒い影が浮く
  const step = Math.round(n * 12); if (now || step !== L.step) { L.step = step; l5nLight(w, step / 12); }
}
const l5nSafe = () => level5n.lampAt(cam.x, cam.y) > .05 || level5n.people.some(p => Math.hypot(p.x - cam.x, p.y - cam.y) < 5);

// ================= 毎フレーム =================
function updateLevel5n(dt) {
  const L = l5n, w = level5n; if (!L || !w) return; L.t += dt; l5nTime(dt);
  if (L.bow > 0) { L.bow = Math.max(0, L.bow - dt); cam.pitch = -Math.sin((1 - L.bow / 1.5) * Math.PI) * 96; }                 // おじぎ
  if (state !== 'game') return; const x = cam.x, y = cam.y, moved = Math.hypot(x - L.px, y - L.py); L.walk += moved;
  if (Math.hypot(x - w.sx, y - w.sy) > 2) l5nSort(w); if (L.sit && Math.hypot(x - L.sit.x, y - L.sit.y) > .05) L.sit = null;
  cam.h += (w.eye + l5nH(x, y) - (L.sit ? .15 : 0) - cam.h) * (1 - Math.exp(-dt * 8));
  // ---- 暑さと水。約 9 分で喉がからからになる ----
  L.calm = Math.max(0, L.calm - dt); L.water = Math.max(0, L.water - dt / (L.calm > 0 ? 900 : 540)); moveMul = L.water <= 0 ? .72 : 1; if (L.water < .4) l5nSay('dry1', '暑い。二十八度……いや、三十度はある。喉が渇いてきた。', 5); if (L.water < .12) l5nSay('dry2', '喉が、からからだ。水場か、誰かのいる所を探そう。鞄に水があれば、飲んでおきたい。', 5.5); if (L.water <= 0) l5nSay('dry3', '頭がぼんやりして、足が重い。……水が要る。', 5);
  // ---- 歩いた所で気づくこと ----
  if (L.walk > 26) l5nSay('heat', '蒸し暑い。木がびっしりと茂って、昼なのに、夕方のように暗い。'); if (L.walk > 60) l5nSay('nat', '初めて来た場所のはずだ。……なのに、この道の先に何があるか、知っている気がする。', 5.5); const J = w.places[2]; if (Math.abs(x - J.x) < 3 && y < w.toriiY[0] + 6) l5nSay('shr', '森の中に、鳥居が立っている。そこだけ、掃き清められたように静かだ。', 5.5);
  if (L.walk > 40 && (L.homeT -= dt) < 0) { L.homeT = 95 + Math.random() * 60; if (L.calm <= 0) l5nHome(); }
  // ---- 道を外れて、長く歩く → 迷子 ----
  const off = l5nDist(x, y); if (off > 2 && l20Has(L5N_EXITS.lost.to)) L.off += moved; else L.off = Math.max(0, L.off - moved * 4); if (off <= .1) L.last = { x, y, a: cam.a };
  if (L.off > 45) l5nSay('lost1', '道が、見えなくなった。どちらを向いても、同じ木が立っている。'); if (L.off > 95) l5nSay('lost2', '……さっきの木だ。いや、似ているだけかもしれない。もう、戻る向きが分からない。', 5.5); if (L.off > 140) { const b = L.last || w.spawn; L.off = 0; delete L.msg.lost1; delete L.msg.lost2; return l5nOut('lost', { back: { x: b.x, y: b.y, a: b.a } }); }
  // ---- まわりより鬱蒼とした場所 ----
  const D = w.dn, q = Math.hypot(x - D.x, y - D.y); if (q < 9) l5nSay('dense', 'ここから先は、まわりよりも、ずっと木が濃い。光が、ほとんど届いていない。', 5); if (q < 7) { L.dn += moved; if (L.dn > 5) l5nSay('dense2', '枝が、体を押し返してくる。……それでも、進むことはできる。', 4.5); if (L.dn > 10) { L.dn = 0; delete L.msg.dense2; const dx = [1, 0, -1, 0][D.dir], dy = [0, 1, 0, -1][D.dir]; return l5nOut('dense', { back: { x: D.x - dx * 8.6, y: D.y - dy * 8.6, a: Math.atan2(-dy, -dx) } }, 2.2); } } else L.dn = Math.max(0, L.dn - moved);
  // ---- 逆手の参拝のあと、鳥居をくぐる ----
  if (L.rev && L.night < .4) { L.rev = false; toast('空が白んできた。……さっきの、妙な気配が消えた。', 4.5); } if (L.rev && Math.abs(x - J.x) < 1.25) for (const ty of w.toriiY) if ((L.py - ty) * (y - ty) < 0) { L.rev = false; return l5nOut('gyaku', { back: { x: J.x, y: ty + 1.2, a: Math.PI / 2 } }); }
  L.px = cam.x; L.py = cam.y; l5nSound(dt); l5nMan5(dt);
  if (L.night > .5) { if (l5nSay('night', '日が落ちた。森が、いっぺんに深くなる。……灯りのある所か、人のいる所にいたほうがいい。', 6)) for (let k = 0; k < 5; k++) setTimeout(() => { if (scene === 'level5n') blip([523, 440, 392, 440, 349][k], 1.3, 'sine', .022); }, k * 620); } else if (L.msg.night && L.night < .3) { delete L.msg.night; toast('朝だ。葉のすき間に、光が戻ってきた。', 4); }
  if (scene === 'level5n' && l5n === L && !L.busy) setPrompt(useLabel());
}
// 望郷の思い。うるさくないように、たまに
const L5N_HOME = ['夕飯の匂いがした気がした。……どこの家のだろう。', '「もう帰っておいで」と、呼ばれた気がする。', '家までの近道を、急に思い出した。……もう、無い道だ。', 'ここで、誰かと遊ぶ約束をしていたような気がする。', '夏休みの、最後の日の匂いがする。', '名前は思い出せない。でも、顔は覚えている。', 'このまま歩いていけば、昔の家に着く。……そんな気が、少しだけした。', '帰りたい、と思った。……どこへ、とは、思いつかなかった。'];
function l5nHome() { const L = l5n; L.home = L.home || L5N_HOME.slice().sort(() => Math.random() - .5); const s = L.home.pop(); if (s) toast(s, 5); }
// 音：風と葉、昼の鳥、夜のふくろう、水場
function l5nSound(dt) {
  const L = l5n, on = f => () => { if (scene === 'level5n') f(); };
  if ((L.amb -= dt) < 0) { L.amb = 3.4 + Math.random() * 2.6; noiseHit(4.6, 'lowpass', 420, .6, .055, 1.8); noiseHit(3.4, 'highpass', 2400, .5, .016 + Math.random() * .014, 1.4); }
  const wp = level5n.places.find(p => p.water).water, d = Math.hypot(wp[0] - cam.x, wp[1] - cam.y); if (d < 12 && (L.wt = (L.wt || 0) - dt) < 0) { L.wt = 1.4; noiseHit(2, 'bandpass', 760 + Math.random() * 200, .8, .09 * (1 - d / 12) ** 1.4, .5); if (d < 5) l5nSay('water', '水の音だ。岩のあいだから、澄んだ水が湧き出している。', 4.5); }
  if ((L.bird -= dt) < 0) {
    L.bird = 13 + Math.random() * 20; if (L.night > .5) { [0, 520].forEach((t, i) => setTimeout(on(() => { blip(338 - i * 14, i ? .6 : .3, 'sine', .022); }), t)); }
    else if (Math.random() < .55) [[0, 470, .16], [230, 520, .12], [430, 500, .34], [900, 455, .34]].forEach(([t, h, l]) => setTimeout(on(() => blip(h, l, 'sine', .026)), t));                                     // 山鳩
    else for (let k = 0; k < 7; k++) setTimeout(on(() => blip(k < 1 ? 1500 : 2150 - k * 90 + (k & 1) * 260, k < 1 ? .55 : .1, 'sine', .011)), k < 1 ? 0 : 620 + k * 85);   // 細い声の小鳥
  }
}
// ---- 夜に立つ人：1 人だけ。動かない ----
function l5nClear(x, y) { const w = level5n, dx = x - cam.x, dy = y - cam.y, D = Math.hypot(dx, dy); for (const c of w.vale.cards) { if (c.h > 5 || c.z > 1.2 || c.z + c.h < .4) continue; const t = ((c.x - cam.x) * dx + (c.y - cam.y) * dy) / D; if (t > .4 && t < D && Math.abs((c.x - cam.x) * dy - (c.y - cam.y) * dx) / D < c.w * .45 + .2) return false; } const n = Math.ceil(Math.hypot(dx, dy) * 3), h0 = cam.h, h1 = l5nH(x, y) + .7; for (let k = 2; k < n; k++) { const t = k / n, X = cam.x + dx * t, Y = cam.y + dy * t; if (l5nH(X, Y) > h0 + (h1 - h0) * t) return false; const b = w.buck.get((Y | 0) * w.MW + (X | 0)); if (b && b.some(([a, c, r]) => Math.hypot(X - a, Y - c) < r + .12)) return false; for (const q of w.boxes) if (q.solid && q.z1 > .7 && X > q.x0 && X < q.x1 && Y > q.y0 && Y < q.y1) return false; } return true; }
function l5nMan5(dt) {
  const L = l5n, w = level5n, s = w.shade, M = L.man, safe = l5nSafe(); if (s.hidden) {
    if (L.night < .85 || safe || L.calm > 0) { M.cd = Math.max(M.cd, 9); return; } if ((M.cd -= dt) > 0) return; M.cd = 1.2;
    for (let k = 0; k < 70; k++) { const a = cam.a + (Math.random() - .5) * 1.3, r = 7.5 + Math.random() * 5.5, x = cam.x + Math.cos(a) * r, y = cam.y + Math.sin(a) * r; if (x < 4 || y < 4 || x > w.MW - 4 || y > w.MH - 4 || l5nDist(x, y) > -.25 || w.lampAt(x, y) > .02 || !l5nClear(x, y)) continue; Object.assign(s, { x, y, z: l5nH(x, y), hidden: false }); M.t = 0; M.n = (M.n || 0) + 1; noiseHit(1.4, 'lowpass', 150, 1, .2, .5); break; } return;
  }
  M.t += dt; const dx = s.x - cam.x, dy = s.y - cam.y, d = Math.hypot(dx, dy), see = (dx * Math.cos(cam.a) + dy * Math.sin(cam.a)) / d > .6;
  const go = m => { s.hidden = true; M.cd = 38 + Math.random() * 40; if (m) toast(m, 4); };
  if (see && M.t > .8) l5nSay('man', '……木のあいだに、人が立っている。頭から足まで、真っ黒だ。こちらを、見ている気がする。', 5.5);
  if (d < 6.5) { if ((M.beat = (M.beat || 0) - dt) < 0) { M.beat = Math.max(.35, d * .16); heartbeat(.3); } if (see) l5nSay('man2', '近づいてはいけない。……体のほうが、先にそう思った。', 4); }
  if (safe || L.night < .5) return go('明かりの中から振り返ると、もう、誰も立っていなかった。'); if (d < 1.5) { go(); return l5nDead('黒い人が、こちらへ手を伸ばした。<br>懐かしい声で、名前を呼ばれた。'); } if (d > 22 || M.t > 16 || !see && M.t > 5) { if (see) staticBurst(.2, .06); go(); }
}
function l5nDead(text) {
  const L = l5n; if (L.dead) return; L.dead = true; state = 'transition'; setPrompt(''); staticBurst(.8, .3); doGlitch(1); fadeTo(1, 1.4);
  setTimeout(() => { if (scene !== 'level5n' || l5n !== L) return; animFn = null; moveMul = 1; fxFilter = ''; unlockMouse(); showMsg(`<div>SIGNAL LOST</div><div class="jp">${text}</div><div class="k">PRESS ENTER</div>`, () => MP.active ? enterLevel5n('rewind') : backToTitle()); }, 2000);
}

// ================= 出口 =================
function l5nGo(name) { if (/^Level 20 η$/.test(name)) { enterLevel20n('l5n'); return true; } return l20Go(name, 'l5n'); }
// 作られていれば行き、無ければメッセージのあと、元の場所へ戻る
function l5nOut(id, s, sec = 1.6) {
  const L = l5n, E = L5N_EXITS[id]; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); level5n.shade.hidden = true; fadeTo(1, sec); toast(E.x, 4.5);
  setTimeout(() => {
    if (scene !== 'level5n' || l5n !== L) return; animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; if (l5nGo(E.to)) return;
    unlockMouse(); showMsg(`<div>${l20Name(E.to)}</div><div class="jp">${E.x}<br>この先（${E.to}）は……まだ作られていません。</div><div class="k">PRESS ENTER</div>`, () => { if (scene !== 'level5n' || l5n !== L) return; placePlayer(s.back); cam.h = level5n.eye + l5nH(cam.x, cam.y); L.px = cam.x; L.py = cam.y; l5nSort(level5n); L.busy = false; state = 'game'; fadeTo(0, 1.6); toast(pick(['……気がつくと、森の道に戻っていた。', '……同じ森の、同じ木の下に立っていた。', '……風の音で、我に返った。']), 4); });
  }, sec * 1000 + 900);
}
const l5nUse = (id, label, use) => { SPRITE_LABEL[id] = s => l5n.busy ? '' : typeof label === 'function' ? label(s) : label; SPRITE_USE[id] = s => { if (!l5n.busy) use(s, l5n); }; };
l5nUse('l5nx', s => '[E] ' + L5N_EXITS[s.ex].lb, s => { const k = s.ex; if (k === 'rust') { noiseHit(1.1, 'bandpass', 320, 7, .24, .1); setTimeout(() => thump(0), 800); } else if (k === 'church' || k === 'rest') noiseHit(.8, 'bandpass', 420, 5, .2, .1); else if (k === 'temple') noiseHit(.6, 'bandpass', 900, 2, .14, .08); else if (k === 'stairs') for (let i = 0; i < 5; i++) setTimeout(() => stairStep(i), i * 300); else if (k === 'mount') for (let i = 0; i < 5; i++) setTimeout(() => { if (scene === 'level5n') l5nStep(); }, i * 320); else if (k === 'hole') rustle(); l5nOut(k, s); });

// ================= 参拝 =================
async function l5nTalkWrap(fn) { const L = l5n; if (L.busy || state === 'talk') return; talkOpen(); L.busy = true; await fn(L); if (l5n !== L || scene !== 'level5n') return; if (TALK.on) { L.busy = false; talkClose(); } L.px = cam.x; L.py = cam.y; }
const l5nWait = ms => new Promise(r => setTimeout(r, ms)), l5nClap = () => { noiseHit(.05, 'bandpass', 1500, 1.4, .42, .002); noiseHit(.09, 'bandpass', 850, 1.2, .3, .002); setTimeout(() => { if (scene === 'level5n') noiseHit(.12, 'bandpass', 1200, 1.2, .05); }, 210); };
l5nUse('l5npray', '[E] 神社に参拝する', () => l5nTalkWrap(async L => {
  const seq = []; let rev = false, all = true; await say('', '賽銭箱の前に立った。……二礼、二拍手、一礼。');
  for (;;) {
    const nt = L.night > .6, done = seq.length, list = ['おじぎをする（礼）', '手を打つ（拍手）', ...(nt && l20Has(L5N_EXITS.gyaku.to) ? [rev ? '手を、ふつうの向きに戻す' : '手を、逆手にする'] : []), 'やめる'], k = await ask(list, '', done ? `${seq.map(q => q === 'b' ? '礼' : '拍').join('・')}${rev ? '　（逆手）' : ''}` : rev ? '手の甲と、甲を向かい合わせにした。' : 'どうする？'); if (l5n !== L || scene !== 'level5n' || !TALK.on) return;
    if (k === list.length - 1) return; if (nt && k === 2) { rev = !rev; continue; } if (!rev) all = false; seq.push(k ? 'c' : 'b'); if (k) l5nClap(); else { L.bow = 1.5; noiseHit(.4, 'lowpass', 300, 1, .06, .1); } await l5nWait(k ? 480 : 1500); if (l5n !== L || scene !== 'level5n' || !TALK.on) return;
    const o = 'bbccb'; if (seq[seq.length - 1] !== o[seq.length - 1]) { await say('', '……作法が、違う気がする。もう一度、最初から。'); return; }
    if (seq.length < 5) continue; L.prayed++; L.sin = 0;
    if (all) { L.rev = true; lightLevel *= .6; doGlitch(.5); noiseHit(2.4, 'lowpass', 110, 1, .3, .6); await say('', '最後の礼を終えると、森の音が、ぴたりと止んだ。'); await say('', '……鳥居のほうから、風が吹いてくる。行きには、無かった風だ。'); }
    else { L.calm = 150; L.homeT = 160; blip(660, 1.8, 'sine', .03); setTimeout(() => { if (scene === 'level5n') blip(990, 2.2, 'sine', .016); }, 240); await say('', L.prayed > 1 ? '頭を上げると、息が、すっと深くなった。' : '頭を上げると、ざわついていた胸の中が、静かになっていた。\n……少しのあいだ、何も怖くない。'); } return;
  }
}));
l5nUse('l5nkanban', '[E] 立て札を読む', () => toast('「二礼 二拍手 一礼」。賽銭箱の前で、おじぎを二回、手を二回打って、最後におじぎを一回。', 6));
l5nUse('l5nwash', '[E] 手水で手を清める', () => { noiseHit(.7, 'bandpass', 900, 1.6, .14, .06); toast('冷たい水で、手を洗った。……飲む水ではないようだ。', 3.5); });
l5nUse('l5nsacred', s => `[E] ${s.o}に手をのばす`, (s, L) => { L.sin++; const near = level5n.people.filter(p => /guard|priest/.test(p.role)).some(p => Math.hypot(p.x - cam.x, p.y - cam.y) < 9); toast(near ? ['「……お手を触れぬよう、お願いします」。静かな、でも、はっきりとした声がした。', '「おやめください。それは、皆の大切なものです」。参拝の人たちが、こちらを見ている。', '返事は無かった。……皆、目をそらしてしまった。きちんと参拝をすれば、許してもらえるだろうか。'][Math.min(2, L.sin - 1)] : `${s.o}に触れた。力をこめても、少しも動かない。……よくないことをした気がする。`, 5); });

// ================= 触れるもの =================
const l5nDrink = (L, v) => { L.water = Math.min(1, L.water + v); if (L.water > .5) for (const k of ['dry1', 'dry2', 'dry3']) delete L.msg[k]; gulp(); };
l5nUse('l5nwater', '[E] 湧き水を飲む', (s, L) => { l5nDrink(L, 1); if (!L.gave.spring) { L.gave.spring = true; l110s.bagW += 2; l110Save(); return toast(`冷たい。体の奥まで、しみていく。……空き瓶にも、二本詰めた。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 5); } toast('冷たくて、うまい。', 3); });
FLOOR_USE.push({ label: () => scene === 'level5n' && l5n && !l5n.busy && l5n.water < .5 && l110s.bagW > 0 ? `[E] 鞄の水を飲む（あと ${l110s.bagW}）` : '', use: () => { l110s.bagW--; l110Save(); l5nDrink(l5n, .7); toast(`アーモンドウォーターを飲んだ。体が、軽くなる。（水 ${l110s.bagW}）`, 3.5); } });
l5nUse('l5nvend', '[E] 自動販売機のボタンを押す', (s, L) => { blip(880, .08, 'square', .03); if (L.gave.vend) return toast('ボタンは光るが、もう何も出てこない。', 3); L.gave.vend = true; setTimeout(() => { if (scene !== 'level5n') return; thump(0); l110s.bagW++; l110Save(); toast(`瓶が一本、落ちてきた。子供のころに飲んだ、あの味の絵が描いてある。（水 ${l110s.bagW}）`, 4.5); }, 700); });
l5nUse('l5nphone', '[E] 受話器を取る', (s, L) => { L.tel = (L.tel || 0) + 1; blip(400, 1, 'sine', .03); toast(['呼び出し音が、鳴っている。……三回目で、誰かが出た。息づかいだけが聞こえて、切れた。', '指が、勝手に番号を回した。昔の、家の番号だった。', '「……はい、もしもし」。知っている声だ、と思った時には、もう切れていた。', 'ツー、ツー、と鳴り続けている。'][Math.min(3, L.tel - 1)], 5.5); });
l5nUse('l5ntv', '[E] テレビに触れる', (s, L) => { const t = level5n.places.find(p => p.tv).tv; L.tv = !L.tv; t.emit = L.tv ? .8 : 0; t.col = L.tv ? [170, 186, 178] : [30, 34, 32]; staticBurst(.4, .08); toast(L.tv ? '電源コードは、どこにもつながっていない。……それでも、砂嵐の画面が、ぼんやりと灯った。' : '画面が、ぷつりと消えた。', 4.5); });
l5nUse('l5ndagashi', '[E] 駄菓子の瓶をのぞく', (s, L) => { if (L.gave.dag) return toast('瓶の中身は、減っていない。……でも、ひとり一つまで、だった気がする。', 4); L.gave.dag = true; l110s.bagF++; l110Save(); rustle(); toast(`「ひとつ どうぞ」と、丸い字で書いてある。包みを一つ、もらった。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 5); });
l5nUse('l5nswing', s => l5n.swing ? '[E] ブランコを降りる' : '[E] ブランコに乗る', (s, L) => { if (L.swing) { L.swing = false; return; } L.swing = true; L.busy = false; const x0 = cam.x, y0 = cam.y, P = { x: s.x - .5, y: s.y - .3 }; let t = 0; state = 'transition'; setPrompt(''); cam.a = Math.PI / 2; animFn = dt => { if (scene !== 'level5n' || l5n !== L) { animFn = null; return; } t += dt; const k = Math.min(1, t / 3) * Math.min(1, Math.max(0, (11 - t) / 2)), q = Math.sin(t * 2.3) * .55 * k; cam.x = P.x; cam.y = P.y + Math.sin(q) * .8; cam.h = .42 + (1 - Math.cos(q)) * .8; if ((L.sq = (L.sq || 0) - dt) < 0) { L.sq = 1.36; blip(620 + Math.random() * 60, .16, 'sine', .014); noiseHit(.2, 'bandpass', 900, 8, .03); } if (t > 11) { animFn = null; L.swing = false; cam.x = x0; cam.y = y0; L.px = x0; L.py = y0; state = 'game'; toast('足が、地面につく。……昔は、つかなかったのに。', 4.5); } }; });
l5nUse('l5nbench', s => l5n.sit ? '[E] ぼんやりする' : s.eng ? '[E] 縁側に座る' : '[E] 腰を下ろす', (s, L) => { if (!L.sit) { L.sit = { x: cam.x, y: cam.y }; rustle(); return toast(s.eng ? '縁側に腰かけた。板が、日なたの匂いをしている。' : '腰を下ろした。葉のこすれる音が、上のほうから降ってくる。', 4); } toast(pick(['誰かが、隣に座っているような気がした。……誰もいない。', '木漏れ日が、手の上でゆれている。', 'もう少しだけ、ここにいよう。……そう言って、帰らなかった日があった。']), 4.5); });
l5nUse('l5nsleep', '[E] ござに横になる', (s, L) => l5nTalkWrap(async () => {
  if (L.night < .3) { await say('', 'ござに、少しだけ横になった。……葉の音を聞いているうちに、体が軽くなる。'); return; } const k = await ask(['朝まで眠る', 'やめる'], '', 'たき火の音がする。ここなら、安心して眠れそうだ。'); if (k) return; fadeTo(1, 1.4); await l5nWait(1900); if (l5n !== L || scene !== 'level5n') return; if (!MP.active) { L.clock = L5N_CY - 2; l5nTime(0, true); } L.water = Math.max(.35, L.water - .2); fadeTo(0, 2); await say('', MP.active ? '少し眠った。……まだ、夜は続いている。' : '目を開けると、葉のすき間が明るくなっていた。……夢の中で、誰かと手をつないでいた。');
}));
l5nUse('l5nway', '[E] 道しるべを読む', () => { const w = level5n, H = w.places[17], d = q => l5nDir(H, q); toast(`「神社　北へ」「集落　${d(w.places.find(p => p.k === 'village'))}へ」「水場　${d(w.places.find(p => p.k === 'spring'))}へ」。……来た道（トンネル）が、南だ。`, 7); });
const L5N_OBJ = { tunnel: ['石のトンネル。冷たい空気が溜まっている。……中で声を出すと、少し幼い声が返ってきた。', '壁の石は、どれだけ叩いても、欠けもしない。'], slide: ['すべり台だ。てっぺんは、こんなに低かっただろうか。', '錆びているのに、押しても、びくともしない。'], pig: ['ぶたの乗り物。背中の塗装が、座った形にはげている。', 'ゆらすと、バネがきしんだ。……乗れる大きさでは、もうない。'], sand: ['砂場に、赤いバケツが置いたままになっている。砂山には、トンネルが途中まで掘ってある。', '砂山は、固まったように崩れない。'], bus: ['動かないバス。行き先の幕は「回送」のままだ。', '窓の奥の座席に、小さな帽子が一つ、忘れられている。扉は、開かない。', 'バスの腹を押してみた。へこみもしない。'], post: ['丸い、赤いポスト。中で、紙のこすれる音がする。', '出さなかった手紙のことを、思い出した。'], desk: ['小さな机。天板に、名前が彫ってある。……読めそうで、読めない。', '机は、地面に根が生えたように動かない。'], board: ['「あした また あそぼう」。黒板の字は、こすっても消えない。'], gate: ['学校の門柱だけが、森の中に立っている。', '門の向こうにも、森があるだけだ。'], wind: ['風鈴が、澄んだ音を立てた。……風は、無かった。'], cross: ['踏切だ。線路は、どこにも無い。', '待っていれば、何かが通りすぎるような気がして、少し立ち止まった。'], lant: ['苔むした石灯籠。傾いているのに、押しても倒れない。', 'ここに灯りをともした人が、いたはずだ。'] };
l5nUse('l5nobj', s => ({ tunnel: '[E] 石の壁に触れる', wind: '[E] 風鈴を鳴らす', bus: '[E] バスをのぞく', post: '[E] ポストに触れる', sand: '[E] 砂場を見る', board: '[E] 黒板を読む' })[s.o] || '[E] 触れてみる', (s, L) => { const a = L5N_OBJ[s.o], k = L[s.o + 'N'] = (L[s.o + 'N'] || 0) + 1; if (s.o === 'wind') { blip(2100, 1.2, 'sine', .02); blip(2650, .8, 'sine', .012); } else noiseHit(.1, 'lowpass', 500, 1, .16); toast(a[Math.min(k, a.length) - 1], 5); });

// ================= 人 =================
function l5nWay(p) { let a = Math.atan2(p.y - cam.y, p.x - cam.x) - cam.a; a = Math.atan2(Math.sin(a), Math.cos(a)); return `${Math.abs(a) < .6 ? '今、向いているほう' : Math.abs(a) > 2.5 ? '真後ろのほう' : a > 0 ? '右手のほう' : '左手のほう'}に、${Math.max(2, Math.round(Math.hypot(p.x - cam.x, p.y - cam.y) * 2.5 / 10)) * 10} メートルくらい`; }
l5nUse('l5ntalk', '[E] 話しかける', (s, L) => {
  const n = s.role, c = L.talk[n] = (L.talk[n] || 0) + 1, w = level5n, X = w.exits, P = k => w.places.find(p => p.k === k), N = { guide: '集落の人', medic: '手当をする人', elder: '火のそばの人', granny: '縁側の人', waiter: '駅で待つ人', pilgrim: '参拝の人', pilgrim2: '参拝の人', guard: '神社を守る人', priest: '神社を守る人' }[n];
  l5nTalkWrap(async () => {
    if (/guard|priest/.test(n) && L.sin >= 3) return say('', '背を向けたまま、返事をしない。……まず、神社にきちんと参拝をしよう。');
    if (n === 'guide') { if (c === 1) await say(N, 'おや、新しい人だね。暑かったろう。\nここは、いい所だよ。……帰りたくなるのだけは、困るけれど。'); for (;;) { const k = await ask(['神社はどこ？', '水場はどこ？', 'ここから出たい', '夜のことを聞く', 'もう行く'], N, '何でも聞いて。'); if (k === 4) break; if (k === 0) await say(N, `神社なら、${l5nWay(P('shrine'))}。北の端だ。\n森にひとつだけの、大事な場所だよ。`); if (k === 1) await say(N, `湧き水は、${l5nWay(P('spring'))}。\nここは一年じゅう暑いから、こまめに飲むんだよ。`); if (k === 2) { const e = [['洞窟', X.cave], ['洞穴', X.hole], ['地下への階段', X.stairs], ['朽ちた駅舎', X.station]].sort((a, b) => Math.hypot(a[1].x - cam.x, a[1].y - cam.y) - Math.hypot(b[1].x - cam.x, b[1].y - cam.y))[0]; await say(N, `いちばん近いのは「${e[0]}」だね。${l5nWay(e[1])}。\n洞窟と洞穴と地下への階段は、どれも白い地下通路に出る。駅舎は、山の駅だ。`); const o = [['教会', X.church], ['寺', X.temple], ['錆びたドア', X.rust]].filter(q => q[1]).map(q => q[0]); await say(N, (o.length ? `ほかにも、${o.join('や、')}がある。\n` : '') + '……道を外れて歩き回るのは、よしなさい。同じ木ばかりで、迷うから。'); } if (k === 3) await say(N, '夜になると、黒ずくめの人が立っていることがある。\n近寄らなければ、何もしない。灯りのそばや、人のそばには出てこないよ。'); } return say(N, '気をつけて。いつでも、戻っておいで。'); }
    if (n === 'medic') { await say(N, c === 1 ? 'まあ、汗びっしょり。座って、座って。\n……はい、お水。遠慮しないで。' : 'また来てくれたのね。さあ、飲んで。'); l5nDrink(L, 1); if (!L.gave.medic) { L.gave.medic = true; l110s.bagW += 2; l110s.bagF++; l110Save(); return say(N, `擦り傷も、見ておいたわ。これ、持っていって。\n（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`); } return say(N, 'お水は、いくらでもあるからね。'); }
    if (n === 'elder') { const t = [['この森の物はな、どれも壊れん。椀ひとつ、割れたことがない。\n……思い出というのは、そういうものだろう。'], ['神社の参拝は、二礼、二拍手、一礼だ。\nそれだけで、胸のつかえが取れる。わしは毎日行っておる。'], ['ただし、夜に、逆手で拝んではいかんぞ。\n手の甲で手を打って、そのまま鳥居をくぐった者は……別の鳥居の前に、立っておったそうだ。'], ['夜は、ここで眠っていくといい。そこのござを使いなさい。']]; if (!l20Has(L5N_EXITS.gyaku.to)) t.splice(2, 1); for (const q of t[Math.min(c, t.length) - 1]) await say(N, q); return; }
    if (n === 'granny') { const t = ['あら。……大きくなったねえ。\nううん、ごめんなさいね。知っている子に、似ていたものだから。', '風鈴が鳴るとね、誰か帰ってきたんじゃないかと、思ってしまうの。', 'お茶でも、と言いたいけれど、お水しかないの。はい、どうぞ。']; await say(N, t[Math.min(c - 1, 2)]); if (c > 2) l5nDrink(L, .6); return; }
    if (n === 'waiter') { await say(N, c === 1 ? '電車を待っているんです。もう、ずいぶん長いこと。\n……でも、急ぐ用も、ないんですよ。' : '中を抜けると、ちゃんとした駅に出ますよ。\n私は、ここから見ているほうが好きで。'); return; }
    if (n === 'pilgrim') return say(N, c === 1 ? 'ここで手を合わせると、不思議と、心が静かになるんです。\n……やり方は、そこの立て札に書いてありますよ。' : '家に帰りたくて、眠れない夜があったんです。今は、もう平気。');
    if (n === 'pilgrim2') return say(N, c === 1 ? '毎朝、ここまで歩いてくるんです。\nこの神社だけは、いつからあるのか、誰も知らないんですって。' : 'おじぎを二回、手を二回、最後にもう一回。……ね、簡単でしょう。');
    if (n === 'priest') return say(N, c === 1 ? 'この先は、神社です。どうぞ、ご参拝ください。\n……ただし、狛犬や絵馬には、お手を触れぬよう。' : '私たちは、あの神社を守るために、ここで暮らしています。');
    return say(N, L.prayed ? 'よいお参りでした。……顔つきが、和らぎましたね。' : c === 1 ? 'ようこそ、お参りくださいました。\nここにある物は、皆の心のよりどころです。大切に、していただければ。' : 'どうぞ、ごゆっくり。');
  });
});
