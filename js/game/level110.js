// ---------- Level 110η（エレベーター） ----------
// ・11 人乗りのエレベーターによく似た空間。空調が効いていて 20〜22℃。危険は無い（危険度 0/5）
// ・Level 4 の、扉の開いたエレベーターに歩いて乗ると入れる。扉は自動では開閉しない（開閉ボタンで動かす）
// ・ボタンは止まっているときだけ使える。着くまでの時間：1 階＝1 秒 / 2 階＝2 分 / 3 階＝3 時間 / 4 階＝4 日 / 5 階＝5 か月
//   行き先：1 階 Level 0 / 2 階 Level 4 / 3 階 Level 11 / 4 階 The End / 5 階 Level 525η（4・5 階は未作成）。6・7 階は誰も確かめていない
//   一度押した階と、それより下の階のボタンは、もう効かない
// ・非常用ボタンを 3 秒押すと Level 8η（The Hub η、未作成）。1〜7 階のどれかを押す前だけ使える
// ・入った人ごとに別々の空間で、前に入ったときのまま保存される（置いた荷物・空き瓶・押した階。新しいテープで元に戻る）
// ・壁を壊すと The Void
let level110 = null, l110 = null;

const L110_KEY = 'brrec-l110';
const L110_FRESH = () => ({ max: 0, at: 'level4', water: 0, food: 0, trash: [], bagW: 0, bagF: 0, seen: false });
let l110s = (() => { try { return Object.assign(L110_FRESH(), JSON.parse(localStorage.getItem(L110_KEY) || '{}')); } catch (e) { return L110_FRESH(); } })();
function l110Save() { try { localStorage.setItem(L110_KEY, JSON.stringify(l110s)); } catch (e) { /* 残せなくても遊べる */ } }
function l110Reset() { l110s = L110_FRESH(); l110Save(); }

const L110_FLOOR = {
  1: { sec: 1, at: 'level0' },
  2: { sec: 120, at: 'level4' },
  3: { sec: 3 * 3600, at: 'level11',
    log: ['1 時間。空調の音だけが、ずっと続いている。', '2 時間。鏡の中の自分も、同じように座り込んでいる。', '3 時間。……速度が、落ちていく。'] },
  4: { sec: 4 * 86400, at: 'theend', need: 2, name: 'THE END', text: '扉の隙間から、古い紙と埃の匂いがする。<br>この先（The End）は……まだ作られていません。',
    log: ['1 日目。階数の表示は「▲4」のまま、変わらない。', '2 日目。眠って、起きて、少しだけ食べた。', '3 日目。止まっているのか動いているのか、もう分からない。', '4 日目。……速度が、落ちていく。'] },
  5: { sec: 150 * 86400, at: 'level525', need: 5, name: 'LEVEL 525η', text: '五か月ぶりに、足もとの揺れが止まった。扉の隙間から、知らない空気が入ってくる。<br>この先（Level 525η）は……まだ作られていません。',
    log: ['1 か月。壁に、日付の印をつけるのをやめた。', '2 か月。鏡に向かって、話しかけるようになった。', '3 か月。食べ物は、なぜか少しずつしか減らない。', '4 か月。外の音を、もう思い出せない。', '5 か月。……速度が、落ちていく。'] },
};
const L110_DISP = { level0: '1', level4: '2', level11: '3', theend: '4', level525: '5' };

// how：'walk'（歩いて乗った。local に、かごの中での位置と向き） / 'rewind' / 'dev'
function enterLevel110(how, local) {
  level110 = buildLevel110(levelSeed()); level110.seed = lastSeed;
  world = level110; scene = 'level110';
  fxFilter = '';
  setLevelName('LEVEL 110η');
  saveProgress('level110');
  if (how === 'walk') l110s.at = 'level4';
  if (!['level0', 'level4', 'level11'].includes(l110s.at)) { l110s.at = 'level4'; l110s.max = Math.min(l110s.max, 2); }   // 未作成の階に着いたまま終えていた
  l110 = { open: how === 'walk' ? 1 : 0, want: how === 'walk' ? 1 : 0, ride: null, hold: 0, aim: null, keys: {}, hits: 0, humT: 0, airT: 0, t: 0, stuff: [], armed: false, lines: 0, lineT: 20 };
  level110.blockFn = (x, y) => l110Blocked(x - 4, y - 3, l110.open > .9);
  level110.cabin.setDoor(l110.open);
  l110Outside(level110, l110s.at); l110Stuff(); l110Disp();
  if (local) { cam.x = 4 + local.lx; cam.y = 3 + local.ly; cam.a = cam.ta = local.a; }
  else placePlayer(level110.spawn);
  lightLevel = 1;
  if (humGain) humGain.gain.setTargetAtTime(.02, actx.currentTime, .4);
  if (how === 'walk') { doGlitch(.2); }
  else { state = 'transition'; doGlitch(.4); fadeTo(0, 2); setTimeout(() => { if (state === 'transition') state = 'game'; }, 800); }
  const kept = l110s.trash.length || l110s.water || l110s.food;
  const msg = l110s.seen ? (kept ? '……前に乗ったときのままだ。置いたものも、少しも動いていない。' : '……前に乗った、あのエレベーターだ。')
    : 'エレベーターの中だ。空調が効いていて、寒くも暑くもない。' + (how === 'walk' ? '……扉は、ひとりでには閉まらないらしい。' : '');
  setTimeout(() => { if (scene === 'level110') toast(msg, 5.5); }, how === 'walk' ? 700 : 1800);
  l110s.seen = true; l110Save();
}

// ---------- 見た目 ----------
function l110Disp() {
  const r = l110.ride, s = r ? '▲' + r.n : L110_DISP[l110s.at] || '--';
  level110.cabin.disp.set({ tex: l110DispTex[s] || l110DispTex['--'] });
}
function l110Lamps() {
  for (const k in L110_BTN) level110.cabin.btn[k].set({ tex: l110BtnTex[k][(l110.ride && k === String(l110.ride.n)) || (k === 'emg' && l110.hold > 0) ? 2 : l110.aim === k ? 1 : 0] });
}
// 床に置いた荷物と、空き瓶
function l110Stuff() {
  const w = level110, c = w.cabin;
  w.boxes = w.boxes.filter(b => !l110.stuff.includes(b));
  c.boxes = w.boxes; l110.stuff = [];
  const add = (...a) => l110.stuff.push(...c.add(...a));
  const bottle = (x, y, full) => { add(x - .018, y - .018, x + .018, y + .018, .008, .1, { col: full ? [206, 214, 206] : [120, 132, 134] }); add(x - .009, y - .009, x + .009, y + .009, .1, .118, { col: full ? [70, 110, 160] : [90, 96, 98] }); };
  for (let k = 0; k < Math.min(6, l110s.water); k++) bottle(-.35 + (k % 3) * .055, .9 + (k > 2 ? -.06 : 0), true);
  for (let k = 0; k < Math.min(6, l110s.food); k++) add(.2, .86, .3, .91, .008 + k * .02, .024 + k * .02, { col: k % 2 ? [176, 96, 46] : [190, 112, 54] });
  for (const [x, y] of l110s.trash) add(x - .05, y - .018, x + .05, y + .018, .008, .042, { col: [128, 140, 142] });   // 転がった空き瓶
}

// ---------- 何を見ているか ----------
// 視線がかごのどの面に当たるか：'btn'（いちばん近いボタン） / 'door' / 'mirror' / 'wall' / 'floor'
function l110Look() {
  const px = cam.x - 4, py = cam.y - 3, dx = Math.cos(cam.a), dy = Math.sin(cam.a), s = cam.pitch / (PW / 2 / .95);
  if (py < .1) return { kind: 'door' };
  if (dy < -.05) {
    const t = (L110.PY - py) / dy, x = px + dx * t, z = cam.h + s * t;
    if (x > .19 && x < .46) {
      let best = null, bd = 9;
      for (const k in L110_BTN) { const d = Math.hypot(L110_BTN[k][0] - x, L110_BTN[k][1] - z); if (d < bd) { bd = d; best = k; } }
      return { kind: 'btn', btn: best };
    }
    if (s > -.3 && x > -.42 && x <= .19) return { kind: 'door' };
  }
  if (s < -.28) return { kind: 'floor' };
  if (dy > .05) { const t = (L110.D - py) / dy; if (Math.abs(px + dx * t) < L110.HW) return { kind: 'mirror' }; }
  return { kind: 'wall' };
}
function l110Label() {
  const r = l110.ride, k = l110Look();
  if (k.kind === 'btn') {
    if (r) return '';
    return '[E] ' + (k.btn === 'emg' ? (IS_TOUCH ? '非常用ボタンを押す' : '非常用ボタンを押し続ける（3 秒）') : k.btn === 'open' ? '「開」ボタンを押す' : k.btn === 'close' ? '「閉」ボタンを押す' : `${k.btn} 階のボタンを押す`);
  }
  if (r) return r.ff || r.n === 1 ? '' : '[E] 座り込んで待つ';
  if (k.kind === 'door') return l110.open > .9 ? '[E] 扉を閉める' : l110.open < .1 ? '[E] 扉を開ける' : '';
  if (k.kind === 'floor') {
    if (l110s.bagW + l110s.bagF) return `[E] 鞄の荷物を置いていく（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`;
    return l110s.water ? `[E] 置いてあるアーモンドウォーターを飲む（残り ${l110s.water}）` : '';
  }
  return k.kind === 'mirror' ? '[E] 鏡をのぞく' : '[E] 壁を叩く';
}
function l110Use() {
  const k = l110Look();
  if (k.kind === 'btn') return l110.ride ? undefined : l110Press(k.btn);
  if (l110.ride) return l110Wait();
  if (k.kind === 'door') return l110Press(l110.want ? 'close' : 'open');
  if (k.kind === 'mirror') return toast(pick(['フードを被って、カメラを構えた自分が映っている。', '鏡の中の自分は、カメラのせいで顔が見えない。', '……鏡の奥には、同じエレベーターがもうひとつあるように見える。']), 4);
  if (k.kind === 'floor') {
    if (l110s.bagW + l110s.bagF) {
      l110s.water += l110s.bagW; l110s.food += l110s.bagF; l110s.bagW = l110s.bagF = 0;
      rustle(); toast('荷物を、隅に置いた。ここなら傷みもせず、誰にも盗られない。', 4.5);
    } else if (l110s.water) {
      l110s.water--; gulp();
      if (l110s.trash.length < 8) l110s.trash.push([+(-.2 + Math.random() * .4).toFixed(2), +(.3 + Math.random() * .4).toFixed(2)]);
      toast('アーモンドウォーターを飲んだ。空き瓶を、床に転がした。', 4);
    } else return;
    l110Stuff(); l110Save();
    return;
  }
  l110.hits++;
  thump(0); noiseHit(.2, 'lowpass', 260, 1, .3, .01); doGlitch(.12);
  if (l110.hits < 8) { if (l110.hits % 2) toast(['鈍い音がした。', '壁の奥は、空洞のような響きだ。', '張り地が裂けて、金属の板がのぞいた。', '板がゆがんだ。隙間の向こうは、真っ黒だ。'][l110.hits >> 1], 2.5); return; }
  l110.hits = 0;
  state = 'transition'; setPrompt(''); l110Save(); noiseHit(1.2, 'lowpass', 420, 1, .7, .01); toast('壁が抜けた。その先には、何も無かった。', 3); fadeTo(1, .8, '#000');  // The Void へ吸い出される
  setTimeout(() => { if (scene === 'level110') enterVoid('elev'); }, 1300);
}
FLOOR_USE.push({ label: () => scene === 'level110' && l110 ? l110Label() : '', use: () => l110Use() });

// ---------- ボタン ----------
function l110Press(k) {
  if (l110.ride || l110.hold) return;
  blip(1500, .04, 'square', .03);
  if (k === 'open' || k === 'close') {
    const to = k === 'open' ? 1 : 0;
    if (l110.want === to) return;
    if (to && l110s.at === 'level11') return l110ToCity();
    if (to && L110_FLOOR_BY[l110s.at]) return l110Arrived(L110_FLOOR_BY[l110s.at]);
    l110.want = to;
    noiseHit(1, 'bandpass', 420, 2, .22, .12); setTimeout(() => noiseHit(.12, 'lowpass', 180, 1, .4), 950);
    return;
  }
  if (k === 'emg') {
    if (l110s.max) return toast('……何も起きない。もう、使えないらしい。', 3.5);
    l110.hold = .001;
    return;
  }
  const n = +k, f = L110_FLOOR[n];
  if (l110.open > .02 || l110.want) return toast('ボタンは光らない。……扉を閉めないと、動かないようだ。', 3.5);
  if (n <= l110s.max) return toast(`${n} 階のボタンは、もう光らない。押した階より上にしか、行けないらしい。`, 4);
  if (!f) return toast(`……指が止まった。この階のボタンを押して、戻ってきた人はいない。${n === 6 ? '六年' : '何十年'}かかるのかもしれない。`, 5);
  if (f.need) {
    const water = l110s.water + l110s.bagW, food = l110s.food + l110s.bagF;
    if (water < f.need || food < f.need)
      return toast(`${n === 4 ? '四日' : '五か月'}かかるはずだ。水と食べ物が ${f.need} つずつは要る。（いま 水 ${water}・食べ物 ${food}）\n……ボタンから、指を離した。`, 6);
  }
  l110.ride = { n, f, t: 0, ff: 0, prev: { max: l110s.max, at: l110s.at } };
  l110s.max = n; l110Save();
  noiseHit(1.4, 'lowpass', 110, 1, .5, .4);
  l110Disp();
  if (n === 2) setTimeout(() => { if (l110.ride) toast('ゆっくりと、上がっていく感じがする。', 4); }, 1500);
  if (n > 2) setTimeout(() => { if (l110.ride) toast('動き出した。……ずいぶん、長くかかりそうだ。', 4.5); }, 1500);
}
// 着いた先が、まだ作っていない階層のもの
const L110_FLOOR_BY = { theend: L110_FLOOR[4], level525: L110_FLOOR[5] };

function l110Stop() {
  const r = l110.ride;
  l110.ride = null;
  l110s.at = r.f.at; l110.prev = r.prev; l110Save();
  $('recInd').innerHTML = '<span class="dot blink">&#9679;</span> REC';
  l110Outside(level110, l110s.at); l110Disp();
  blip(1320, .35, 'sine', .06); setTimeout(() => blip(990, .5, 'sine', .06), 260);
  noiseHit(.5, 'lowpass', 120, 1, .4, .05);
  setTimeout(() => { if (scene === 'level110') toast('……止まった。扉は、自分で開けないといけない。', 4); }, 700);
}
// 座って待つ：2 分は早送り、それより長い旅は記録を飛ばす
function l110Wait() {
  const r = l110.ride;
  if (!r || r.ff || r.n === 1) return;
  r.ff = 1; rustle(); setPrompt('');
  $('recInd').innerHTML = '&#9654;&#9654; FF';
  if (r.n === 2) { noiseHit(1, 'bandpass', 2400, 3, .1, .05); toast('床に座り込んで、目を閉じた。', 3); return; }
  state = 'transition';
  fadeTo(1, 1.2);
  r.f.log.forEach((s, i) => setTimeout(() => { if (scene === 'level110') { noiseHit(.5, 'bandpass', 2400, 3, .1, .05); toast(s, 2.6); } }, 1500 + i * 3000));
  setTimeout(() => {
    if (scene !== 'level110' || l110.ride !== r) return;
    fadeTo(0, 1.5); state = 'game'; l110Stop();
  }, 1800 + r.f.log.length * 3000);
}
// 3 階：扉を開けると Level 11
function l110ToCity() {
  state = 'transition'; setPrompt(''); l110Save();
  noiseHit(1, 'bandpass', 420, 2, .22, .12); toast('扉の隙間から、昼の光が入ってくる。', 3); fadeTo(1, 1.4, '#fff');
  setTimeout(() => { if (scene === 'level110') enterLevel11('elev'); }, 1900);
}
// 未作成の階層に着いて、扉を開けた
function l110Arrived(f) {
  noiseHit(1, 'bandpass', 420, 2, .22, .12);
  l110NotYet(f.name, f.text, '……扉は閉じたままだ。乗る前と、何も変わっていない。', () => {
    // まだ無い階層なので、押さなかったことにする
    const p = l110.prev || { max: 0, at: 'level4' };
    l110s.max = p.max; l110s.at = p.at;
  });
}
function l110NotYet(name, text, back, fix) {
  state = 'transition'; setPrompt('');
  fadeTo(1, .9);
  setTimeout(() => {
    if (scene !== 'level110') return;
    unlockMouse();
    showMsg(`<div>${name}</div><div class="jp">${text}</div><div class="k">PRESS ENTER</div>`, () => {
      if (fix) fix();
      l110.ride = null; l110.hold = 0; l110.open = l110.want = 0;
      level110.cabin.setDoor(0);
      l110Outside(level110, l110s.at); l110Disp(); l110Save();
      placePlayer(level110.spawn); state = 'game'; fadeTo(0, 1.2);
      toast(back, 4.5);
    });
  }, 1000);
}
// 非常用ボタン：女性の声で「ご利用ありがとうございました」
function l110Emergency() {
  state = 'transition'; setPrompt('');
  blip(880, .5, 'sine', .06); setTimeout(() => blip(660, .7, 'sine', .06), 420);
  setTimeout(() => {
    toast('「ご利用ありがとうございました」', 4);
    try {                                                    // 端末に入っている日本語の声があれば、読み上げる（外部へは送らない）
      const v = speechSynthesis.getVoices().filter(v => /^ja/i.test(v.lang) && v.localService);
      const voice = v.find(v => /Nanami|Haruka|Ayumi|Sayaka|Kyoko|O-ren/i.test(v.name)) || v[0];
      if (voice && settings.volume) { const u = new SpeechSynthesisUtterance('ご利用、ありがとうございました'); u.voice = voice; u.lang = 'ja-JP'; u.rate = .92; u.volume = settings.volume / 10 * .8; speechSynthesis.speak(u); }
    } catch (e) { /* 声が無くても、字幕は出る */ }
  }, 1300);
  setTimeout(() => {
    if (scene === 'level110') l110NotYet('LEVEL 8η', '扉の向こうに、いくつもの扉が並ぶ長い通路が見えた。The Hub η と呼ばれる場所だ。<br>この先（Level 8η）は……まだ作られていません。', '……気がつくと、エレベーターの中だった。');
  }, 4800);
}

// ---------- 外へ出る ----------
function l110Exit() {
  const at = l110s.at;
  l110Save();
  if (at === 'level0') {
    doGlitch(.4);
    enterLevel0(true); placePlayer(level0.spawn);
    lightLevel = 1;
    toast('……黄色い壁紙と、蛍光灯の唸り。振り返ると、エレベーターはもう無かった。', 5.5);
    return;
  }
  // Level 4：乗った所の前へ戻る。マルチプレイでは、同じ種で入り直して全員に知らせる
  if (level4 && l4 && level4.elev110 && !MP.active) {
    world = level4; scene = 'level4';
    fxFilter = ''; setLevelName('LEVEL 4'); saveProgress('level4');
    lightLevel = 1;
    if (humGain) humGain.gain.setTargetAtTime(.012, actx.currentTime, .5);
    const keep = cam.pitch, s = l4Elev110Spot(level4);
    s.a += cam.a + Math.PI / 2;                              // かごの中で向いていた向きのまま出る
    placePlayer(s); cam.pitch = keep;
    doGlitch(.2);
    toast('白い光の差し込む、がらんとしたオフィスだ。', 4);
  } else {
    if (MP.active && level4) forcedSeed = level4.seed;
    enterLevel4('elev110');
  }
}
// Level 4 の、エレベーターの扉の前
function l4Elev110Spot(w) {
  const c = w.elev110, p = c.at(-.06, -.55);
  return { x: p[0], y: p[1], a: Math.atan2(c.n[1], c.n[0]) };
}
// Level 4 で、開いているエレベーターに踏み込んだか（level4.js から毎フレーム呼ぶ）
function l4Elev110Update(dt) {
  const c = level4.elev110;
  if (!c) return;
  l110Guide(c, dt);
  const [lx, ly] = c.toLocal(cam.x, cam.y);
  if (Math.abs(lx) > .5 || ly < .3) return;
  enterLevel110('walk', { lx, ly, a: cam.a - Math.atan2(c.n[1], c.n[0]) - Math.PI / 2 });
}

// ---------- 毎フレーム ----------
function updateLevel110(dt) {
  if (!l110) return;
  const w = level110, r = l110.ride;
  // 鏡に映る自分
  w.self.x = cam.x; w.self.y = 2 * (3 + L110.D) - cam.y;
  if (state !== 'game') return;
  l110.t += dt;
  cam.h += (w.eye - cam.h) * (1 - Math.exp(-dt * 6));   // 天井の低いかごに合わせて、目の高さをなじませる
  // ---- 扉 ----
  if (l110.open !== l110.want) {
    l110.open = l110.want > l110.open ? Math.min(1, l110.open + dt / 1.1) : Math.max(0, l110.open - dt / 1.1);
    w.cabin.setDoor(l110.open * l110.open * (3 - 2 * l110.open));
  }
  // 扉の間に立っていると、閉まらない
  const ly = cam.y - 3;
  if (ly < .2 && !l110.want && l110.open > 0) l110.want = 1;
  if (l110.open > .9) l110Guide(w.cabin, dt);
  if (ly < -.2) return l110Exit();
  // ---- 移動中 ----
  if (r) {
    r.t += dt * (r.ff && r.n === 2 ? 12 : 1);
    cam.h += Math.sin(l110.t * 9) * .0004;
    l110.humT -= dt;
    if (l110.humT < 0) { l110.humT = .9; noiseHit(1.6, 'lowpass', 120, 1, .16, .5); if (Math.random() < .08) noiseHit(.4, 'bandpass', 700, 14, .05, .1); }
    if (r.t >= r.f.sec) l110Stop();
    l110.lineT -= dt;
    if (r.n > 1 && !r.ff && l110.lineT < 0) { l110.lineT = 26; toast(['空調の、かすかな風の音。', '鏡の中の自分と、目が合った気がした。', '階数の表示は、変わらない。', '……座って待っていてもよさそうだ。'][l110.lines++ % 4], 4); }
  }
  // 空調の音
  l110.airT -= dt;
  if (l110.airT < 0) { l110.airT = 2.2; noiseHit(3.4, 'bandpass', 520, .5, .022, 1.2); }
  // ---- 非常用ボタンは 3 秒押し続ける（スマホは一度押せばよい） ----
  if (l110.hold) {
    if (IS_TOUCH || keys.KeyE) {
      l110.hold += dt;
      if (l110.hold >= 3) { l110.hold = 0; l110Lamps(); return l110Emergency(); }
    } else { l110.hold = 0; toast('……短く押しただけでは、何も起きない。', 3); }
  }
  // ---- 数字キーでも階を選べる ----
  for (let n = 1; n <= 7; n++) { const d = !!keys['Digit' + n]; if (d && !l110.keys[n] && !r) l110Press(String(n)); l110.keys[n] = d; }
  const k = l110Look(), aim = !l110.ride && k.kind === 'btn' ? k.btn : null;
  l110.aim = aim; l110Lamps();
  setPrompt(l110.hold ? `押し続けている…… ${Math.min(3, Math.ceil(l110.hold))} 秒` : useLabel());
}
