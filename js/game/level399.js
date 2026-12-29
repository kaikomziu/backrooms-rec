// ---------- Level 399（ネオン色の楽園） ----------
// ・ロザテインホテル・雲の海・ネオン ナタトリアム・最後のアーケードの 3 区画がつながった、安全な階層。敵はいない
// ・入口：Level 11 の紫の壁（まれ。アーケードへ） ／ Level 37 で潜る（まれ。プールへ）
// ・出口：ロビーの回転扉（来る前の階層） ／ プールの青緑の水（Level 37） ／ ゲーム機に外れ落ちる（まだ無い階層は r399Way で隠す）
// ・雲の切れ目に落ちると、上から雲の海に落ちてくる
let level399 = null, v399L = null;
const r399On = L => scene === 'level399' && v399L === L, r399Later = (L, ms, f) => setTimeout(() => { if (r399On(L)) f(); }, ms);
const r399Say = (id, s, sec = 5) => { const L = v399L; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1; toast(s, sec); return true; };

function enterLevel399(how) {
  const prev = document.getElementById('levelName').textContent;       // 回転扉で戻る先
  const w = level399 = buildLevel399(levelSeed()); w.seed = lastSeed; world = w; scene = 'level399'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false;
  const L = v399L = { t: 0, msg: {}, quiet: 0, busy: false, back: l20Has(prev) && !/399/.test(prev) ? prev : 'Level 11', zone: 0, px: 0, py: 0, foot: 0, hum: 0 };
  setLevelName('LEVEL 399'); saveProgress('level399');
  const at = how === 'l37' ? w.spawnPool : how === 'l11' ? w.spawnArcade : w.spawn; placePlayer(at); L.px = cam.x; L.py = cam.y; cam.h = w.eye;
  state = 'transition'; if (!settings.calm) doGlitch(.3); fadeTo(0, 2.2); r399Later(L, 1000, () => { if (state === 'transition' && !L.busy) state = 'game'; });
  const m = { rewind: '……テープは、ここから続いている。桃色の明かりと、懐かしい歌。', l37: '体が、タイルをすり抜けた。……紫の光の中に、水面が広がっている。', l11: '紫の壁を抜けると、ネオンの帯が、天井を流れていた。' };
  r399Later(L, 1700, () => { L.quiet = L.t + 6; toast(m[how] || '桃色の光。……暖かくて、懐かしい歌が、どこかから流れている。', 5.5); });
}

function updateLevel399(dt) {
  const L = v399L, w = level399; if (!L || !w) return; L.t += dt; if (state !== 'game') return;
  const i = (cam.y | 0) * w.MW + (cam.x | 0), z = w.zone[i], sky = !w.ceilMask[i];
  // 区画ごとの、床の映り方・霧の色
  const want = z === 1 ? (w.floorVar[i] === 3 ? .66 : .55) : z === 2 ? .34 : sky ? .1 : .24; w.reflect += (want - w.reflect) * (1 - Math.exp(-dt * 3));
  const fog = sky ? [236, 170, 220] : z === 1 ? [20, 10, 60] : z === 2 ? [20, 8, 30] : [70, 16, 84]; for (let k = 0; k < 3; k++) w.fog[k] += (fog[k] - w.fog[k]) * (1 - Math.exp(-dt * 2));
  if (z !== L.zone) { L.zone = z; if (z === 1) r399Say('pool', '空気が、湿ってくる。……果ての見えない、紫のプールだ。', 5); if (z === 2) r399Say('arc', 'ゲーム機の電子音。天井を、色の帯が波打って流れていく。', 5); }
  if (sky) r399Say('sea', '薄い桃色の雲が、海のように広がっている。……雲は、固くて、歩ける。', 5.5);
  if (L.t > 14) r399Say('safe', 'ここには、何も襲ってこない。……肩の力が、抜けていく。', 5);
  // 雲の切れ目
  if (w.sea[i] && !L.busy) return r399Fall(L, w);
  // 足音と、かすかな歌
  const d = Math.hypot(cam.x - L.px, cam.y - L.py); L.px = cam.x; L.py = cam.y; if (d < 1) L.foot += d;
  if ((L.hum -= dt) < 0) { L.hum = 1.5; const n = [392, 494, 587, 659, 587, 494, 440, 523, 698, 659, 523, 440][(L.note = (L.note || 0) + 1) % 12]; if (z === 0 && !sky) { blip(n, 1.4, 'sine', .016); blip(n / 2, 1.5, 'sine', .012); } else if (z === 2) blip(n * 2, .09, 'square', .008); else noiseHit(1.2, 'lowpass', sky ? 700 : 340, .6, .03, .5); }
  setPrompt(useLabel());
}
function r399Fall(L, w) {
  L.busy = true; state = 'transition'; setPrompt(''); const z = cam.h; let t = 0; noiseHit(1, 'bandpass', 700, .7, .15, .3); toast('足を踏みはずした。', 2);
  animFn = dt => { if (!r399On(L)) { animFn = null; return; } t += dt; cam.h = z - 2.4 * t * t; }; fadeTo(1, .5, '#ffd6ee');
  r399Later(L, 1100, () => { placePlayer({ x: 9.5, y: 31, a: cam.a }); L.px = cam.x; L.py = cam.y; let h = 2.4; animFn = dt => { if (!r399On(L)) { animFn = null; return; } h = Math.max(0, h - dt * (1.2 + (2.4 - h) * 3)); cam.h = w.eye + h; if (!h) { animFn = null; L.busy = false; state = 'game'; noiseHit(.3, 'lowpass', 150, 1, .4, .003); toast('上から、雲の海に落ちてきた。……少し、打っただけだ。', 4); } }; fadeTo(0, .8, '#ffd6ee'); });
}
// 暗転して、次の階層へ
function r399Go(to, text, how) { const L = v399L; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); if (TALK.on) talkClose(); toast(text, 4); fadeTo(1, 1.8); r399Later(L, 2600, () => { animFn = null; fxFilter = ''; l20Go(to, how); }); }

// ゲーム機で遊ぶ。まれに、行き先のある階層へ外れ落ちる
function r399Play() {
  const L = v399L; [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, .12, 'square', .035), i * 90));
  const to = ['Level Critical', 'Level 399.1'].find(n => l20Has(n)); if (to && Math.random() < .08) return r399Go(to, '画面の中へ、体が外れ落ちた。', 'l399');
  const m = ['コインの形の札を入れて、しばらく遊んだ。……胸のつかえが、軽くなる。', '高得点。……名前の欄に、知らない放浪者たちの名前が並んでいる。', '負けた。……でも、笑っていた。', 'もう 1 回。……安心する。']; L.play = (L.play || 0) + 1; toast(m[(L.play - 1) % m.length], 4);
}
const R399_USE = {
  poster: ['ポスターを読む', () => openReader(['<h3>ようこそ、ネオン色の楽園へ</h3><p>ロザテインホテルは 400 階、各階に 1,000 室。</p><p>部屋の鍵は、受付の後ろから、好きなものをどうぞ。</p>', '<h3>この先</h3><p>東の廊下の先に、プール。<br>廊下の途中の南に、アーケード。<br>ロビーの南に、雲の海。</p><p>ここには、襲ってくるものはいません。</p>'], 0)],
  keys: ['鍵を 1 本取る', () => { rustle(); toast(['受付には、だれもいない。……桃色の数字が刻まれた鍵が、ずらりと並んでいる。', '「419+1」と刻まれた鍵がある。……420 という番号は、無いらしい。', '0 号室と 666 号室の鍵は、無い。'][(v399L.key = (v399L.key || 0) + 1) % 3], 5); }],
  vend: ['自動販売機を使う', () => { blip(880, .1, 'square', .03); setTimeout(() => noiseHit(.18, 'lowpass', 400, 1, .3, .003), 300); toast('冷たいアーモンドウォーターが出てきた。お金は、いらない。', 3.5); }],
  snack: ['部屋の食べ物を取る', () => { rustle(); toast('菓子と、瓶の水。……次に見たときには、また補充されているという。', 4); }],
  bed: ['ベッドで休む', () => { const L = v399L; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); toast('紫の明かりの下で、目を閉じる。', 2.5); fadeTo(1, 1.6); r399Later(L, 2600, () => { fadeTo(0, 1.6); L.busy = false; state = 'game'; toast('ぐっすり眠った。……どれくらい経ったのかは、分からない。', 4); }); }],
  minus: ['輪郭に触れる', () => { blip(1760, .3, 'sine', .03); toast('「-1号室」。何もかも真っ黒で、輪郭だけが、緑に光っている。', 4.5); }],
  angel: ['絵を見る', () => toast('「699号室」。温かいプールと、堕ちる天使の絵。……水の温度は、好きに変えられる。', 5)],
  maps: ['地図を見る', () => openReader(['<h3>399999 号室</h3><p>壁じゅうに、Frontrooms の地図が貼ってある。ホテルの、最後の部屋だ。</p><p>どの地図にも、「ここ」の印は無い。</p>'], 0)],
  apple: ['りんごをもぐ', () => { rustle(); toast('雲の木の、桃色のりんご。……甘くて、少し冷たい。2 週間ほどで傷むらしい。', 4); }],
  lounge: ['寝椅子に横になる', () => toast('水の揺れる光が、天井で動いている。……何も、心配しなくていい。', 4.5)],
  shower: ['シャワーの下に立つ', () => { noiseHit(2.4, 'highpass', 2500, .5, .12, .2); toast('ひとりでに、温かい水が降ってきた。離れると、止まる。', 4); }],
  teal: ['青緑の水を飲む', () => r399Go('Level 37', '青緑に光る水を、ひと口。……タイルの白が、目の前に広がっていく。', 'l399')],
  game: ['ゲームを遊ぶ', r399Play],
  rusty: ['錆びたゲーム機を調べる', () => l20Has('Level 399.1') ? r399Go('Level 399.1', '錆びた画面に、手が沈んだ。', 'l399') : toast('古く錆びた機械。……画面の奥が、ほんの少しだけ、深い。今は、何も起きない。', 4.5)],
  revolve: ['回転扉をくぐる', () => r399Go(v399L.back, '白い光の中へ、扉が回る。……来る前の場所へ。', 'l399')] };
SPRITE_LABEL.r399 = s => v399L && !v399L.busy && R399_USE[s.o] ? `[E] ${R399_USE[s.o][0]}` : '';
SPRITE_USE.r399 = s => { if (!v399L || v399L.busy) return; R399_USE[s.o][1](s); };
