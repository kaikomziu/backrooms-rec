// ---------- Level -206（Shining Sewers：輝く下水道） ----------
// ・ネオン管のようなものが壁と天井を走る、果ての無い煉瓦の下水網。水も空気もきれいで、ぬるま湯くらいの温度。危険度 0。人も敵もいない
// ・管は、まだ名前の無い微生物の光。触れたり動かそうとしたりすると、しばらく全体が明るい赤に光る（害は無い）
// ・自動販売機は、何度押しても無くならない。訪れた人の落書きが、あちこちにある
// ・入口：Level 11 の光るマンホール ／ Level 37 の「-206」の扉 ／ Level 6.1 の物置の「-206」の下り階段 ／ Level 23 の本（未作成）
// ・出口：個室の「-33」の扉 → Level 330（作ると現れる） ／ 「6.1」の廊下 → Level 6.1 ／ 地上への梯子 → Level 11
let level206 = null, l206 = null;

function enterLevel206(how) {
  const seed = levelSeed(), w = buildLevel206(seed); level206 = w; world = w; w.wrapP = N6.P; scene = 'level206'; w.blockFn = (x, y) => n6Block(w, x, y);
  animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; const L = l206 = { msg: {}, t: 0, walk: 0, px: 0, py: 0, busy: false, red: 0, drip: 2, note: 4, calm: 0, vend: 0, sit: null };
  setLevelName('LEVEL -206'); saveProgress('level206'); placePlayer(w.spawn); L.px = cam.x; L.py = cam.y; cam.h = w.eye + n6At(w.neon.hf, cam.x, cam.y);
  if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .5); n6Audio();
  state = 'transition'; doGlitch(.25); fadeTo(0, 2.6, how === 'l11' ? '#ff9ae4' : '#000'); setTimeout(() => { if (scene === 'level206' && l206 === L && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  const msg = { rewind: '……テープはここから続いている。静かな水の上で、光の線が揺れている。', l11: 'マンホールの底は、暗くなかった。桃色と水色の線が、壁の上を泳ぐように流れている。', l37: '白いタイルが途切れ、煉瓦になった。水の温度は、さっきと同じだ。……光が、壁を走っている。', l61: '階段を下りきった。下水の匂いは、しない。きれいな水の匂いと、色のついた光。' }[how] || '暗い煉瓦の下水道を、ネオンのような光の線が、どこまでも走っている。';
  setTimeout(() => { if (scene === 'level206' && l206 === L) toast(msg, 6); }, 1800);
}
const n6Say = (id, s, sec = 5) => { if (l206.msg[id]) return; l206.msg[id] = true; toast(s, sec); };

// ---------- 音：管のかすかなうなりと、遠いしずく・和音 ----------
let n6Snd = null;
function n6Audio() {
  if (!actx || n6Snd) return; const g = actx.createGain(); g.gain.value = 0; g.connect(bus); for (const [f, v] of [[110, .5], [165.2, .25], [220.6, .16]]) { const o = actx.createOscillator(), k = actx.createGain(); o.type = 'sine'; o.frequency.value = f; k.gain.value = v; o.connect(k); k.connect(g); o.start(); }
  const s = actx.createBufferSource(), b = actx.createBiquadFilter(), k = actx.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = 'lowpass'; b.frequency.value = 260; k.gain.value = .5; s.connect(b); b.connect(k); k.connect(g); s.start(); n6Snd = { g };
}
function n6Quiet() { if (n6Snd && actx) n6Snd.g.gain.setTargetAtTime(0, actx.currentTime, .4); }
function l206Step() {
  const k = level206.neon.fk[n6I(cam.x, cam.y)]; if (k === 1) { noiseHit(.24, 'bandpass', 620 + Math.random() * 380, 1.1, .11, .02); if (Math.random() < .35) setTimeout(() => blip(900 + Math.random() * 700, .09, 'sine', .01), 90); } else if (k === 3) noiseHit(.13, 'lowpass', 280, 1, .24); else { noiseHit(.07, 'bandpass', 1250 + Math.random() * 300, 1.4, .12); noiseHit(.1, 'lowpass', 200, 1, .22); }
}

// ================= 毎フレーム =================
function updateLevel206(dt) {
  const L = l206, w = level206; if (!L || !w) return; L.t += dt; w.t += dt; L.red = Math.max(0, L.red - dt); w.red += ((L.red > 0 ? 1 : 0) - w.red) * (1 - Math.exp(-dt * (L.red > 0 ? 9 : 1.3))); lightLevel = 1 + w.red * .35;
  if (n6Snd) n6Snd.g.gain.setTargetAtTime(.02 + w.red * .03, actx.currentTime, .4);
  if (state !== 'game') return; const { P } = N6;
  if (L.sit && Math.hypot(cam.x - L.sit.x, cam.y - L.sit.y) > .05) L.sit = null; const moved = Math.hypot(cam.x - L.px, cam.y - L.py); L.walk += moved; L.calm += dt;
  // 端まで来たら、同じ形の反対側へ（つなぎ目は見えない）
  const wrap = v => v < P ? v + P : v >= 2 * P ? v - P : v, nx = wrap(cam.x), ny = wrap(cam.y); if (L.sit) { L.sit.x += nx - cam.x; L.sit.y += ny - cam.y; } cam.x = nx; cam.y = ny; L.px = nx; L.py = ny;
  const g = n6At(w.neon.hf, nx, ny), k = w.neon.fk[n6I(nx, ny)], G = w.neon.segs[w.neon.sg[n6I(nx, ny)]]; cam.h += (w.eye + g - (k === 1 ? .04 : 0) - (L.sit ? .2 : 0) - cam.h) * (1 - Math.exp(-dt * 9)); moveMul = k === 1 ? .94 : 1;
  if ((L.drip -= dt) < 0) { L.drip = 2.5 + Math.random() * 5; const f = 700 + Math.random() * 700; blip(f, .1, 'sine', .012); setTimeout(() => blip(f * 1.5, .14, 'sine', .005), 160); }
  if ((L.note -= dt) < 0) { L.note = 5 + Math.random() * 6; const s = [220, 277.2, 329.6, 415.3, 440, 554.4, 659.3]; blip(s[(Math.random() * 7) | 0], 2.6, 'sine', .009); if (Math.random() < .5) setTimeout(() => { if (scene === 'level206') blip(s[(Math.random() * 7) | 0], 2.6, 'sine', .006); }, 900); }
  // ---- 気づき ----
  if (L.walk > 7) n6Say('clean', '下水道の形をしているのに、水は底まで透きとおっている。……ぬるま湯くらいの温かさだ。', 5.5); if (L.walk > 24) n6Say('tube', '光っているのは、ガラスの管ではないらしい。……近づくと、細かな粒が、ゆっくり流れている。', 5.5); if (L.walk > 60) n6Say('end', '角を曲がっても、曲がっても、光の線は続いている。終わりは、たぶん無い。', 5);
  if (G.room) n6Say('room', '小さな個室だ。整えられたベッドと、ランプ。……誰かのために、用意してあるみたいだ。', 5); if (G.hall) n6Say('hall', '柱の並ぶ広間に出た。柱にも、光の線が巻きついている。', 4.5); if (G.st && g > .4) n6Say('stair', '階段の上にも下にも、同じ下水道が続いている。', 4);
  if (L.calm > 75) n6Say('calm1', '……気がつくと、肩の力が抜けている。ここに来てから、一度も後ろを振り返っていない。', 6); if (L.calm > 170) n6Say('calm2', '怖かったことを、順番に思い出してみる。……どれも、少しだけ遠い。', 6); if (L.calm > 320) n6Say('calm3', 'ここには、誰もいない。それなのに、ひとりだという気がしない。', 6);
  for (const p of w.paths) if (Math.abs(n6Wrap(nx - p.x)) < .8 && Math.abs(n6Wrap(ny - p.y)) < .8) { toast('廊下は、上り階段で終わっている。……上から、コーヒーと、揚げ物の匂いがする。', 4.5); return n6Go(1.7, '#000', () => enterLevel61('l206')); }
  setPrompt(useLabel());
}
function n6Go(sec, col, f) { const L = l206; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, sec, col); setTimeout(() => { if (scene === 'level206' && l206 === L) { animFn = null; moveMul = 1; f(L); } }, sec * 1000 + 150); }

// ================= 触れるもの =================
const n6Use = (id, label, f) => { SPRITE_LABEL[id] = label; SPRITE_USE[id] = s => { if (!l206.busy) f(s, l206); }; };
function n6Touch() {
  const L = l206, first = L.red <= 0; L.red = 7; blip(196, .9, 'sawtooth', .02); blip(98, 1.2, 'sine', .05);
  if (first) toast(L.msg.red ? pick(['光が、また赤くなった。……少し待てば、元に戻る。', '赤い光が、壁の奥まで走っていった。']) : '触れた所から、全部の光が、まぶしい赤に変わった。……怒っている、というより、驚かせてしまったようだ。', 5.5); L.msg.red = true;
}
n6Use('n6tube', '[E] 光る管を動かしてみる', n6Touch); n6Use('n6pillar', '[E] 柱の光に触れる', n6Touch);
n6Use('n6graf', '[E] 落書きを見る', s => { rustle(); toast(N6_GRAF[s.k], 6.5); });
n6Use('n6vend', '[E] 自動販売機のボタンを押す', (s, L) => {
  blip(1500, .06, 'square', .04); setTimeout(() => thump(0), 380); const k = L.vend++ % 4;
  if (k === 0 || k === 2) { if (k) l110s.bagF++; else l110s.bagW++; l110Save(); return toast(k ? `温かい包みが出てきた。中は、焼きたてのパンだ。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）` : `アーモンドウォーターが出てきた。よく冷えている。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 4.5); }
  if (k === 1) { addBattery(.5); return toast('電池が出てきた。ライトの残りが増えた。', 4); } toast('乾いた靴下と、清潔なタオルが出てきた。……ちょうど、欲しかったところだ。', 4.5);
});
n6Use('n6bed', '[E] ベッドで休む', (s, L) => { L.busy = true; state = 'transition'; setPrompt(''); rustle(); toast('洗いたてのシーツの匂いがする。目を閉じても、まぶたの裏で、光がゆっくり色を変えている。', 5); fadeTo(1, 2.4); setTimeout(() => { if (scene !== 'level206' || l206 !== L) return; L.busy = false; L.calm += 90; state = 'game'; fadeTo(0, 2.6); toast('……ぐっすり眠った。どれくらい経ったのかは、気にならなかった。', 5); }, 4600); });
n6Use('n6desk', '[E] 机の上の紙を読む', s => { rustle(); toast(['「この部屋は、来た人が使っていいみたい。シーツは、いつの間にか替わっている」', '「梯子を登れば街、6.1 の廊下はバー。' + (l20Has('Level 330') ? '奥の白い扉は……まだ開けていない」' : 'どちらも、いい所だった」'), '「光を無理に外そうとしないこと。真っ赤になって、しばらく眠れないから」', '「水を調べた人の走り書き。――何もいない。菌も、何も。いるのは、光っている彼らだけ」'][s.k % 4], 6.5); });
n6Use('n6ladder', '[E] 地上への梯子を登る', () => {
  const h0 = cam.h; let t = 0; for (let k = 0; k < 6; k++) setTimeout(() => { if (scene === 'level206') noiseHit(.09, 'bandpass', 1700 + k * 60, 7, .16, .002); }, k * 380); toast('一段ずつ登っていく。頭の上の丸い光が、だんだん大きくなる。', 4); animFn = dt => { t += dt; cam.h = h0 + t * .55; cam.pitch += (60 - cam.pitch) * dt * 1.5; }; n6Go(2.3, '#fff', () => enterLevel11('ladder'));
});
n6Use('n6door33', '[E] 「-33」と表示された扉を開ける', s => {
  noiseHit(.6, 'bandpass', 420, 6, .16, .1); n6Go(1.5, '#000', L => { if (l20Go('Level 330', 'l206')) return; unlockMouse();
    showMsg('<div>LEVEL 330</div><div class="jp">扉の裏には、「330」と書いてあった。……床のタイルが、少しずつ、知らない水の色に変わっていく。<br>この先（Level 330）は……まだ作られていません。</div><div class="k">PRESS ENTER</div>', () => { if (scene !== 'level206' || l206 !== L) return; L.busy = false; L.px = cam.x; L.py = cam.y; state = 'game'; fadeTo(0, 1.6); toast('扉を閉めると、元の個室だった。ランプが、変わらずに点いている。', 5); }); });
});
FLOOR_USE.push({ label: () => scene === 'level206' && l206 && !l206.busy && level206.neon.fk[n6I(cam.x, cam.y)] === 1 && cam.pitch < -45 ? '[E] 水をすくう' : '', use: () => { noiseHit(.4, 'bandpass', 900, 1, .12, .04); toast('温かい。匂いも、濁りも無い。……指のあいだから、色のついた光がこぼれていく。', 5); } });
