// ---------- Level 521（Duality of the Parade：パレードの二面性） ----------
// ・Day：改修しかけの地下室のような部屋が、どこまでも続く。家具はほとんど無く、丈夫なテーブルばかりがある。端は反対側へつながる
// ・Night：暗い迷路と、その先の、懐かしい家。広さ・間取り・持ち物は人によって違う。Day とは、曲がった暗い通路でつながる（3 か所のうち 2 か所だけが開いていて、見ていない間に入れ替わる）
// ・敵も、終わりも無い。ひとりが長いと少し色あせて見え、家で思い出にふれると戻る（L.lone）
// ・ほかの人とは会えない（net/multiplayer.js の mpRiding が、この階層にいる間は互いを隠す）
// ・出口：2 桁の数字のテーブルの下 → その番号の階層 / 飾りのテーブル → Level Fun / 赤い EXIT・「!」のテーブルの下 → Level !（行き先を登録すると現れる）
// ・入口：Level 4・Level 11 の広告と招待カード、Level 245 の錆びた扉
let level521 = null, l521 = null;
const l52On = L => scene === 'level521' && l521 === L, l52Night = () => cam.x > L52.D;
const l52Say = (id, s, sec = 5) => { const L = l521; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1.5; toast(s, sec); return true; };
const l52Me = () => { if (!MP.active) return 0; let h = 7; for (const c of String(MP.myId || '')) h = (h * 31 + c.charCodeAt(0)) % 99991; return h; };      // マルチでは、人ごとに違う Night にする
const L52IN = {
  l4: '紙の匂いが消えた。……暖かい灯りの、地下室のような部屋だ。\n奥に、とても長い台がある。',
  l11: '街の音が、消えた。……暖かい灯りの、地下室のような部屋だ。\n奥に、とても長い台がある。',
  l245: '錆びた扉は、もう無い。……冷えた手が、ゆっくり温まっていく。\n地下室のような部屋だ。奥に、とても長い台がある。',
  rewind: '……テープはここから続いている。暖かい灯りの、広い地下室だ。',
};
function enterLevel521(how) {
  const w = buildLevel521(levelSeed(), l52Me()); w.seed = lastSeed; level521 = w; world = w; scene = 'level521'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false;
  const L = l521 = { how, t: 0, msg: {}, quiet: 0, walk: 0, busy: false, lone: 0, calm: 0, mem: new Set(), home: 0, hs: 0, swap: 45, amb: 3, puck: 14, tick: 1, song: 2, shot: null, px: 0, py: 0 };
  setLevelName('LEVEL 521'); saveProgress('level521'); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; l2Build(w, 60); if (humGain) humGain.gain.setTargetAtTime(.012, actx.currentTime, .5);
  state = 'transition'; doGlitch(.3); fadeTo(0, 2.2, '#fff3dc'); setTimeout(() => { if (l52On(L) && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  setTimeout(() => { if (l52On(L)) { L.quiet = L.t + 7; toast(L52IN[how] || '暖かい灯りの、地下室のような部屋だ。……奥に、とても長い台がある。', 5.5); } }, 1700);
}
function l52Step() {
  const w = level521, v = w.floorVar[(cam.y | 0) * w.MW + (cam.x | 0)], m = Math.random;
  if (v === 2 || v === 6) { noiseHit(.07, 'bandpass', 1500 + m() * 400, 1.2, .09, .003); noiseHit(.09, 'lowpass', 240, 1, .22); } else if (v === 4) { noiseHit(.1, 'lowpass', 230, 1.4, .26); if (m() < .16) noiseHit(.14, 'bandpass', 420 + m() * 160, 6, .1, .02); } else { noiseHit(.12, 'lowpass', 280, 1, .14, .01); noiseHit(.09, 'bandpass', 1100 + m() * 300, .8, .022, .012); }
}

function updateLevel521(dt) {
  const L = l521, w = level521; if (!L || !w) return; L.t += dt; if (state === 'game') { l52Cross(L, w); l52Wrap(L, w); } l52Air(L, w, dt); l52Shot(L, w, dt); l2Build(w, 2); if (state !== 'game') return;
  const moved = Math.hypot(cam.x - L.px, cam.y - L.py); L.px = cam.x; L.py = cam.y; L.walk += moved; const night = l52Night(), home = L.home;
  // ---- ひとりでいる時間。長いと少し色あせ、家で思い出にふれると戻る ----
  if (home) L.calm += dt; L.lone = Math.max(0, Math.min(1, L.lone + dt * (L.eased && home ? -.08 : home ? -.004 : L.t > 90 ? .0028 : 0))); const a = L.lone; fxFilter = a < .05 ? '' : `saturate(${(1 - a * .42).toFixed(2)}) brightness(${(1 - a * .06).toFixed(3)})`;
  if (!L.eased && home && (L.mem.size >= 3 || L.calm > 75)) { L.eased = 1; L.quiet = L.t + 8; toast('……肩の力が抜けていることに、気づいた。\nここがどこなのかは、分からない。それでも、もう少しだけ、大丈夫だと思えた。', 6.5); }
  if (a > .3) l52Say('lone1', 'ずいぶん長く、だれの声も聞いていない。', 4.5); if (a > .6) l52Say('lone2', '……今、だれかに名前を呼ばれなかったか。\n部屋には、テーブルしか無い。', 5); if (a > .9) l52Say('lone3', '自分の声が、思い出せなくなりそうだ。……どこか、落ち着ける所で休みたい。', 5);
  // ---- 気づくこと ----
  if (!night) {
    if (L.walk > 11) l52Say('day', '隣も、そのまた隣も、同じ色の壁だ。……家具は、テーブルしか無い。', 5); if (L.walk > 48) l52Say('far', 'もう、ずいぶん歩いた。階段も、窓も、一つも見つからない。', 4.5); if (L.t > 70 && L.walk > 25) l52Say('radio', '無線を試した。雑音すら、返ってこない。……ここには、ほかにも人が来ているはずなのに。', 5.5);
    const s = w.stubs.find(s => s.open && l52Gap(s) < 3.6); if (s && l52Say('stub', 'この先だけ、灯りが無い。……曲がり角の奥から、古い家の匂いがする。', 5)) noiseHit(2.4, 'lowpass', 170, 1, .09, .6);
    for (const o of ['num', 'party']) { const q = l52Near(w, o, 3); if (q && inView(q.x, q.y, 3.2, .7)) l52Say(o, o === 'party' ? 'このテーブルだけ、飾りつけられている。……風船が、揺れている。' : '天板に、大きな字が書いてある。……テーブルの下の床だけ、色が薄い。', 5); }
  } else {
    if (cam.y > L52.NY + 12.5) l52Say('night', 'カーペットの色も、壁も、変わった。……ここは、さっきまでの地下室ではない。\n小さな灯りが、奥へ続いている。', 6); const f = w.front; if (Math.hypot(cam.x - f.x - .5, cam.y - f.y - .5) < 4.2 && inView(f.x + .5, f.y + .5, 4.5, .8) && !solidLine(cam.x, cam.y, f.x + .5 - f.dir * .7, f.y + .5)) l52Say('front', '迷路の奥に、玄関がある。……灯りが、ついている。', 5);
    if (home) l52Say('home', '……知らない家だ。それなのに、どこに何があるのか、分かる気がする。', 5.5); const e = w.exit; if (e && Math.hypot(cam.x - e.x - .5, cam.y - e.y - .5) < 5 && inView(e.x + .5, e.y + .5, 6, .8)) l52Say('exit', '廊下の突き当たりだけが、赤い。……「EXIT」。', 5);
  }
  l52Swap(L, w, dt); l52Sound(L, w, dt); if (l52On(L) && !L.busy) setPrompt(useLabel());
}
const solidLine = (x0, y0, x1, y1) => { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / .12); for (let k = 1; k < n; k++) if (solid(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n)) return true; return false; };
const l52Near = (w, kind, r) => w.sprites.find(s => s.o && s.o.kind === kind && Math.abs(s.x - cam.x) < r && Math.hypot(s.x - cam.x, s.y - cam.y) < r);
// 通路 s の口までの距離（端のつながりも考える）
const l52Gap = s => { const { M, P } = L52, q = v => { const m = ((v % P) + P) % P; return Math.min(m, P - m); }; return Math.hypot(q(cam.x - M - s.x - 7.5), q(cam.y - M - s.y - 7.5)); };

// ---------- Day と Night の行き来。同じ形の通路の、同じ位置へ移すので、継ぎ目は見えない ----------
function l52Cross(L, w) {
  const { M, P, NX, NY, D } = L52, go = (x, y) => { L.px += x - cam.x; L.py += y - cam.y; cam.x = x; cam.y = y; };
  if (cam.x < D) { for (const s of w.stubs) { const x = ((cam.x - M - s.x) % P + P) % P, y = ((cam.y - M - s.y) % P + P) % P; if ((x >= 9 && x < 10 && y > 9.3 && y < 10) || (x >= 10 && x < 11 && y >= 9 && y < 11)) { L.from = s; go(NX + x, NY + y); return; } } return; }
  const x = cam.x - NX, y = cam.y - NY; if (y < 7 || y >= 9.1 || x < 7 || x >= 10) return; const o = w.stubs.filter(s => s.open), s = L.from && L.from.open && Math.random() < .5 ? L.from : pick(o); go(M + s.x + x, M + s.y + y);
}
// 開いている口を 1 つ閉じて、別の 1 つを開ける。どちらも、遠くて見えていないときだけ
function l52Swap(L, w, dt) {
  if ((L.swap -= dt) > 0) return; L.swap = 4; const n = l52Night(), far = s => n || l52Gap(s) > 15, c = w.stubs.find(s => !s.open), o = w.stubs.filter(s => s.open && far(s)); if (!c || !far(c) || !o.length) return; w.setStub(c, true); w.setStub(pick(o), false); L.swap = 50 + Math.random() * 40;
}
// Day の真ん中の一周ぶんから出たら反対側へ。組み立て済みの物は、作り直さずに一緒に動かす
function l52Wrap(L, w) {
  const { M, P, D } = L52; if (cam.x > D) return; const dx = cam.x < M ? P : cam.x >= M + P ? -P : 0, dy = cam.y < M ? P : cam.y >= M + P ? -P : 0; if (!dx && !dy) return; cam.x += dx; cam.y += dy; L.px += dx; L.py += dy;
  for (const p of w.lazy) { if (p.x > D) continue; const mx = dx ? (p.x < P ? P : -P) : 0, my = dy ? (p.y < P ? P : -P) : 0; for (const o of [p, p.fine, p.dyn2, p.o]) if (o) { o.x += mx; o.y += my; } for (const Q of [p.q, p.fine.q]) for (const q of Q) for (let k = 0; k < 12; k += 3) { q.P[k] += mx; q.P[k + 1] += my; } }
}
// 霧：Day は明るいクリーム色、Night は暗がり、家の中は薄い茶色。通路では、進んだぶんだけ混ぜる
function l52Air(L, w, dt) {
  const { M, P, NX, NY, D } = L52, n = cam.x > D, i = (cam.y | 0) * w.MW + (cam.x | 0); let p = n ? 1 : 0; const at = (x, y) => { if (x >= 7 && x < 11 && y >= 7 && y < 11) p = l52Prog(x, y); }; if (n) at(cam.x - NX, cam.y - NY); else for (const s of w.stubs) { const x = ((cam.x - M - s.x) % P + P) % P, y = ((cam.y - M - s.y) % P + P) % P; if (L52STUB.some(([a, b]) => (x | 0) === a && (y | 0) === b)) at(x, y); }
  L.home = n && w.homeAt[i] ? 1 : 0; L.hs += (L.home - L.hs) * (1 - Math.exp(-dt * 1.6)); if (!n) L.hs = 0; const h = L.hs, mixv = (a, b, t) => a + (b - a) * t; w.fogK = mixv(mixv(.02, .13, p), .05, h); for (let k = 0; k < 3; k++) w.fog[k] = mixv(mixv([150, 138, 116][k], [11, 8, 7][k], p), [34, 25, 17][k], h);
  if (humGain && actx && Math.abs((L.hum ?? 9) - p) > .1) { L.hum = p; humGain.gain.setTargetAtTime(.012 * (1 - p), actx.currentTime, .6); }
}

// ---------- 音 ----------
function l52Sound(L, w, dt) {
  const n = l52Night(), m = Math.random;
  if ((L.amb -= dt) < 0) { L.amb = 4 + m() * 3; noiseHit(4.8, 'lowpass', n ? 190 : 330, .6, n ? .045 : .03, 1.9); if (n && m() < .3) noiseHit(.3, 'bandpass', 260 + m() * 90, 7, .1, .08); }
  if (!n && (L.puck -= dt) < 0) { L.puck = 24 + m() * 34; noiseHit(1.1, 'bandpass', 1500, 1.2, .016, .3); setTimeout(() => { if (l52On(L)) { noiseHit(.06, 'bandpass', 2100, 7, .05, .001); noiseHit(.12, 'lowpass', 300, 1, .05, .002); } }, 1150); if (m() < .5) setTimeout(() => l52On(L) && l52Say('puck', '遠くの部屋で、円盤のぶつかる音がした。……だれかが、遊んでいるのだろうか。', 5), 1500); }
  if (!n) return; const c = l52Near(w, 'clock', 5), r = l52Near(w, 'record', 5.5), v = q => 1 / (1 + Math.hypot(q.x - cam.x, q.y - cam.y) ** 2 * .5) * (solidLine(cam.x, cam.y, q.x + q.o.n[0] * .3, q.y + q.o.n[1] * .3) ? .4 : 1);
  if ((L.tick -= dt) < 0) { L.tick += 1; if (c) noiseHit(.025, 'bandpass', L.tock ? 1750 : 1450, 9, .16 * v(c), .001); L.tock = !L.tock; }
  if (r && (L.song -= dt) < 0) { L.note = (L.note ?? -1) + 1; const N = [392, 494, 587, 494, 440, 523, 659, 523, 392, 494, 587, 784, 740, 587, 494, 440], f = N[L.note % 16] * (1 + Math.sin(L.t * 1.3) * .002); L.song = L.note % 8 === 7 ? 1.15 : .56; blip(f, .55, 'triangle', .035 * v(r)); if (L.note % 4 === 0) blip(f / 4, .9, 'sine', .04 * v(r)); if (m() < .4) noiseHit(.02, 'highpass', 3200, 1, .02 * v(r), .001); }
}

// ================= 出口 =================
function l52Out(text, sec, col, go) {
  const L = l521; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); doGlitch(.3); toast(text, 4.5); fadeTo(1, sec, col);
  setTimeout(() => { if (!l52On(L)) return; animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; cam.pitch = 0; go(); }, sec * 1000 + 500);
}
// テーブルの下へもぐり、床をすり抜ける
function l52Under(s, to, L) {
  if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); rustle(); const x0 = cam.x, y0 = cam.y, h0 = cam.h, x = s.o.x, y = s.o.y; let t = 0, f = 0; toast('テーブルの下に、もぐりこんだ。……床に、手ごたえが無い。', 3.5);
  animFn = dt => { if (!l52On(L)) { animFn = null; return; } t += dt; const q = Math.min(1, t / 1.5), k = q * q * (3 - 2 * q); cam.x = x0 + (x - x0) * k * .82; cam.y = y0 + (y - y0) * k * .82; cam.h = h0 + (.13 - h0) * Math.min(1, k * 1.4); if (t > 1.7) cam.h = .13 - (t - 1.7) * .09; if (t > 1.7 && !f) { f = 1; doGlitch(.5); noiseHit(1.3, 'lowpass', 260, 1, .3, .3); fadeTo(1, 1, '#000'); } if (t > 3.1) { animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; cam.pitch = 0; if (!l20Go(to, 'l521')) { cam.x = x0; cam.y = y0; cam.h = h0; L.busy = false; state = 'game'; fadeTo(0, .8); } } };
}
// Day のどこかの部屋へ戻る
function l52Back() {
  const L = l521, w = level521; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); noiseHit(.5, 'bandpass', 380, 4, .16, .06); fadeTo(1, 1, '#fff3dc');
  setTimeout(() => {
    if (!l52On(L)) return; const { M } = L52; let q = null; for (let t = 0; t < 400 && !q; t++) { const r = pick(w.rooms), x = M + r.x0 + .5 + Math.random() * (r.x1 - r.x0 - 1), y = M + r.y0 + .5 + Math.random() * (r.y1 - r.y0 - 1); if (!blockedAt(x, y)) q = { x, y, a: Math.atan2(M + (r.y0 + r.y1) / 2 - y, M + (r.x0 + r.x1) / 2 - x) }; }
    placePlayer(q || w.spawn); L.px = cam.x; L.py = cam.y; L.home = 0; L.hs = 0; l52Air(L, w, 1); l2Build(w, 60); L.busy = false; state = 'game'; fadeTo(0, 1.6, '#fff3dc'); L.quiet = L.t + 6; toast('扉の先は、あの明るい地下室だった。……振り返っても、扉は無い。', 5);
  }, 1300);
}
CELL_USE[T_L52BACK] = { label: () => l521 && !l521.busy ? '[E] 明るい扉を開ける' : '', use: l52Back };
CELL_USE[T_L52EXIT] = { label: () => l521 && !l521.busy ? '[E] 赤い扉を開ける' : '', use: () => { noiseHit(.6, 'lowpass', 220, 2, .4, .02); l52Out('重い扉が開いた。……赤い光と、サイレンのような音が、流れこんでくる。', 1.6, '#500', () => l20Go('Level !', 'l521')); } };

// ================= 長い台で、円盤を滑らせる =================
function l52Slide(s, L) {
  const w = level521, id = s.o.base; if (L.shot) return; let q = w.puck.get(id) || l52Rack(w, id), p = q.filter(p => p.a < -.7 && !p.off).pop();
  if (!p) { q.forEach((p, k) => Object.assign(p, { a: -.94 + (k >> 1) * .044, d: k & 1 ? .03 : -.03, off: false })); for (let k = 0; k < 4; k++) setTimeout(() => l52On(L) && noiseHit(.04, 'bandpass', 2000 + k * 120, 7, .12, .001), k * 90); toast('円盤を、手前に並べ直した。', 3); return; }
  L.shot = { q, p, v: 1.62 + Math.random() * .42, dv: -p.d * .45 + (Math.random() - .5) * .055 }; noiseHit(1.3, 'bandpass', 1700, 1.4, .1, .05);
}
function l52Shot(L, w, dt) {
  const S = L.shot; if (!S) return; const p = S.p; p.a += S.v * dt; p.d += S.dv * dt; S.v -= dt * .82; for (const o of S.q) if (o !== p && !o.off && Math.hypot(o.a - p.a, o.d - p.d) < .038 && o.a > p.a && S.v > .1) { const k = S.v; o.a = Math.min(1.06, o.a + k * .22); o.d += (o.d - p.d) * .5; S.v *= .3; if (o.a > 1.04 || Math.abs(o.d) > .09) { o.off = true; o.a = Math.min(1.06, o.a); } noiseHit(.05, 'bandpass', 2300, 8, .22, .001); }
  if (p.a > 1.05 || Math.abs(p.d) > .092) { p.off = true; p.a = Math.min(p.a, 1.06); p.d = Math.max(-.094, Math.min(.094, p.d)); L.shot = null; noiseHit(.1, 'lowpass', 320, 1.5, .3, .001); toast('溝に落ちた。……0 点。', 2.6); return; }
  if (S.v > 0) return; L.shot = null; const n = p.a > .933 ? 3 : p.a > .827 ? 2 : p.a > .42 ? 1 : 0; L.score = (L.score || 0) + n; toast(n ? `${n} 点。……合わせて ${L.score} 点。数えているのは、自分だけだ。` : '短い。線まで、届かなかった。', 3);
}

// ================= 触れるもの =================
const L52_TOUGH = ['体重をかけて押した。……びくともしない。', '縁を、力いっぱい叩いてみた。傷も付かない。手だけが、痛い。', '持ち上げようとした。……床から生えているように、動かない。', '脚を蹴ってみた。揺れもしない。……ずいぶん、丈夫だ。'];
const L52USE = {
  shuffle: '円盤を滑らせる', bar: 'カウンターの内側をのぞく', num: 'テーブルの下にもぐる', party: '飾りに触れる', work: '工具を見る', pool: '玉を転がす', pong: '球を弾ませる', card: 'カードをめくる',
  round: 'テーブルを押してみる', fold: 'テーブルを押してみる', coffee: 'テーブルを押してみる', console: 'テーブルを押してみる', trestle: 'テーブルを押してみる', oval: 'テーブルを押してみる', marble: 'テーブルを押してみる', nest: 'テーブルを押してみる', stack: 'テーブルを押してみる',
  sofa: 'ソファに触れる', tv: 'テレビのつまみを回す', books: '本棚を見る', fridge: '冷蔵庫を開ける', kit: 'やかんに触れる', dining: '食卓に手を置く', bed: '毛布に触れる', desk: '引き出しを開ける', ward: 'たんすを開ける', kotatsu: 'こたつに足を入れる', piano: '鍵盤を押す', record: 'レコードを聴く', clock: '振り子を見る', plant: '葉に触れる', coat: '上着に触れる', shoes: '小さな靴を見る', scope: '望遠鏡をのぞく', guitar: '弦を鳴らす', photos: '写真を見る', sew: '縫いかけの布を見る', easel: '描きかけの絵を見る', tank: '水槽をのぞく', win: '窓の外を見る', marks: '柱の印を見る', t_train: '汽車を走らせる', t_rings: '輪を重ねる', t_chest: '玩具箱を開ける', t_plush: 'ぬいぐるみを抱く',
};
const L52_MEM = {
  sofa: ['座面の片側だけが、へこんでいる。……いつも、同じ人が座っていたのだろう。'], tv: ['つまみを回すと、砂嵐の向こうに、夕方の番組の音だけが聞こえた。', '……画面に映ったのは、この部屋だ。ソファには、だれもいない。'], books: ['背表紙に、題名が無い。それなのに、好きだった一冊が、どれか分かる。', 'しおりの挟まったページを開いた。……続きを、ずっと忘れていた。'], fridge: ['中は空だ。それでも、開けたとき、夕飯の匂いがした。'], kit: ['やかんが、まだ温かい。……さっきまで、だれかが湯をわかしていたようだ。'], dining: ['いすは 4 つ。自分の席が、どれだったか。……考えるより先に、手が触れていた。'], bed: ['洗いたての毛布の匂いがする。……少しだけ、眠くなった。'], desk: ['引き出しに、短くなった鉛筆と、出せなかった手紙が入っている。宛名は、にじんで読めない。'], ward: ['樟脳の匂い。……袖を通したことのあるような、小さな上着が掛かっている。'], kotatsu: ['足もとが、温かい。……もう、立ちたくなくなる。', 'みかんは、減っていない。'], record: ['聴いたことのない曲なのに、次の音が分かる。'], clock: ['針は、いつ見ても、夕方の同じ時刻を指している。'], plant: ['土が湿っている。だれかが、水をやっている。'], coat: ['上着のポケットに、丸めた切符が入っている。……行き先は、読めない。'], shoes: ['大きな靴と、小さな赤い靴。きちんと、そろえて置いてある。'], scope: ['夜空ではなく、どこかの町が見えた。……一つだけ、明かりのついた窓がある。'], photos: ['写っているのは、景色だけだ。……撮った人が、すぐ後ろに立っている気がした。', 'この場所を、知っている。いつ行ったのかは、思い出せない。'], sew: ['縫いかけの、小さな袋だ。名札をつける所だけ、まだ空いている。'], easel: ['描きかけの風景だ。……窓の外の、見えなかった続きが描いてある。'], tank: ['魚が、ゆっくり泳いでいる。青い光が、手のひらに揺れた。'], win: ['月が出ている。……この階層に、空は無いはずなのに。'], marks: ['背の高さの印だ。いちばん上は、今の自分の、ちょうど胸のあたりで終わっている。'], t_train: ['木の車輪が、かたかたと鳴る。……片づけなさい、と言われた気がして、振り向いた。'], t_rings: ['大きい輪から、順に重ねた。……今度は、全部、合った。'], t_chest: ['いちばん底に、なくしたと思っていた玩具があった。'], t_plush: ['抱くと、少しだけ温かい。……名前を、思い出せそうだった。'],
};
const l52Door = () => { const c = facingCell(); return c && (c.t === T_L52BACK || c.t === T_L52EXIT) ? CELL_USE[c.t] : null; };
SPRITE_LABEL.l52obj = s => { const L = l521; if (!L || L.busy) return ''; const d = l52Door(); return d ? d.label() : L.shot && s.o.kind === 'shuffle' ? '' : `[E] ${L52USE[s.o.kind]}`; };
const L52_DO = {
  shuffle: l52Slide, num: (s, L) => l52Under(s, s.o.to, L),
  party() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, .2, 'triangle', .05), i * 110)); l52Out('指が、風船のひもに触れた。……どこかで、大勢の笑い声がする。', 1.6, '#ffe9a0', () => l20Go('Level Fun', 'l521')); },
  bar() { noiseHit(.05, 'bandpass', 2600, 9, .1, .001); toast(pick(['棚は、すべて空だ。瓶も、グラスも、一つも無い。', 'カウンターは、よく磨かれている。……客が来たことは、一度も無さそうだ。']), 4); },
  work() { noiseHit(.08, 'bandpass', 1900, 6, .16, .002); toast('工具は、壁にきちんと掛かっている。いくつか、抜けている。……改修は、途中で終わったようだ。', 4.5); },
  pool() { noiseHit(.05, 'bandpass', 2100, 9, .24, .001); setTimeout(() => noiseHit(.05, 'bandpass', 1700, 9, .1, .001), 420); toast('玉が、乾いた音を立てた。……キューは、1 本しか無い。', 3.5); },
  pong() { for (let k = 0; k < 6; k++) setTimeout(() => noiseHit(.03, 'bandpass', 1250, 9, .2 * .75 ** k, .001), 420 * (1 - .72 ** k)); toast('球が、軽く弾む。……打ち返す相手が、いない。', 3.5); },
  card() { rustle(); toast(pick(['めくったカードには、数字も、絵も無い。', '4 人分、配られている。……どの札も、まだ、だれも触っていない。']), 3.8); },
  piano() { [392, 494, 587].forEach((f, i) => setTimeout(() => blip(f, 1.1, 'triangle', .05), i * 190)); l52Mem('piano', '少し、音がずれている。……それでも、指が続きを覚えていた。'); },
  guitar() { [196, 247, 294, 392].forEach((f, i) => setTimeout(() => blip(f, .9, 'triangle', .045), i * 60)); l52Mem('guitar', '弦が、ゆるんでいる。……うまく弾けなかった曲を、思い出した。'); },
};
function l52Mem(kind, text) { const L = l521; L.mem.add(kind); L.lone = Math.max(0, L.lone - .06); toast(text, 5); }
SPRITE_USE.l52obj = s => {
  const L = l521; if (!L || L.busy) return; const d = l52Door(); if (d) return d.use(); const k = s.o.kind; if (L52_DO[k]) return L52_DO[k](s, L); const m = L52_MEM[k], n = L.cnt || (L.cnt = {}), i = n[k] = (n[k] ?? -1) + 1;
  if (m) { if (['fridge', 'desk', 'ward', 't_chest'].includes(k)) noiseHit(.3, 'bandpass', 420, 3, .14, .05); else if (k === 'tv') noiseHit(.7, 'bandpass', 2400, .5, .06, .05); else if (k === 'kit') noiseHit(.12, 'bandpass', 2300, 8, .1, .001); else rustle(); return l52Mem(k, m[i % m.length]); }
  noiseHit(.12, 'lowpass', 190, 1.5, .4, .002); L.push = (L.push ?? -1) + 1; toast(L52_TOUGH[L.push % 4], 3.6);
};

// ================= 入口：広告と招待カード（Level 4・Level 11） =================
// 広告を読むとカードを受け取れて、もう一度操作すると招待を受ける。out：その階層の「出る」処理
const L52AD = { read: new WeakSet() };
SPRITE_LABEL.ad521 = () => world && L52AD.read.has(world) ? '[E] 招待を受ける' : '[E] 招待カードを読む';
SPRITE_USE.ad521 = () => {
  if (state !== 'game') return; rustle(); if (!L52AD.read.has(world)) { L52AD.read.add(world); toast('「休憩室あります。広くて、静か。どなたでも、いつまででも」\n……カードの裏に、小さく「ご招待」と書いてある。住所は、無い。', 5.5); return; }
  const from = scene, w = world, text = 'カードを、ポケットに入れた。……まばたきをした、次の瞬間。'; if (from === 'level11') return l11Go(text, () => enterLevel521('l11'), '#fff3dc', 1.4);
  state = 'transition'; setPrompt(''); doGlitch(.4); toast(text, 4); fadeTo(1, 1.4, '#fff3dc'); setTimeout(() => { if (scene !== from || world !== w) return; animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; cam.pitch = 0; enterLevel521('l4'); }, 1900);
};
