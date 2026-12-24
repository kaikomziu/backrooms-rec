// ---------- Level 14η（潰えた闘争） ----------
// ・果てのない密林に、誰もいない野営地が点々と残る。人も、敵も出てこない（危険度 1）
// ・気温は 25〜35℃ で蒸し暑い。朝と夕方は霧。昼夜は約 9 分でめぐる（マルチは時計でそろえる）
// ・小屋と倉庫の物は、しばらくすると補充されている。発電機の燃料は 1 日ごと
// ・気をつけるもの：毒蛇（噛まれると足が重くなる。薬か、時間で治る）、つぼ形の花、泥の川のワニ、川面の大蛇。どれも命は取らない。虫は出さない
// ・入口：ほかの階層の壁に、まれに貼ってあるポスター（ファイルの末尾）
// ・出口：js/world/level14nmap.js の N14_EXITS（作った階層へは自動でつながる）
let level14n = null, l14n = null;
const L14N_T = { day: 300, dusk: 42, night: 156, dawn: 42 }, L14N_CY = 540, L14N_RE = 260;

function enterLevel14n(how) {
  const seed = levelSeed(), w = buildLevel14n(seed); w.seed = seed; level14n = w; world = w; scene = 'level14n'; animFn = null; fxFilter = ''; moveMul = 1;
  const L = l14n = { how, t: 0, clock: how === 'devnight' ? L14N_T.day + L14N_T.dusk + 20 : 40, msg: {}, got: {}, walk: 0, wild: 0, next: 170, busy: false, amb: 1, bird: 5, step: -1, poison: 0, stick: 0, gen: 1, sun: 0, croc: 0, crocX: 0, ana: { x: 60, t: 0 }, cd: 0, n: {} };
  w.blockFn = l14nBlock; setLevelName('LEVEL 14η'); saveProgress('level14n'); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; cam.h = w.eye + l14nH(cam.x, cam.y); n14Near(w); l14nTime(0, true); if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .5);
  state = 'transition'; doGlitch(.25); fadeTo(0, 2.4); setTimeout(() => { if (scene === 'level14n' && l14n === L && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  const m = { poster: '紙の向こうへ、体ごと倒れこんだ。……手をついたのは、濡れた芝の上だった。', l420: '草の海が途切れ、いつのまにか、木の壁に囲まれていた。', rewind: '……テープはここから続いている。密林の中の、誰もいない野営地だ。', devnight: '夜の密林。小屋の灯りだけが、ぽつんと点いている。' };
  setTimeout(() => { if (scene === 'level14n' && l14n === L) toast(m[how] || '蒸し暑い。白い空の下に、萱ぶきの小屋が並んでいる。……人の気配は、無い。', 5.5); }, 1700);
}
const l14nSay = (id, s, sec = 5) => { if (l14n.msg[id]) return false; l14n.msg[id] = true; toast(s, sec); return true; };
const l14nDeck = (x, y) => { const M = N14.M, bx = n14B(x - M), by = n14B(y - M); return level14n.decks.some(d => bx > d[0] && bx < d[2] && by > d[1] && by < d[3]); };
const l14nH = (x, y) => l14nDeck(x, y) ? .02 : n14H(level14n, x - N14.M, y - N14.M), l14nK = (x, y) => level14n.kind[n14I(x - N14.M, y - N14.M)];
function l14nBlock(x, y) {
  const w = level14n; if (!l14nDeck(x, y)) for (const [a, b] of [[0, 0], [.13, 0], [-.13, 0], [0, .13], [0, -.13]]) if (l14nK(x + a, y + b) > 3) return true;
  const P = N14.P, bx = n14B(x - N14.M), by = n14B(y - N14.M), cx = n14B(cam.x - N14.M), cy = n14B(cam.y - N14.M);
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const b = w.buck.get(((by | 0) + j + P) % P * P + ((bx | 0) + i + P) % P); if (b) for (const [a, c, r] of b) { const e = Math.hypot(n14W(bx - a), n14W(by - c)); if (e < r + .16 && e < Math.hypot(n14W(cx - a), n14W(cy - c))) return true; } }
  return false;
}
function l14nStep() {
  const k = l14nK(cam.x, cam.y), wet = l14nDeck(cam.x, cam.y);
  if (wet) { noiseHit(.07, 'bandpass', 420 + Math.random() * 80, 3, .24); noiseHit(.1, 'lowpass', 160, 1, .22); } else if (k === 2) { noiseHit(.12, 'highpass', 1900 + Math.random() * 700, .8, .055, .012); noiseHit(.1, 'lowpass', 200, 1, .18); } else if (k === 3) { noiseHit(.16, 'bandpass', 520 + Math.random() * 160, 1.6, .16, .02); noiseHit(.12, 'lowpass', 180, 1, .2); } else if (k === 1) { noiseHit(.09, 'bandpass', 900 + Math.random() * 300, 1, .1); noiseHit(.11, 'lowpass', 190, 1, .22); }
  else { noiseHit(.2, 'highpass', 1700 + Math.random() * 1200, .8, .1, .015); noiseHit(.12, 'lowpass', 210, 1, .2); }
}
// ================= 昼夜・霧・灯り =================
function l14nTime(dt, now) {
  const L = l14n, w = level14n, T = L14N_T, s = (a, b) => l20Sm(a, b, L.clock), old = L.clock; L.clock = MP.active ? (Date.now() / 1000) % L14N_CY : (L.clock + dt) % L14N_CY; if (L.clock < old - 60) { L.got.fuel = 0; L.day = (L.day || 0) + 1; }
  const d1 = T.day + T.dusk, n = w.night = L.night = s(T.day, d1) * (1 - s(d1 + T.night, L14N_CY)); lightLevel = 1 - .7 * n;
  // 霧は、朝と夕方
  const c = L.clock, m = w.mist = L.mist = Math.max(l20Sm(T.day - 60, T.day + 10, c) * (1 - l20Sm(T.day + 60, d1 + 60, c)), Math.max(l20Sm(d1 + T.night - 20, L14N_CY - 20, c), c < 60 ? 1 - l20Sm(8, 60, c) : 0));
  w.fogK = .019 + m * .062; const D = [178 + 14 * m, 192 + 8 * m, 186 + 14 * m], N = [40, 58, 82]; for (let k = 0; k < 3; k++) w.fog[k] = D[k] + (N[k] - D[k]) * n;
  if (L.gen > 0) L.gen -= dt / 620; const pow = L.gen > 0 ? 1 : 0; if (pow !== w.pow) { w.pow = pow; now = true; }
  const step = Math.round(n * 12); if (now || step !== L.step) { L.step = step; for (const b of w.all) { b.L = undefined; if (b.night) b.emit = pow ? .3 + n * .8 : 0; } }
}
const l14nMid = () => l14n.clock > L14N_T.day + L14N_T.dusk + 40 && l14n.clock < L14N_CY - L14N_T.dawn - 24;

// ================= 毎フレーム =================
function updateLevel14n(dt) {
  const L = l14n, w = level14n; if (!L || !w) return; L.t += dt; w.t = L.t; l14nTime(dt); l14nBeasts(dt); if (state !== 'game') return;
  // 端まで来たら、同じ景色の反対側へ
  const P = N14.P, M = N14.M; let ox = 0, oy = 0; if (cam.x < M) ox = P; else if (cam.x >= M + P) ox = -P; if (cam.y < M) oy = P; else if (cam.y >= M + P) oy = -P; if (ox || oy) { cam.x += ox; cam.y += oy; L.px += ox; L.py += oy; n14Near(w); }
  const x = cam.x, y = cam.y, moved = Math.hypot(x - L.px, y - L.py), bx = x - M, by = y - M; L.walk += moved; if (Math.hypot(x - w.nx, y - w.ny) > 1.5) n14Near(w); cam.h += (w.eye + l14nH(x, y) - cam.h) * (1 - Math.exp(-dt * 9));
  if (L.poison > 0 && (L.poison -= dt) <= 0) toast('足のしびれが、ようやく引いた。', 3.5); if (L.stick > 0) L.stick -= dt; moveMul = L.stick > 0 ? .12 : L.poison > 0 ? .62 : 1;
  // ---- 気づくこと ----
  if (L.walk > 14) l14nSay('hot', '三十度は、超えている。湿気で、服が肌に貼りつく。', 4.5); if (L.walk > 55) l14nSay('quiet', '火のあとも、毛布も、食器もある。……それなのに、どこにも、誰もいない。', 5);
  const D = n => n14W(bx - n.x) ** 2 + n14W(by - n.y) ** 2; for (const [k, s] of [['store', 'ここは、野営地の倉庫らしい。木箱が、天井まで積まれている。'], ['old', 'ほかより、ずっと古い野営地だ。壁の板に、炭で何か描いた跡がある。'], ['med', '寝台が並んでいる。手当てをする所だったようだ。']]) { const c = w.camps.find(q => q.k === k); if (D(c) < 40) l14nSay(k, s); }
  if (L.mist > .7) l14nSay('mist', '霧が出てきた。木の奥が、白く溶けていく。', 4); if (L.night > .6) { if (l14nSay('night', w.pow ? '日が落ちた。小屋の電球が、ひとりでに点いた。' : '日が落ちた。発電機が止まっていて、灯りは点かない。', 4.5)) L.msg.night = true; } else if (L.night < .1) delete L.msg.night;
  if (L.gen <= 0) { if (l14nSay('gen', '遠くで、発電機の音が途切れた。燃料が切れたらしい。', 4)) noiseHit(.7, 'lowpass', 90, 1, .2, .1); } else delete L.msg.gen;
  // ---- 紅葉をたどる ----
  const mp = l20Has(N14_EXITS.maple.to) ? D(w.maple) : 1e9; if (mp < 900) l14nSay('leaf', '足もとに、赤い葉が落ちている。……この森に、紅葉する木なんて、あっただろうか。', 5); if (mp < 1.7) return l14nOut('maple', l14nBack(w.maple, 4.6));
  // ---- 道の無い所を歩き続ける ----
  const wild = w.clear[n14I(bx, by)] > .5; if (wild) { L.wild += moved; L.last = L.last || { x, y }; if (L.wild > 30) l14nSay('wild', '道が、無くなった。どちらを向いても、同じ緑だ。', 4); if (L.wild > L.next) { L.next = L.wild + 45; if (l20Has(N14_EXITS.mid.to) && l14nMid() && Math.random() < .3) return l14nOut('mid', l14nBack(w.camps[0], 5.4)); if (l20Has(N14_EXITS.ran.to) && Math.random() < .2) return l14nOut('ran', l14nBack(w.camps[0], 5.4)); } }
  L.px = cam.x; L.py = cam.y; l14nSound(dt); if (scene === 'level14n' && l14n === L && !L.busy) setPrompt(useLabel());
}
const l14nBack = (p, r) => { for (let k = 0; k < 40; k++) { const a = Math.PI / 2 + k * .7, q = r + (k >> 3) * .4, x = N14.M + n14B(p.x) + Math.cos(a) * q, y = N14.M + n14B(p.y) + Math.sin(a) * q; if (!l14nBlock(x, y) && !level14n.all.some(b => b.solid && Math.abs(n14W((b.x0 + b.x1) / 2 - x)) < (b.x1 - b.x0) / 2 + .3 && Math.abs(n14W((b.y0 + b.y1) / 2 - y)) < (b.y1 - b.y0) / 2 + .3)) return { x, y, a }; } return { ...level14n.spawn }; };

// ================= 生き物：近づかなければ、何もしない =================
function l14nBeasts(dt) {
  const L = l14n, w = level14n, M = N14.M, bx = cam.x - M, by = cam.y - M, play = state === 'game'; L.cd = Math.max(0, L.cd - dt);
  for (const s of w.snakes) { const d = Math.hypot(n14W(s.x - bx), n14W(s.y - by)); if (d < 2.6 && play && L.cd <= 0) { L.cd = 9; noiseHit(1.1, 'highpass', 5200, 1, .07, .12); l14nSay('snake', '……草むらから、しゅう、と息の音がする。蛇だ。それ以上、近づかないほうがいい。', 4.5); } if (d < .62 && play && !(s.t > L.t)) { s.t = L.t + 25; L.poison = 75; thump(0); doGlitch(.3); toast('足首を、噛まれた。じわじわと、しびれてくる。……薬か包帯が、どこかの小屋にあるはずだ。', 5.5); } }
  // ワニ：川を行き来する。岸のすぐそばに立つと、跳ねて脅かす
  const c = w.croc, tx = L.crocX = L.crocX + dt * .22, X = n14B(tx * 1), ph = Math.sin(L.t * .5) * .3; c.x = X; c.y = n14B(w.riv(X) + ph); c.f = false; const d = Math.hypot(n14W(c.x - bx), n14W(c.y - by)); c.z = N14.WL - (L.croc > 0 ? 0 : .05) + Math.sin(L.t * 1.3) * .012 + (L.croc > 0 ? Math.sin(Math.min(1, L.croc) * 3.14) * .16 : 0);
  if (L.croc > 0) L.croc -= dt; if (d < 6 && play) l14nSay('croc', '濁った水面に、目が二つ、浮いている。……ワニだ。', 4); if (d < 2.6 && play && L.croc <= 0 && L.cd <= 0 && !l14nDeck(cam.x, cam.y)) { L.cd = 12; L.croc = 1.1; noiseHit(.6, 'bandpass', 600, .8, .4, .01); noiseHit(.3, 'lowpass', 160, 1, .4); doGlitch(.3); toast('水が跳ねた。慌てて、岸から下がった。', 3.5); const a = by > c.y ? 1 : -1; if (!blockedAt(cam.x, cam.y + a * .8)) { cam.y += a * .8; L.py = cam.y; } }
  // 大蛇：川面に、背中だけがうねって通る。めったに見えない
  const A = L.ana; A.t += dt; const on = (L.t + 40) % 150 < 26, ax = A.x + ((L.t + 40) % 150) * .8 + ((L.t / 150) | 0) * 37; w.ana.forEach((q, k) => { const u = n14B(ax - k * .78); q.x = u; q.y = n14B(w.riv(u) - .5 + Math.sin(L.t + k) * .16); q.z = on ? N14.WL - .22 + Math.sin(L.t * 1.7 - k * 1.1) * .11 : -9; }); if (on && play) { const q = w.ana[2], e = Math.hypot(n14W(q.x - bx), n14W(q.y - by)); if (e < 9) l14nSay('ana', '……今、川の中を、とても長いものが通っていった。丸太ではない。', 5); }
}
function l14nSound(dt) {
  const L = l14n, w = level14n, on = f => () => { if (scene === 'level14n') f(); }, bx = cam.x - N14.M, by = cam.y - N14.M;
  if ((L.amb -= dt) < 0) { L.amb = 3.6 + Math.random() * 2.4; noiseHit(4.6, 'lowpass', 380, .6, .05, 1.8); noiseHit(3.2, 'highpass', 2600, .5, .013 + Math.random() * .014, 1.4); }
  const r = Math.abs(n14W(by - w.riv(n14B(bx)))); if (r < 11 && (L.wt = (L.wt || 0) - dt) < 0) { L.wt = 1.5; noiseHit(2.1, 'bandpass', 480 + Math.random() * 160, .7, .1 * (1 - r / 11) ** 1.3, .5); }
  const g = w.camps[1], gd = Math.hypot(n14W(bx - g.x - 5), n14W(by - g.y + 4)); if (L.gen > 0 && gd < 13 && (L.gt = (L.gt || 0) - dt) < 0) { L.gt = .16; noiseHit(.09, 'lowpass', 120, 2, .16 * (1 - gd / 13) ** 1.5); }
  if (level14n.fires.some(f => f.on && Math.hypot(n14W(f.x - bx), n14W(f.y - by)) < 6) && Math.random() < dt * 6) noiseHit(.04, 'highpass', 2200 + Math.random() * 2000, 2, .05);
  // 鳥の声（昼）と、遠くのふくろう・蛙（夜）
  if ((L.bird -= dt) < 0) { L.bird = 9 + Math.random() * 15; if (L.night > .5) { if (Math.random() < .5) [0, 480].forEach((t, i) => setTimeout(on(() => blip(322 - i * 16, i ? .6 : .3, 'sine', .02)), t)); else for (let k = 0; k < 4; k++) setTimeout(on(() => blip(190 + (k & 1) * 26, .12, 'triangle', .02)), k * 260); } else if (Math.random() < .5) for (let k = 0; k < 4; k++) setTimeout(on(() => blip(1250 + k * 170, .16, 'sine', .014)), k * 210); else for (let k = 0; k < 3; k++) setTimeout(on(() => { noiseHit(.16, 'bandpass', 1150 - k * 90, 7, .06); blip(740 - k * 60, .15, 'sawtooth', .008); }), k * 330); }
}

// ================= 出口 =================
function l14nOut(id, back, sec = 1.6) {
  const L = l14n, E = N14_EXITS[id], ok = E.to.filter(n => l20Has(n)), to = pick(ok.length ? ok : E.to); if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, sec); toast(E.x, 4.5);
  setTimeout(() => {
    if (scene !== 'level14n' || l14n !== L) return; animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; if (l20Go(to, 'l14n')) return;
    unlockMouse(); showMsg(`<div>${l20Name(to)}</div><div class="jp">${E.x}<br>この先（${to}）は……まだ作られていません。</div><div class="k">PRESS ENTER</div>`, () => { if (scene !== 'level14n' || l14n !== L) return; placePlayer(back); cam.h = level14n.eye + l14nH(cam.x, cam.y); L.px = cam.x; L.py = cam.y; n14Near(level14n); L.busy = false; L.wild = 0; L.next = 170; l14nTime(0, true); state = 'game'; fadeTo(0, 1.6); toast('……気がつくと、野営地の近くに立っていた。', 4); });
  }, sec * 1000 + 900);
}

// ================= 触れるもの =================
const l14nBag = () => `（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, l14nWho = s => s.id ||= `${s.o}${s.k ?? ''}${Math.round(n14B(s.x))}_${Math.round(n14B(s.y))}`;
// 物をもらう。しばらくすると、また置いてある
const l14nTake = (s, L, fn, empty = '……さっき取ったばかりだ。まだ、補充されていない。') => { const k = l14nWho(s); if (L.got[k] && L.t - L.got[k] < L14N_RE) return toast(empty, 3); const again = L.got[k]; L.got[k] = L.t || .01; rustle(); fn(again); l110Save(); };
const L14N_FRUIT = { banana: ['バナナ', '皮をむくと、驚くほど甘い匂いがした。'], pine: ['パイナップル', '落ちていた鉈で割った。汁が、手首までたれてくる。'], mango: ['マンゴー', '木になったまま、熟しきっている。'], dragon: ['ドラゴンフルーツ', '赤い皮の中に、黒い粒の混じった白い実。さっぱりしている。'], papaya: ['パパイヤ', '割ると、鮮やかな橙色だった。'], cacao: ['カカオの実', '白い果肉は甘酸っぱい。種は、とても苦い。'] };
const L14N_LB = { diary: 'ノートを開く', map: '壁の地図を見る', shelf: '棚を調べる', canteen: '水筒を取る', loft: '高床の小屋をのぞく', crate: '木箱を開ける', bed: '寝床に横になる', street: '街灯に触れる', choco: 'チョコレートの棚', ration: '糧食の箱', medkit: '救急箱を開ける', camera: 'カメラを手に取る', uniform: 'たたまれた服を見る', gear: '野営の道具を見る', fuel: '燃料の缶', ammo: '空の弾薬箱を見る', tent: '天幕をのぞく', door: '閉まった扉を開ける', old: '木箱を開ける', well: '井戸の水をくむ', cot: '寝台に横になる', reed: '葦の寝床を調べる', kitchen: '鍋のふたを取る', pond: '池の水を飲む', trap: 'つぼ形の花に触れる' };
SPRITE_LABEL.n14obj = s => { const L = l14n; if (!L || L.busy) return ''; const o = s.o; return '[E] ' + (o === 'fruit' ? L14N_FRUIT[s.f][0] + 'を取る' : o === 'fire' ? (l14nFire(s).on ? '火を消す' : '焚き火に火をつける') : o === 'gen' ? (L.fuel ? '発電機に燃料を入れる' : '発電機を見る') : o === 'sun' ? (L.sun ? '太陽の絵に手を当てる' : '炭で、壁に太陽を描く') : L14N_LB[o]); };
const l14nFire = s => level14n.fires.reduce((a, b) => Math.hypot(n14W(a.x + N14.M - s.x), n14W(a.y + N14.M - s.y)) < Math.hypot(n14W(b.x + N14.M - s.x), n14W(b.y + N14.M - s.y)) ? a : b);
async function l14nRest(text) {
  const L = l14n; if (state === 'talk') return; talkOpen(); L.busy = true; const night = L.night > .4 || L.mist > .6 && L.clock > 200, k = await ask([night ? '朝まで眠る' : '夜まで休む', 'やめる'], '', text); if (l14n !== L || scene !== 'level14n') return; if (TALK.on) talkClose(); L.busy = false; if (k) return;
  L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.3); setTimeout(() => { if (scene !== 'level14n' || l14n !== L) return; if (!MP.active) { L.clock = night ? 20 : L14N_T.day + L14N_T.dusk + 6; if (night) L.got = {}; } L.poison = 0; l14nTime(0, true); L.busy = false; state = 'game'; fadeTo(0, 1.8); toast(MP.active ? '少しだけ、目を閉じた。体が、軽くなる。' : night ? '霧の匂いで、目が覚めた。朝だ。……毛布が、一枚増えている気がする。' : '目を開けると、あたりはもう、暗くなっていた。', 5); }, 1900);
}
const L14N_DO = {
  diary: (s, L) => { const a = ['「三日目。まだ、誰も来ない。無線には、海の音だけが入る。」', '「十九日目。倉庫の箱が、朝になると、また増えている。誰が運んでいるのか、見張ったが、見えなかった。」', '「四十日目。私たちは、何のために、ここへ来たのだったか。」', '「赤い葉を見た者は、それを追っていった。戻らなかったが、悲しそうでは、なかった。」', '「古い野営地の壁に、太陽を描く。あれは、帰り道のしるしだ。手を当てると、落ちる。」', '最後のページには、何も書かれていない。……闘いは、終わったのだろう。']; toast(a[(L.n.diary = (L.n.diary || 0) + 1) - 1 - (((L.n.diary - 1) / a.length) | 0) * a.length], 6.5); },
  map: (s, L) => { const c = level14n.camps, b = [cam.x - N14.M, cam.y - N14.M], dir = p => { const a = Math.atan2(n14W(p.y - b[1]), n14W(p.x - b[0])); return ['東', '南東', '南', '南西', '西', '北西', '北', '北東'][Math.round(a / (Math.PI / 4) + 8) % 8]; }; toast(`手描きの地図だ。赤い印が四つ。ここと、${dir(c[1])}に「倉庫」、${dir(c[2])}に「古い営地」、${dir(c[3])}に「手当て」。泥の川に、橋が二つ。${l20Has(N14_EXITS.maple.to) ? dir(level14n.maple) + 'に、小さく赤い葉の絵。' : ''}`, 8.5); },
  shelf: (s, L) => l14nTake(s, L, () => { l110s.bagW++; l110s.bagF++; toast(`瓶入りのアーモンドウォーターと、干した果物があった。${l14nBag()}`, 4); }), canteen: (s, L) => l14nTake(s, L, () => { l110s.bagW++; toast(`水筒は、冷たい水で満たされていた。${l14nBag()}`, 3.5); }),
  loft: (s, L) => l14nTake(s, L, () => { addBattery(.35); l110s.bagF++; toast(`はしごに足をかけて、のぞいた。毛布と、乾電池と、缶詰が一つ。${l14nBag()}`, 4.5); }), crate: (s, L) => l14nTake(s, L, () => { l110s.bagF++; addBattery(.2); toast(`木箱には、缶詰と、古い電池が入っていた。${l14nBag()}`, 4); }), old: (s, L) => l14nTake(s, L, () => { addBattery(.25); toast('炭のかけらと、電池が一つ。……炭は、ポケットに入れた。', 4); }),
  bed: () => l14nRest('布を渡しただけの寝床だ。思ったより、寝心地がいい。'), cot: () => l14nRest('毛布は、乾いた匂いがする。……誰かが、今朝たたんだようだ。'), street: () => toast('黒い鉄の街灯。どこにも、電線はつながっていない。……ここだけ、街の一部のようだ。', 5),
  choco: (s, L) => l14nTake(s, L, () => { l110s.bagF += 2; toast(`銘柄の無い、銀紙のチョコレート。暑いのに、溶けていない。${l14nBag()}`, 4.5); }), ration: (s, L) => l14nTake(s, L, () => { l110s.bagF += 3; toast(`一九九〇年代の、軍隊の携行食らしい。袋は、新品のようだ。${l14nBag()}`, 5); }),
  medkit: (s, L) => { if (L.poison > 0) { L.poison = 0; rustle(); return toast('軟膏を塗って、包帯を巻いた。しびれが、すっと引いていく。', 4.5); } toast('絆創膏、軟膏、解熱剤、包帯。……噛まれたら、ここへ戻ってこよう。', 4.5); },
  camera: (s, L) => { L.n.cam = (L.n.cam || 0) + 1; noiseHit(.03, 'highpass', 3000, 1, .3); setTimeout(() => { if (scene === 'level14n') noiseHit(.05, 'bandpass', 1600, 2, .2); }, 90); doGlitch(.12); toast(['一眼レフのカメラだ。のぞくと、ファインダーの中にだけ、人が並んでいる。……目を離すと、誰もいない。', 'もう一枚。今度は、誰も写らなかった。', 'フィルムの残りは、いつ見ても、十二枚のままだ。'][Math.min(2, L.n.cam - 1)], 5.5); },
  uniform: () => toast('洗って、たたまれた軍服。名札の所だけ、きれいに切り取られている。', 4.5), gear: () => toast('縄、鉈、飯盒、防水布。どれも、すぐに使えるように並べてある。', 4), ammo: () => toast('空になった薬莢ばかりが、入っている。……使い終わった物だけが、ここに残っている。', 4.5),
  fuel: (s, L) => { if (L.fuel) return toast('燃料の缶は、もう持っている。', 2.5); if (L.got.fuel) return toast('缶は空だ。……明日の朝には、また満たされているだろう。', 3.5); L.got.fuel = L.t || .01; L.fuel = true; rustle(); toast('燃料の缶を持った。発電機に入れられる。', 3); },
  gen: (s, L) => { if (!L.fuel) return toast(L.gen > 0 ? `発電機が、低くうなっている。燃料は、あと${L.gen > .6 ? 'たっぷり' : L.gen > .25 ? '半分くらい' : '少し'}。` : '発電機は、止まっている。燃料の缶が、隣にあるはずだ。', 3.5); L.fuel = false; L.gen = 1; noiseHit(1.1, 'bandpass', 380, 1, .14, .1); setTimeout(() => { if (scene !== 'level14n') return; for (let k = 0; k < 6; k++) setTimeout(() => noiseHit(.12, 'lowpass', 110, 2, .3), k * 120); l14nTime(0, true); }, 900); toast('燃料を入れて、ひもを引いた。……エンジンが、息を吹き返す。', 4); },
  tent: (s, L) => l14nTake(s, L, () => { if (s.k === 1) { l110s.bagW++; toast(`寝袋と、半分残った水筒。水だけもらった。${l14nBag()}`, 4); } else if (s.k === 2) { addBattery(.3); toast('枕もとに、懐中電灯があった。電池だけ抜き取った。', 4); } else { l110s.bagF++; toast(`日付の無い手紙と、乾パン。……手紙は、置いていく。${l14nBag()}`, 4.5); } }),
  reed: () => toast('葦を立てかけただけの、低い寝床。寝ていた人の形に、草がへこんでいる。', 4.5), kitchen: (s, L) => l14nTake(s, L, () => { l110s.bagF++; toast(`鍋の中の豆の煮込みは、まだ温かい。……誰が、作ったのだろう。${l14nBag()}`, 5); }, '鍋は空だ。洗って、伏せてある。'),
  well: (s, L) => { gulp(); l110s.bagW = Math.max(l110s.bagW, 5); l110Save(); toast(`桶を引き上げた。澄んだアーモンドウォーターだ。空き瓶にも、いっぱいまで詰めた。${l14nBag()}`, 4.5); }, pond: () => { gulp(); toast('手ですくって飲んだ。ほんのり、アーモンドの味がする。', 3.5); },
  fire: (s, L) => { const f = l14nFire(s); f.on = !f.on; l14nTime(0, true); f.on ? noiseHit(.8, 'highpass', 1800, .8, .12, .1) : noiseHit(1.2, 'highpass', 3000, .7, .12, .02); if (f.on && !L.n.fire) { L.n.fire = 1; toast('薪は、乾いていた。すぐに火がまわる。……輪になって座る、丸太がいくつもある。', 4.5); } },
  fruit: (s, L) => l14nTake(s, L, () => { l110s.bagF++; toast(`${L14N_FRUIT[s.f][0]}を取った。${L14N_FRUIT[s.f][1]}${l14nBag()}`, 4.5); }, 'もう、熟した実は無い。しばらくすれば、また実るだろう。'),
  trap: (s, L) => { L.stick = 3.2; noiseHit(.5, 'bandpass', 300, 3, .24, .02); doGlitch(.15); toast('ふたが閉じて、手をくわえこまれた。……ねばつく。ゆっくり、引き抜くしかない。', 4); },
  door: (s, L) => { noiseHit(1.1, 'bandpass', 330, 7, .2, .1); L.n.door = 1; l14nOut('door', s.back); },
  sun: (s, L) => { const w = level14n; if (!L.sun) { L.sun = 1; for (let k = 0; k < 8; k++) setTimeout(() => { if (scene === 'level14n') noiseHit(.14, 'bandpass', 2400, 2, .1, .03); }, k * 190); setTimeout(() => { if (level14n === w) w.sunBox.tex = N14T.sun; }, 1500); return toast('壁の跡をなぞって、丸と、十本の線を描いた。……太陽のしるしだ。', 4.5); }
    if (w.sunBox.tex !== N14T.sun) return; L.sun = 0; const A = cam.h; let t = 0; state = 'transition'; animFn = dt => { if (scene !== 'level14n' || l14n !== L) { animFn = null; return; } t += dt; cam.h = A - t * t * 1.4; if (t > 1.4) { animFn = null; } }; const back = l14nBack(w.camps[2], 5.6); l14nOut('sun', back, 1.1); },
};
SPRITE_USE.n14obj = s => { const L = l14n; if (!L || L.busy) return; L14N_DO[s.o]?.(s, L); };
FLOOR_USE.push({ label: () => scene === 'level14n' && l14n && !l14n.busy && !l14nDeck(cam.x, cam.y) && l14nK(cam.x + Math.cos(cam.a) * .7, cam.y + Math.sin(cam.a) * .7) === 4 ? '[E] 川の水を見る' : '', use: () => toast('泥で濁った川だ。底が見えない。……飲むのは、やめておこう。', 3.5) });

// ================= 入口：ほかの階層の壁のポスター =================
// 密林を背にした、顔の無い人影の絵。触れると、ときどき、体が向こうへ抜ける
let n14PostW = null; const N14_HOST = new Set(['level0', 'level1', 'level2', 'level4', 'level5']);
function n14PosterTex(base) {
  return withMip(canvasTex(base.near || base, c => { const g = c.createLinearGradient(0, 22, 0, 100); g.addColorStop(0, '#d9b45a'); g.addColorStop(1, '#b0522e'); c.fillStyle = '#e4d8b8'; c.fillRect(34, 16, 60, 88); c.fillStyle = g; c.fillRect(38, 20, 52, 66); c.save(); c.beginPath(); c.rect(38, 20, 52, 66); c.clip(); c.fillStyle = '#2c3c22'; for (let k = 0; k < 9; k++) { c.beginPath(); c.ellipse(40 + k * 6, 84 - (k * 37 % 11), 6, 13, (k % 3 - 1) * .4, 0, 7); c.fill(); } c.fillStyle = '#1e1a18'; c.beginPath(); c.ellipse(64, 48, 9, 11, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(42, 86); c.quadraticCurveTo(46, 62, 64, 60); c.quadraticCurveTo(82, 62, 86, 86); c.fill(); c.restore(); l20Text(c, [['潰えた闘争', 64, 95, 10, '#7a2a1e', 50]]); }));
}
// 階層に入るたびに 1 回だけ：4 回に 1 回ほど、歩いて行ける壁の 1 つに貼る
function n14Poster() {
  if (n14PostW === world || !N14_HOST.has(scene) || state !== 'game') return; n14PostW = world; const w = world, R = mulberry32((lastSeed || 1) ^ 0x14e7a); if (R() > (n14Poster.force ? 1 : .27) || !w.map.length || !w.tex.walls) return;
  const D = bfs(w, cam.x | 0, cam.y | 0), c = []; for (let y = 1; y < w.MH - 1; y++) for (let x = 1; x < w.MW - 1; x++) { const d = D[y * w.MW + x]; if (d < 8 || d > 34) continue; for (const [dx, dy, f] of [[1, 0, 0], [-1, 0, 1], [0, 1, 2], [0, -1, 3]]) { const i = (y + dy) * w.MW + x + dx; if (w.map[i] === T_WALL && !(w.cellTex && w.cellTex.has(i)) && !(w.faceTex && w.faceTex.has(i * 4 + f)) && !w.sprites.some(s => Math.hypot(s.x - x - .5, s.y - y - .5) < 1.6)) c.push([x, y, dx, dy, f, i]); } } if (!c.length) return;
  const [x, y, dx, dy, f, i] = c[(R() * c.length) | 0]; w.faceTex = w.faceTex || new Map(); w.faceTex.set(i * 4 + f, n14PosterTex(w.tex.walls[w.wallVar[i]] || w.tex.walls[0])); w.sprites.push({ x: x + .5 + dx * .46, y: y + .5 + dy * .46, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: 'n14post' }); w.n14Post = { x: x + .5, y: y + .5, a: Math.atan2(dy, dx) };
}
SPRITE_LABEL.n14post = '[E] ポスターに触れる';
let n14Try = 0;
SPRITE_USE.n14post = () => {
  if (state !== 'game') return; if (Math.random() > .3 && ++n14Try < 5) { rustle(); return toast(pick(['密林を背に立つ、顔の無い人の絵。……紙が、少し湿っている。', '指先が、紙に沈んだ気がした。すぐに、ただの壁に戻る。', '紙の向こうから、葉のこすれる音がする。', '「潰えた闘争」。それだけが、下に刷られている。']), 4); }
  n14Try = 0; state = 'transition'; setPrompt(''); const s0 = scene; noiseHit(1.2, 'lowpass', 300, 1, .2, .3); doGlitch(.8); fadeTo(1, 1.2); toast('手が、紙の向こうへ抜けた。……そのまま、体ごと引きこまれる。', 4); setTimeout(() => { if (scene === s0) { animFn = null; enterLevel14n('poster'); } }, 2000);
};
