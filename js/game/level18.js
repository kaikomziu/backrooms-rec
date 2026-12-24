// ============================================================
//  Level 18（Nostalgic Memories：在りし日の思い出）
//  暗い虚空に、子どものころの思い出が 1 つずつ浮いている。幼稚園・学校・昔の家・公園……。どれも、少しだけ間違っている
//  ・虚空の中は重力が弱い。縁から跳んで（E か SPACE）、思い出から思い出へ渡る。思い出の中では、ふつうに歩く
//  ・はじめは懐かしい。やがて孤独になり、正気が減っていく。虚空に漂うアーモンドウォーターを、跳んで取ると戻る。尽きると、ここから帰れなくなる
//  ・長くいると「アンバーアラート」：思い出が暗くなり、ライトが要る。乗るとすり抜ける、にせの床が見える
//  ・人影（無害）：こちらに気づくと、同じ思い出の中を、しばらくついてくる。何もしない
//  ・眠ることも、気を失うこともできない。電波は無い。持ち出せるのは写真だけ（ほかの物は、出ると消える）
//  ・入口：Level 17 の客室で眠る（もう 1 つの Level 963 は、未作成）
//  ・出口：虚空へ落ちる → 十分間落ち続けて、眠った場所（Level 17）で目が覚める ／ 遊園地の切符売り場 → Level ??? η
//    行き先を作ると現れる：廊下の奥の扉 → Level 19 ／ 病院の扉 → A Long Forgotten Exclamation ／ にせの床（まれ） → Level 142 ／ 廊下で高校を思い浮かべる → Level 52
// ============================================================
let level18 = null, l18 = null, l18Snd = null;
const L18 = { G: .8, JUMP: 1.12, PUSH: .85, MIND: 330, AMBER: 200, KEY: 'brrec_l18photos' };
const l18In = L => scene === 'level18' && l18 === L;
const l18Say = (id, s, sec = 5) => { if (l18.msg[id]) return false; l18.msg[id] = true; toast(s, sec); return true; };
// それぞれの思い出：名前・最初に着いたとき・暗くなってから・写真の裏に書いてあること
const L18_MEM = {
  kinder: ['幼稚園', '幼稚園の教室だ。クレヨンと、給食の匂いがする。……知っている。この机で、絵を描いた。', '椅子が、全部こちらを向いている。……さっきは、机を囲んでいたのに。', '「ひよこ組」。まんなかで笑っている子の顔だけ、こすれて見えない。'],
  school: ['学校の廊下', '学校の廊下だ。床の色の線をたどって、よく歩いた。……チャイムは、鳴らない。', '廊下が、さっきより長い。……だれかに置いていかれた日の、廊下だ。', '「廊下は走らない」。写っているのは、だれもいない廊下だけ。'],
  living: ['昔の居間', '古い居間だ。レースのカーテンごしの光と、植木鉢。……色が、写真みたいに褪せている。', 'テレビの砂嵐の中で、だれかが名前を呼んでいる。……もう、いない人の声で。', 'このレベルを写した、いちばん古い写真とそっくりだ。裏に「1930」とある。'],
  park: ['夕方の公園', '夕方の公園だ。ブランコの鎖の匂い。……もう少しだけ、遊んでいたかった。', 'だれも迎えに来なかった日の、公園だ。……日は、いつまでも沈まない。', '砂場の山と、赤いバケツ。影が 2 つあるのに、人は 1 人しか写っていない。'],
  road: ['帰り道の車', '家の車だ。後ろの席で眠ったふりをすると、抱えて運んでもらえた。', '前の席に、だれも座っていない。……あの夜も、そうだった気がする。', '窓ごしの街灯が、流れて写っている。車は、止まっているのに。'],
  dinner: ['夕ごはん', '夕ごはんの匂いがする。湯気が、まだ立っている。……「手を洗っておいで」と、言われた気がした。', '料理は、ずっと冷めない。……だれも、帰ってこない。', '4 人分の食卓。何度数えても、皿は 3 枚しかない。'],
  pool: ['夏休みのプール', '夏休みのプールだ。塩素の匂いと、熱い床。……笑い声だけが、聞こえない。', '水の底から見上げた、あの光を思い出した。……息が、苦しい。', '飛びこみ台の「3」。ほかの番号は、どこにも無い。'],
  clinic: ['病院の待合室', '病院の待合室だ。長いすの冷たさを、覚えている。……だれを、待っていたんだっけ。', '名前が、呼ばれない。……ずっと、呼ばれないままだった。', '時計の針だけが、ぶれている。長いすに、小さな上着が置いてある。'],
  candy: ['駄菓子屋', '駄菓子屋だ。十円玉を握りしめて、何度も通った。……あの店は、もう無いはずだ。', '棚の菓子の箱が、全部、空だ。……店の奥から、だれも出てこない。', '店先の、小さな後ろ姿。……これを撮ったのは、だれだろう。'],
  room: ['子ども部屋', '自分の部屋だ。毛布の匂いも、机の傷も、そのままだ。……でも、窓の外の景色だけが違う。', '寝たふりをして、隣の部屋の声を聞いていた。……その声が、いまも聞こえる。', '机の上の絵を写したもの。絵の中の家には、扉が無い。'],
  fair: ['遊園地の門', '遊園地の切符売り場だ。風船と、綿菓子と、つないだ手。……門の向こうから、オルゴールが聞こえる。', '迷子の放送が、名前を呼んでいる。……自分の名前だ。', '観覧車の前の記念写真。日付のところに「???」とある。'],
};
const l18Photos = () => { try { return JSON.parse(localStorage.getItem(L18.KEY)) || []; } catch (e) { return []; } };

function enterLevel18(how) {
  const w = buildLevel18(levelSeed()); w.seed = lastSeed; level18 = w; world = w; scene = 'level18'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  const L = l18 = { how, t: 0, msg: {}, busy: false, o: null, seen: new Set(), air: false, airT: 0, vz: 0, vx: 0, vy: 0, dip: 0, z: 0, mind: 1, amber: 0, sepia: 0, items: 0, pics: 0, tired: 0, beat: 0, whisper: 8, jumps: 0, space: false, sit: 0, wash: 0, low: Math.min(...w.isl.map(o => o.z)) - 9 };
  setLevelName('LEVEL 18'); saveProgress('level18'); placePlayer(w.spawn); w.feet = L.z = w.spawn.o.z; cam.h = L.z + w.eye; L.o = w.spawn.o; w.edge = true;
  const had = l18Photos(); for (const o of w.isl) if (had.includes(o.id)) l18Take(o);
  { const base = w.blockFn; w.blockFn = (x, y, r) => base(x, y, r) || !!(w.edge && !l18.air && !w.groundZ(x, y) && !l18Ghost(x, y)); }
  const pool = w.isl.filter(o => o.id !== 'kinder'); for (let k = 0; k < 3; k++) l18Foe(w, pool[(k * 3 + 1) % pool.length], -k * 7);
  if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .5); l18Audio();
  state = 'transition'; doGlitch(.35); fadeTo(0, 3, '#fff3dc'); setTimeout(() => { if (l18In(L) && state === 'transition' && !L.busy) state = 'game'; }, 1200);
  const text = how === 'rewind' ? '……テープはここから続いている。クレヨンの匂いがする。' : '船のゆれが、消えた。……まぶたの向こうが、明るい。\n小さな机と、小さな椅子。ここは——。';
  setTimeout(() => { if (l18In(L)) toast(text, 5.5); }, 1700);
}

// ================= 音 =================
function l18Audio() {
  if (!actx) return;
  if (!l18Snd) { const loop = (type, freq, q) => { const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = actx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(bus); s.start(0, Math.random()); return { f, g }; }; l18Snd = { deep: loop('lowpass', 90, 2), air: loop('bandpass', 520, .5), tv: loop('highpass', 2400, .5), room: loop('bandpass', 240, 3) }; }
  clearInterval(l18Snd.watch); l18Snd.watch = setInterval(() => { if (scene === 'level18') return; clearInterval(l18Snd.watch); for (const k of ['deep', 'air', 'tv', 'room']) l18Snd[k].g.gain.setTargetAtTime(0, actx.currentTime, .3); }, 150);
}
// オルゴールのような、やわらかい音
function l18Tone(f, vol = .1, dur = 1.6, wait = 0) { if (!actx) return; const t = actx.currentTime + wait; for (const [m, v] of [[1, 1], [2, .3], [3.01, .12]]) { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .01); g.gain.exponentialRampToValueAtTime(.0003, t + dur / m); o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + .05); } }
function l18Step() {
  const L = l18, m = Math.random; if (!L || L.air || !L.o) return; const id = L.o.id;
  if (id === 'pool' && level18.feet < L.o.z - .1) { noiseHit(.3, 'bandpass', 800 + m() * 500, .8, .2, .02); return; }
  if (id === 'park') { noiseHit(.14, 'bandpass', 1900 + m() * 700, .8, .1, .02); return; }
  if (id === 'dinner') { noiseHit(.12, 'bandpass', 900, .9, .1, .01); return; }
  noiseHit(.05, 'bandpass', 1300 + m() * 500, 1.6, .08, .003); noiseHit(.12, 'lowpass', ['living', 'room', 'candy', 'kinder'].includes(id) ? 150 : 230, 1.5, .2);
}

// ================= 毎フレーム =================
const l18Ghost = (x, y) => { const w = level18; if (w.ghosts < .3) return null; for (const o of w.isl) if (Math.abs(o.z - w.feet) < .3) { const P = o.ghost[0].P; if (x > P[0] && x < P[3] && y > P[1] && y < P[7]) return o; } return null; };
// 目の前が、縁の外か（跳べる所か）
function l18Edge() {
  const w = level18, dx = Math.cos(cam.a), dy = Math.sin(cam.a); let out = false;
  for (let d = .15; d <= .95; d += .1) { const x = cam.x + dx * d, y = cam.y + dy * d; for (const s of w.solids) if (!s.lid && x > s.x0 && x < s.x1 && y > s.y0 && y < s.y1 && w.feet < s.z1 - .03 && w.feet + .5 > s.z0) return false; if (!w.groundZ(x, y)) out = true; }
  return out;
}
function l18Jump() {
  const w = level18, L = l18; if (L.air || L.busy) return; L.air = true; L.airT = 0; L.vz = L18.JUMP; L.vx = Math.cos(cam.a) * L18.PUSH; L.vy = Math.sin(cam.a) * L18.PUSH; L.from = L.o; L.o = null; L.jumps++; w.edge = false;
  noiseHit(.3, 'bandpass', 500, .8, .14, .05); noiseHit(.12, 'lowpass', 200, 1, .24); setPrompt('');
}
function l18Land(f) {
  const w = level18, L = l18, hard = Math.min(1, -L.vz / 1.6); w.feet = f.z; L.air = false; L.vz = 0; L.vx = L.vy = 0; L.dip = .06 + hard * .12; L.o = f.o; w.edge = true; L.ghost = false; noiseHit(.16, 'lowpass', 170, 1.2, .3 + hard * .2); if (f.roof) l18Say('roof', '思い出の、屋根の上に立っている。……裏側は、ただの板だった。', 5);
}
function updateLevel18(dt) {
  const L = l18, w = level18; if (!L || !w) return; L.t += dt; w.t = L.t;
  const am = L.amber; w.ghosts = Math.max(0, am - .3) / .7; w.dim += ((1 - am * .91) - w.dim) * Math.min(1, dt * 2);
  { const fl = am > .05 && Math.sin(L.t * 7.3) * Math.sin(L.t * 2.1) > .82 ? 1.6 : 1; for (const o of w.isl) if (o === L.o || (o.near = (o.near || 0) - dt) < 0) { o.near = .3; l18Dim(o, Math.max(.075, w.dim * fl)); } }
  l18Foes(dt);
  for (const b of w.bots) if (b.cd > 0) b.cd -= dt;
  if (l18Snd) { const n = actx.currentTime, g = (k, v) => l18Snd[k].g.gain.setTargetAtTime(v, n, .3), tv = w.tvOn && w.by.living ? Math.max(0, 1 - Math.hypot(w.by.living.tv.x - cam.x, w.by.living.tv.y - cam.y) / 5) : 0; g('deep', .1 + am * .3); g('air', L.air ? Math.min(.2, .03 + Math.abs(L.vz) * .06) : .012); g('tv', tv * tv * .06); g('room', L.o && L.o.H ? .03 : .012); }
  { const s = L.o && L.o.id === 'living' ? 1 : 0; L.sepia += (s - L.sepia) * Math.min(1, dt * 1.6); const q = 1 - L.mind; fxFilter = L.sepia > .03 || q > .25 ? `sepia(${(L.sepia * .85).toFixed(2)}) saturate(${(1 - Math.max(0, q - .25) * .95).toFixed(2)}) contrast(${(1 + Math.max(0, q - .5) * .4).toFixed(2)})${q > .7 ? ` blur(${((q - .7) * 3).toFixed(2)}px)` : ''}` : ''; }
  if (state !== 'game' || L.busy) return;

  // ---- 立つ・跳ぶ・落ちる ----
  if (!L.air) {
    const f = w.groundZ(cam.x, cam.y);
    if (!f) { const g = l18Ghost(cam.x, cam.y); L.air = true; L.airT = 0; L.vz = 0; L.vx = L.vy = 0; L.from = L.o; L.o = null; w.edge = false; L.ghost = !!g; if (g) { doGlitch(.4); noiseHit(.5, 'bandpass', 900, 1, .2, .02); toast('足が、床をすり抜けた。……はじめから、何も無かった。', 4); } }
    else { L.o = f.o; const z = f.z + (f.o.h && !f.roof ? f.o.h(cam.x, cam.y) : 0); if (z < w.feet - .1 && f.o.id === 'pool') noiseHit(.6, 'bandpass', 700, .7, .3, .02); w.feet = z; }
  } else {
    L.airT += dt; const z0 = w.feet; L.vz -= L18.G * dt * (L.vz < 0 && L.airT > 3.4 ? 1.8 : 1); w.feet += L.vz * dt;
    if (L.vz > 0) for (const s of w.solids) if (s.lid && cam.x > s.x0 && cam.x < s.x1 && cam.y > s.y0 && cam.y < s.y1 && w.feet + .6 > s.z0 && z0 + .6 <= s.z0 + .05) { L.vz = 0; w.feet = z0; }
    L.vx *= Math.exp(-dt * .35); L.vy *= Math.exp(-dt * .35); const x = cam.x + L.vx * dt, y = cam.y + L.vy * dt; if (!blockedAt(x, cam.y)) cam.x = x; if (!blockedAt(cam.x, y)) cam.y = y;
    if (L.vz <= 0) for (const f of w.floors) if (cam.x > f.x0 && cam.x < f.x1 && cam.y > f.y0 && cam.y < f.y1 && z0 >= f.z - .3 && w.feet <= f.z) { l18Land(f); break; }
    for (const b of w.bots) if (L.air && b.cd <= 0 && Math.hypot(b.x - cam.x, b.y - cam.y) < .75 && Math.abs(b.z - w.feet - .35) < .85) { b.cd = 75; L.mind = Math.min(1, L.mind + .34); gulp(); blip(880, .05, 'sine', .04); if (!l18Say('bot', '漂っていた瓶を、つかんだ。アーモンドウォーターだ。……一気に飲むと、頭の中の霧が晴れた。', 5)) toast(pick(['瓶をつかんで、飲んだ。……少し、落ち着いた。', 'アーモンドウォーターだ。……まだ、大丈夫だ。']), 3); }
    if (L.air && L.airT > .5) l18Say('jump', '体が、羽みたいに軽い。……下には、何も無い。暗いだけだ。', 4.5);
    if (L.air && w.feet < L.low) return l18Fall();
  }
  L.z += (w.feet - L.z) * (L.air ? 1 : 1 - Math.exp(-dt * 13)); L.dip *= Math.exp(-dt * 5); cam.h = L.z + w.eye - L.dip - L.sit * .17; if (L.sit > 0 && (keys.KeyW || keys.KeyS || keys.KeyA || keys.KeyD || Math.hypot(touchMove.x, touchMove.y) > .2)) L.sit = Math.max(0, L.sit - dt * 3);
  moveMul = L.air ? 1.1 : L.o && L.o.id === 'pool' && w.feet < L.o.z - .1 ? .6 : 1;
  if (keys.Space && !L.space && !L.air && l18Edge()) l18Jump(); L.space = !!keys.Space;

  // ---- 着いた思い出 ----
  if (L.o && !L.seen.has(L.o.id)) { L.seen.add(L.o.id); if (L.t > 6 || L.o.id !== 'kinder') { toast(L18_MEM[L.o.id][1], 6); if (L.amber < .4) L.mind = Math.min(1, L.mind + .05); } if (L.seen.size === w.isl.length) setTimeout(() => { if (l18In(L)) l18Say('all', '……全部、知っている場所だ。知っているのに、どこかが、少しずつ違う。\nだれかが、思い出を書きかえたみたいに。', 7); }, 8000); }
  if (L.o && L.amber > .55 && !L.msg['dk' + L.o.id] && L.t - (L.dkT || 0) > 14) { L.dkT = L.t; l18Say('dk' + L.o.id, L18_MEM[L.o.id][2], 6); staticBurst(.25, .08); doGlitch(.2); }

  // ---- 正気と、不安 ----
  if (!cheat.god) L.mind = Math.max(0, L.mind - dt / L18.MIND * (1 + L.amber * .6));
  if (L.t > L18.AMBER) { if (l18Say('amber', '……あたりが、暗くなっていく。懐かしかったはずの部屋が、見たくないものに見える。\nライトを点けないと、何も見えなくなる。', 7)) { doGlitch(.8); staticBurst(.6, .16); } L.amber = Math.min(1, L.amber + dt / 26); if (L.amber > .75) l18Say('ghost', '部屋の先に、床が続いて見える。……さっきまで、あんな所に床は無かった。', 6); }
  if (L.t > 11) l18Say('t0', '暗闇の中に、ほかの部屋も浮いている。……縁から跳べば、届きそうだ。', 5.5);
  if (L.t > 48) l18Say('t1', '懐かしい。……なんで、こんなに懐かしいんだろう。', 4.5); if (L.t > 90) l18Say('t2', '電波は、無い。時計も、止まっている。', 4.5); if (L.t > 128) l18Say('t3', '……だれもいない。どの思い出にも、自分のほかに、だれもいない。', 5); if (L.t > 165) l18Say('t4', 'まぶたが重いのに、眠れない。疲れだけが、たまっていく。', 5);
  if (L.mind < .5) l18Say('m1', 'ここから、出られない気がしてきた。……虚空に、白い瓶が浮いている。あれを取らないと。', 6); if (L.mind < .22) l18Say('m2', '……もう、ずっとここにいても、いいんじゃないか。', 5);
  if (L.mind < .4 && (L.beat -= dt) < 0) { heartbeat(.18 + (.4 - L.mind) * .5); L.beat = .7 + L.mind; }
  if ((L.whisper -= dt) < 0) { L.whisper = 7 + Math.random() * 12 - L.amber * 4; if (L.amber > .4) { noiseHit(1.1, 'bandpass', 500 + Math.random() * 500, 6, .07, .4); if (Math.random() < .3) doGlitch(.12); } else { const s = [523, 587, 659, 784, 880], k = Math.random() * 3 | 0; for (let i = 0; i < 3; i++) l18Tone(s[(k + i * 2) % 5] / 2, .022, 2.4, i * .55); } }
  if (L.mind <= 0) return l18Stay();
  setPrompt(useLabel());
}

// ---------- 人影：無害。気づくと、しばらくついてくる ----------
function l18Foe(w, o, t = 0) {
  const g = { k: 0, t, leg: 0, arm: 0, mode: 'stand', col: [[52, 50, 56], [34, 33, 38]], tint: [.34, .34, .42], q: null, x: 0, y: 0, a: 0, o, seen: 0 }; w.foes.push(g); l18FoeAt(w, g, o); return g;
}
const l18Hit = (w, x, y, z) => { for (const s of w.solids) if (x > s.x0 - .1 && x < s.x1 + .1 && y > s.y0 - .1 && y < s.y1 + .1 && z < s.z1 - .03 && z + .5 > s.z0) return true; return false; };
function l18FoeAt(w, g, o) { g.o = o; g.seen = 0; g.k = 0; g.mode = 'stand'; for (let n = 0; n < 80; n++) { const x = o.x + .2 + Math.random() * (o.a - .4), y = o.y + .2 + Math.random() * (o.b - .4); if (l18Hit(w, x, y, o.z) || (o.h && o.h(x, y)) || Math.hypot(x - cam.x, y - cam.y) < 1.8) continue; g.x = x; g.y = y; break; } g.a = Math.random() * 6.28; }
function l18Foes(dt) {
  const w = level18, L = l18; if (L.amber > .6 && w.foes.length < 5) l18Foe(w, w.isl[(Math.random() * w.isl.length) | 0]);
  for (const g of w.foes) {
    g.t += dt; const dx = cam.x - g.x, dy = cam.y - g.y, d = Math.hypot(dx, dy) || 1, here = L.o === g.o && Math.abs(w.feet - g.o.z) < .5, c = -(dx * Math.cos(cam.a) + dy * Math.sin(cam.a)) / d;
    if (g.t < 0) continue; g.mode = 'stand';
    if (g.end) { g.k -= dt * .5; if (g.k <= 0) { g.end = false; const far = w.isl.filter(o => o !== L.o && o !== g.o); l18FoeAt(w, g, far[Math.random() * far.length | 0]); g.t = -8 - Math.random() * 14; } }
    else {
      g.k = Math.min(.8, g.k + dt * .5); if (!g.seen && here && d < 4.5 && c > .5) { g.seen = .01; if (l18Say('foe', '……だれか、いる。顔が、よく見えない。こちらに気づいて、ゆっくり歩いてくる。', 5.5)) noiseHit(.9, 'bandpass', 300, 4, .1, .3); }
      if (g.seen) {
        g.seen += dt; const ta = Math.atan2(dy, dx); g.a += Math.atan2(Math.sin(ta - g.a), Math.cos(ta - g.a)) * Math.min(1, dt * 3);
        if (here && d > 1.05) { const s = .5 * dt, x = g.x + dx / d * s, y = g.y + dy / d * s, z = g.o.z; let mv = false; if (!l18Hit(w, x, g.y, z)) { g.x = x; mv = true; } if (!l18Hit(w, g.x, y, z)) { g.y = y; mv = true; } if (mv) { g.mode = 'walk'; g.leg += dt * 4.6; } } else if (here) l18Say('foe2', 'すぐそばで、立ち止まった。……何も、してこない。ただ、こちらを見ている。', 5);
        if (g.seen > 32 || (!here && g.seen > 9)) g.end = true;
      }
    }
    if (g.k > .02 && d < (LDM ? 9 : 16)) { g.q = l17Body(g, () => { l9Out[0] = l9Out[1] = l9Out[2] = .7 * Math.max(.3, w.dim); }); for (const q of g.q) for (let i = 2; i < 12; i += 3) q.P[i] += g.o.z; } else g.q = null;
  }
}

// ================= 出口・終わり =================
function l18Out() { const L = l18; animFn = null; fxFilter = ''; moveMul = 1; cam.pitch = 0; lightLevel = 1; const n = L.pics, it = L.items; if (n || it) setTimeout(() => { if (scene !== 'level18' && state === 'game') toast(`${n ? `ポケットに、写真が ${n} 枚入っている。……夢では、なかった。` : ''}${it ? `${n ? '\n' : ''}駄菓子は、どこにも無い。包み紙も、残っていない。` : ''}`, 6); }, 10500); }
function l18Fall() {
  const L = l18; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); toast(L.from ? '届かなかった。……部屋の明かりが、上へ遠ざかっていく。' : '落ちている。', 4);
  animFn = dt => { L.vz = Math.max(-9, L.vz - dt * 3); level18.feet += L.vz * dt; L.z = level18.feet; cam.h = L.z + level18.eye + Math.sin(L.t * 27) * .01 * swayK(); cam.pitch = Math.min(PH * .4, cam.pitch + dt * 60); };
  noiseHit(4, 'bandpass', 500, .6, .3, 1.5); const odd = L.ghost && l20Has('Level 142') && Math.random() < .2;
  setTimeout(() => { if (l18In(L)) fadeTo(1, 2); }, 2200); setTimeout(() => { if (l18In(L)) toast('落ち続けている。……三分。五分。十分。体じゅうが、引き裂かれるように痛い。', 4.5); }, 4000);
  setTimeout(() => { if (!l18In(L)) return; counter += 600; l18Out(); if (odd) return l20Go('Level 142', 'l18'); enterLevel17('wake'); }, 8200);
}
function l18Stay() {
  const L = l18; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 4, '#fff3dc'); [523, 659, 784, 659, 523].forEach((f, i) => l18Tone(f / 2, .08, 2.6, i * .7));
  setTimeout(() => { if (!l18In(L)) return; animFn = null; fxFilter = ''; moveMul = 1; unlockMouse(); showMsg('<div>SIGNAL LOST</div><div class="jp">撮影者は、縁から跳ぶのをやめた。<br>テープの最後には、小さな椅子に座って、だれかと楽しそうに話す声が入っている。……相手の声は、無い。</div><div class="k">PRESS ENTER</div>', () => MP.active ? enterLevel18('rewind') : backToTitle()); }, 4600);
}
// 行き先を作ると現れる出口
function l18Gate(name, text, back) { const L = l18; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.4); setTimeout(() => { if (l18In(L)) l20Gate(name, text, () => { if (!l18In(L)) return; L.busy = false; state = 'game'; fadeTo(0, 1.5); toast(back, 4.5); }, 'l18', l18Out); }, 1600); }

// ================= さわれる物 =================
const l18Use = (id, label, use) => { SPRITE_LABEL[id] = s => { const L = l18; if (!L || L.busy || L.air || L.o !== s.o || Math.abs(level18.feet - s.o.z) > .45) return ''; return typeof label === 'function' ? label(s, L) : label; }; SPRITE_USE[id] = s => { if (SPRITE_LABEL[id](s)) use(s, l18, level18); else if (l18Edge()) l18Jump(); }; };
function l18Take(o) { o.took = true; const s = o.uses.find(u => u.use === 'l18photo'); if (s) s.use = ''; }
l18Use('l18photo', '[E] 写真を拾う', (s, L) => {
  const o = s.o, m = L18_MEM[o.id], had = l18Photos(); l18Take(o); L.pics++; if (!had.includes(o.id)) had.push(o.id); try { localStorage.setItem(L18.KEY, JSON.stringify(had)); } catch (e) { /* 残せなくても遊べる */ }
  const all = Object.keys(L18_MEM).length; openReader(had.slice().reverse().map(id => { const q = L18_MEM[id]; return `<h3>写真：${q[0]}</h3><p>${q[3]}</p><p class="k">この階層から持ち出せるのは、写真だけらしい。（集めた写真 ${had.length} / ${all}）</p>`; }), 0); void m;
});
l18Use('l18organ', '[E] オルガンを弾く', (s, L) => { const n = [[392, 330, 330], [349, 294, 294], [262, 294, 330, 349, 392, 392, 392]][(L.org = ((L.org ?? -1) + 1) % 3)]; n.forEach((f, i) => l18Tone(L.amber > .5 ? f * (.93 + Math.random() * .1) : f, .13, .8, i * .34)); l18Say('org', L.amber > .5 ? '音が、少しずつ外れていく。……こんな曲じゃ、なかった。' : '指が、勝手に動いた。……習った覚えの、無い曲だ。', 4.5); });
l18Use('l18tv', () => level18.tvOn ? '[E] テレビを消す' : '[E] テレビを点ける', (s, L, w) => { w.tvOn = !w.tvOn; blip(w.tvOn ? 1500 : 700, .04, 'square', .05); if (w.tvOn) { staticBurst(.3, .1); l18Say('tv', '砂嵐だ。……ときどき、子どもの笑う声に聞こえる。', 4.5); } });
l18Use('l18tap', '[E] 蛇口をひねる', (s, L) => { noiseHit(1.2, 'bandpass', 1600, .8, .1, .1); if (L.amber > .5) toast('蛇口からは、何も出てこない。……乾いた音だけがする。', 4); else { gulp(); toast('ぬるくて、鉄の味がする。……あのころの、学校の水だ。のどの渇きは、消えない。', 5); } });
l18Use('l18swing', () => l18.sit > .5 ? '' : '[E] ブランコに座る', (s, L) => { L.sit = 1; cam.x = s.x; cam.y = s.y; noiseHit(.4, 'bandpass', 1900, 12, .1, .1); setTimeout(() => noiseHit(.5, 'bandpass', 1600, 12, .08, .15), 700); l18Say('sw', '鎖が、きしんだ。……地面が、こんなに近かったっけ。', 4.5); });
l18Use('l18car', '[E] 後ろの席をのぞく', (s, L) => { noiseHit(1.6, 'lowpass', 110, 3, .4, .4); toast(L.amber > .5 ? '後ろの席に、毛布がたたんである。……前の席の背もたれが、ゆっくり、こちらへ倒れてきた。' : 'エンジンが、低くうなっている。ラジオから、知っている歌が小さく流れている。……曲名が、思い出せない。', 6); if (L.amber <= .5) [330, 392, 440, 392].forEach((f, i) => l18Tone(f, .03, 1.4, .5 + i * .5)); });
l18Use('l18vend', '[E] ボタンを押す', () => { blip(1200, .05, 'square', .06); setTimeout(() => { if (scene === 'level18') { noiseHit(.2, 'lowpass', 300, 1.4, .5, .004); toast('ごとん、と音がした。……取り出し口には、何も無い。', 4); } }, 700); });
l18Use('l18meal', '[E] 食卓につく', (s, L) => { if (L.ate) return toast(L.amber > .5 ? '湯気の向こうに、だれかが座っている。……まばたきをすると、いなくなった。' : '皿は、いつのまにか、また元どおりに盛られている。', 4.5); L.ate = true; L.mind = Math.min(1, L.mind + .12); rustle(); toast('ひと口、食べた。……涙が出た。味は、まったくしないのに。', 5.5); });
l18Use('l18candy', '[E] 駄菓子を 1 つもらう', (s, L) => { L.items++; rustle(); toast(L.items === 1 ? '小さな包みを、ポケットに入れた。……お金を置く相手が、いない。' : `またひとつ、ポケットに入れた。（${L.items} 個）`, 4); });
l18Use('l18bed', '[E] 横になって、目を閉じる', (s, L) => { rustle(); const h = L.sit; L.sit = 1; fadeTo(.85, 1); state = 'transition'; setTimeout(() => { if (!l18In(L)) return; L.sit = h; state = 'game'; fadeTo(0, 1); L.mind = Math.max(.05, L.mind - .04); toast(pick(['眠れない。……ここでは、眠ることも、気を失うこともできないらしい。', '目を閉じても、同じ部屋が見える。……眠れない。']), 5); }, 2600); });
l18Use('l18door', () => l20Has('Level 19') ? '[E] 暗い廊下へ続く扉を開ける' : '', () => l18Gate('Level 19', '扉の先は、知らない廊下だった。……暗くて、奥が見えない。', '……学校の廊下に、立っていた。'));
l18Use('l18clinic', () => l20Has('A Long Forgotten Exclamation') ? '[E] ゆらいで見える診察室の扉にさわる' : '', () => l18Gate('A Long Forgotten Exclamation', '手が、扉をすり抜けた。……消毒液の匂いが、濃くなる。', '……待合室の長いすに、座っていた。'));
l18Use('l18fair', '[E] 切符を買って、門をくぐる', (s, L) => { L.busy = true; state = 'transition'; setPrompt(''); [784, 659, 523, 659, 784, 1047].forEach((f, i) => l18Tone(f / 2, .07, 1.5, i * .28)); toast('窓口に、切符が 1 枚置いてあった。……門の向こうだけが、昼のように明るい。', 5); fadeTo(1, 2.6, '#cfe6ea'); setTimeout(() => { if (!l18In(L)) return; l18Out(); enterLevel22n('l18'); }, 3300); });
FLOOR_USE.push({
  label: () => { const L = l18; if (scene !== 'level18' || !L || L.busy || L.air) return ''; if (l18Edge()) return '[E] 縁から跳ぶ'; if (L.o && L.o.id === 'school' && l20Has('Level 52') && L.t > 30) return '[E] 目を閉じて、高校を思い浮かべる'; return L.mind < .7 && l110s.bagW ? `[E] 鞄の水を飲む（残り ${l110s.bagW}）` : ''; },
  use: () => { const L = l18; if (l18Edge()) return l18Jump(); if (L.o && L.o.id === 'school' && l20Has('Level 52')) return l18Gate('Level 52', '目を開けると、廊下が変わっていた。……もう少し、背が高かったころの廊下だ。', '……目を開けると、元の廊下だった。'); l110s.bagW--; l110Save(); gulp(); L.mind = Math.min(1, L.mind + .3); toast('鞄の水を飲んだ。……少し、息がしやすくなった。', 3.5); },
});
// 思い出の中の、立てる所（部屋を見渡せる向き）
function l18Spot(o) { const w = level18; for (const [u, v] of [[.12, .92], [.5, .92], [.08, .6], [.5, .6], [.9, .92], [.5, 1.08]]) { const x = o.x + o.a * u, y = o.y + o.b * v; if (!l18Hit(w, x, y, o.z)) return { x, y, a: Math.atan2(o.y + o.b * .3 - y, o.x + o.a * .6 - x) }; } return { x: o.cx, y: o.cy, a: 0 }; }
