// ---------- Level 333η（子空） ----------
// ・青空の壁紙と緑のカーペットの、子供部屋のような小部屋がどこまでも続く。危険度 3/5
// ・長くいると、気持ちが変わっていく（L.mood）。玩具で遊んでいると楽しく・ぼんやりし、遊ばずにいると悲しく・いやになる（L.tone：1 楽しい / -1 悲しい）
// ・白いマネキンが 1 体だけいる。見られている間は動かず、目を離すと、歩くより遅い速さで近づいてくる。3 回つかまると記録が終わる
// ・一部の部屋では、天井から水銀が漏れている
// ・出口：壁紙の雲が動いている壁 → The Void。壁紙で隠された扉 → 334η / 積み木を積み上げる → 123η / 強く帰りたいと願うと現れるエレベーター → 1216η は、行き先を作って登録すると現れる
// ・入口：Level 263η（肉喰石殿）の古いベビーカーと、Level 334η（The Blue Room）の継ぎ目。Level 📦η（手作りのダンジョン）の怒鳴り声に謝ったとき。332η は未作成
let level333 = null, l333 = null;
const L33TO = { hid: 'Level 334 η', toy: 'Level 123 η', lift: 'Level 1216 η' }, L33TOP = 6;      // L33TOP：積み木を何回積めるか
const l33On = L => scene === 'level333' && l333 === L, l33Say = (id, s, sec = 5) => { const L = l333; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1.5; toast(s, sec); return true; };

function enterLevel333(how) {
  const w = buildLevel333(levelSeed()); w.seed = lastSeed; level333 = w; world = w; scene = 'level333'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false;
  const L = l333 = { how, t: 0, msg: {}, quiet: 0, walk: 0, busy: false, mood: 0, tone: -1, play: 0, playT: 0, amb: 3, box: 16, drip: 1, still: 0, slow: 0, hits: 0, hitT: 0, d: null, dT: 55, path: null, pathT: 0 };
  const wall = w.blockFn; w.blockFn = (x, y, r) => wall(x, y, r) || !!(L.d && Math.hypot(x - L.d.x, y - L.d.y) < .2 && Math.hypot(x - L.d.x, y - L.d.y) < Math.hypot(cam.x - L.d.x, cam.y - L.d.y));
  setLevelName('LEVEL 333η'); saveProgress('level333'); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; l2Build(w, 60); if (humGain) humGain.gain.setTargetAtTime(.01, actx.currentTime, .5);
  state = 'transition'; doGlitch(.4); fadeTo(0, 2.2, '#fff'); setTimeout(() => { if (l33On(L) && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  setTimeout(() => { if (l33On(L)) { L.quiet = L.t + 7; toast(how === 'rewind' ? '……テープはここから続いている。青空の壁紙の、小さな部屋だ。' : how === 'l263' ? '石の床が、やわらかいカーペットに変わっていた。……青空の壁紙の、子供部屋だ。ベビーカーは、どこにも無い。' : how === 'lbox' ? '怒鳴り声は、もう聞こえない。……青空の壁紙の、子供部屋だ。段ボールの匂いだけが、まだ残っている。' : how === 'l334' ? '青空の壁紙の部屋に、戻ってきた。……色が多すぎて、目が痛い。' : '緑のカーペットに、青空の壁紙。……子供部屋、のようだ。子供は、いない。', 5.5); } }, 1700);
}
function l33Step() { noiseHit(.11, 'lowpass', 300, 1, .15, .008); noiseHit(.09, 'bandpass', 900 + Math.random() * 300, .8, .03, .01); }

function updateLevel333(dt) {
  const L = l333, w = level333; if (!L || !w) return; L.t += dt;
  if (state === 'game') l33Wrap(L, w); l2Build(w, 2); if (L.d) w.parts.push(l33DollPart(w, L.d)); if (state !== 'game') return;
  const moved = Math.hypot(cam.x - L.px, cam.y - L.py); L.px = cam.x; L.py = cam.y; L.walk += moved; L.slow = Math.max(0, L.slow - dt); moveMul = L.slow > 0 ? .65 : 1;
  // ---- 気持ちの変化 ----
  if (L.play && (L.playT -= dt) < 0) { L.play--; L.playT = 55; } if (L.t > 45) L.mood = Math.min(1, L.mood + dt * .0042); L.tone += ((L.play >= 3 ? 1 : -1) - L.tone) * (1 - Math.exp(-dt * .12));
  const e = L.mood * L.tone, a = Math.abs(e); fxFilter = a < .04 ? '' : e > 0 ? `saturate(${(1 + a * .5).toFixed(2)}) brightness(${(1 + a * .07).toFixed(3)}) blur(${(a * .7).toFixed(2)}px)` : `saturate(${(1 - a * .55).toFixed(2)}) brightness(${(1 - a * .13).toFixed(3)})`;
  if (e < -.2) l33Say('a1', '……なんだか、悲しい。ここに自分の場所はないと、言われている気がする。', 5); if (e < -.45) l33Say('a2', '玩具の色が、いやに目につく。……早く、ここを出たい。', 4.5); if (e < -.75) l33Say('a3', '青空が、気持ち悪い。……ここは、空ではない。', 4.5);
  if (e > .15) l33Say('c1', '体が軽い。何をしても、叱られない気がする。', 4.5); if (e > .4) l33Say('c2', '楽しい。……さっきまで、何を探していたんだっけ。', 4.5); if (e > .7) l33Say('c3', 'もう少しだけ、遊んでいこう。きっと、だいじょうぶだ。', 4.5);
  // ---- 気づくこと ----
  if (L.walk > 14) l33Say('room', '次の部屋も、その次の部屋も、青空と緑だ。……同じ部屋ではない。玩具の置き方が、違う。', 5.5);
  const m = l33Near(w, 'merc', 2.6), sf = l33Near(w, 'soft', 3.2); if (m && l33Say('merc', '天井のしみから、銀色のしずくが落ちている。……水銀だ。触らないほうがいい。', 5)) L.play = Math.max(0, L.play - 1); if (sf && inView(sf.x, sf.y, 3.2, .7)) l33Say('soft', '……この壁だけ、雲が動いている。風も、少し冷たい。', 5);
  if ((L.drip -= dt) < 0) { L.drip = 1.6; const q = l33Near(w, 'merc', 4); if (q) { blip(1500 + Math.random() * 500, .05, 'sine', .035 / (1 + Math.hypot(q.x - cam.x, q.y - cam.y))); } }
  // ---- 強く帰りたいと願いながら、壁の前に立ち尽くす ----
  L.still = moved < dt * .1 && e < -.5 ? L.still + dt : 0; if (L.still > 6 && !L.lift && l20Has(L33TO.lift)) { const c = facingCell(1.6); if (c && c.t === T_WALL && !w.cellTex.has(c.i)) { L.lift = 1; for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) { const x = c.cx + i * L33.P, y = c.cy + j * L33.P; if (x > 0 && y > 0 && x < w.MW - 1 && y < w.MH - 1) w.map[y * w.MW + x] = T_L33LIFT; } doGlitch(.4); blip(880, .5, 'sine', .06); toast('ここから、出してほしい。……そう思った途端、壁にエレベーターの扉があった。', 5); } }
  l33Hunt(dt, L, w, e); l33Sound(dt, L, e); if (l33On(L) && !L.busy) setPrompt(useLabel());
}
const l33Near = (w, kind, r) => w.sprites.find(s => s.o === kind && Math.abs(s.x - cam.x) < r && Math.hypot(s.x - cam.x, s.y - cam.y) < r);
// 真ん中の一周ぶんから出たら反対側へ。組み立て済みの物は、作り直さずに一緒に動かす
function l33Wrap(L, w) {
  const { M, P } = L33, dx = cam.x < M ? P : cam.x >= M + P ? -P : 0, dy = cam.y < M ? P : cam.y >= M + P ? -P : 0; if (!dx && !dy) return;
  cam.x += dx; cam.y += dy; L.px += dx; L.py += dy; if (L.d) { L.d.x += dx; L.d.y += dy; if (L.d.x < 1 || L.d.y < 1 || L.d.x > w.MW - 1 || L.d.y > w.MH - 1) { L.d = null; L.dT = 12; } } L.pathT = 0;
  for (const p of w.lazy) { const mx = dx ? (p.x < P ? P : -P) : 0, my = dy ? (p.y < P ? P : -P) : 0; for (const o of [p, p.fine, p.dyn2, p.o]) if (o) { o.x += mx; o.y += my; } for (const Q of [p.q, p.fine.q]) for (const q of Q) for (let k = 0; k < 12; k += 3) { q.P[k] += mx; q.P[k + 1] += my; } }
}

// ================= 白いマネキン =================
const l33Clear = (x, y) => { const dx = x - cam.x, dy = y - cam.y, d = Math.hypot(dx, dy), n = Math.ceil(d / .12); for (let k = 1; k < n; k++) if (solid(cam.x + dx * k / n, cam.y + dy * k / n)) return false; return true; };
// 体の幅のどこかが見えていれば、見られている
const l33Seen = d => { if (!inView(d.x, d.y, 24, 1)) return false; const a = Math.atan2(d.y - cam.y, d.x - cam.x), s = Math.sin(a) * .13, c = Math.cos(a) * .13; return l33Clear(d.x, d.y) || l33Clear(d.x - s, d.y + c) || l33Clear(d.x + s, d.y - c); };
function l33DollPart(w, d) { if (!d.part) d.part = { r: .5, far: 26, q: [], dyn: () => { const k = `${d.x.toFixed(3)},${d.y.toFixed(3)},${d.a.toFixed(3)},${d.pose}`; if (k !== d.key) { d.key = k; d.Q = l33Doll(w, d); } return d.Q; } }; d.part.x = d.x; d.part.y = d.y; return d.part; }
function l33Hunt(dt, L, w, e) {
  if (L.hits && (L.hitT -= dt) < 0) { L.hits--; L.hitT = 150; }
  if ((L.pathT -= dt) < 0) { L.pathT = .5; L.path = bfs(w, cam.x | 0, cam.y | 0); } const G = L.path, MW = w.MW, S = L33.S, lane = (x, y) => (x - L33.M) % S === 1 || (y - L33.M) % S === 1;
  if (!L.d) { if ((L.dT -= dt) > 0) return; const c = []; for (let i = 0; i < G.length; i++) if (G[i] >= 7 && G[i] <= 11) { const x = i % MW, y = i / MW | 0; if (lane(x, y) && !l33Seen({ x: x + .5, y: y + .5 })) c.push([x, y]); } if (!c.length) { L.dT = 3; return; } const [x, y] = pick(c); L.d = { x: x + .5, y: y + .5, a: Math.atan2(cam.y - y - .5, cam.x - x - .5), pose: 0, un: 0, t: 0, tap: 0 }; return; }
  const d = L.d, D = Math.hypot(d.x - cam.x, d.y - cam.y), g = G[(d.y | 0) * MW + (d.x | 0)]; d.t += dt; if (g < 0 || g > 24) { L.d = null; L.dT = 14; return; }
  if (l33Seen(d)) { d.un = 0; if (D < 7) { if (l33Say('d1', '……白いマネキンが、立っている。さっきまで、いなかった。', 4.5)) { noiseHit(1.6, 'lowpass', 190, 1, .16, .25); L.quiet = L.t + 3; } else if (d.moved) l33Say('d2', '……動いた。目を離した間だけ、近づいてくる。映し続けながら、離れたほうがいい。', 5.5); } return; }
  d.un += dt; if (d.un < .3) return; d.moved = 1; d.pose = D < 1.6 ? 3 : D < 3.4 ? 2 : (d.t * .11 | 0) % 2;
  if (D < .44) { if (!cheat.god) l33Grab(L); return; }
  // 目を離している間だけ進む
  let tx = cam.x, ty = cam.y; if (g > 1) { let b = 1e9; const X = d.x | 0, Y = d.y | 0; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = G[(Y + j) * MW + X + i]; if (q < 0) continue; const s = q + (lane(X + i, Y + j) ? 0 : .5); if (s < b) { b = s; tx = X + i + .5; ty = Y + j + .5; } } }
  const vx = tx - d.x, vy = ty - d.y, v = Math.hypot(vx, vy) || 1, sp = Math.min(v, dt * (L.hits ? .8 : .7)); d.x += vx / v * sp; d.y += vy / v * sp; d.a = Math.atan2(cam.y - d.y, cam.x - d.x);
  if ((d.tap -= dt) < 0) { d.tap = .85; const k = Math.max(0, 1 - D / 7) * (e > .4 ? .35 : 1); if (k > .03) { noiseHit(.05, 'bandpass', 1150, 5, .2 * k, .002); noiseHit(.07, 'lowpass', 260, 2, .2 * k, .002); } }      // 楽しい気分のときは、足音に気づきにくい
}
function l33Grab(L) {
  L.d = null; L.dT = 34 + Math.random() * 14; L.hits++; L.hitT = 150; L.slow = 7; L.mood = Math.min(1, L.mood + .18); doGlitch(.8); staticBurst(.35, .25); noiseHit(.3, 'lowpass', 150, 1, .5, .004);
  if (L.hits < 3) { L.quiet = L.t + 6; toast(L.hits < 2 ? '後ろから、固く冷たい手が、肩にのった。……振りほどいた。足に力が入らない。' : 'また、あの手だ。……指が、さっきより長くとどまった。次は、振りほどけない。', 5); return; }
  L.busy = true; state = 'transition'; setPrompt(''); toast('両肩に、手がのった。……体が、動かない。', 4); fadeTo(1, 2.6, '#fff');
  setTimeout(() => { if (!l33On(L)) return; animFn = null; fxFilter = ''; moveMul = 1; unlockMouse(); showMsg('<div>SIGNAL LOST</div><div class="jp">テープの最後には、青空の壁紙と、床に並んだ玩具だけが映っている。<br>……玩具のあいだに、カメラを持った白いマネキンが、1 体増えている。</div><div class="k">PRESS ENTER</div>', () => MP.active ? enterLevel333('rewind') : backToTitle()); }, 3400);
}

// ---------- 音：空調と、ときどき、どこかの部屋のオルゴール ----------
function l33Sound(dt, L, e) {
  if ((L.amb -= dt) < 0) { L.amb = 4 + Math.random() * 3; noiseHit(4.6, 'lowpass', 340, .6, .028, 1.8); }
  if ((L.box -= dt) < 0) { L.box = 26 + Math.random() * 30; const v = .012 + Math.max(0, e) * .016, N = [1047, 1319, 1568, 1397, 1319, 1175, 1047], k = e < -.4 ? .944 : 1; N.forEach((f, i) => setTimeout(() => { if (l33On(L)) blip(f * k * (e < -.4 && i === 5 ? .97 : 1), .5, 'sine', v); }, i * 310 + (i > 4 ? i * 40 : 0))); }
}

// ================= 出口 =================
function l33Out(text, sec, col, go) {
  const L = l333; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); doGlitch(.4); toast(text, 4.5); fadeTo(1, sec, col);
  setTimeout(() => { if (!l33On(L)) return; animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; cam.pitch = 0; go(); }, sec * 1000 + 500);
}
CELL_USE[T_L33HID] = { label: () => l333 && !l333.busy ? '[E] 壁紙の、四角い継ぎ目を押す' : '', use: () => { noiseHit(.5, 'bandpass', 420, 2, .2, .05); l33Out('壁紙が裂けて、扉が開いた。', 1.4, '#000', () => l20Go(L33TO.hid, 'l333')); } };
CELL_USE[T_L33LIFT] = { label: () => l333 && !l333.busy ? '[E] エレベーターに乗る' : '', use: () => { blip(880, .6, 'sine', .07); l33Out('扉が閉まった。青空が、細い線になって消えた。', 1.8, '#000', () => l20Go(L33TO.lift, 'l333')); } };

// ================= 触れるもの =================
const L33_LAB = { slide: 'すべり台をすべる', plush: 'ぬいぐるみを抱く', bigbear: '大きなくまに触れる', blocks: '積み木を積む', rings: '輪を重ねる', shelf: '絵本を開く', train: '汽車を走らせる', bag: '銀色の袋を調べる', pc: '割れたパソコンを調べる', junk: '割れた瓶を調べる', merc: '銀色のたまりを調べる', soft: '動いている雲に、手をつく' };
// 扉を正面に見ているときは、そばの玩具より扉を優先する
const l33Door = () => { const c = facingCell(); return c && (c.t === T_L33HID || c.t === T_L33LIFT) ? CELL_USE[c.t] : null; };
SPRITE_LABEL.l33obj = s => { if (!l333 || l333.busy) return ''; const d = l33Door(); return d ? d.label() : `[E] ${L33_LAB[s.o]}`; };
const l33Play = () => { const L = l333; L.play = Math.min(6, L.play + 1); L.playT = 55; };
const L33_BOOK = ['『くものうえの おうち』……どのページにも、同じ部屋が描いてある。', '『みんなで かくれんぼ』……鬼だけが、白く塗り残されている。', '『そらを たべた こ』……最後の数ページが、破り取られている。', '『おかたづけ できるかな』……片づけられているのは、玩具ではない。'];
const L33_DO = {
  slide(s, L) {
    if (L.busy) return; l33Play(); L.busy = true; state = 'transition'; setPrompt(''); const u = [-s.n[1] * s.m, s.n[0] * s.m], x = s.x, y = s.y, x0 = cam.x, y0 = cam.y, a0 = cam.a, a1 = Math.atan2(u[1], u[0]), da = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)), h0 = cam.h; let t = 0, w0 = 0;
    animFn = dt => {
      if (!l33On(L)) { animFn = null; return; } t += dt; const q = Math.min(1, t / .9), k = q * q * (3 - 2 * q), v = Math.max(0, Math.min(1, (t - 1) / 1.1)), r = v * v * (2 - v), d = -.3 + r * 1.15; if (t < 1) { cam.x = x0 + (x + u[0] * -.3 - x0) * k; cam.y = y0 + (y + u[1] * -.3 - y0) * k; cam.a = cam.ta = a0 + da * k; cam.h = h0 + (.74 - h0) * k; } else { if (!w0) { w0 = 1; noiseHit(1, 'bandpass', 900, .7, .12, .2); } cam.x = x + u[0] * d; cam.y = y + u[1] * d; cam.h = .74 - .46 * r; }
      if (t > 2.2) { cam.h += (level333.eye - cam.h) * Math.min(1, dt * 9); if (t > 2.7) { animFn = null; cam.h = level333.eye; if (blockedAt(cam.x, cam.y)) { cam.x = x0; cam.y = y0; } L.px = cam.x; L.py = cam.y; L.busy = false; state = 'game'; toast(L.tone * L.mood > .2 ? 'もう一回。……もう一回だけ。' : '短いすべり台だ。……最後にすべったのは、いつだったか。', 3.5); } }
    };
  },
  plush() { l33Play(); rustle(); toast(pick(['やわらかい。……ほこりの匂いも、しない。', 'おなかを押すと、小さな声がした。何と言ったのかは、分からない。', '抱くと、少しだけ温かい。……だれかが、さっきまで抱いていたように。']), 4); },
  bigbear() { l33Play(); rustle(); toast('大きなくまだ。……ひざのところに、だれかが座っていた跡がある。', 4); },
  blocks(s, L) {
    l33Play(); const w = level333, n = w.tower[s.base] = (w.tower[s.base] || 0) + 1; noiseHit(.05, 'bandpass', 1500, 6, .25, .001); noiseHit(.06, 'lowpass', 420, 2, .2, .001);
    if (n >= L33TOP) { if (l20Has(L33TO.toy)) return l33Out('最後の 1 つを積んだ。……塔が、天井を抜けて伸びていく。床が、下へ離れていく。', 2, '#fff', () => l20Go(L33TO.toy, 'l333')); if (n > L33TOP) { w.tower[s.base] = 0; for (let k = 0; k < 7; k++) setTimeout(() => { if (l33On(L)) noiseHit(.05, 'bandpass', 1100 + Math.random() * 900, 6, .22, .001); }, k * 55); toast('塔が、崩れた。……隣の部屋で、小さな笑い声がした気がした。', 4); } else toast('高く積めた。……もう 1 つ、のせられるだろうか。', 3.5); }
    else if (n === 1) toast('木の積み木だ。角が、丸くすり減っている。', 3);
  },
  rings() { l33Play(); [523, 587, 659, 784].forEach((f, i) => setTimeout(() => blip(f, .12, 'triangle', .03), i * 150)); toast('大きい輪から、順に重ねた。……1 つだけ、どこにも合わない輪がある。', 4); },
  shelf(s, L) { l33Play(); rustle(); toast(L33_BOOK[L.book = ((L.book ?? -1) + 1) % L33_BOOK.length], 5); },
  train() { l33Play(); for (let k = 0; k < 6; k++) setTimeout(() => noiseHit(.04, 'bandpass', 1300, 5, .14, .001), k * 130); toast('木の車輪が、かたかたと鳴る。……線路は、どこにも無い。', 3.5); },
  bag() { rustle(); toast('中も、銀色だ。玩具が 1 つも入っていないのに、ずっしりと重い。', 4); },
  pc() { toast('画面が割れて、電源も入らない。……キーボードの文字が、ところどころ抜けている。', 4); },
  junk() { toast('割れた瓶と、古いキセルが落ちている。……子供部屋に、あるはずのない物だ。', 4); },
  merc(s, L) { L.mood = Math.min(1, L.mood + .02); toast('水銀だ。気化したものを吸うだけでも、体に毒だ。……玩具が、すぐ隣に置いてある。', 4.5); },
  soft() { noiseHit(1.4, 'bandpass', 520, .6, .2, .3); l33Out('手が、壁紙をすり抜けた。……雲の向こうに、床は無い。', 1.3, '#000', () => enterVoid('l333')); },
};
SPRITE_USE.l33obj = s => { const L = l333; if (!L || L.busy) return; const d = l33Door(); if (d) d.use(); else L33_DO[s.o](s, L); };
