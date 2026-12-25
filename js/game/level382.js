// ---------- Level -382η（Cheese Pudding：チーズプリン） ----------
// ・ヨーロッパの北西ふうのホテルが、どこまでも続く。誰もいない。危険も敵も無い。気温 20℃・湿度 45%
// ・建物はプリンのようにやわらかく、ぶつかっても全部吸収される。壁を抜けて外れ落ちることは、絶対に無い（w.dent：へこんで見える壁）
// ・種（seed）は、元の種・棟の座標を 1 つの数にまとめたもの。マルチプレイで隣の棟へ行くと、みんな同じ棟へ移る
// ・入口：Level 256η（落ち続ける）。256η 自体の入口がまだ無いので、今は CheatMenu から
// ・出口：白いチーズプリンの部屋にある、森林と月の扉 → Level 3645η（安らぎの森） ／ 大広間の西の壁の扉 ↔ Level -1.5η（生存可能地階）の地下 2 階
let level382 = null, l382 = null;
const L382_DIR = { w: [-1, 0, 'e'], e: [1, 0, 'w'], n: [0, -1, 's'], s: [0, 1, 'n'] };
const l382Code = (b, x, y) => b * 10000 + (x + 50) * 100 + (y + 50);
const l382Go = L => scene === 'level382' && l382 === L;

function enterLevel382(how) {
  let s = levelSeed(); if (s < 1e10) s = l382Code(s + 1e6, 0, 0); lastSeed = s;
  const base = Math.floor(s / 10000), wx = Math.floor(s / 100) % 100 - 50, wy = s % 100 - 50, dir = L382_DIR[how], keep = dir && l382 && scene === 'level382' ? l382 : null;
  const L = keep || { msg: {}, t: 0, ate: 0, wings: 0, sq: 0, sv: 0, hit: 0, press: 0, chime: 8, scent: 50, bookN: 0, busy: false };
  const w = buildLevel382(base, wx, wy); w.seed = s; w.dent = { x: 0, y: 0, k: 0 }; level382 = w; world = w; l382 = L; scene = 'level382'; w.t = 0;
  animFn = null; fxFilter = 'sepia(.1) saturate(1.12)'; moveMul = 1; lightLevel = 1; L.busy = false; L.sq = L.sv = 0; setLevelName('LEVEL -382η'); saveProgress('level382');
  placePlayer(dir ? w.sideSpawn[dir[2]] : how === 'm15' ? w.m15Spawn : w.spawn); L.px = cam.x; L.py = cam.y; l382Audio(); if (humGain) humGain.gain.setTargetAtTime(.002, actx.currentTime, .4);
  state = 'transition'; if (!dir) doGlitch(.25); fadeTo(0, dir ? 1 : 2.6, dir ? '#000' : '#f6e4b4');
  setTimeout(() => { if (l382Go(L) && state === 'transition' && !L.busy) state = 'game'; }, dir ? 500 : 1000);
  if (dir) L.wings++;
  const m = dir ? { 1: '扉の向こうも、同じ廊下だった。……壁紙も、匂いも、そのままだ。', 3: 'また、廊下だ。いくつ扉を抜けても、このホテルには終わりが無いらしい。' }[L.wings] : { m15: '甘い匂いのする、大広間に出た。……床が、少しだけやわらかい。後ろに、地階への扉がある。', fall: '落ちていたはずなのに、何かにやわらかく受けとめられた。……ホテルの、部屋だ。', rewind: '……テープはここから続いている。甘い匂いのする、静かな部屋だ。' }[how] || '静かな部屋だ。……かすかに、チーズプリンの匂いがする。';
  if (m) setTimeout(() => { if (l382Go(L)) toast(m, 6); }, dir ? 700 : 1900);
}
const l382Say = (id, s, sec = 5) => { if (l382.msg[id]) return false; l382.msg[id] = true; toast(s, sec); return true; };

// ---------- 音 ----------
let l382Snd = null;
function l382Audio() {
  if (!actx || l382Snd) return;
  const loop = (type, freq, q) => { const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = actx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(bus); s.start(0, Math.random()); return { g }; };
  l382Snd = { air: loop('lowpass', 160, .7), river: loop('bandpass', 760, .8), leaf: loop('bandpass', 2600, .5) };
}
function l382Quiet() { if (l382Snd) for (const k in l382Snd) l382Snd[k].g.gain.setTargetAtTime(0, actx.currentTime, .3); }
// ぷるん：低い音が、ゆれながら高くなって消える
function l382Boing(v = .16, f = 120) {
  if (!actx) return; const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t); for (let k = 1; k < 8; k++) o.frequency.linearRampToValueAtTime(f * (1 + (k & 1 ? .5 : .12) * (1 - k / 9)), t + k * .055);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.0005, t + .5); o.connect(g); g.connect(bus); o.start(t); o.stop(t + .55);
}
const l382Floor = () => level382.floorVar[(cam.y | 0) * level382.MW + (cam.x | 0)];
function l382Step() {
  const f = l382Floor(); if (f === 4) { noiseHit(.14, 'bandpass', 2200 + Math.random() * 800, .7, .07, .02); noiseHit(.09, 'lowpass', 230, 1, .16); } else if (f === 1 || f === 2 || f === 5) { noiseHit(.07, 'lowpass', 520, 1, .24); noiseHit(.04, 'bandpass', 1900, 1.5, .035, .003); } else noiseHit(.12, 'lowpass', 210, 1, .26, .012);
  if (Math.random() < .3) l382Boing(.018, 84);                       // 床も、ほんの少しやわらかい
  l382Shake(cam.x, cam.y, 1.7, .35);
}
function l382Shake(x, y, r, v) { for (const j of level382.jig) { const d = Math.hypot(j.x - x, j.y - y); if (d < r + (j.s > 1 ? .8 : 0)) j.v += v * (1 - d / (r + 1)) * (Math.random() < .5 ? -1 : 1); } }

// ---------- 毎フレーム ----------
function updateLevel382(dt) {
  if (!l382 || !level382) return; const w = level382, L = l382, Z = w.zones, G = Z.garden; w.t += dt; L.t += dt; cpJiggle(w, dt, w.t);
  const inz = (z, m = 0) => z && cam.x > z.x + m && cam.x < z.x + z.w - m && cam.y > z.y + m && cam.y < z.y + z.h - m, gar = inz(G, .6);
  if (l382Snd) { const n = actx.currentTime, d = Math.max(0, Math.abs(cam.y - w.zones.garden.ry - 1.5) - 1.5) + Math.max(0, G.x - cam.x, cam.x - G.x - G.w); l382Snd.air.g.gain.setTargetAtTime(gar ? .03 : .05, n, .4); l382Snd.river.g.gain.setTargetAtTime(.11 * Math.max(0, 1 - d / 13) * (gar ? 1 : .35), n, .3); l382Snd.leaf.g.gain.setTargetAtTime(gar ? .012 + .008 * Math.sin(w.t * .6) : 0, n, .4); }
  // ---- 壁は、体をやわらかく押し返す ----
  const moved = Math.hypot(cam.x - L.px, cam.y - L.py), run = keys.ShiftLeft || keys.ShiftRight || touchMove.run; L.px = cam.x; L.py = cam.y; const playing = state === 'game';
  const F = playing ? facingCell(.55) : null, push = F && (keys.KeyW || keys.ArrowUp || touchMove.y > .3) && moved < .3 * dt;
  if (push) { if (!L.press) { L.sv += run ? 5.5 : 3; l382Boing(run ? .2 : .12, run ? 105 : 128); noiseHit(.2, 'lowpass', 180, 1, .2, .03); l382Shake(cam.x, cam.y, 2.6, 1.4); } L.press += dt; w.dent.x = cam.x + Math.cos(cam.a) * F.d; w.dent.y = cam.y + Math.sin(cam.a) * F.d; } else { if (L.press > .15) { L.sv -= 3; l382Boing(.1, 150); } L.press = 0; }
  L.sv += ((push ? .75 : 0) - L.sq) * 190 * dt; L.sv *= Math.exp(-dt * 6); L.sq += L.sv * dt; w.dent.k = Math.abs(L.sq) < .004 ? 0 : L.sq * .34; if (state !== 'paused') cam.h = w.eye - Math.max(-.02, L.sq * .018);
  if (L.busy || !playing) return;
  if (L.press > .5) l382Say('wall', '壁が、プリンのようにへこんだ。……押した分だけ、やさしく押し返してくる。', 5.5);
  if (L.press > 5) l382Say('noclip', 'どれだけ体を押しつけても、向こう側へは抜けられない。……ここでは、外れ落ちることが無いらしい。', 6);
  if (L.t > 24) l382Say('temp', '20.0°C、湿度 45%。……暑くも寒くもない。ずっと、このままいられそうだ。', 5.5);
  if (gar) l382Say('garden', '中庭だ。……空も、川も、うすいカラメル色をしている。風が、甘い。', 5.5); else if (inz(Z.hall, .6)) l382Say('hall', '大広間だ。真ん中に、人の背より高いチーズプリンが、ゆれている。', 5.5); else if (inz(Z.rest, .6)) l382Say('rest', '誰もいないレストランだ。……プリンは、どれも今作られたばかりのように見える。', 5.5); else if (inz(Z.store, .6)) l382Say('store', '物置らしい。……ロープ、方位磁石、弓。食べ物のほかにも、いろいろな物が置いてある。', 5.5);
  if (inz(Z.white, .4)) l382Say('white', '壁も床も、白くてなめらかだ。白いチーズプリンの、中にいるみたいだ。……奥に、絵の描かれた扉がある。', 6.5); else if (Z.white && Math.hypot(Z.white.dx + .5 - cam.x, Z.white.dy + .5 - cam.y) < 7) l382Say('near' + w.seed, '匂いが、少し変わった。……レモンの混じった、白いチーズの匂いだ。近くから、漂ってくる。', 5.5);
  if ((L.scent -= dt) < 0) { L.scent = 80 + Math.random() * 70; toast(['甘い匂いが、ふっと濃くなった。……肩の力が、抜けていく。', '遠くまで、誰の足音もしない。それなのに、少しも怖くない。', '急ぐ理由が、思い出せない。……もう少し、ここにいてもいい気がする。', '照明の色が、カラメルを透かした光に似ている。'][(Math.random() * 4) | 0], 4.5); }
  if ((L.chime -= dt) < 0) { L.chime = 7 + Math.random() * 12; const S = [392, 440, 523, 587, 659, 784], n = 2 + ((Math.random() * 3) | 0); for (let k = 0; k < n; k++) setTimeout(() => { if (l382Go(L)) blip(pick(S), 1.4, 'sine', .012); }, k * 340); }
  setPrompt(useLabel());
}

// ---------- 扉 ----------
CELL_USE[T_CPD] = { label: () => '[E] レシピの書かれた扉を開ける', use: c => { noiseHit(.06, 'bandpass', 2100, 5, .16, .003); setTimeout(() => noiseHit(.5, 'bandpass', 340, 3, .13, .12), 120); cpOpen(level382, c.i); l382Say('door', '扉に、手書きでチーズプリンの作り方が書いてある。……「急がないこと」。', 5); } };
function l382Side(c) { const S = CP.S - 1; return c.cx === 0 ? 'w' : c.cx === S ? 'e' : c.cy === 0 ? 'n' : 's'; }
CELL_USE[T_CWING] = { label: () => l382 && !l382.busy ? '[E] 扉を開けて、廊下の続きへ' : '', use: c => {
  const L = l382, w = level382, d = l382Side(c), D = L382_DIR[d]; if (L.busy) return; const x = w.wx + D[0], y = w.wy + D[1]; if (Math.abs(x) > 48 || Math.abs(y) > 48) return toast('この扉だけは、内側から鍵がかかっている。', 4);
  L.busy = true; state = 'transition'; setPrompt(''); noiseHit(.5, 'bandpass', 340, 3, .15, .1); fadeTo(1, .5); setTimeout(() => { if (!l382Go(L)) return; forcedSeed = l382Code(w.base, x, y); enterLevel382(d); }, 600);
} };
CELL_USE[T_CMOON] = { label: () => l382 && !l382.busy ? '[E] 森林と月が描かれた扉を開ける' : '', use: () => {
  const L = l382, w = level382; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); noiseHit(.9, 'bandpass', 300, 4, .2, .1); fadeTo(1, 1.6, '#0f1a3c');
  toast('扉の向こうから、夜の森の匂いがした。……絵と同じ月が、木々の上に出ている。', 4); setTimeout(() => { if (l382Go(L)) enterLevel3645('l382'); }, 1800);
} };

// 大広間の扉：地階（Level -1.5η の地下 2 階）へ
CELL_USE[T_CM15] = { label: c => l382 && !l382.busy && cam.x > c.cx + 1 ? '[E] 『The Habitable Basements』の扉を開ける' : '', use: c => {
  const L = l382; if (L.busy || cam.x < c.cx + 1) return; L.busy = true; state = 'transition'; setPrompt(''); noiseHit(.5, 'bandpass', 340, 3, .15, .1); fadeTo(1, 1.4); toast('扉の向こうは、じゅうたんの敷かれた、固い床の廊下だ。……甘い匂いが、ここで途切れている。', 4);
  setTimeout(() => { if (l382Go(L)) { animFn = null; fxFilter = ''; moveMul = 1; enterLevelm15('l382'); } }, 1900);
} };

// ---------- 触れる物 ----------
const cpUse = (id, label, use) => { SPRITE_LABEL[id] = () => l382 && !l382.busy ? label : ''; SPRITE_USE[id] = use; }, cpBag = () => `（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`;
cpUse('cpeat', '[E] 食べる', s => {
  const L = l382; L.ate++; noiseHit(.05, 'bandpass', 3400, 6, .07, .002); setTimeout(gulp, 350); l382Shake(s.x, s.y, .5, 2.4);
  toast([['チーズプリンをひと口。……濃くて、少しだけほろ苦い。カラメルが、あとから追いかけてくる。', '白いレアチーズのプリンだ。ひんやりして、レモンの香りがする。', '四角いキャラメルチーズのプリンだ。もっちりしていて、焦がした砂糖の味がする。', 'プリン味の氷菓だ。舌の上で、すっと消えた。'][s.k], L.ate === 4 ? '……いくら食べても、皿の上は減らない。' : L.ate === 9 ? '……もう、お腹がいっぱいのはずなのに。' : ''].join(''), 5);
});
cpUse('cptake', '[E] プリンを包んで、鞄に入れる', s => { if (l382.took?.[s.x]) return toast('もう、鞄に入れた。', 2.5); (l382.took ||= {})[s.x] = 1; rustle(); l110s.bagF++; l110Save(); toast(`ふたつきの器に入ったプリンを、鞄に入れた。${cpBag()}`, 4.5); });
cpUse('cpcookie', '[E] 焼菓子を食べる', () => { noiseHit(.09, 'highpass', 2400, 2, .16, .003); setTimeout(gulp, 500); if (!l382Say('ck', '見覚えのある形の焼菓子だ。……笑顔だけのもの、背の高い人影。おそるおそるかじると、甘いプリンの味がした。', 7)) toast(pick(['笑顔の焼菓子を、ひとつ。さくさくしている。', '背の高い人影の焼菓子を、頭から食べた。……ただの、おいしいお菓子だ。']), 4); });
cpUse('cpbig', '[E] 大きなプリンをつつく', () => { const j = level382.jig[level382.big]; j.v += 3.4; l382Boing(.26, 62); setTimeout(() => l382Boing(.12, 74), 260); if (!l382Say('big', 'ゆっくりと、大きくゆれた。……床まで、いっしょにゆれている気がする。', 4.5)) toast('ぷるん。', 1.8); });
cpUse('cpcandle', '[E] キャンドルの香りをかぐ', () => { l382.scent = Math.max(l382.scent, 60); toast('プリンの香りのアロマキャンドルだ。……怒っていたことも、怖かったことも、少しずつ遠くなる。', 5.5); });
cpUse('cptray', '[E] お茶をいれる', s => { const k = 't' + level382.seed + s.k, L = l382; noiseHit(1.3, 'bandpass', 900, 1, .1, .2); setTimeout(gulp, 1300); toast('ポットには、もう熱いお茶が入っていた。縞のカップに注いで、ゆっくり飲む。', 5); if (!L[k]) { L[k] = 1; l110s.bagW++; l110Save(); setTimeout(() => { if (l382Go(L)) toast(`盆の下に、アーモンドウォーターが 1 本あった。鞄に入れた。${cpBag()}`, 4.5); }, 5200); } });
cpUse('cpbag', '[E] 黒い鞄を見る', s => { const k = 'b' + level382.seed + s.k, L = l382; rustle(); if (!L[k] && s.k % 3 === 0) { L[k] = 1; addBattery(.5); return toast('誰かの鞄だ。電池が 1 本だけ入っていた。……カメラのライトに入れた。', 4.5); } toast(pick(['空の鞄だ。……ずっと前から、ここに置いてあるらしい。', '中には、きちんと畳まれた寝間着が入っている。大きさは、自分にぴったりだ。', '鞄の名札は、白紙のままだ。']), 4.5); });
const l382Rest = (sec, text) => { const L = l382; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); rustle(); l382Boing(.1, 80); fadeTo(1, 1.4, '#2a1a0c'); setTimeout(() => { if (!l382Go(L)) return; L.busy = false; state = 'game'; fadeTo(0, 2.2, '#2a1a0c'); toast(text, 5.5); }, sec * 1000); };
cpUse('cpbed', '[E] ベッドで眠る', () => l382Rest(3.2, pick(['夢も見ずに、よく眠った。……目が覚めても、まだ同じ匂いがしている。', 'やわらかいベッドに、体が沈んでいった。……起きると、毛布がきちんと掛け直されていた。誰も、いないのに。'])));
cpUse('cprest', '[E] 腰を下ろす', () => l382Rest(2.4, pick(['しばらく、何もせずに座っていた。……それで、よかった。', '遠くで、皿の鳴るような音がした。……また、静かになった。'])));
cpUse('cpbook', '[E] 本棚を見る', () => { rustle(); toast(['「プリンの焼き方・全 382 巻」。……どの巻も、最後のページは「急がないこと」で終わっている。', '宿泊者名簿だ。日付の欄は、どれも空白。いちばん新しい名前の、インクが乾いていない。……読めない字だ。', 'このホテルの見取り図だ。廊下が、ページの外まで続いている。端に、走り書きがある。「白い部屋。森と、月の扉」。', '旅の本だ。「いくつかの棟を抜けると、レモンの匂いのする場所がある」と書いてある。'][l382.bookN++ % 4], 6.5); });
cpUse('cprope', '[E] ロープを見る', () => toast('丈夫なロープだ。……キャラメルのような色だが、食べられない。', 4));
cpUse('cpcomp', '[E] 方位磁石を見る', () => { const d = Math.round(((cam.a / Math.PI * 180 + 90) % 360 + 360) % 360 / 90) % 4; const Z = level382.zones.white; toast(`針は、すぐに止まった。今向いているのは、${['北', '東', '南', '西'][d]}だ。` + (Z ? `……ときどき、針が${Math.abs(Z.x + 5 - cam.x) > Math.abs(Z.y + 5 - cam.y) ? (Z.x + 5 > cam.x ? '東' : '西') : Z.y + 5 > cam.y ? '南' : '北'}へ引かれる。` : ''), 5.5); });
cpUse('cpradio', '[E] ラジオをつける', () => { noiseHit(1.2, 'bandpass', 1500, 1, .07, .05); toast('古い曲が、小さく流れだした。……切っても、しばらく鳴りやまなかった。', 4.5); });
cpUse('cpscythe', '[E] 長柄の鎌を見る', () => toast('草を刈るための、長い鎌だ。よく手入れされている。……ここでは、振り回す気になれない。', 4.5));
cpUse('cpbow', '[E] 弓矢を見る', () => toast('長い弓と、短い弓。矢もそろっている。……的になるものは、どこにもいない。', 4.5));
cpUse('cpriver', '[E] 川に手を入れる', () => { noiseHit(.7, 'bandpass', 900, 1, .16, .05); toast('とろりとして、ぬるい。……指先から、カスタードの匂いがする。', 4.5); });
