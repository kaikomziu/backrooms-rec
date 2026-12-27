// ---------- Level 6.1 η（万国ビュッフェ） ----------
// ・地下 7 階〜地上 5 階の、果ての無い食堂。すべて無料。危険度 0/5。敵はいない
// ・料理を皿に取り（4 品まで）、食卓に座って食べる。地下は自動販売機。鞄に入れて、持ち出すこともできる
// ・階の移動は、エレベーター（乗ったまま階が変わる）か、実際に上り下りする階段。どの階でも同じ位置にある
// ・見回りの人（ガードマン）は、出口を教えてくれる。よその人を追い出そうとすると、1 度目は注意、2 度目は自分がつまみ出される（→ Level !）
// ・地下 4 階の大きな自動販売機は、答え方と、これまでのふるまいで、出てくる包みの色が変わる
// ・入口と出口の表は、README と wiki/levels.js。出口（BF_EX）は、行き先を作って登録すると現れる
let level61n = null, l61n = null;
const bfOn = L => scene === 'level61n' && l61n === L, bfLater = (L, ms, f) => setTimeout(() => { if (bfOn(L)) f(); }, ms);
const bfSay = (id, s, sec = 5) => { const L = l61n; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1.5; toast(s, sec); return true; }, bfNote = (s, sec = 4) => { const L = l61n; L.quiet = L.t + sec + 1; toast(s, sec); };
// ---- 端末に残すもの：いた階・食べた料理・ふるまい ----
const bfSave = (() => { let s = null; try { s = JSON.parse(localStorage.getItem('brrec_bf')); } catch { /* 読めなければ、はじめから */ } return { f: 1, ate: {}, kind: 0, share: 0, pack: {}, ...(s || {}) }; })(), bfStore = () => { try { localStorage.setItem('brrec_bf', JSON.stringify(bfSave)); } catch { /* 保存できない端末でも、食べられる */ } };
const bfAte = () => Object.keys(bfSave.ate).length, BF_ALL = BF_ORDER.reduce((n, f) => n + BF_F[f].foods.length, 0), bfFloors = () => new Set(Object.keys(bfSave.ate).map(k => k.split(':')[0])).size;
// 地図の中の点（一周ぶんの座標）を、カメラにいちばん近い写しの位置で返す
const bfAt = q => { const w = level61n; return [cam.x + w.nr(q.x + GC.M - cam.x), cam.y + w.nr(q.y + GC.M - cam.y)]; };

const BF_ARR = {
  l11: '「ビュッフェ」の扉を押すと、明るさと、温かい匂いに包まれた。', l5: '「レストランコーナー」の先は、ホテルよりも、ずっと明るかった。', l6: '真っ暗な所から、急に明るい所へ出た。……目が慣れると、料理が、見渡すかぎり並んでいた。', l61: '店の匂いが、いつのまにか変わっていた。……カウンターが、どこまでも続いている。', l7: '「BUFFET」の扉の先は、乾いた床だった。……波の音が、皿の音に変わる。', l9: '「大衆食堂」ののれんをくぐると、夜は、終わっていた。', l3999: 'ゲームの音が遠くなる。……知らない国の料理が、何列も並んでいる。',
  l43n: 'のれんをくぐると、路地の湿った匂いが消えた。……床が、磨いた木に変わっている。', l4n: '扉の先は、大勢の話し声と、揚げものの匂いだった。', l5n: '廃墟の扉の内側は、少しも壊れていなかった。……皿が、湯気を立てている。', l8n: '看板の扉をくぐると、白い通路の冷たさが消えた。', l64: '地下のはずなのに、窓から、昼の光が差している。', l420: '顔を上げると、草原の食堂ではなかった。……天井が高く、明るい。', l3n: '食べ終えた皿が、そのまま残っている。……けれど、店が違う。', train: '電車を降りると、改札の代わりに、皿とトレイが積んであった。', rewind: '……テープはここから続いている。皿の触れ合う音。' };
function enterLevel61n(how) {
  const seed = levelSeed(), up = 1 + (Math.random() * 5 | 0), f = how === 'rewind' && BF_F[bfSave.f] ? bfSave.f : how === 'l4n' ? 4 : how === 'l64' || how === 'l3n' ? up : how === 'l420' ? (Math.random() < .5 ? 2 : -4) : BF_F[(/^f(-?\d)$/.exec(how) || [])[1]] ? +how.slice(1) : 1;
  const L = l61n = { how, seed, t: 0, msg: {}, quiet: 0, busy: false, f, plate: [], eat: null, ride: null, bad: 0, fast: 0, px: 0, py: 0, walk: 0, amb: 1, note: 0, talk: 0, vm: 0, far: 26 };
  scene = 'level61n'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false; bfLoad(f); setLevelName('LEVEL 6.1η'); saveProgress('level61n'); placePlayer(level61n.spawn); L.px = cam.x; L.py = cam.y; gcNear(level61n); gcBuild(level61n, 80); if (humGain) humGain.gain.setTargetAtTime(.003, actx.currentTime, .5);
  state = 'transition'; doGlitch(how === 'dev' ? .1 : .2); fadeTo(0, 2, '#fff'); bfLater(L, 1000, () => { if (state === 'transition' && !L.busy) state = 'game'; }); bfLater(L, 1500, () => bfNote(`${BF_ARR[how] || '明るい、大きな食堂に立っている。……どこまでも、料理が並んでいる。'}\n${bfJp(f)}　${BF_F[f].jp}`, 6));
}
function bfLoad(f) { const L = l61n, w = buildLevel61n(L.seed, f); w.seed = L.seed; level61n = w; world = w; L.f = f; bfSave.f = f; bfStore(); L.vm = 0; }
// 階を移る。立っている位置は、そのまま
function bfFloor(f) { bfLoad(f); const w = level61n; gcNear(w); gcBuild(w, 80); l61n.px = cam.x; l61n.py = cam.y; return w; }
function bfStep() { const L = l61n; noiseHit(.05, 'lowpass', 420 + Math.random() * 120, 1.3, .2, .002); noiseHit(.035, 'bandpass', 1100 + Math.random() * 300, 2, L && L.onStair ? .12 : .06, .002); }

// ================= 毎フレーム =================
function updateLevel61n(dt) {
  const L = l61n; let w = level61n; if (!L || !w) return; L.t += dt; L.fast = Math.max(0, L.fast - dt); { const { M, P } = GC, dx = cam.x < M ? P : cam.x >= M + P ? -P : 0, dy = cam.y < M ? P : cam.y >= M + P ? -P : 0; if (dx || dy) { cam.x += dx; cam.y += dy; L.px += dx; L.py += dy; if (L.eat) { const e = L.eat; e.x += dx; e.y += dy; e.bx += dx; e.by += dy; } } }
  gcNear(w); bfLifts(dt, L, w); w = level61n; gcBuild(w, 3); bfDraw(dt, L, w); bfSound(dt, L, w); if (L.eat) return bfSit(dt, L);
  const s = bfStair(w); L.onStair = !!s; if (state !== 'paused' && !animFn) cam.h += (w.eye + (s ? s.z : 0) - cam.h) * (1 - Math.exp(-dt * 14)); if (state !== 'game' || L.busy) return; moveMul = L.fast ? 1.25 : 1; if (s && s.d < -.7) return bfClimb(L, s); L.walk += Math.hypot(cam.x - L.px, cam.y - L.py); L.px = cam.x; L.py = cam.y;
  bfTalk(L, w); if (bfOn(L) && !L.busy && state === 'game') setPrompt(useLabel());
}
function bfStair(w) { for (const q of w.stairs) { const [x, y] = bfAt(q), dx = cam.x - x, dy = cam.y - y; if (Math.abs(dx) > .5 || Math.abs(dy) > .5) continue; const d = dy / GC.K, z = Math.max(0, (1.5 - d) / .37 * .2) * GC.K; return { q, x, y, d, dx, z: q.up ? z : -z }; } return null; }
function bfClimb(L, s) {
  L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, .28, '#000'); for (let k = 0; k < 4; k++) bfLater(L, k * 210, bfStep); bfLater(L, 380, () => { const w = bfFloor(s.q.to), t = w.stairs.find(q => q.id === s.q.id && q.up !== s.q.up), [x, y] = bfAt(t); placePlayer({ x: x + Math.max(-.3, Math.min(.3, s.dx)), y: y - .5 * GC.K, a: Math.PI / 2 }); const z = bfStair(w); cam.h = w.eye + (z ? z.z : 0); gcNear(w); gcBuild(w, 80); L.px = cam.x; L.py = cam.y; L.busy = false; state = 'game'; fadeTo(0, .45); bfHead(L); });
}
const bfHead = L => bfNote(`${bfJp(L.f)}　${BF_F[L.f].t}\n${BF_F[L.f].jp}`, 3.5);
function bfTalk(L, w) {
  const f = L.f, k = w.blockAt(cam.x, cam.y).kind; if (L.t < 9) return;
  if (k === 'buf') bfSay('buf' + f, { 1: '屋台が、広間の中に並んでいる。……どの屋台にも、店の人はいない。料理だけが、出来たてだ。', 2: '磨いた金属のふたに、料理と、自分の顔が映っている。', 3: 'だしと、ごま油の匂いがする。ここだけ、壁が障子になっている。', 4: '包み紙の絵は、どれも知らない店のものだ。……それなのに、味だけは、知っている気がする。', 5: '窯は、どこにも無い。それでも、チーズは溶けたばかりだ。' }[f], 5.5);
  if (k === 'vend') bfSay('vend' + f, { '-1': '自動販売機が、どこまでも並んでいる。硬貨を入れる口は、無い。', '-2': '並んでいるのは、二千年より前の料理だという。……箱だけが、新しい。', '-3': '中世から、百年と少し前まで。……箱の絵が、だんだん写真に近づいていく。', '-4': '画面の言葉が、急に読めなくなった。……日本語が、選べない。', '-5': '画面に、寿司と、餃子と、キンパ。……隣どうしの国の料理が、仲よく並んでいる。', '-6': '油の匂いがする。自動販売機から、湯気が出ている。', '-7': '階段を下りるほど、香辛料の匂いが濃くなった。ここは、全部カレーだ。' }[f], 5.5);
  if (k === 'dine' || k === 'eat') bfSay('dine', '食卓に、ぽつぽつと人がいる。……服も、言葉も、ばらばらだ。だれも、急いでいない。', 5.5); if (f > 0 && w.sprites.some(s => s.bf && s.o.kind === 'win' && Math.hypot(s.x - cam.x, s.y - cam.y) < .7)) bfSay('win', '窓の外は、昼の空だ。……下の階の窓からも、同じ高さに見える。', 5);
  if (L.walk > 70) bfSay('loop', '歩いても、歩いても、まだ料理が続いている。……食べ物で困ることは、ここでは無さそうだ。', 5.5); if (L.plate.length === 4) bfSay('full', '皿が、いっぱいになった。……どこかの食卓に、座ろう。', 4);
}

// ================= エレベーター =================
const bfIn = l => { const [x, y] = bfAt(l); return Math.abs(cam.x - x) < .42 && Math.abs(cam.y - y) < .43; }, bfNear = l => { const [x, y] = bfAt(l); return Math.abs(cam.x - x) < .5 && cam.y - y > -.5 && cam.y - y < 1; };
function bfDing() { blip(1047, .5, 'sine', .035); setTimeout(() => blip(784, .8, 'sine', .03), 240); }
const bfSlide = () => noiseHit(.8, 'bandpass', 480, 1.6, .09, .15);
function bfLifts(dt, L, w) {
  for (const l of w.lifts) { if (l.want && !L.ride && !bfNear(l) && (l.hold -= dt) < 0) { l.want = 0; bfSlide(); } l.k = Math.max(0, Math.min(1, l.k + (l.want ? 1 : -1) * dt)); }
  const R = L.ride; if (!R) return; R.t += dt; const l = w.lifts.find(q => q.id === R.id), da = Math.atan2(Math.sin(Math.PI / 2 - cam.a), Math.cos(Math.PI / 2 - cam.a)); cam.a += da * (1 - Math.exp(-dt * 2.5)); cam.ta = cam.a;
  if (R.st === 0 && l.k <= 0) { R.st = 1; R.t = 0; noiseHit(R.sec + .3, 'lowpass', 110, 1, .24, .3); }
  if (R.st === 1 && R.t > R.sec) { R.st = 2; const n = bfFloor(R.to), m = n.lifts.find(q => q.id === R.id); m.k = 0; m.want = 1; m.hold = 5; bfDing(); bfSlide(); }
  else if (R.st === 2 && l.k > .95) { L.ride = null; L.busy = false; state = 'game'; bfHead(L); }
}
async function bfPanel(l) {
  const L = l61n; if (state === 'talk') return; talkOpen(); const a = await ask(['地上の階', '地下の階', 'やめる'], '', `操作盤に、12 個のボタンが並んでいる。……今は、${bfJp(L.f)}だ。`); if (!bfOn(L)) return; if (a > 1) return talkClose();
  const fs = BF_ORDER.filter(f => (f > 0) === !a && f !== L.f), i = await ask([...fs.map(f => `${bfNm(f)}　${BF_F[f].jp}`), 'やめる'], '', 'どの階へ行こう。'); if (!bfOn(L)) return; talkClose(); if (i >= fs.length) return; blip(1320, .06, 'square', .02); L.busy = true; state = 'transition'; setPrompt(''); l.want = 0; bfSlide(); L.ride = { id: l.id, to: fs[i], t: 0, st: 0, sec: 1.6 + .25 * Math.abs(BF_ORDER.indexOf(fs[i]) - BF_ORDER.indexOf(L.f)) };
}

// ================= 動くもの：エレベーターの扉・見回りの人・食卓の皿 =================
function bfDraw(dt, L, w) {
  const add = (o, r = .3) => { const m = gcMake(w, o); return [{ x: o.x, y: o.y, r, far: 24, q: m.q }, { x: o.x, y: o.y, r, far: 6, q: m.fine }]; };
  for (const l of w.lifts) { const [x, y] = bfAt(l); if (Math.hypot(x - cam.x, y - cam.y) > 20) continue; const k = `${l.k.toFixed(3)}|${x.toFixed(1)}|${y.toFixed(1)}`; if (l.key !== k) { l.key = k; l.part = add({ kind: 'leaf', x, y, n: [0, 1], k: l.k, base: 0 }, .5); } w.parts.push(...l.part); }
  if (L.eat) w.parts.push(...(L.eat.part ||= add({ kind: 'meal', x: L.eat.tx, y: L.eat.ty, n: L.eat.u, base: 0, items: L.eat.items })));
  const go = state === 'game' || state === 'talk' || state === 'transition'; for (const g of w.guards) {
    const S = 9.4, i = Math.floor(g.t) % 4, u = g.t % 1, c = [[u, 0], [1, u], [1 - u, 1], [0, 1 - u]][i], [x, y] = bfAt({ x: g.b.x + .8 + c[0] * S, y: g.b.y + .8 + c[1] * S }); g.x = x; g.y = y; const d = Math.hypot(x - cam.x, y - cam.y); let to = [0, 1.5708, Math.PI, -1.5708][i] + (g.dir < 0 ? Math.PI : 0), mv = false;
    if (g.point > 0) { g.point -= dt; to = g.pa; } else if (d < .85 || g.near) { to = Math.atan2(cam.y - y, cam.x - x); } else if ((g.wait -= dt) > 0) { /* 立ち止まって、あたりを見る */ } else if (go) { mv = true; g.t = (g.t + g.dir * dt * .36 / S + 4) % 4; g.leg += dt * 5; if (Math.random() < dt * .05) g.wait = 2 + Math.random() * 4; }
    g.a += Math.atan2(Math.sin(to - g.a), Math.cos(to - g.a)) * (1 - Math.exp(-dt * 5)); if (d < 18) w.parts.push(...add({ kind: 'guard', x, y, n: [Math.cos(g.a), Math.sin(g.a)], pose: 'stand', sw: mv ? Math.sin(g.leg) * .24 : 0, point: g.point > 0, lk: g.lk, base: g.id }, .2)); if (d < 2.2 && L.t > 12) bfSay('guard', '紺色の制服の人が、ゆっくり見回っている。……目が合うと、帽子に手をやって、会釈した。', 5);
  }
}

// ================= 触れるもの =================
function bfPick() {
  const L = l61n, w = level61n; if (scene !== 'level61n' || !L || L.busy || state !== 'game') return null; if (L.eat) return { k: 'eat' }; const fx = Math.cos(cam.a), fy = Math.sin(cam.a), sc = (x, y, R) => { const dx = x - cam.x, dy = y - cam.y, d = Math.hypot(dx, dy); if (d > R) return -9; const c = d < .1 ? 1 : (dx * fx + dy * fy) / d; return c > .8 ? c - d * .3 : -9; };
  for (const l of w.lifts) { if (bfIn(l)) return { k: 'panel', l }; const [x, y] = bfAt(l); if (!l.want && l.k < .2 && Math.abs(cam.x - x) < .6 && cam.y - y > .4 && cam.y - y < 1.1 && fy < -.6) return { k: 'call', l }; }
  let best = null, bs = -8; for (const g of w.guards) { const v = sc(g.x, g.y, .85); if (v > bs) { bs = v + .2; best = { k: 'guard', g }; } } for (const s of w.sprites) if (s.bf) { const v = sc(s.x, s.y, s.o.kind === 'table' ? .75 : .85); if (v > bs) { bs = v; best = { k: s.o.kind, o: s.o, i: s.k }; } } return best;
}
const bfPl = L => `（皿 ${L.plate.length}/4）`;
function bfLabel(p) {
  const L = l61n; switch (p.k) {
    case 'eat': { const q = L.eat.items.find(q => !q.done); return q ? `[E] ${q.q[0]}を食べる` : '[E] 席を立つ'; }
    case 'panel': return '[E] 階を選ぶ'; case 'call': return '[E] エレベーターを呼ぶ'; case 'guard': return '[E] 見回りの人に話しかける'; case 'guest': return '[E] 席の人に話しかける';
    case 'bar': return `[E] ${p.o.q[p.i][0]}を皿に取る${bfPl(L)}`; case 'drink': return '[E] 飲み物をくむ'; case 'table': return L.plate.length ? '[E] 座って食べる' : '[E] 座って休む'; case 'vm': return `[E] 自動販売機の画面にさわる（${BF_CAT[p.o.g]}）`; case 'super': return '[E] 大きな自動販売機を使う';
    case 'heat': return '[E] お湯と電子レンジを使う'; case 'door': return `[E] ${BF_EX[p.o.id].lb}を開ける`; case 'board': return '[E] 案内板を読む'; case 'win': return '[E] 窓の外を見る'; case 'plates': return '[E] 皿を手に取る';
  } return '';
}
FLOOR_USE.push({ label: () => { const p = scene === 'level61n' && bfPick(); return p ? bfLabel(p) : ''; }, use: () => { const p = bfPick(); if (p) bfUse(p); } });
const bfClink = (v = .12) => { blip(2100 + Math.random() * 900, .12, 'sine', v * .16); noiseHit(.03, 'bandpass', 3600 + Math.random() * 900, 9, v, .001); };
function bfUse(p) {
  const L = l61n, w = level61n; switch (p.k) {
    case 'eat': return bfBite(L); case 'panel': return bfPanel(p.l); case 'guard': return bfGuard(p.g, L); case 'guest': return bfGuest(p.o, L); case 'vm': return bfVend(p.o, L); case 'super': return bfSuper(L); case 'drink': return bfDrink(L); case 'table': return bfSeat(p.o, L); case 'door': return bfOut(p.o.id);
    case 'call': blip(1320, .06, 'square', .02); p.l.want = 1; p.l.hold = 7; bfDing(); return bfSlide();
    case 'bar': { if (L.plate.length > 3) return bfNote('皿が、いっぱいだ。……食卓に座って食べよう。', 3); const q = p.o.q[p.i]; bfClink(); L.plate.push({ id: `${L.f}:${p.o.i[p.i]}`, q }); return bfNote(`${q[0]}を、皿に取った。${bfPl(L)}${L.msg.tip ? '' : '\n食卓に座ると、食べられる。'}`, 3), L.msg.tip = 1; }
    case 'heat': blip(1800, .1, 'square', .02); bfLater(L, 1400, () => { blip(1800, .5, 'square', .02); }); return bfNote('チン、と鳴った。……湯も、わいている。ここなら、レトルトでも、できたての味になる。', 4); case 'win': return bfNote(L.f === 1 ? '白く光る空と、遠くの木。……外へ出る扉は、別の所にあるらしい。' : `${L.f} 階のはずなのに、木の高さが、1 階から見たときと変わらない。`, 4); case 'plates': bfClink(); return bfNote('真っ白な皿だ。まだ、少し温かい。「ご自由にどうぞ」。\n……料理の前で [E] を押すと、皿に取れる。', 4.5);
    case 'board': rustle(); return openReader([`<h3>万国ビュッフェ　全階無料</h3><p>${BF_ORDER.slice().reverse().map(f => `<b>${bfNm(f)}</b>　${BF_F[f].jp}`).join('<br>')}</p><p>ここより上と下の階は、調査中です。</p><p>どなたでも、ご自由に。<br>となりの人にも、ご自由に。</p>`], 0);
  }
}
// ---- 席に着いて食べる ----
function bfSeat(o, L) {
  const U = [[0, 1], [1, 0], [0, -1], [-1, 0]], K = GC.K, i = [0, 1, 2, 3].filter(k => !(o.seat || []).includes(k)).sort((a, b) => Math.hypot(o.x + U[a][0] * .8 * K - cam.x, o.y + U[a][1] * .8 * K - cam.y) - Math.hypot(o.x + U[b][0] * .8 * K - cam.x, o.y + U[b][1] * .8 * K - cam.y))[0], u = U[i];
  L.eat = { u, tx: o.x, ty: o.y, x: o.x + u[0] * .84 * K, y: o.y + u[1] * .84 * K, a: Math.atan2(-u[1], -u[0]), bx: cam.x, by: cam.y, ca: cam.a, t: 0, items: L.plate.map(q => ({ ...q })), guest: (o.seat || []).length }; L.plate = []; rustle(); noiseHit(.2, 'lowpass', 300, 1.4, .2, .02); bfClink(); setPrompt('');
  if (!L.eat.items.length) bfNote('椅子は、体に合わせたように、ちょうどいい高さだ。……少し、休もう。', 4); else if (L.eat.guest) bfNote('向かいの人が、皿を少しずらして、場所を空けてくれた。', 3.5);
}
function bfSit(dt, L) { const e = L.eat, k = 1 - Math.exp(-dt * 6), h = 1.22 * GC.K; e.t += dt; moveMul = 0; cam.x += (e.x - cam.x) * k; cam.y += (e.y - cam.y) * k; cam.h += (h - cam.h) * k; cam.a += Math.atan2(Math.sin(e.a - cam.a), Math.cos(e.a - cam.a)) * k * (e.t < 1.2 ? 1 : 0); if (e.t < 1.2) { cam.ta = cam.a; cam.pitch += (-PH * .5 - cam.pitch) * k; } L.px = cam.x; L.py = cam.y; if (state === 'game') setPrompt(e.t > .6 ? useLabel() : ''); }
function bfBite(L) {
  const e = L.eat; if (e.t < .6) return; const q = e.items.find(q => !q.done); if (!q) { L.eat = null; moveMul = 1; Object.assign(cam, { x: e.bx, y: e.by, pitch: 0 }); L.px = cam.x; L.py = cam.y; rustle(); noiseHit(.2, 'lowpass', 300, 1.4, .18, .02); if (e.items.length) { bfClink(); bfSay('done', '皿を置いて振り返ると、もう片づいていた。……だれが片づけたのかは、見ていない。', 4.5); } return; }
  q.done = true; e.part = null; bfClink(.16); if (q.q[1] === 'cup') gulp(); else [0, 170, 340].forEach(t => bfLater(L, t, () => noiseHit(.05, 'bandpass', 900 + Math.random() * 500, 2, .08, .004)));
  const nw = !bfSave.ate[q.id], fl = bfFloors(); bfSave.ate[q.id] = 1; bfStore(); if (q.id === '-7:7') { L.fast = 90; bfLater(L, 700, () => [523, 659, 784].forEach((f, k) => setTimeout(() => blip(f, .3, 'sine', .03), k * 120))); } if (L.f === -6 && q.q[1] === 'cup') L.fast = Math.max(L.fast, 40);
  bfNote(`${q.q[4]}${nw ? `\n食べた料理 ${bfAte()} / ${BF_ALL}` : ''}`, 5); if (nw && bfFloors() > fl && bfFloors() === BF_ORDER.length) bfLater(L, 5600, () => bfNote('これで、全部の階の料理を口にした。……どの階にも、また来たい味があった。', 5.5));
}
// ---- 飲み物 ----
async function bfDrink(L) {
  talkOpen(); const n = BF_DRINK.length, i = await ask([...BF_DRINK.map(d => d[0]), '水筒に詰めて、鞄に入れる', 'やめる'], '', 'ガラスの器に、色のちがう飲み物が並んでいる。'); if (!bfOn(L)) return; talkClose(); if (i > n) return; noiseHit(1, 'bandpass', 1500, 1.4, .12, .1); if (i === n) { l110s.bagW = Math.min(30, l110s.bagW + 1); l110Save(); return bfNote(`アーモンドウォーターを、いっぱいまで詰めた。${l36Bag()}`, 4); }
  bfLater(L, 800, () => { gulp(); bfNote(['冷たくて、何の味もしない。……それが、いちばんうれしい。', '香ばしい。氷が、からんと鳴った。', 'つぶつぶが残っている。今、しぼったばかりのようだ。', '濃い。くちびるが、むらさき色になった。', 'ほんのり甘い。……いつもの味だ。体が、軽くなる。', '苦い。……目が覚めた。まだ、歩ける。'][i], 4); if (i === 4) L.fast = Math.max(L.fast, 30); });
}
// ---- 自動販売機：画面の言葉は、使う人の言葉に合わせて変わる ----
const BF_TONGUE = { ja: ['いらっしゃいませ', 'ありがとうございます'], en: ['Welcome', 'Thank you'], es: ['Bienvenido', 'Gracias'], fr: ['Bienvenue', 'Merci'], de: ['Willkommen', 'Danke'], it: ['Benvenuto', 'Grazie'], pt: ['Bem-vindo', 'Obrigado'], ru: ['Добро пожаловать', 'Спасибо'], ko: ['어서 오세요', '감사합니다'], zh: ['欢迎光临', '谢谢'], th: ['ยินดีต้อนรับ', 'ขอบคุณ'], vi: ['Xin chào', 'Cảm ơn'], id: ['Selamat datang', 'Terima kasih'], tr: ['Hoş geldiniz', 'Teşekkürler'], pl: ['Witamy', 'Dziękuję'], uk: ['Ласкаво просимо', 'Дякую'], hi: ['स्वागत है', 'धन्यवाद'], ar: ['أهلاً وسهلاً', 'شكراً'] };
async function bfVend(o, L) {
  const F = BF_F[L.f], tg = L.f === -4 ? BF_TONGUE.en : BF_TONGUE[(navigator.language || 'ja').slice(0, 2)] || BF_TONGUE.en, g = bfGoods(L.f, o.g), st = (o.base * 3) % g.length, l = [...new Set([0, 1, 2, 3, 4].map(k => g[(st + k) % g.length]))]; blip(1500, .05, 'square', .03); talkOpen();
  const i = await ask([...l.map(k => F.foods[k][0]), 'やめる'], '', `画面に「${tg[0]}」と出た。${L.vm++ ? '' : L.f === -4 ? '……日本語は、選べないらしい。' : '……ふだん使っている言葉だ。'}\n値段は、どれも 0 だ。`); if (!bfOn(L)) return; if (i >= l.length) return talkClose();
  const lucky = L.f === -7 && Math.random() < .13, k = lucky ? 7 : l[i], q = F.foods[k], c = await ask([`トレイに載せる${bfPl(L)}`, '鞄に入れて、持っていく'], '', `${q[0]}を選んだ。`); if (!bfOn(L)) return; talkClose(); if (c === 0 && L.plate.length > 3) return bfNote('トレイが、いっぱいだ。……先に、座って食べよう。', 3); blip(1200, .06, 'square', .03); L.busy = true; setPrompt('');
  bfLater(L, 650, () => { L.busy = false; noiseHit(.28, 'lowpass', 280, 1.2, .5, .005); if (lucky) blip(1568, .4, 'sine', .04); const w = q[1] === 'cup'; if (c) { if (w) l110s.bagW = Math.min(30, l110s.bagW + 1); else l110s.bagF = Math.min(30, l110s.bagF + 1); l110Save(); } else L.plate.push({ id: `${L.f}:${k}`, q }); bfNote(`${lucky ? '選んだ物と、箱の色が違う。……金色の小袋だ。\n' : ''}「${tg[1]}」。${c ? `鞄に入れた。${l36Bag()}` : `温かい箱を、トレイに載せた。${bfPl(L)}`}`, 4); });
}
// ---- 地下 4 階の、大きな自動販売機 ----
async function bfSuper(L) {
  talkOpen(); const la = ['English', 'Español', 'Ελληνικά', 'हिन्दी', 'فارسی', 'Русский', 'やめる'], a = await ask(la, '', '「Indo-European Super Vending Machine」。\n使える言葉の一覧だ。……ドイツ語だけが、なぜか無い。'); if (!bfOn(L)) return; if (a === 6) return talkClose(); blip(900, .08, 'square', .03);
  const p = await ask(['「いっしょに食べませんか」と誘う', '料理の名前を、教えてもらう', '席を移るように言う'], '', '画面に、絵の質問が出た。\n「となりに、知らない言葉を話す人が座りました」'); if (!bfOn(L)) return; const q = await ask(['取り違えたと、正直に言う', 'みんなで分ける', 'だまって、もらっておく'], '', '「自分のものではない包みが、出てきました」'); if (!bfOn(L)) return;
  const good = p !== 2, k = !good ? 'red' : q === 2 ? 'blue' : bfSave.kind + bfSave.share * 2 >= 4 ? 'gold' : q === 0 ? 'black' : 'blue'; noiseHit(.5, 'lowpass', 220, 1.2, .5, .01); bfSave.pack[k] = 1; bfStore();
  if (k === 'red') { const c = await ask(['開けない', '飲む'], '', '赤い包みが落ちてきた。……中で、赤い液体が、揺れている。いやな匂いだ。'); if (!bfOn(L)) return; talkClose(); if (c) return bfFaint(L); L.bad = Math.max(L.bad, 1); return bfNote('包みを、機械に戻した。……画面に、一言だけ出ている。「ここは、だれの席でもあります」', 5.5); }
  talkClose(); gulp(); L.fast = k === 'gold' ? 150 : 70; [523, 659, 784, 1047].slice(0, k === 'gold' ? 4 : 2).forEach((f, i) => bfLater(L, 300 + i * 130, () => blip(f, .4, 'sine', .03)));
  bfNote({ blue: '青い包みだ。……中のアーモンドウォーターは、飲むあいだに、色を変え続けた。体が、軽い。', black: '黒い包みだ。……夜のように黒いアーモンドウォーター。静かで、深い味がする。体が、軽い。', gold: '金色の包みだ。……色とりどりのびんと、黒いびんが、並んで入っている。\nこれまで、席の人にしてきたことを、機械は知っていたらしい。' }[k], 6.5);
}
function bfFaint(L) { L.busy = true; state = 'transition'; setPrompt(''); gulp(); bfNote('舌がしびれて、床が、近づいてくる。', 3); const h0 = cam.h; let t = 0; animFn = dt => { t += dt; cam.h = h0 - Math.min(.27, t * t * .2); lightLevel = Math.max(0, 1 - t * .7); }; fadeTo(1, 1.5); bfLater(L, 3600, () => { const w = level61n; animFn = null; lightLevel = 1; placePlayer(w.wake); cam.h = w.eye; gcNear(w); gcBuild(w, 80); L.px = cam.x; L.py = cam.y; L.bad = 1; L.busy = false; state = 'game'; fadeTo(0, 2); bfNote('……エレベーターの前で、目が覚めた。枕もとに、水と、紺色の帽子の人。\n「あれは、飲むものではありません」', 6.5); }); }

// ================= 人と話す =================
async function bfGuest(o, L) {
  const [hi, mean] = BF_HI[o.hi], f = BF_F[L.f].foods[o.like], N = '席の人'; talkOpen(); if (!o.met) { o.met = 1; await say(N, `「${hi}」${mean ? `\n……知らない言葉なのに、意味は分かった。「${mean}」` : ''}`); if (!bfOn(L)) return; }
  const sh = L.plate.length > 0, l = ['あいさつを返す', 'おすすめを聞く', ...(sh ? ['皿の料理を分ける'] : []), '席を移るように言う', '戻る'], c = l[await ask(l, N, o.gave ? 'さっきは、ごちそうさま。' : o.greet ? 'まだ、いたんだね。ゆっくりしていって。' : '……どうぞ、と手で、となりの席を示している。')]; if (!bfOn(L)) return;
  if (c === 'あいさつを返す') { if (!o.greet) { o.greet = 1; bfSave.kind++; bfStore(); } await say(N, pick(['にっこり笑って、手を振ってくれた。', 'いい発音だ、とほめられた。……たぶん。', 'ここは、いい所だよ。だれも、国を聞かない。', '家では、毎日けんかだった。……ここでは、みんな、口がふさがっている。'])); }
  else if (c === 'おすすめを聞く') await say(N, `この階なら、${f[0]}。\n……${pick(['子どものころ、よく食べた味に似ている。', 'もう 3 日、同じものを食べている。', '先に、となりの人の皿を見せてもらうといい。'])}`);
  else if (c === '皿の料理を分ける') { const q = L.plate.pop(); o.gave = 1; bfSave.share++; bfStore(); bfClink(); await say(N, `${q.q[0]}を、半分に分けた。\n……相手は、自分の皿からも、一つ分けてくれた。おいしい。`); }
  else if (c === '席を移るように言う') { talkClose(); return bfWarn(L, '席の人は、困った顔で、皿を持ち上げた。'); }
  if (bfOn(L)) talkClose();
}
async function bfGuard(g, L) {
  const N = '見回りの人', w = level61n, ch = l20Has('Level 23 η'); if (state === 'talk') return; talkOpen(); g.near = true; const end = () => { g.near = false; if (bfOn(L)) talkClose(); }, l = ['外へ出る扉を聞く', 'この建物のことを聞く', ...(ch ? ['教会か寺院に行きたい、と伝える'] : []), 'よその人を追い出してほしい、と言う', '戻る'], c = l[await ask(l, N, g.met ? '何か、お探しですか。' : 'いらっしゃいませ。\nここでは、どなたも、お客さまです。')]; g.met = 1; if (!bfOn(L)) return;
  if (c === '外へ出る扉を聞く') { const D = w.doors.map(d => ({ d, p: bfAt(d) })).map(e => ({ ...e, r: Math.hypot(e.p[0] - cam.x, e.p[1] - cam.y) })).sort((a, b) => a.r - b.r); if (!D.length) await say(N, `この階には、外へ出る扉がありません。\n${L.f < 0 ? '地上の 1 階へ、お上がりください。' : '1 階か 2 階を、お探しください。'}`); else { const e = D[0], a = Math.atan2(Math.sin(Math.atan2(e.p[1] - cam.y, e.p[0] - cam.x) - cam.a), Math.cos(Math.atan2(e.p[1] - cam.y, e.p[0] - cam.x) - cam.a)); g.point = 6; g.pa = Math.atan2(e.p[1] - g.y, e.p[0] - g.x); await say(N, `いちばん近いのは、「${BF_EX[e.d.id].lb}」です。\nお客さまから見て${Math.abs(a) < .6 ? '、まっすぐ前' : Math.abs(a) > 2.5 ? '、うしろ' : a > 0 ? '、右手' : '、左手'}。${Math.max(5, Math.round(e.r * 3.7 / .7 / 5) * 5)} 歩ほどです。`); if (D.length > 1 && bfOn(L)) await say(N, `ほかに、${D.slice(1).map(q => `「${BF_EX[q.d.id].lb}」`).join('')}もございます。`); } }
  else if (c === 'この建物のことを聞く') { for (const s of ['地下は自動販売機、地上はビュッフェ。\nすべて、無料でございます。', 'エレベーターか階段で、地下 7 階から、地上 5 階まで行けます。\nそれより先は……まだ、だれも戻ってきておりません。', '決まりは、一つだけ。\n「どなたも、追い出さないこと」。……追い出す人だけは、別です。']) { await say(N, s); if (!bfOn(L)) return; } }
  else if (c && c[0] === '教') { await say(N, 'かしこまりました。……静かな所へ、ご案内します。'); if (!bfOn(L)) return; end(); L.busy = true; state = 'transition'; fadeTo(1, 1.6); return bfLater(L, 2200, () => { bfClean(); l20Go('Level 23 η', 'l61n'); }); }
  else if (c && c[0] === 'よ') { end(); return bfWarn(L, '見回りの人の顔から、笑みが消えた。'); } end();
}
// よその人を追い出そうとした：1 度目は注意、2 度目は、つまみ出される
function bfWarn(L, x) {
  L.bad++; if (L.bad < 2) return bfNote(`${x}\n「ここでは、どなたもお客さまです。……次は、お客さまに出ていただきます」`, 6.5); L.busy = true; state = 'transition'; setPrompt(''); bfNote(`${x}\n……両腕を、だれかにつかまれた。白い手袋が、見えた。`, 4); [0, 380, 760, 1140].forEach(t => bfLater(L, t, () => { noiseHit(.12, 'lowpass', 160, 1.2, .5, .004); bfStep(); }));
  const h0 = cam.h; let t = 0; animFn = dt => { t += dt; cam.h = h0 + .03 * Math.min(1, t * 2) + Math.sin(t * 9) * .004 * swayK(); cam.pitch = PH * .06 * Math.min(1, t); }; fadeTo(1, 2.6, '#300'); bfLater(L, 3400, () => { const to = ['Level REDACTED', 'Level !'].filter(n => l20Has(n)); bfClean(); if (to.length) return l20Go(pick(to), 'l61n'); L.busy = false; state = 'game'; fadeTo(0, 1); });
}
function bfClean() { animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; cam.pitch = 0; }
function bfOut(id) {
  const L = l61n, E = BF_EX[id], to = bfDest(id); if (L.busy || !to.length) return; L.busy = true; state = 'transition'; setPrompt(''); if (E.k === 'near') { blip(1200, .3, 'sine', .04); noiseHit(.6, 'highpass', 2600, 1, .08, .1); } else { noiseHit(.06, 'bandpass', 1400, 4, .2, .002); noiseHit(.5, 'bandpass', 320, 3, .12, .08); } toast(E.x, 4.5); fadeTo(1, 1.7, id === 'near' ? '#0a1a30' : id === 'court' ? '#2a1238' : '#fff'); bfLater(L, 2300, () => { bfClean(); l20Go(pick(to), E.how || 'l61n'); });
}

// ================= 音 =================
function bfSound(dt, L, w) {
  if (state === 'pause' || state === 'paused') return; const up = L.f > 0; if ((L.amb -= dt) < 0) { L.amb = 5; noiseHit(6, 'lowpass', up ? 420 : 190, .5, up ? .03 : .05, 2); }
  // 話し声と、皿の音
  if ((L.talk -= dt) < 0) { L.talk = up ? .13 + Math.random() * .3 : .5 + Math.random() * 1.1; noiseHit(.1 + Math.random() * .13, 'bandpass', 330 + Math.random() * 620, 5, up ? .022 : .01, .03); if (Math.random() < (up ? .1 : .04)) bfClink(.035); }
  // ゆっくりした、食堂の音楽
  if (up && (L.note -= dt) < 0) { L.note = .46; const n = L.nk = ((L.nk || 0) + 1) % 64, C = [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]][(n >> 4) % 4], S = L.f === 3 ? [0, 2, 4, 7, 9] : null; if (n % 4 === 0) blip(130.8 * 2 ** (C[0] / 12), 1.1, 'triangle', .012); if ((n * 5 + (n >> 3)) % 7 < 4) blip(261.6 * 2 ** ((S ? S[(n * 3 + (n >> 2)) % 5] : C[(n * 3 + (n >> 2)) % 4]) / 12), .8, 'sine', .011); }
}
