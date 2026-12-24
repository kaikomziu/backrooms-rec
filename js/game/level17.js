// ============================================================
//  Level 17（Abandoned Carrier：廃貨物船）
//  ゆっくり進み続ける、巨大な貨物船の中。だれも乗っていない。甲板へは出られない
//  ・客室のある層：青い床と白い壁の廊下。客室は、散らかしても、離れているあいだに元どおりに片付く
//    水につかった廊下に長くいると、Level 7 へ流される
//  ・上階：深緑の廊下。扉や丸窓から漏れる白い光を浴びると、溺れるように息ができなくなる
//  ・船橋：計器は死んでいるのに、海図だけが点いている。舵を回すと、景色だけが回る
//  ・船倉：外への扉を開けると、海へさらわれる ／ 機関室：機械にさわると、はね飛ばされる（3 度で終わり）。工具は動かしても元へ戻る
//  ・いるもの：「窓」（何もしない）・インプリント（だれかの動作の写し。見つめ続けると、昏睡する）
//  ・入口：Level ZH 338 の水につかった通気口（ほかの入口は、未作成の階層から）
//  ・出口：ロシア語の扉 → Level 245 ／ 揺らぐ管 → Level 2 ／ 水につかった廊下・海 → Level 7 ／ 客室で眠る → Level 18
//    行き先を作ると現れる：備品庫 → Level 20 ／ 板張りの廊下 → Level 27 ／ らせん階段 → Level 54 ／ 海 → Level 400
// ============================================================
let level17 = null, l17 = null, l17Snd = null;
const L17_PAIR = { upper: 'main', main: 'upper', hold: 'mainB', mainB: 'hold', bridge: 'upperB', upperB: 'bridge', engine: 'holdB', holdB: 'engine' };
const l17In = L => scene === 'level17' && l17 === L;
const l17Say = (id, s, sec = 5) => { if (l17.msg[id]) return false; l17.msg[id] = true; toast(s, sec); return true; };
const l17Bag = () => `（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`;
const l17See = (x, y) => { const d = Math.hypot(x - cam.x, y - cam.y); for (let k = .1; k < d - .15; k += .08) if (solid(cam.x + (x - cam.x) * k / d, cam.y + (y - cam.y) * k / d)) return false; return true; };

function enterLevel17(how) {
  const w = buildLevel17(levelSeed()); w.seed = lastSeed; level17 = w; world = w; scene = 'level17'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  const L = l17 = { how, t: 0, msg: {}, busy: false, px: 0, py: 0, walk: 0, air: 1, flood: 0, hurt: 0, stare: 0, trip: 0, tripCd: 0, beat: 0, creak: 6, zone: 0, sit: 0, helm: 0, helmN: 0, room: null, floodY: 0 };
  let at = w.spawn; if (how === 'zh338') at = w.spots.flood; if (how === 'wake') { const r = w.rooms[Math.random() * w.rooms.length | 0]; at = r.wake; l17Open(r); }
  setLevelName('LEVEL 17'); saveProgress('level17'); placePlayer(at); L.px = cam.x; L.py = cam.y; l17Zone(true);
  if (humGain) humGain.gain.setTargetAtTime(.012, actx.currentTime, .4); l17Audio();
  state = 'transition'; doGlitch(.35); fadeTo(0, 2.6); setTimeout(() => { if (l17In(L) && state === 'transition' && !L.busy) state = 'game'; }, 1100);
  if (how === 'wake') { let t = 0; cam.h = .24; animFn = dt => { t += dt; const k = Math.min(1, Math.max(0, t - .6) / 1.6), q = k * k * (3 - 2 * k); cam.h = .24 + (w.eye - .24) * q; if (k >= 1) animFn = null; }; }
  const text = { rewind: '……テープはここから続いている。足の裏に、低い唸りが伝わってくる。', wake: '叩きつけられる、と思った瞬間、目が覚めた。……客室のベッドの脇だ。体じゅうが痛い。\n眠る前と、同じ船の中だ。', zh338: '鉄の匂いがする。……水につかった、狭い廊下だ。\n床が、ほんの少しずつ、傾いては戻っていく。船、だろうか。' }[how] || '青い床と、白い壁。天井を、電線と管が埋めつくしている。\n足の裏に、低い唸りが伝わってくる。……船の中だ。';
  setTimeout(() => { if (l17In(L)) toast(text, 7); }, 1900);
}

// ================= 音 =================
function l17Audio() {
  if (!actx) return;
  if (!l17Snd) { const loop = (type, freq, q) => { const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = actx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(bus); s.start(0, Math.random()); return { f, g }; }; l17Snd = { eng: loop('lowpass', 62, 3), hum: loop('bandpass', 118, 9), sea: loop('lowpass', 420, .5), mach: loop('bandpass', 760, 1.1), wash: loop('bandpass', 950, .7) }; }
  clearInterval(l17Snd.watch); l17Snd.watch = setInterval(() => { if (scene === 'level17') return; clearInterval(l17Snd.watch); for (const k of ['eng', 'hum', 'sea', 'mach', 'wash']) l17Snd[k].g.gain.setTargetAtTime(0, actx.currentTime, .3); }, 150);
}
function l17Step() {
  const w = level17, z = w.zoneNow, m = Math.random; if (w.wetAt(cam.x, cam.y) > .35) { noiseHit(.3, 'bandpass', 700 + m() * 500, .8, .2, .02); noiseHit(.22, 'lowpass', 300, 1, .16, .02); return; }
  if (z >= 5) { noiseHit(.09, 'bandpass', 900 + m() * 500, 5, .13, .002); noiseHit(.16, 'lowpass', 170, 1.4, .26); return; }
  if (w.kind[Math.floor(cam.y) * w.MW + Math.floor(cam.x)] === 2) { noiseHit(.1, 'lowpass', 300, 1, .16); return; }
  noiseHit(.06, 'bandpass', 1100 + m() * 400, 1.4, .1, .003); noiseHit(.12, 'lowpass', 180, 1.6, .24);
}
const l17Clank = (v = .25, f = 480) => { noiseHit(.45, 'bandpass', f, 9, v, .003); noiseHit(.16, 'lowpass', 160, 1.4, v * 1.3); };

// ================= 毎フレーム =================
function l17Zone(first) {
  const w = level17, L = l17, z = l17ZoneAt(cam.x, cam.y); if (z === L.zone) return; L.zone = w.zoneNow = z; const Z = L17Z[z];
  w.fogK = Z.fogK; w.fog = Z.fog; w.noCeil = !!Z.open; w.gloss = { 1: .34, 3: .5, 4: .14 }[z] || 0; w.far = z >= 5 ? 44 : 40;
  if (first) return;
  if (z === 3) l17Say('z3', '深い緑に塗られた、暗い廊下だ。……奥の扉や丸窓から、白い光が漏れている。', 5.5);
  if (z === 4) l17Say('z4', '船橋だ。……窓の外は、海だった。水平線まで、何も無い。', 5.5);
  if (z === 5) l17Say('z5', '船倉だ。貨物が、天井の闇まで積み上がっている。', 5);
  if (z === 6) l17Say('z6', '機関室だ。だれもいないのに、機械が全部、動いている。\n……むやみに、さわらないほうがいい。', 6);
}
function updateLevel17(dt) {
  const L = l17, w = level17; if (!L || !w) return; L.t += dt; w.t = L.t; l17Zone(false);
  // 船のゆれ（酔い対策で止まる）・水につかった分だけ、目の高さが下がる
  const wet = w.wetAt(cam.x, cam.y), sk = swayK(); L.floodY += (wet * .08 - L.floodY) * Math.min(1, dt * 4); if (!animFn) cam.h = w.eye - L.floodY - L.sit * .16 + Math.sin(L.t * .62) * .007 * sk; L.sit = Math.max(0, L.sit - dt * .6 * (L.seat ? 0 : 1));
  if (state === 'game') cam.a += Math.sin(L.t * .47) * .0011 * dt * 60 * sk * .35;
  // 舵：回した分だけ、窓の外が回る
  w.wheel = (w.wheel || 0) + (L.helm * 1.5 - (w.wheel || 0)) * Math.min(1, dt * 1.6); w.head += w.wheel * dt * (sk ? .085 : .03);
  // 「窓」：近づくと、手をふる
  for (const o of w.wins) { const d = Math.hypot(o.x - cam.x, o.y - cam.y), on = o.zone === L.zone && d < 2.6 && l17See(o.x, o.y); o.wave += ((on ? 1 : 0) - o.wave) * Math.min(1, dt * 1.5); if (on && d < 2.1) l17Say('win', '壁に、窓がある。……船の内側の壁なのに。向こうに、だれかの影が見える。', 5.5); }
  // 工具が、元の場所に戻る
  for (const i of w.items) { i.cd = Math.max(0, i.cd - dt); if (i.back > 0 && (i.back -= dt) <= 0) { i.q.hidden = false; i.s.use = 'l17tool'; noiseHit(.2, 'bandpass', 2300, 8, .13, .002); if (Math.hypot(i.x - cam.x, i.y - cam.y) < 6) l17Say('tool', '……持っていたはずの手が、空だ。\n工具は、元の場所に、元の向きで置いてある。', 6); } }
  l17Imps(dt);
  if (l17Snd) { const n = actx.currentTime, z = L.zone, g = (k, v) => l17Snd[k].g.gain.setTargetAtTime(v, n, .4); g('eng', { 1: .2, 3: .13, 4: .07, 5: .28, 6: .5 }[z]); g('hum', { 1: .05, 3: .03, 4: .015, 5: .05, 6: .14 }[z]); g('sea', z === 4 ? .06 + .03 * Math.sin(L.t * .5) : z === 5 ? .06 : .012); g('mach', z === 6 ? .06 + .03 * Math.sin(L.t * 6.2) : 0); g('wash', wet > .2 ? .05 + .025 * Math.sin(L.t * .9) : 0); }
  const bad = Math.max(1 - L.air, L.stare / 7); fxFilter = bad > .04 ? `brightness(${(1 + (1 - L.air) * .5 - L.stare / 7 * .4).toFixed(3)}) contrast(${(1 + bad * .3).toFixed(2)}) saturate(${(1 - bad * .7).toFixed(2)}) blur(${(bad * 1.6).toFixed(2)}px)` : '';
  if (state !== 'game' || L.busy) return;
  const moved = Math.hypot(cam.x - L.px, cam.y - L.py); L.walk += moved; L.px = cam.x; L.py = cam.y; if (L.seat && moved > .01) L.seat = false;
  if ((L.creak -= dt) < 0) { L.creak = 9 + Math.random() * 16; noiseHit(1.6 + Math.random(), 'bandpass', 130 + Math.random() * 160, 14, .16, .5); }
  // ---- 浴びてはいけない光 ----
  let lit = false; if (L.zone === 3) for (const l of w.lights) { const x = cam.x - l.x, y = cam.y - l.y, a = x * l.dx + y * l.dy, b = Math.abs(x * l.dy - y * l.dx); if (a > 0 && a < l.L && b < (l.round ? .5 : .36)) lit = true; if (Math.hypot(x, y) < 3 && a > 0) l17Say('lt', '光の筋の中で、ほこりが、水の中みたいにゆっくり沈んでいる。……入らないほうがいい気がする。', 6); }
  L.air = Math.max(0, Math.min(1, L.air + (lit && !cheat.god ? -dt / 5.8 : dt / 3.5)));
  if (lit && L.air < .9 && !L.gasp) { L.gasp = true; noiseHit(.5, 'lowpass', 500, 1, .4, .05); toast('息が、できない。……水の中だ。光の中だけが、水の中だ。', 4); } if (!lit && L.air > .95) L.gasp = false;
  if (L.air < .7 && (L.beat -= dt) < 0) { heartbeat(.2 + (1 - L.air) * .3); noiseHit(.3, 'lowpass', 380, 2, .2, .08); L.beat = .45 + L.air * .7; }
  if (L.air <= 0) return l17Dead('air');
  // ---- 水につかった廊下 ----
  if (wet > .5) { L.flood += dt; l17Say('fl', '膝まで、冷たい水につかった。……海の匂いがする。', 4.5); if (L.flood > 14) l17Say('fl2', '水かさが、増えている気がする。……長居は、しないほうがいい。', 5); if (L.flood > 24) l17Say('fl3', '足が、床から離れそうになる。……流される。', 4); if (L.flood > 31) return l17Leave(() => enterLevel7('l17'), '水が、胸を越えた。……廊下が、もう、どこにも無い。', 2.2, '#062a33'); } else L.flood = Math.max(0, L.flood - dt * 1.5);
  // ---- 床の工具に足を取られる ----
  L.trip = Math.max(0, L.trip - dt); if (L.zone === 6 && moved > .002) for (const i of w.items) if (!i.q.hidden && !i.cd && Math.hypot(i.x - cam.x, i.y - cam.y) < .19) { i.cd = 5; L.trip = 1.5; l17Clank(.2, 1700); thump(0); toast(pick(['工具を踏んで、足を取られた。……工具は、少しも動いていない。', 'つまずいた。床の工具は、溶接したみたいに動かない。']), 3.5); }
  moveMul = (wet > .35 ? .62 : 1) * (L.trip > 0 ? .35 : 1) * (L.hurt > 1 ? .8 : 1);
  // ---- 客室は、離れているあいだに片付く ----
  let cur = null; for (const r of w.rooms) { if (cam.x > r.r.x && cam.x < r.r.x + 4 && cam.y > r.r.y && cam.y < r.r.y + r.r.d) { cur = r; r.away = 0; } else if (r.messy && Math.hypot(r.x - cam.x, r.y - cam.y) > 5 && (r.away += dt) > 45) { r.messy = false; r.tidied = true; r.away = 0; r.bed[0].hidden = false; r.bed[1].hidden = true; for (const i of r.items) { i.q.hidden = false; i.s.use = 'l17item'; } } }
  if (cur && cur !== L.room) { l17Say('cb', '客室だ。ベッドも机も、だれかが今朝、整えたばかりのように見える。', 5); if (cur.tidied) { cur.tidied = false; toast('……片付いている。乱したはずのベッドも、取ったはずの物も、元どおりだ。', 5.5); } } L.room = cur;
  if (L.walk > 28) l17Say('w1', '床が、ほんの少しずつ、傾いては戻る。……この船は、いまも進んでいる。', 5); if (L.walk > 90) l17Say('w2', 'だれの声もしない。遠くで、鉄がきしむ音だけがする。', 4.5);
  setPrompt(useLabel());
}

// ---------- インプリント：同じ動作を、くり返している ----------
function l17Imps(dt) {
  const L = l17, w = level17; let stare = false;
  for (const g of w.imps) {
    const dx = g.x - cam.x, dy = g.y - cam.y, d = Math.hypot(dx, dy); g.t += dt;
    if (g.mode === 'walk') { g.leg += dt * 5.4; g.x += Math.cos(g.a) * dt * .62; if (g.x > g.x1) { g.x = g.x1; g.a = Math.PI; } if (g.x < g.x0) { g.x = g.x0; g.a = 0; } } else g.arm = Math.max(0, Math.sin(g.t * .9)) * .9;
    // 近づくと薄れて消え、しばらくして、また同じ所に現れる
    if (g.gone > 0) { g.gone -= dt; if (g.gone <= 0 && d < 3) g.gone = 3; } else if (d < 1.1 && L.zone === 1) { g.gone = 25 + Math.random() * 20; if (state === 'game') { noiseHit(.8, 'highpass', 3000, .6, .05, .3); l17Say('imp2', '手を伸ばすと、人影は、息のように消えた。', 4); } }
    g.k += ((g.gone > 0 ? 0 : .68 + .1 * Math.sin(g.t * 2.3)) - g.k) * Math.min(1, dt * 2.2);
    if (L.zone !== 1 || g.k < .15 || d > 13) { if (d > 14) g.q = []; continue; }
    g.q = l17Body(g, w.light17); const c = (dx * Math.cos(cam.a) + dy * Math.sin(cam.a)) / (d || 1);
    if (c > .985 && d < 9 && l17See(g.x, g.y)) { stare = true; l17Say('imp', '……だれか、いる。体が透けている。こちらに気づいていないまま、同じ動きをくり返している。\n見ていると、目の奥が痛い。', 6.5); }
  }
  if (state !== 'game' || L.busy) return; L.stare = Math.max(0, L.stare + (stare && !cheat.god ? dt : -dt * 1.6));
  if (L.stare > 3.4 && (L.beat -= dt) < 0) { heartbeat(.3); L.beat = .7; } if (L.stare > 3.6) l17Say('imp3', '頭が、割れそうだ。……目を、そらせ。', 3); if (L.stare > 7) l17Dead('imp');
}

// ================= 移動・出口・終わり =================
function l17Leave(go, text, sec = 1.4, col = '#000') { const L = l17; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); toast(text, 4); fadeTo(1, sec, col); setTimeout(() => { if (!l17In(L)) return; animFn = null; fxFilter = ''; moveMul = 1; go(); }, sec * 1000 + 700); }
function l17Gate(name, text, back) { const L = l17; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.3); setTimeout(() => { if (l17In(L)) l20Gate(name, text, () => { if (!l17In(L)) return; L.busy = false; state = 'game'; fadeTo(0, 1.5); toast(back, 4.5); }, 'l17'); }, 1500); }
function l17Dead(kind) {
  const L = l17; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); moveMul = 0; const h = cam.h; let t = 0; heartbeat(.4);
  animFn = dt => { t += dt; const k = Math.min(1, t / 2.2); cam.h = h + (.14 - h) * k * k; }; if (kind === 'mach') { doGlitch(1); fadeTo(1, 1); } else setTimeout(() => { if (l17In(L)) fadeTo(1, 1.6, kind === 'air' ? '#e8f4f8' : '#000'); }, 900);
  const text = { air: '乾いた廊下の床で、撮影者は溺れた。<br>テープには、白い光と、泡のはじける音だけが残っている。', imp: '人影は、最後まで、こちらを見なかった。<br>テープには、床に倒れた目の高さの廊下が、いつまでも映っている。', mach: '三度目は、受け身がとれなかった。<br>機械は、何ごとも無かったように、動き続けている。' }[kind];
  setTimeout(() => { if (!l17In(L)) return; animFn = null; fxFilter = ''; moveMul = 1; unlockMouse(); showMsg(`<div>SIGNAL LOST</div><div class="jp">${text}</div><div class="k">PRESS ENTER</div>`, () => MP.active ? enterLevel17('rewind') : backToTitle()); }, 3400);
}
function l17Open(r) { const w = level17, i = r.r.dy * w.MW + r.r.dx; w.map[i] = 0; w.kind[i] = 1; r.leaf.hidden = false; r.open = true; w.nmask = null; }
CELL_USE[T_S17DOOR] = { label: () => '[E] 客室の扉を開ける', use: c => { const w = level17, r = w.rooms.find(q => q.r === w.doors.get(c.i)); if (!r) return; l17Clank(.14, 700); l17Open(r); } };
CELL_USE[T_S17EXIT] = {
  label: c => ({ russ: '[E] ロシア語の書かれた扉を開ける', sea: '[E] 外への扉を開ける', store: '[E] 備品庫の扉を開ける', spiral: '[E] らせん階段の扉を開ける', plank: '[E] 板張りの、細い廊下へ入る' }[level17.ex.get(c.i)] || ''),
  use: c => {
    const k = level17.ex.get(c.i), L = l17; if (k !== 'plank') l17Clank(.24);
    if (k === 'russ') return l17Leave(() => enterLevel245('l17'), '重い扉の隙間から、枯れ草の匂いがした。……乾いた、冷たい風だ。');
    if (k === 'sea') { if (!L.msg.sea) { L.msg.sea = true; return toast('把手が、氷のように冷たい。扉の向こうで、何か大きなものが、うねっている。\n……開けたら、戻れない気がする。', 5.5); } const far = l20Has('Level 400') && Math.random() < .5; noiseHit(2.2, 'lowpass', 800, .8, .8, .02); noiseHit(1.4, 'bandpass', 2100, .7, .35, .05); let t = 0; animFn = dt => { t += dt; cam.x -= dt * .5; cam.pitch += dt * 30 * swayK(); }; return l17Leave(() => far ? l20Go('Level 400', 'l17') : enterLevel7('sea'), '扉が、内側へ弾け飛んだ。水の壁が、体をさらっていく。', 1, '#062a33'); }
    if (k === 'store') return l17Gate('Level 20', '備品庫の中は、奥の壁が見えないほど広かった。', '……備品庫の扉の前に、立っていた。'); if (k === 'spiral') return l17Gate('Level 54', 'らせん階段を上り続けた。上の階は、いつまでも来ない。', '……扉の前に、立っていた。'); l17Gate('Level 27', '細い廊下は、どこまでも板張りのまま続いていた。', '……板張りの廊下の入口に、立っていた。');
  } };

// ================= 触れるもの =================
const l17Use = (id, label, use) => { SPRITE_LABEL[id] = s => !l17 || l17.busy || !l17See(s.x, s.y) ? '' : typeof label === 'function' ? label(s) : label; SPRITE_USE[id] = s => { if (l17 && !l17.busy && l17See(s.x, s.y)) use(s, l17, level17); }; };
l17Use('l17stair', s => s.up > 0 ? '[E] 階段を上る' : '[E] 階段を下りる', (s, L, w) => {
  L.busy = true; state = 'transition'; setPrompt(''); for (let k = 0; k < 4; k++) setTimeout(() => { if (l17In(L)) noiseHit(.12, 'bandpass', 800, 5, .16, .003); }, k * 260); fadeTo(1, .7);
  setTimeout(() => { if (!l17In(L)) return; placePlayer(w.stairs[L17_PAIR[s.to]]); L.px = cam.x; L.py = cam.y; l17Zone(false); L.busy = false; state = 'game'; fadeTo(0, .8); }, 1150);
});
l17Use('l17pipe', '[E] 揺らいで見える管にさわる', () => { doGlitch(.8); noiseHit(1, 'bandpass', 420, 6, .3, .05); l17Leave(() => enterLevel2('l17'), '管にさわった手が、そのまま、向こう側へ抜けた。……熱い。'); });
l17Use('l17hose', '[E] 消火ホースを調べる', () => { noiseHit(.2, 'bandpass', 1500, 6, .12, .003); toast(pick(['「250PSI」と刷ってある。……乾ききっていて、一度も使われたことが無いみたいだ。', '栓を回してみた。水は出ない。奥のほうで、海の音がする。']), 4); });
l17Use('l17win', '[E] 窓の向こうに、手をふる', () => toast('影も、手をふり返した。……それだけだ。悪いものでは、ないらしい。', 4.5));
l17Use('l17item', s => s.it && s.it.k === 'W' ? '[E] アーモンドウォーターを取る' : '[E] モスゼリーを取る', (s, L) => { const o = s.it; o.q.hidden = true; s.use = null; rustle(); const r = level17.rooms.find(q => q.items.includes(o)); if (r) r.messy = true; if (o.k === 'W') l110s.bagW++; else l110s.bagF++; l110Save(); toast((o.k === 'W' ? 'アーモンドウォーターを、鞄に入れた。' : '苔の色をしたゼリーの瓶だ。鞄に入れた。') + l17Bag(), 3.5); });
l17Use('l17bed', s => s.room.messy && !s.room.bed[1].hidden ? '[E] ベッドで眠る' : '[E] ベッドで眠る', (s, L, w) => {
  const r = s.room; r.messy = true; r.bed[0].hidden = true; r.bed[1].hidden = false; L.busy = true; state = 'transition'; setPrompt(''); rustle(); let t = 0; const h = cam.h; animFn = dt => { t += dt; const k = Math.min(1, t / 1.6); cam.h = h + (.26 - h) * k; }; toast('横になった。……船のゆれが、だんだん、遠くなる。', 4); setTimeout(() => { if (l17In(L)) fadeTo(1, 2); }, 900);
  setTimeout(() => { if (!l17In(L)) return; animFn = null; fxFilter = ''; moveMul = 1; if (l20Has('Level 18')) return l20Go('Level 18', 'l17'); L.hurt = 0; L.stare = 0; L.air = 1; L.busy = false; cam.h = w.eye; state = 'game'; fadeTo(0, 2); toast('……どのくらい眠っていたのだろう。夢の中で、懐かしい声を聞いた気がする。\n体の痛みは、引いていた。', 6); }, 3600);
});
// ---- 船橋 ----
l17Use('l17wheel', () => ['[E] 舵を、右へ回す', '[E] 舵を、まっすぐに戻す', '[E] 舵を、左へ回す', '[E] 舵を、まっすぐに戻す'][l17.helmN % 4], (s, L) => { L.helmN++; L.helm = [0, 1, 0, -1][L.helmN % 4]; noiseHit(.5, 'bandpass', 520, 8, .13, .05); if (!l17Say('whl', '舵を回すと、窓の外の海が、ゆっくり回りはじめた。\n……体は、少しも傾かない。船ではなく、景色のほうが回っている。', 7)) toast(L.helm ? '海が、回っていく。' : '海が、止まった。', 2.5); });
l17Use('l17ecdis', '[E] 電子海図を見る', () => { blip(1180, .06, 'sine', .04); openReader(['<p>この船橋で、<b>ただひとつ点いている画面</b>だ。</p><p>船の印は、海図のちょうど真ん中にある。まわりは、どこまで縮めても、青い海だけ。</p><p>速力 <b>4.1 ノット</b>。陸地まで <b>――</b>。到着予定 <b>――</b>。</p>'], 0); });
l17Use('l17con', '[E] 計器を調べる', s => { noiseHit(.05, 'bandpass', 2000, 4, .12, .002); toast(pick(s.k ? ['どのボタンを押しても、画面は黒いままだ。隅に小さく、「電源が入っていません」と出ている。', '赤いボタンを押した。……何も、起きない。'] : ['エンジンの出力計は、ゼロを指している。……足の下では、確かに動いているのに。', 'レーダーの画面は、真っ黒だ。電源コードは、どこにもつながっていない。']), 4.5); });
l17Use('l17chair', '[E] 船長の椅子に座る', (s, L) => { L.seat = true; L.sit = 1; rustle(); toast('革が、きしんだ。……水平線は、いつまでたっても、近づかない。', 4.5); });
l17Use('l17radio', '[E] 無線機を調べる', () => { staticBurst(.8, .14); toast(pick(['「……こちら……十七……応答を……」\n自分の声に、よく似ていた。', 'つまみを回すと、波の音が聞こえた。窓の外の波と、同じ間隔で鳴っている。', '雑音の奥で、だれかが、ずっと数を数えている。']), 5); });
l17Use('l17bottle', '[E] アーモンドウォーターを取る', (s, L, w) => { w.bottles[s.k].q.hidden = true; s.use = null; rustle(); l110s.bagW++; l110Save(); toast('「二日ごとに補充」と、瓶に貼り紙がある。鞄に入れた。' + l17Bag(), 4); });
l17Use('l17srv', '[E] 黒い箱を調べる', () => toast('計算機を積んだ棚だ。緑の灯りがひとつ、点いている。……何を計算しているのかは、分からない。', 4.5));
l17Use('l17map', '[E] 壁の地図を見る', () => { rustle(); toast('「THE FRONTROOMS」。……見覚えのある形の、大陸が描いてある。\nだれかが鉛筆で、小さく「帰る」と書き込んでいる。', 6); });
// ---- 船倉・機関室 ----
l17Use('l17cargo', '[E] 積み荷を調べる', s => { noiseHit(.2, 'lowpass', 400, 1, .24, .004); toast(['缶詰の箱だ。どの缶も、中身が空のまま、封がしてある。', '毛布と、救命胴衣。……数えきれないほど、ある。', '木箱に「取扱注意」とある。中身は、同じ形の歯車が、何百個も。', '宛先の欄に、「Level 17 船倉」と書いてある。送り主も、同じだ。', '乾いた穀物の袋だ。破れた所から、砂のようにこぼれている。'][s.k], 4.5); });
l17Use('l17water', '[E] 浄水器を調べる', (s, L) => { gulp(); L.hurt = Math.max(0, L.hurt - .5); toast('蛇口から、澄んだ水が出た。……冷たくて、おいしい。', 3.5); });
l17Use('l17tool', '[E] 工具を拾う', s => { const i = s.it; i.q.hidden = true; s.use = null; i.back = 2.2; l17Clank(.1, 2100); toast(['重いレンチだ。', '油のついたナットを、いくつか拾った。', '鉄の棒だ。'][i.g], 1.8); });
l17Use('l17mach', '[E] 機械にさわる', (s, L) => {
  if (!L.msg.mach) { L.msg.mach = true; toast('把手に手を近づけると、産毛が逆立った。……さわったら、ただではすまない気がする。', 5); return; }
  L.busy = true; setPrompt(''); doGlitch(.5); l17Clank(.5, 300); thump(0); if (!cheat.god) L.hurt = Math.floor(L.hurt) + 1; let t = 0; const w = level17;
  animFn = dt => { t += dt; const v = 6.5 * Math.max(0, 1 - t / .55) * dt, x = cam.x + s.ox * v, y = cam.y + s.oy * v; if (!blockedAt(x, y)) { cam.x = x; cam.y = y; } cam.h = w.eye - Math.min(1, t / .4) * .34 * (t < 1.4 ? 1 : Math.max(0, 1 - (t - 1.4) / .8)); if (t > 2.2) { animFn = null; L.busy = false; L.px = cam.x; L.py = cam.y; if (L.hurt >= 3) l17Dead('mach'); } };
  toast(L.hurt >= 2 ? 'また、はね飛ばされた。……脇腹が、動かない。次は、もう無い。' : '見えない手に突き飛ばされて、床に叩きつけられた。……機械は、動き続けている。', 5);
});
FLOOR_USE.push({
  label: () => { if (scene !== 'level17' || !l17 || l17.busy) return ''; const c = facingCell(.9); if (c && level17.locked.has(c.i)) return '[E] 客室の扉を開ける'; return l17.hurt >= 1 && l110s.bagW ? `[E] 水を飲んで、傷を洗う（残り ${l110s.bagW}）` : ''; },
  use: () => { const c = facingCell(.9); if (c && level17.locked.has(c.i)) { l17Clank(.12, 600); return toast(pick(['鍵が、かかっている。', '開かない。……中から、小さく、ラジオの音がする。', '把手は回るのに、扉は動かない。']), 3); } l110s.bagW--; l110Save(); l17.hurt = Math.max(0, l17.hurt - 1); gulp(); toast('水を飲んだ。……痛みが、少し引いた。', 3.5); },
});
