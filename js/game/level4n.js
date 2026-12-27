// ---------- Level 4η（プレイルーム） ----------
// ・無数のプレイルームや廊下が、扉で非ユークリッド的につながる。つながり方は安定していて、扉の行き先は変わらない。敵はいない
// ・どこからともなく「蛍の光」（オールド・ラング・サイン。著作権の切れた伝承曲）が流れている。どこで鳴っているのかは、誰にも分からない
// ・本棚には、いろいろな国の言葉の絵本が混ざっている。食べ物や生活用品は見つからない
// ・天井に風船のたまった体育館で、迷い込んだこどもたちと、帰り道を探す有志の人が暮らしている
// ・入口：Level 8η のピンク色のドア（ほかの入口は、どれも未作成の階層）
// ・使っていない壁の 2 か所に、灰色にちらつく所がある。飛び込むと Level 0.6η（g6Put4n）
// ・出口：ものおきのはしご → Level 4 ／ 二礼二拍一礼 → Level 5η ／ 暗い通路 → Level 8η ／ 騒がしい声の聞こえる扉 → Level 6.1η（258η を作ると、どちらか）
let level4n = null, l4n = null;

function enterLevel4n(how) {
  const seed = levelSeed(), w = buildLevel4n(seed); w.seed = seed; level4n = w; world = w; scene = 'level4n'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  const L = l4n = { how, t: 0, msg: {}, busy: false, song: 3, note: 0, amb: 2, babble: 0, talk: {}, tv: 0, sit: null, inPool: 0, bow: { n: 0, clap: 0, down: 0, t: 0 }, been: new Map([[w.cur.id, [0, 0]]]), rooms: 1, playing: 0 };
  setLevelName('LEVEL 4η'); saveProgress('level4n'); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; if (humGain) humGain.gain.setTargetAtTime(.012, actx.currentTime, .5);
  state = 'transition'; doGlitch(.25); fadeTo(0, 2.2); setTimeout(() => { if (scene === 'level4n' && l4n === L && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  const m = { lbox: '段ボールの箱ごと、どこかへ落ちた。……やわらかい。クッションに囲まれた、小さな遊び場だ。怒鳴り声は、もう聞こえない。', l8n: 'ピンク色のドアの先は、クッションに囲まれた小さな遊び場だった。……ドアは、もう無い。', rewind: '……テープはここから続いている。誰もいない、遊び場だ。' };
  setTimeout(() => { if (scene === 'level4n' && l4n === L) toast(m[how] || 'クッションに囲まれた、小さな遊び場。こどもの姿は無い。', 5.5); }, 1700);
}
const l4nSay = (id, s, sec = 5) => { if (l4n.msg[id]) return; l4n.msg[id] = true; toast(s, sec); };
function l4nStep() {
  const w = level4n, r = w.cur; if (!r) return; const f = r.fl ? r.fl(Math.max(0, Math.floor(cam.x - r.px)), Math.max(0, Math.floor(cam.y - r.py))) : r.floor;
  if (l4n.inPool) { for (let k = 0; k < 4; k++) setTimeout(() => noiseHit(.05, 'bandpass', 900 + Math.random() * 1300, 5, .12), k * 28); return; }
  if (f === 0 || f === 5 || f === 6) noiseHit(.12, 'lowpass', 260, 1, .2); else if (f === 3) { noiseHit(.1, 'lowpass', 340, 1.2, .24); noiseHit(.07, 'bandpass', 1700, 2, .03); } else if (f === 2 || f === 4 || f === 8) { noiseHit(.08, 'bandpass', 520 + Math.random() * 120, 2.6, .2); if (r.type === 'gym') setTimeout(() => { if (scene === 'level4n') noiseHit(.14, 'bandpass', 640, 2, .05); }, 190); } else { noiseHit(.06, 'bandpass', 1400, 1.4, .13); noiseHit(.1, 'lowpass', 190, 1, .2); }
}

// ================= 蛍の光：旋律だけを、遠くから =================
// [音（ハ長の「ド」を 0 とした半音）, 拍]
const L4N_SONG = [[0, 1], [5, 1.5], [5, .5], [5, 1], [9, 1], [7, 1.5], [5, .5], [7, 1], [9, 1], [5, 1.5], [5, .5], [9, 1], [12, 1], [14, 3], [14, 1], [12, 1.5], [9, .5], [9, 1], [5, 1], [7, 1.5], [5, .5], [7, 1], [9, 1], [5, 1.5], [2, .5], [2, 1], [0, 1], [5, 3],
  [14, 1], [12, 1.5], [9, .5], [9, 1], [5, 1], [7, 1.5], [5, .5], [7, 1], [14, 1], [12, 1.5], [9, .5], [9, 1], [12, 1], [14, 3], [14, 1], [12, 1.5], [9, .5], [9, 1], [5, 1], [7, 1.5], [5, .5], [7, 1], [9, 1], [5, 1.5], [2, .5], [2, 1], [0, 1], [5, 4]];
function l4nNote(n, dur) {
  if (!actx) return; const t = actx.currentTime, fr = 261.63 * 2 ** (n / 12), out = behindWall(Math.sin(l4n.t * .05) * .5, 760);
  for (const [k, ty, v, dt] of [[1, 'triangle', .05, 0], [2, 'sine', .016, 0], [1.004, 'sine', .02, .16], [1, 'sine', .012, .34]]) { const o = actx.createOscillator(), g = actx.createGain(); o.type = ty; o.frequency.setValueAtTime(fr * k * (1 + Math.sin(l4n.t * .7) * .003), t); g.gain.setValueAtTime(0, t + dt); g.gain.linearRampToValueAtTime(v, t + dt + .05); g.gain.exponentialRampToValueAtTime(.0001, t + dt + dur * 1.25 + .3); o.connect(g); g.connect(out); o.start(t + dt); o.stop(t + dt + dur * 1.25 + .4); }
}

// ================= 毎フレーム =================
function updateLevel4n(dt) {
  const L = l4n, w = level4n; if (!L || !w) return; L.t += dt; const r = w.cur; if (w.rifts && w.rifts.some(q => w.mounted.includes(q.r))) g6Shimmer(dt);   // 灰色にちらつく壁（Level 0.6η へ）
  // ---- 動く物：風船・おもちゃの列車・テレビ。止まっている間（会話など）も動く ----
  for (const q of w.mounted) {
    for (const s of q.balloons) { s.x = s.bx + Math.sin(L.t * s.q + s.p) * .09; s.y = s.by + Math.cos(L.t * s.q * .8 + s.p * 2) * .07; }
    if (q.train) q.train.forEach((c, i) => { const [x, y] = q.trainP((L.t * 1.6 - i * 1.15) % q.trainN); c.forEach((b, k) => { const e = k ? .06 : .085; b.x0 = q.px + x - e; b.x1 = q.px + x + e; b.y0 = q.py + y - e; b.y1 = q.py + y + e; b.L = .8; }); });
    if (q.tv) { const on = q.on, k = (L.t % 13) / 13 * 13; q.tv.tex = !on ? L4NT.tvOff : L4NT.tvOn[(k > 1 && k < 2.2) || (k > 3 && k < 4.2) || (k > 8.6 && k < 10.4) ? 1 : (k > 5.2 && k < 5.7) || (k > 6.3 && k < 6.8) ? 2 : 0]; }
  }
  if ((L.song -= dt) < 0) { const [n, b] = L4N_SONG[L.note]; l4nNote(n, b * .82); L.song = b * .82; if (++L.note >= L4N_SONG.length) { L.note = 0; L.song = 11; } }
  l4nDoors(dt); if (state !== 'game') return;
  if (L.sit && Math.hypot(cam.x - L.px, cam.y - L.py) > .02) L.sit = null; const pool = r.pool, x = cam.x - r.px, y = cam.y - r.py; L.inPool = pool && x > pool[0] && x < pool[2] && y > pool[1] && y < pool[3]; moveMul = L.inPool ? .6 : 1;
  const h = w.eye - (L.sit ? .16 : 0) - (L.inPool ? .05 : 0); cam.h += (h - cam.h) * (1 - Math.exp(-dt * 8)); L.px = cam.x; L.py = cam.y;
  if ((L.amb -= dt) < 0) { L.amb = 3.4 + Math.random() * 2; noiseHit(4.2, 'lowpass', r.type === 'gym' ? 420 : 240, .6, .05, 1.5); if (r.type === 'gym' && Math.random() < .7) { noiseHit(.12, 'bandpass', 1500 + Math.random() * 600, 7, .05, .02); if (Math.random() < .35) l4nLaugh(.03); } }
  if (L.t > 13) l4nSay('song', '……音楽が聞こえる。「蛍の光」だ。閉店のときの、あの曲。どこで鳴っているのかは、分からない。', 6);
  if (L.inPool) l4nSay('pool', '色とりどりのボールに、膝まで埋まる。……底に手を伸ばしてみたが、床に触れるまで、思ったより深い。', 5.5);
  if (r.type === 'gym') l4nSay('gym', '広い。体育館だ。天井いっぱいに、風船がたまっている。……風も無いのに、ゆらゆらと揺れ続けている。人の声がする。', 7);
  if (r.type === 'dark' && x > 3.4) l4nSay('dark', 'この先は、灯りが切れている。……湿った、地下のような匂いがする。', 5);
  // 騒がしい声の聞こえる扉
  for (const d of w.noisy) if (d.r === r) { const p = l4nAt(d), q = Math.hypot(p[0] - cam.x, p[1] - cam.y); if (q < 6 && (L.babble -= dt) < 0) { L.babble = .16 + Math.random() * .22; const v = .11 * (1 - q / 6.5); if (actx) noiseHit(.13 + Math.random() * .12, 'bandpass', 380 + Math.random() * 700, 5, v, .03); if (Math.random() < .12) l4nLaugh(v * .4); if (q < 3.4) l4nSay('noisy', 'この扉の向こうだけ、騒がしい。……大勢の、笑い声と話し声だ。', 5); } }
  if (r.darkEnd && x > r.darkEnd) return l4nOut('Level 8 η', '暗がりを手探りで進む。……足もとが、いつの間にか固い床に変わっていた。', { r, x: 9.6, y: 1, a: Math.PI });
  l4nBow(dt); if (scene === 'level4n' && l4n === L && !L.busy) setPrompt(useLabel());
}
function l4nLaugh(v) { const b = 520 + Math.random() * 260; for (let i = 0; i < 4; i++) setTimeout(() => { if (scene === 'level4n') blip(b * (1 - i * .05) * (i & 1 ? 1.12 : 1), .09, 'triangle', v); }, i * 105); }

// ================= 扉 =================
const l4nAt = d => [(d.lx[0] + d.lx[1]) / 2, (d.lx[2] + d.lx[3]) / 2];
function l4nOpen(d) {
  const L = l4n, w = level4n, e = d.e; if (L.busy) return; if (w.link && w.link !== e) { w.link.open = w.link.want = 0; l4nLeaf(w.link); w.link = null; }
  if (e.noisy) return l4nNoisy(d); w.link = e; e.want = 1; if (!w.mounted.includes(d.to)) { l4nMove(d.to, ...l4nBeside(d)); l4nMount(w, [w.cur, d.to]); } l4nSlide(true); L.opened = (L.opened || 0) + 1;
}
const l4nSlide = o => { noiseHit(.42, 'bandpass', o ? 620 : 520, 2.2, .16, .08); setTimeout(() => { if (scene === 'level4n') noiseHit(.08, 'lowpass', 240, 1, .3, .004); }, 380); };
function l4nLeaf(e) { for (const d of [e.da, e.db]) if (d) { const s = e.open * .94, b = d.leaf, q = d.ns; b.x0 = d.lx[0] + (q ? s : 0); b.x1 = d.lx[1] + (q ? s : 0); b.y0 = d.lx[2] + (q ? 0 : s); b.y1 = d.lx[3] + (q ? 0 : s); b.solid = !b.hidden && e.open < .8; } }
function l4nDoors(dt) {
  const L = l4n, w = level4n, e = w.link; if (!e) return; const d = e.da.r === w.cur || !e.db ? e.da : e.db, p = l4nAt(d), far = Math.hypot(p[0] - cam.x, p[1] - cam.y);
  if (e.want && !L.busy && far > 2.4 && e.open > .95) { e.want = 0; l4nSlide(false); }
  if (e.open !== e.want) { e.open = e.want ? Math.min(1, e.open + dt * 2.8) : Math.max(0, e.open - dt * 2.4); l4nLeaf(e); }
  if (!e.want && !e.open) { w.link = null; if (d.to) { l4nMount(w, [w.cur]); } l4nLeaf(e); return; }
  if (!d.to) return;
  // 敷居をまたいだ：相手の部屋の区画へ、まとめて移す（見た目は変わらない）
  if ((cam.x - p[0]) * d.dir[0] + (cam.y - p[1]) * d.dir[1] > .02) {
    const a = w.cur, b = d.to, v = L.been.get(a.id) || [0, 0], nv = [v[0] + b.px - a.px, v[1] + b.py - a.py], dx = b.ox - b.px, dy = b.oy - b.py; l4nMove(b, b.ox, b.oy); l4nMove(a, a.px + dx, a.py + dy); cam.x += dx; cam.y += dy; L.px += dx; L.py += dy; w.cur = b; l4nMount(w, [b, a]); l4nLeaf(e); L.rooms++;
    const o = L.been.get(b.id); if (o && Math.hypot(o[0] - nv[0], o[1] - nv[1]) > 1) l4nSay('loop', 'さっきの部屋に出た。……曲がった数を数えると、ここに戻れるはずがない。', 5.5); else if (L.rooms === 5) l4nSay('many', 'また、遊び場。その次も、廊下と、遊び場。……どの扉の先にも、出口らしいものは無い。', 5.5); L.been.set(b.id, nv);
  }
}
SPRITE_LABEL.l4ndoor = s => l4n.busy || s.door.e.want ? '' : s.door.e.noisy ? '[E] 騒がしい扉を開ける' : s.door.e.tex === 5 ? '[E] 「ものおき」の扉を開ける' : '[E] 扉を開ける';
SPRITE_USE.l4ndoor = s => { if (!s.door.e.want) l4nOpen(s.door); };
function l4nNoisy(d) {
  const L = l4n, w = level4n, p = l4nAt(d); w.link = d.e; d.e.want = 1; l4nSlide(true); state = 'transition'; setPrompt(''); for (let k = 0; k < 14; k++) setTimeout(() => { if (scene === 'level4n') { noiseHit(.2, 'bandpass', 400 + Math.random() * 900, 4, .16, .03); if (k % 4 === 0) l4nLaugh(.05); } }, k * 130);
  L.busy = L.msg.noisy = true; setTimeout(() => { if (scene !== 'level4n' || l4n !== L) return; L.busy = false; const r = d.r; l4nOut(['Level 258 η', 'Level 6.1 η'].filter(n => l20Has(n)).sort(() => Math.random() - .5)[0], '扉を開けると、まぶしい光と、大勢の声があふれてきた。', { r, x: p[0] - r.px - d.dir[0] * 1.9, y: p[1] - r.py - d.dir[1] * 1.9, a: Math.atan2(-d.dir[1], -d.dir[0]), door: d }, 1.6, '……開けたままにしておいた扉から、戻ってこられた。'); }, 700);
}

// ================= 出口 =================
function l4nGo(name) { return l20Go(name, 'l4n'); }
// 作られていれば行き、無ければメッセージのあと、s（部屋と、その中の位置）へ戻る
function l4nOut(name, text, s, sec = 1.6, back) {
  const L = l4n; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, sec); if (text) toast(text, 4.5);
  setTimeout(() => {
    if (scene !== 'level4n' || l4n !== L) return; animFn = null; moveMul = 1; fxFilter = ''; if (l4nGo(name)) return;
    unlockMouse(); showMsg(`<div>${l20Name(name)}</div><div class="jp">${text}<br>この先（${name}）は……まだ作られていません。</div><div class="k">PRESS ENTER</div>`, () => { if (scene !== 'level4n' || l4n !== L) return; if (s) l4nPlace(s.r, s.x, s.y, s.a, s.door); else cam.pitch = 0; L.busy = false; state = 'game'; fadeTo(0, 1.6); toast(back || pick(['……気がつくと、同じ部屋に立っていた。', '……まばたきをすると、もとの遊び場だった。']), 4.5); });
  }, sec * 1000 + 900);
}
// 部屋 r の中の (x, y) に立つ
function l4nPlace(r, x, y, a, keep) {
  const w = level4n, L = l4n; if (w.link && !(keep && w.link === keep.e)) { w.link.open = w.link.want = 0; l4nLeaf(w.link); w.link = null; } if (r !== w.cur || w.mounted.length > 1) { L.been.set(r.id, L.been.get(r.id) || [0, 0]); w.cur = r; l4nMove(r, r.ox, r.oy); l4nMount(w, [r]); } for (const d of r.doors) l4nLeaf(d.e);
  placePlayer({ x: r.px + x, y: r.py + y, a }); L.px = cam.x; L.py = cam.y;
}
const l4nUse = (id, label, use) => { SPRITE_LABEL[id] = label; SPRITE_USE[id] = s => { if (!l4n.busy) use(s, l4n, level4n.cur); }; };
l4nUse('l4nladder', '[E] はしごを降りる', (s, L, r) => {
  L.busy = true; state = 'transition'; setPrompt(''); const x0 = cam.x, y0 = cam.y, h0 = cam.h; let t = 0; toast('床の口に、鉄のはしごが下りている。下のほうに、白い光が見える。', 4); for (let k = 0; k < 6; k++) setTimeout(() => { if (scene === 'level4n') noiseHit(.1, 'bandpass', 900 + k * 40, 8, .14); }, 500 + k * 380);
  animFn = dt => { t += dt; const q = Math.min(1, t * 1.4); cam.x = x0 + (s.x - x0) * q; cam.y = y0 + (s.y - y0) * q; cam.h = Math.max(.05, h0 - Math.max(0, t - .7) * .22); cam.pitch = -40 * q; }; setTimeout(() => { if (scene === 'level4n' && l4n === L) { L.busy = false; l4nOut('Level 4', '一段ずつ、降りていく。遊び場の音楽が、頭の上で遠くなる。', { r, x: 1.2, y: 2, a: 0 }, 1.4); } }, 1500);
});
// ---- 二礼二拍一礼：深く下を向いて戻すと 1 回のおじぎ。2 回のあと手をたたけるようになり、2 回たたいて、もう一度おじぎ ----
// スマホでも、視点を下へなぞる → 「調べる」ボタン で同じことができる
function l4nBow(dt) {
  const L = l4n, b = L.bow; b.t += dt; if (b.t > 14 && (b.n || b.clap)) { b.n = b.clap = 0; } if (L.sit || Math.hypot(cam.x - b.x, cam.y - b.y) > .6) { b.n = b.clap = 0; b.x = cam.x; b.y = cam.y; }
  if (cam.pitch < -PH * .3) b.down += dt; else if (cam.pitch > -PH * .14) {
    if (b.down > .25) { b.down = 0; b.t = 0; b.x = cam.x; b.y = cam.y; rustle(); if (b.clap >= 2) return l4nPray(); b.clap = 0; b.n = Math.min(2, b.n + 1); if (b.n === 2) toast('二度、頭を下げた。……今なら、手をたたける。', 4); } b.down = 0;
  }
}
FLOOR_USE.push({ label: () => scene === 'level4n' && l4n && !l4n.busy && l4n.bow.n >= 2 && l4n.bow.clap < 2 ? '[E] 手をたたく' : '', use: () => { const b = l4n.bow; b.clap++; b.t = 0; noiseHit(.09, 'bandpass', 1500, 1.4, .55, .002); noiseHit(.2, 'highpass', 2400, .8, .1, .002); if (b.clap === 2) toast('ぱん、ぱん、と乾いた音が響いた。……音楽が、少しだけ止まった気がした。', 4.5); l4n.song = Math.max(l4n.song, 2.4); } });
function l4nPray() { const L = l4n, b = L.bow; b.n = b.clap = b.down = 0; doGlitch(.4); noiseHit(2.4, 'lowpass', 200, 1, .3, .8); blip(1318, 1.8, 'sine', .04); l4nOut('Level 5 η', '頭を上げると、プラスチックと布の匂いが消えていた。……土と、古い木と、草の匂いがする。', null, 2); }

// ================= 部屋の物 =================
l4nUse('l4ntv', (s) => level4n.cur.on ? '[E] テレビを消す' : '[E] テレビをつける', (s, L, r) => { r.on = !r.on; noiseHit(.06, 'bandpass', 2200, 3, .2, .002); if (r.on) { staticBurst(.25, .05); toast('こども番組らしい。くまの着ぐるみが、誰かに向かって、ていねいにあいさつをしている。……同じ場面が、くり返される。', 6); } });
l4nUse('l4nplush', s => ({ bear: '[E] くまのぬいぐるみをなでる', rabbit: '[E] うさぎのぬいぐるみをなでる', turtle: '[E] かめのクッションをなでる', dolphin: '[E] いるかのクッションをなでる', elephant: '[E] ぞうのぬいぐるみをなでる' })[s.kind], s => { noiseHit(.25, 'lowpass', 700, 1, .1, .06); toast({ bear: ['ふかふかだ。片方の耳だけ、よくなでられたのか、毛が薄い。', '黒い目が、こちらを見ている。……さっきは、別のほうを向いていた気もする。'], rabbit: ['長い耳が、ぺたりと垂れた。', '首に、小さな名札。字は、にじんで読めない。'], turtle: ['こうらの所が、ちょうどいい枕になる。', '押すと、ぷう、と空気の抜ける音がした。'], dolphin: ['つるつるの布。抱えて眠るのに、ちょうどいい長さだ。', '背びれに、小さな歯形がついている。'], elephant: ['鼻が、くるりと上を向いている。', 'お腹の中で、鈴が鳴った。'] }[s.kind][Math.random() * 2 | 0], 4); });
l4nUse('l4nsit', () => l4n.sit ? '[E] ひと休みする' : '[E] 腰を下ろす', (s, L) => { if (!L.sit) { L.sit = true; rustle(); return toast('腰を下ろした。大人には、ずいぶん低い。', 3.5); } toast(pick(['誰かを待っているような気持ちになる。……誰を？', '音楽は、いつまでも終わらない。閉まる時間なのに、誰も閉めに来ない。', '小さなころ、こういう場所で、迎えを待っていたことがある。']), 5); });
const L4N_BOOK = [['Good Night, Little Whale', 'The little whale said good night to the sea, and the sea said nothing at all.', '（小さなくじらは、海におやすみを言いました。海は、何も言いませんでした。）'], ['El oso y la luna', 'El oso subió a la colina para devolverle a la luna su sombrero.', '（くまは、月にぼうしを返すために、丘をのぼりました。）'], ['くものうえのバス', 'バスは、くもの上でとまりました。「しゅうてんです」と、うんてんしゅさんが言いました。', ''], ['Le petit train vert', 'Le petit train vert ne savait pas où il allait, mais il y allait en chantant.', '（小さな緑の汽車は、行き先を知りませんでした。それでも、歌いながら走りました。）'], ['Una casa sin puertas', 'En la casa sin puertas, todos se quedaban a cenar.', '（扉の無い家では、みんなが夕ごはんまで残りました。）'], ['かめさんのながいさんぽ', 'かめさんは、もうどこから来たのか、おぼえていません。でも、さんぽは、たのしいのです。', '']];
l4nUse('l4nbook', '[E] 絵本を手に取る', (s, L) => { const k = (s.k + (s.n = (s.n || 0) + 1)) % 6, b = L4N_BOOK[k]; noiseHit(.18, 'highpass', 2400, .8, .08, .03); toast(`『${b[0]}』　${b[1]}${b[2] ? ' ' + b[2] : ''}`, 7.5); if (s.n === 3) setTimeout(() => { if (scene === 'level4n' && l4n === L) l4nSay('lang', '英語、スペイン語、日本語、フランス語。同じ棚に、並び順も無く混ざっている。', 5); }, 7800); });
l4nUse('l4nball', '[E] ボールをすくう', () => { for (let k = 0; k < 6; k++) setTimeout(() => noiseHit(.05, 'bandpass', 800 + Math.random() * 1500, 6, .14), k * 60); toast(pick(['両手いっぱいのボールが、ぱらぱらとこぼれていく。', 'ひとつだけ、まだ温かいボールがあった。', '数えてみる。……百を越えたあたりで、どこから数えたか分からなくなった。']), 4); });
l4nUse('l4nblock', '[E] 積み木を積む', () => { noiseHit(.05, 'bandpass', 1100, 6, .3, .002); toast(pick(['ひとつ積んだ。……隣の塔も、さっきより一段高い。', '「あ」「Ñ」「3」。言葉には、ならない。', '崩れた。乾いた音が、部屋の隅まで転がっていった。']), 4); });
l4nUse('l4ngap', '[E] マットのすき間に手を入れる', (s, L) => { noiseHit(.4, 'lowpass', 300, 1, .16, .1); if (!L.gap) { L.gap = 1; return toast('肘まで入った。肩まで入った。……壁があるはずの所に、何も無い。', 5.5); } toast(pick(['指の先に、かすかに風が当たる。……向こうにも、部屋があるのかもしれない。大人の体では、入れそうにない。', '手を引くと、すき間は、ただのすき間に戻っていた。']), 5.5); });
l4nUse('l4nslide', '[E] すべり台をすべる', (s, L, r) => {
  L.busy = true; state = 'transition'; setPrompt(''); const P = [[cam.x, cam.y, 0], [r.px + 1.3, r.py + 1.35, 0], [r.px + 1.3, r.py + 3.1, r.slide], [r.px + 1.75, r.py + 3.1, r.slide], [r.px + 4.9, r.py + 3.1, 0], [r.px + 5.3, r.py + 3.1, 0]], D = [.5, 1.7, .5, 1.05, .35]; let k = 0, t = 0, st = 0; cam.pitch = 0;
  animFn = dt => { t += dt / D[k]; if (t >= 1) { t = 0; k++; if (k === 3) noiseHit(1.1, 'bandpass', 900, 1.2, .2, .2); if (k === 4) { thump(0); l4nLaugh(.02); } if (k >= 5) { animFn = null; L.busy = false; L.px = cam.x; L.py = cam.y; state = 'game'; return l4nSay('slid', '……すべってしまった。少しだけ、楽しかった。', 4); } } const a = P[k], b = P[k + 1], q = k === 3 ? t * t * (1.6 - .6 * t) : t; cam.x = a[0] + (b[0] - a[0]) * q; cam.y = a[1] + (b[1] - a[1]) * q; cam.h = level4n.eye - (k >= 3 && k < 5 ? .2 * (k === 4 ? 1 - t : Math.min(1, t * 5)) : 0) + a[2] + (b[2] - a[2]) * (k === 3 ? 1 - Math.pow(1 - q, 1.15) : t); const ta = Math.atan2(b[1] - a[1], b[0] - a[0]); if (Math.hypot(b[0] - a[0], b[1] - a[1]) > .1) cam.a += Math.atan2(Math.sin(ta - cam.a), Math.cos(ta - cam.a)) * Math.min(1, dt * 6); if (k === 1 && (st -= dt) < 0) { st = .33; noiseHit(.08, 'lowpass', 330, 1, .3, .004); } };
});
l4nUse('l4ntoy', '[E] おもちゃの台所をのぞく', () => toast(pick(['なべの中には、布でできた人参。……食べられるものは、ひとつも無い。', '蛇口をひねる。……水の出るはずがない、木の蛇口だ。', '引き出しに、フェルトの目玉焼きが、きちんと並んでいる。']), 4.5));
const l4nTune = (n, type, v, d) => blip(523.25 * 2 ** (n / 12), d, type, v);
l4nUse('l4npiano', '[E] ピアノを弾く', (s, L) => { const t = [0, 5, 5, 5, 9, 7, 5, 7, 9, 5, 5, 9, 12, 14], n = t[L.playing++ % t.length]; l4nTune(n - 12, 'triangle', .12, .9); l4nTune(n, 'sine', .04, .6); if (L.playing === 7) l4nSay('piano', '指が、流れている曲を勝手になぞっていた。', 4); });
l4nUse('l4nxylo', '[E] 木琴をたたく', () => { l4nTune(pick([0, 2, 4, 7, 9, 12]) + 12, 'sine', .13, .5); noiseHit(.03, 'bandpass', 2400, 4, .12, .001); });
l4nUse('l4ndrum', '[E] 太鼓をたたく', () => { blip(120, .3, 'sine', .3); noiseHit(.12, 'lowpass', 500, 1, .35, .002); });
l4nUse('l4ndraw', '[E] こどもの絵を見る', (s) => toast(s.bow ? '誰かが、深くおじぎをしている絵。ふたり並んで、次に手をたたく絵がふたつ、最後に、またひとり。……奥に、赤い門のようなものが描いてある。' : 'クレヨンの絵。家と、太陽と、手をつないだ人。……隅に小さく「かえりたい」と書いてある。', 7));
l4nUse('l4nsleep', '[E] 布団に触れる', () => toast('小さな布団。まだ、少しだけ温かい。……誰かが、さっきまで眠っていたみたいに。', 4.5));
l4nUse('l4nsoft', '[E] クッションを押す', () => { noiseHit(.3, 'lowpass', 420, 1, .2, .05); toast('ビニールが、きゅっと鳴った。押した跡が、ゆっくり戻っていく。', 3.5); });
l4nUse('l4ntrain', '[E] おもちゃの列車を見る', () => toast('電池も、ひもも無い。……それでも列車は、同じ輪を、同じ速さで回り続けている。', 5));
l4nUse('l4nrule', '[E] 貼り紙の地図を見る', () => toast('有志の人の地図。「扉の行き先は変わらない」「暗い通路は、地下通路へ」「ものおきのはしごは、オフィスへ」「騒がしい扉は、開けたままにしておくこと」。', 8.5));
l4nUse('l4nboard', '[E] 掲示板を見る', () => toast('「むかえの人をさがしています」。こどもの特徴を書いた紙が、何枚も貼ってある。……三枚には、「帰れました」と花丸がついている。', 7));
l4nUse('l4nradio', '[E] 無線機を見る', () => { staticBurst(.4, .06); toast('古い無線機。雑音の奥に、ときどき、人の声のようなものが混ざる。', 4.5); });

// ================= 体育館の人たち =================
async function l4nTalkWrap(fn) { const L = l4n; if (L.busy || state === 'talk') return; talkOpen(); L.busy = true; await fn(L); if (l4n !== L || scene !== 'level4n') return; if (TALK.on) { L.busy = false; talkClose(); } L.px = cam.x; L.py = cam.y; }
// いちばん近いその部屋まで、いま居る部屋から最初にくぐる扉と、扉の数（つながりは変わらないので、道順を教えられる）
function l4nRoute(test) {
  const s = level4n.cur, q = [[s, null, 0]], seen = new Set([s.id]); while (q.length) { const [r, first, n] = q.shift(); if (r !== s && test(r)) return { side: first.side, n, r }; for (const d of r.doors) if (d.to && !seen.has(d.to.id)) { seen.add(d.to.id); q.push([d.to, first || d, n + 1]); } } return null;
}
const l4nWay = t => { const p = l4nRoute(t); return p ? `「${['北', '南', '西', '東'][p.side]}の扉」から、扉を ${p.n} 枚` : null; };
l4nUse('l4ntalk', '[E] 話しかける', (s, L) => {
  const c = L.talk[s.role] = (L.talk[s.role] || 0) + 1, K = 'こども', N = { lead: 'エプロンの人', radio: '無線の人' }[s.role];
  if (s.role === 'lead') return l4nTalkWrap(async () => {
    if (c === 1) { await say(N, 'あら、大人の人は久しぶり。ようこそ、でいいのかな。\nここは安全よ。ここで、迷い込んだ子たちと暮らしているの。'); await say(N, '私たちは有志。この子たちを、もとの世界の家に帰すために動いてる。\nネットにつながる所まで行って、親御さんを探してね。'); }
    for (;;) { const k = await ask(['出口のことを聞く', 'こどもたちのことを聞く', 'あの曲のことを聞く', 'もう行く'], N, c > 1 ? 'おかえり。何か聞きたいこと、ある？' : 'さて、何から話そうか。'); if (k === 3) break;
      if (k === 0) for (;;) { const nz = level4n.noisy.length, e0 = await ask(['はしご', '暗い通路', ...(nz ? ['騒がしい扉'] : []), 'ほかには？', '戻る'], N, '帰り道は、まだ見つかっていない。\nでも、よそへ出る道なら、いくつか知ってる。'), e = !nz && e0 > 1 ? e0 + 1 : e0; if (e === 4) break;
        if (e === 0) { const q = l4nWay(r => r.type === 'ladder'); await say(N, `「ものおき」の床に、はしごがあるの。降りると、がらんとしたオフィスに出る。\n${q ? 'ここからだと、' + q + 'くぐった先。' : ''}`); } if (e === 1) { const q = l4nWay(r => r.type === 'dark'); await say(N, `灯りの切れた通路を奥まで行くと、白い地下通路に出るわ。食べ物は、そこの人たちに分けてもらってるの。\n${q ? 'ここからだと、' + q + 'くぐった先。' : ''}`); }
        if (e === 2) { const q = l4nWay(r => r.doors.some(d => d.e.noisy)); await say(N, `向こうが、すごく騒がしい扉。……入るなら、扉は開けたままにしておいて。\n閉めたら、戻れなくなるから。${q ? '\nここからだと、' + q + 'くぐった部屋にある。' : ''}`); } if (e === 3) { await say(N, '……笑わないでね。神社みたいに、二回おじぎをして、二回手をたたいて、もう一回おじぎ。\nそれをした人が、目の前で消えたの。'); await say(N, 'ぐっと下を向いて、顔を上げる。それで一回。\n二回すれば、手をたたけるはず。……試すなら、覚悟して。'); } }
      if (k === 1) await say(N, 'みんな、遊び場の小さなすき間から来た子なの。\n三人は、もう帰せた。……残りの子も、必ず帰す。'); if (k === 2) await say(N, '「蛍の光」ね。スピーカーを探した人もいたけど、どこにも無かった。\n夜も昼も鳴ってる。……もう、子守唄みたいなものよ。'); }
    await say(N, '気をつけて。扉の行き先は変わらないから、迷ったら、来た扉を戻ってね。');
  });
  if (s.role === 'radio') return l4nTalkWrap(async () => { const t = [['ここの扉は、決まった所にしかつながらない。だから、地図が作れるんだ。\n……ただ、紙の上では、部屋と部屋が重なってしまうんだけどね。'], ['食べ物も、薬も、ここには何も無い。本とおもちゃだけは、いくらでもある。\nだから、地下通路の集落まで、交代で取りに行ってるよ。'], ['無線で、親御さんの声が入ったことが、一度だけある。\nあの子に聞かせてやれた。……それだけでも、続ける理由になる。'], ['風船？　最初からあったよ。数えるたびに、少しずつ増えてる気がする。']]; for (const q of t[Math.min(c - 1, 3)]) await say(N, q); });
  const kid = { mat: [['ぼくね、プレイルームで遊んでたの。', 'マットのすき間に手をつっこんだら、なんにもない感じがしたんだ。', 'それで、そのままもぐってみたら、向こうにも、お部屋があったの。'], ['もどろうとしたら、すき間が、ふつうのすき間になってた。', '……でも、もう泣かないよ。お姉さんが、帰れるって言ったもん。']], small: [['つみき、いっしょにする？　……これはね、おうち。', 'ドアは、ひとつだけにするの。まよわないように。'], ['できた！　ママが来たら、見せるんだ。']], balloon: [['あのふうせん、取れないんだよ。ジャンプしても、ぜんぜん。', 'おじさん、とって！　……え、とどかない？　おとななのに？'], ['ふうせんね、風がないのに、ゆれてるでしょ。', 'きっと、上でだれかが、ふーってしてるんだよ。']], reader: [['この本、なんて書いてあるか分からないの。でも、絵で分かるよ。', 'くまさんが、お月さまにぼうしを返してあげるの。やさしいね。'], ['スペインの子が、読みかたを教えてくれたんだ。', '「おそ」は、くまのことなんだって。おそいのにね、って笑ったの。']] }[s.role];
  l4nTalkWrap(async () => { for (const q of kid[Math.min(c - 1, kid.length - 1)]) await say(K, q, 'k'); if (c === 1 && s.role === 'mat') { const k = await ask(['「きっと帰れるよ」', '「すごい冒険だね」'], K); await say(K, k ? 'でしょ！　帰ったら、みんなに話すんだ。' : '……うん。ありがとう。', 'k'); } });
});

// 確かめ用：部屋の型を指定して、その部屋へ移る（gym / dark / ladder / noisy / ball …）
function l4nWarp(type = 'gym') {
  const w = level4n, d = type === 'noisy' ? w.noisy[0] : null, r = d ? d.r : w.rooms.find(q => q.type === type); if (!r || state !== 'game') return false; const q = d || r.doors[0], p = [q.ns ? q.c + .5 : q.side === 2 ? .55 : r.w - .55, q.ns ? q.side === 0 ? .55 : r.h - .55 : q.c + .5]; if (d) l4nPlace(r, p[0] - d.dir[0] * .1, p[1] - d.dir[1] * .1, Math.atan2(d.dir[1], d.dir[0])); else l4nPlace(r, p[0], p[1], Math.atan2(-q.dir[1], -q.dir[0])); return true;
}
