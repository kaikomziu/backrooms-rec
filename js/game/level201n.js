// ---------- Level 20.1η（二月駅地下ホーム） ----------
// ・二月駅（Level 20η）の地下にある、12 面 14 線の広いホーム。暑くも寒くもない。敵は出ない（危険度 0）
// ・地上のホームが「η 階層」行きなのに対し、こちらは「η 以外」の階層行き。運賃は無料
// ・電車は、行き先の階層がゲームに実装されている列車だけが来る（level201table.js の l21Live）。ほかの番線は「運休」
//   今来るのは 12 番線（Train-Z）・13 番線（Train-K）・14 番線（番号だけの電車）。番線ごとに別々に動く
// ・乗って走り出すと、地上の電車と同じ走行中の世界（buildL20Run）へ移る。l20n に「地下の電車」を渡し、進み方は level20n.js に任せる
// ・3・4 番線は、襲撃されて封鎖中
// ・出口：地上への階段 → Level 20η ／ ホームの椅子で眠る → 中くらいの確率で Level 20.2η ／ 電車 → 各階層
// ・入口：Level 20η の地下ホームの入口
let level201n = null, l21n = null;
const l21On = L => scene === 'level201n' && l21n === L;

function enterLevel201n(how) {
  level201n = buildLevel201n(levelSeed()); level201n.seed = lastSeed;
  world = level201n; scene = 'level201n'; fxFilter = '';
  setLevelName('LEVEL 20.1η'); saveProgress('level201n');
  const w = level201n, L = l21n = { how, min: (7 + Math.random() * 14 | 0) * 60 + Math.random() * 50, lines: [], riding: false, busy: false, msg: {}, rumble: 0, boardK: '', clockK: -1, drinks: 0, sit: null, amb: 4, pa: 22 };
  // 番線ごとに、次の列車を決める
  for (const t of Object.keys(L21.TR)) if (l21OnTrack(+t).some(k => l21Live(k).length)) L.lines.push({ n: +t, y: L21.TR[t][0], side: L21.TR[t][1], next: null, tr: null, ph: 'none', t: 0, v: 0, gate: 0 });
  L.lines.forEach((U, i) => l21Next(U, 12 + i * 19 + Math.random() * 8));
  w.blockFn = l21Block; l21Boxes();
  placePlayer(w.at.up); cam.pitch = 0; cam.h = w.eye + L20N.H; l21Boards(true); lightLevel = 1;
  if (humGain) humGain.gain.setTargetAtTime(.03, actx.currentTime, .5);
  state = 'transition'; doGlitch(.3); fadeTo(0, 2.2);
  setTimeout(() => { if (l21On(L) && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  const msg = how === 'rewind' ? '……テープはここから続いている。地下の、広いホームだ。' : '長い階段を下りきると、磨かれた床が、どこまでも続いていた。……人は、いない。';
  setTimeout(() => { if (l21On(L) && !L.riding) toast(msg, 5.5); }, 1800);
  setTimeout(() => { if (l21On(L) && !L.riding) toast('案内板：「η 階層へお越しの方は、地上ホームをご利用ください。地下ホームは、η 階層以外へ参ります」', 6); }, 9000);
}

// ================= 運行の予定 =================
function l21Next(U, wait) {
  const L = l21n, at = L.min + wait, ks = l21OnTrack(U.n).filter(k => l21Runs(k, at)); if (!ks.length) { U.next = null; U.retry = at; return; }
  const kind = pick(ks), all = l21Live(kind), i = all.length > 3 ? (Math.random() * all.length) | 0 : 0;    // 停車駅が多い列車は、1 本ごとに 3 駅ずつ受け持つ
  const stops = all.length > 3 ? [0, 1, 2].map(k => all[(i + k) % all.length]) : all; U.next = { kind, at, stops, dest: l20Name(stops[stops.length - 1]), track: U.side < 0 ? 0 : 1 };
}
function l21Boards(force) {
  const L = l21n, w = level201n, es = L.lines.map(U => U.ph === 'none' ? U.next : U.cur).map((e, i) => e && { e, U: L.lines[i] }).filter(Boolean).sort((a, b) => a.e.at - b.e.at);
  const now = es.find(o => o.U.ph === 'stop'), key = es.map(o => o.U.n + o.U.ph + (o.e.at | 0)).join(); if (force || key !== L.boardK) { L.boardK = key; const t = l20BoardTex(es.slice(0, 2).map(o => [l20Hm(o.e.at), L21_KINDS[o.e.kind].name, o.e.dest, o.U.n]), now ? `${now.U.n} 番線 停車中` : '1〜11 番線は運休しています'); for (const b of w.boards) b.tex = t; }
  const c = (L.min / 5) | 0; if (c !== L.clockK) { L.clockK = c; const t = l20ClockTex(L.min % 720); for (const b of w.clocks) b.tex = t; }
}

// ================= 立てる場所 =================
function l21Stand(x, y) {
  for (const U of l21n.lines) if (U.tr) { const h = l20TrainH(U.tr, x, y); if (h !== null) return h; }
  if (x > 55.45 && x < 65.95 && y > 2 && y < 71) return L20N.H;
  if (x > 54.6 && x <= 55.45 && y > 46.1 && y < 48.9) return L20N.H + Math.ceil((55.45 - x) / .33) * .1;
  if (x >= 65.95 && x < L21.X1 - .1 && !L21.PITS.some(([a, b]) => y > a - .001 && y < b + .001)) return L20N.H;
  return null;
}
function l21Block(x, y, r) {
  const here = l21Stand(cam.x, cam.y); if (here === null) return false;
  const m = l21Aboard() ? r * .5 : r * .6;
  for (const [dx, dy] of [[-m, -m], [m, -m], [-m, m], [m, m]]) { const h = l21Stand(x + dx, y + dy); if (h === null || Math.abs(h - here) > .17) return true; }
  return false;
}
const l21Aboard = () => l21n.lines.find(U => U.tr && Math.abs(cam.y - U.tr.ty) < .6 && l20TrainH(U.tr, cam.x, cam.y) !== null);

// ================= 電車 =================
function l21Boxes() {
  const L = l21n, x = cam.x, y = cam.y, D = b => Math.hypot(Math.max(b.x0 - x, x - b.x1, 0), Math.max(b.y0 - y, y - b.y1, 0));
  // ホームにいる間は、壁の向こうの別の広間を描かない（広間どうしは壁で完全に仕切られている）
  const q = x > 66.2 ? L21.HALLS.find(h => y >= h.y0 && y < h.y1) : null, see = b => !q || b.x1 <= 66.5 || (b.y1 > q.y0 - .1 && b.y0 < q.y1 + .1); L.hall = q || null;
  world.boxes = world.base.concat(...L.lines.filter(U => U.tr).map(U => U.tr.boxes)).filter(see).map(b => [D(b), b]).sort((a, b) => a[0] - b[0]).map(q => q[1]); L.sx = x; L.sy = y;
}
const l21Home = K => L21.HX + K.cars * L20N.CAR / 2;       // 止まる位置（編成の中心）
const l21Place = U => l20Place(U.tr, level201n, 8, 3.4);
function l21Gate(U) { const o = U.gate, s = o * o * (3 - 2 * o), n = U.tr ? U.tr.K.cars : 0; for (const b of level201n.gates[U.n]) { const d = b.car < n ? b.leaf * s : 0; b.x0 = b.g0 + d; b.x1 = b.g1 + d; } }
// 扉が閉まるとき、敷居に立っていたら近い側へ寄せる
function l21Push(U) { const tr = U.tr, v = (cam.y - tr.ty) * tr.side; if (l20TrainH(tr, cam.x, cam.y) === null && (v < .4 || v > .9)) return; if (v > .4 && v < .66) cam.y = tr.ty + tr.side * .4; else if (v >= .66 && v < .9) cam.y = tr.ty + tr.side * .95; }
const l21Near = U => Math.exp(-Math.abs(cam.y - U.y) / 9);
function l21Line(U, dt) {
  const L = l21n, e = U.next; U.t += dt;
  if (U.ph === 'none') {
    if (!e) { if (L.min > U.retry) l21Next(U, 20); return; }
    if (L.min < e.at - 12) return;
    U.cur = e; U.next = null; U.tr = l20Build(e.kind, U.side, e.dest, U.y); U.home = l21Home(U.tr.K); U.tr.x = U.home + 96; U.ph = 'in'; U.t = 0; U.brk = false; l21Boxes(); l20Chime(true);
    if (l21Near(U) > .3) toast(`「まもなく、${U.n} 番線に、${U.tr.K.name}、${e.dest} 行きがまいります。黄色い点字ブロックの内側へお下がりください」`, 4.5);
  } else if (U.ph === 'in') {
    const p = Math.min(1, Math.max(0, U.t - 1.5) / 9), x = U.home + 96 * (1 - p) * (1 - p); U.v = Math.abs(x - U.tr.x) / Math.max(dt, .001); U.tr.x = x;
    if (U.t > 7 && !U.brk) { U.brk = true; if (l21Near(U) > .2) { noiseHit(2.4, 'bandpass', 2900, 14, .08 * l21Near(U), .5); l20Motor(U.tr.kind, true); } }
    if (p >= 1) { U.ph = 'stop'; U.t = 0; U.v = 0; l20Doors(true); if (l21Near(U) > .3) toast(`${U.n} 番線：${U.tr.K.name}　停車駅：${U.cur.stops.map(l20Name).join('・')}`, 5); }
  } else if (U.ph === 'stop') {
    U.gate = U.tr.open = Math.min(1, U.tr.open + dt * 1.3); const on = l21Aboard() === U;
    if (on && !U.greet) { U.greet = true; rustle(); toast(`「この電車は、${U.tr.K.name}です。${U.cur.stops.map(l20Name).join('、')} に停まります」`, 5.5); }
    if (U.t > 24) { U.ph = 'close'; U.t = 0; if (l21Near(U) > .2) l20Doors(false); }
  } else if (U.ph === 'close') {
    if (U.t > .7) { U.gate = U.tr.open = Math.max(0, U.tr.open - dt * 1.4); if (U.tr.open < .72) l21Push(U); }
    if (U.tr.open <= 0 && U.t > 2) { U.ph = 'out'; U.t = 0; U.greet = false; if (l21Near(U) > .2) l20Motor(U.tr.kind, false); if (l21Aboard() === U) { L.ride = U; U.tr.inside = true; toast('扉が閉まり、電車が動き出した。', 3); } }
  } else if (U.ph === 'out') {
    U.v = Math.min(L20_V, U.v + dt * 2.3); const d = U.v * dt; U.tr.x += d; if (L.ride === U) { cam.x += d; if (U.tr.x - U.home > 58 + U.tr.len / 2 - 6) return l21ToRun(U); } else if (U.tr.x - U.home > 100) { U.tr = null; U.ph = 'none'; U.gate = 0; l21Gate(U); l21Next(U, 40 + Math.random() * 35); l21Boxes(); return; }
  }
  l21Gate(U); l21Place(U);
  L.rumble -= dt; if (U.v > .4 && L.rumble < 0) { const k = (L.ride === U ? 1 : Math.exp(-(Math.max(0, Math.abs(cam.x - U.tr.x) - U.tr.len / 2) + Math.abs(cam.y - U.y)) / 20)) * Math.min(1, U.v / 5); L.rumble = L.ride === U ? Math.max(.42, 6 / U.v) : .22; noiseHit(.5, 'lowpass', 180, 1, .34 * k, .1); noiseHit(.3, 'bandpass', 640, 1, .08 * k, .05); }
}

// ================= 走行中へ・戻る =================
function l21Shift(tr, dy) { for (const b of tr.boxes) { b.y0 += dy; b.y1 += dy; } tr.ty += dy; cam.y += dy; }
function l21ToRun(U) {
  const L = l21n, tr = U.tr, e = U.cur; L.riding = true; L.from = U; l21Shift(tr, L20N.TY[e.track] - U.y);
  l20n = { under: true, min: L.min, q: [], tr, ph: 'run', t: 0, v: U.v, dir: 1, cur: e, ride: { i: 0, away: true, t: 0, stop: null }, busy: false, msg: {}, rumble: 0 };
  l20ToRun();
}
// 終点まで降りずに、折り返してきた（l20Return から呼ばれる。画面は暗い）
function l21Return() {
  const L = l21n, U = L.from, tr = U.tr, r = l20n.ride; if (r.stop) r.stop = null; for (const b of l20Run().tunWalls) b.hidden = false;
  l21Shift(tr, U.y - tr.ty); cam.x += U.home - tr.x; tr.x = U.home; tr.inside = false; tr.open = 0; world = level201n; L.riding = false; L.ride = null; l20n = null; U.ph = 'stop'; U.t = 0; U.v = 0; U.greet = true; L.min += 40;
  for (const V of L.lines) if (V !== U && V.ph === 'none') l21Next(V, 14 + Math.random() * 40);
  l21Boxes(); l21Place(U); state = 'game'; fadeTo(0, 1.2); l20Doors(true); toast('……二月駅の地下ホームに戻ってきた。扉が開いている。', 4.5);
}

// ================= 出口・調べる物 =================
SPRITE_LABEL.u21up = '[E] 階段を上る（地上ホームへ）';
SPRITE_USE.u21up = () => { const L = l21n; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); for (let k = 0; k < 6; k++) setTimeout(() => stairStep(k), k * 330); fadeTo(1, 1.9); setTimeout(() => { if (l21On(L)) enterLevel20n('under'); }, 2300); };
SPRITE_LABEL.u21seat = () => l21n.sit ? '[E] 椅子で眠る' : '[E] 椅子に座る';
SPRITE_USE.u21seat = s => {
  const L = l21n; if (L.busy || L.ride) return; if (!L.sit) { rustle(); placePlayer({ x: s.sx, y: s.sy, a: s.sa }); cam.h = level201n.eye + L20N.H; L.sit = { x: cam.x, y: cam.y }; return toast(pick(['青い椅子に腰を下ろした。蛍光灯の列が、磨かれた床に映っている。', '椅子は、少しも冷たくない。空調の音だけが、低く続いている。', '正面のトンネルから、弱い風が吹いてくる。']), 4.5); }
  L.busy = true; state = 'transition'; setPrompt(''); toast('椅子にもたれて、目を閉じた。', 3); fadeTo(1, 1.8); const go = l20Has('Level 20.2 η') && Math.random() < .45;
  setTimeout(() => {
    if (!l21On(L)) return; const back = text => { L.min += 60 + Math.random() * 90; for (const U of L.lines) if (U.ph === 'none') l21Next(U, 12 + Math.random() * 40); L.busy = false; state = 'game'; fadeTo(0, 2); toast(text, 5.5); };
    if (!go) return back(`少し眠っていたらしい。時計は ${l20Hm(L.min + 75)} を回っている。……眠っているあいだに、何本か電車が出ていったようだ。`);
    if (l20Key('Level 20.2 η')) return l20Go('Level 20.2 η', 'sleep'); unlockMouse();
    showMsg('<div>LEVEL 20.2η</div><div class="jp">目を開けると、同じ駅の、少しだけちがう場所にいた。……電車の音が、逆向きに聞こえる。<br>この先（Level 20.2η）は……まだ作られていません。</div><div class="k">PRESS ENTER</div>', () => { if (l21On(L)) back('……もう一度、目が覚めた。いつもの地下ホームだ。'); });
  }, 2600);
};
SPRITE_LABEL.u21block = '[E] 封鎖された奥をのぞく';
SPRITE_USE.u21block = () => { noiseHit(1.6, 'lowpass', 200, 1, .12, .3); toast(pick(['板のすき間から、崩れた天井が見える。……焦げた匂いは、もうしない。', '「Level 77 η と Level 966 η の住民により襲撃され、只今封鎖されています」。線路の上まで、がれきに埋まっている。', 'むき出しのコンクリートの、暗く重苦しいホームだったらしい。いまは、誰も直しに来ない。']), 5); };
SPRITE_LABEL.u21photo = '[E] 壁の写真を見る';
SPRITE_USE.u21photo = () => toast('「爆破前の3、4番ホーム」。磨かれた石の床と、青い椅子が並んでいる。……今の姿とは、似ても似つかない。', 5);
SPRITE_LABEL.u21map = '[E] 路線図を見る';
SPRITE_USE.u21map = () => toast('1 番：PL　2 番：WPL　3・4 番：A（封鎖中）　5 番：FR　6 番：ES　7 番：IT　8 番：PT　9〜14 番：C。……η の付く行き先は、途中駅だけだ。', 6.5);
SPRITE_LABEL.u21table = '[E] 列車時刻表を見る';
SPRITE_USE.u21table = () => openReader(l21Pages());
SPRITE_LABEL.u21kiosk = '[E] 売店をのぞく';
SPRITE_USE.u21kiosk = () => {
  const L = l21n; rustle(); if (L.drinks >= 2) return toast(pick(['店番はいない。「ご自由にどうぞ」と書かれた紙が、少し黄ばんでいる。……もう十分もらった。', '新聞の見出しは、どれも二月の日付だ。', '棚の奥のラジオが、小さな音で天気予報を流している。']), 4.5);
  L.drinks++; if (L.drinks === 1) { l110s.bagW++; l110Save(); toast(`店番はいない。「ご自由にどうぞ」。アーモンドウォーターを 1 本もらった。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 5); } else { l110s.bagF++; l110Save(); toast(`まだ温かい、包み紙のパンをもらった。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 5); }
};
// 時刻表：全部の列車。行き先がまだ無い列車は「運休」
function l21Pages() {
  const hr = K => K.hours.map(([a, b]) => a === 0 && b === 24 ? '終日' : `${a}〜${b} 時`).join('・'), row = k => { const K = L21_KINDS[k], live = l21Live(k); return `<p><b>${K.name}</b>（${K.t} 番線・${K.cls}・${hr(K)}・${K.freq}）${K.closed ? '　<b>封鎖中</b>' : live.length ? '　<b>運転中</b>' : '　運休'}${K.note ? `<br>${K.note}` : ''}<br>${K.stops.map(n => l20Key(n) ? `<b>${l20Name(n)}</b>` : `<span style="opacity:.6">${l20Name(n)}</span>`).join('、')}</p>`; };
  const page = (h, ts, more = '') => `<h3>${h}</h3>${more}${ts.flatMap(l21OnTrack).map(row).join('')}`;
  return [page('二月駅 地下ホーム（1）運転中の列車', [12, 13, 14], '<p>運賃は無料です。地下ホームは、η 階層以外へ参ります。<b>太字</b>が、開業している停車駅です。列車は 1 本ごとに 3 駅ずつ停まります。</p>'), page('（2）1・2 番線　PL・WPL 階層', [1, 2]), page('（3）3・4 番線　A 階層', [3, 4], '<p>Level 77η と Level 966η の住民により襲撃され、只今封鎖されています。</p>'), page('（4）5・6 番線　FR・ES 階層', [5, 6]), page('（5）7・8 番線　IT・PT 階層', [7, 8]), page('（6）9〜11 番線　C 階層', [9, 10, 11])];
}

// ================= 毎フレーム =================
function updateLevel201n(dt) {
  const L = l21n; if (!L) return; if (L.riding) return updateLevel20n(dt);
  lightLevel = 1; if (state !== 'game') return;
  if (L.sit && Math.hypot(cam.x - L.sit.x, cam.y - L.sit.y) > .05) L.sit = null;
  L.min += dt; for (const U of L.lines) { l21Line(U, dt); if (!l21On(L) || L.riding) return; }
  l21Boards(); if (Math.hypot(cam.x - L.sx, cam.y - L.sy) > 2.5 || (cam.x > 66.2) !== !!L.hall) l21Boxes();
  const h = l21Stand(cam.x, cam.y), sway = L.ride ? Math.sin(performance.now() / 210) * .0035 * Math.min(1, L.ride.v / 6) : 0;
  if (h !== null) cam.h += (world.eye + h - (L.sit ? .14 : 0) + sway - cam.h) * (1 - Math.exp(-dt * 11));
  world.fogK = cheat.bright ? .006 : .012;
  // 空調とトンネルの風・遠くの放送
  L.amb -= dt; if (L.amb < 0) { L.amb = 5 + Math.random() * 6; noiseHit(4.5, 'lowpass', 260, .7, .05, 1.8); }
  L.pa -= dt; if (L.pa < 0) { L.pa = 50 + Math.random() * 50; l20Chime(false); if (!L.lines.some(U => U.ph !== 'none')) toast(pick(['「1 番線から 11 番線の列車は、運休しています。開業した停車駅がありません」', '「二月駅では、改札を行っておりません。運賃は無料です」', '「3・4 番線ホームは封鎖中です。立ち入らないでください」', '「η 階層へお越しの方は、地上ホームへお上がりください」']), 5); }
  const seen = (id, on, text) => { if (on && !L.msg[id]) { L.msg[id] = true; toast(text, 5); } };
  if (cam.x > 67) { const y = cam.y; seen('mod', y < 12, '新しく、清潔なホームだ。ガラスのない枠だけのホームドアが、線路に沿って並んでいる。'); seen('lux', y > 24 && y < 28, '宮殿のような造りだ。赤い絨毯に、シャンデリアの光が落ちている。……電車の来る気配は無い。'); seen('stone', y > 31 && y < 46, '石を積んだ、古い南の国の駅のようなホームだ。壁が、昼の熱を持っているように温かい。'); seen('gran', y > 47, '磨かれた床に、蛍光灯の列が長く映っている。線路の先は、トンネルの闇だ。'); }
  setPrompt(useLabel());
}
