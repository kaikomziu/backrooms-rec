// ---------- Level 10（The Field of Wheat：小麦畑） ----------
// ・いつも霧に包まれた、果てしない麦畑。農道・柵・小屋・放置された車・アーモンドウォーターの流れ出る灰色の塊が点々とある
// ・ときどき強い風が吹き、まれに竜巻が来る。地面に穴を掘って伏せればやり過ごせる。巻き込まれると、遠くへ飛ばされる（死なない）
// ・霧の奥に、天使のような影が見えることがある（見えるだけで、何もしてこない）。生き物は出ない
// ・入口：Level 8 の明るい「出口」 / Level 9 の野原
// ・出口：延べ 100 km 歩く → 街並みが突然現れて Level 11 / 彷徨っていると、まれに Level 958（未作成）
let level10 = null, l10 = null, l10Km = 0;
const L10_KM = .26;           // 1 マス歩くと進む距離（km）。ここでは距離の感じ方がおかしい（約 5 分で 100 km）

function enterLevel10(how) {
  level10 = buildLevel10(levelSeed()); level10.seed0 = lastSeed;
  world = level10; scene = 'level10';
  fxFilter = ''; moveMul = 1; lightLevel = 1;
  setLevelName('LEVEL 10');
  saveProgress('level10');
  if (how !== 'rewind') l10Km = 0;
  l10 = { msg: {}, px: 0, py: 0, walk: 0, tired: 0, gustT: 14 + Math.random() * 10, gust: 0, torT: 75 + Math.random() * 60, angT: 45 + Math.random() * 50, dig: 0, inHole: false, hoe: false, h: 0 };
  const w = level10, a = Math.random() * 6.28;
  w.weather = { wind: .35, dx: Math.cos(a), dy: Math.sin(a) }; w.windT = 0; w.windC = 0; w.dim = 1;
  placePlayer(w.spawn); l10.px = cam.x; l10.py = cam.y; l10.h = w.eye;
  l10Audio();
  if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .4);
  state = 'transition';
  doGlitch(.4);
  fadeTo(0, 2.8, '#fff');
  setTimeout(() => { if (state === 'transition') state = 'game'; }, 1000);
  const msg = how === 'rewind' ? '……テープはここから続いている。風と、麦のこすれる音。'
    : how === 'cave' ? '洞窟を出ると、霧の麦畑だった。……振り返っても、岩山など、どこにも無い。'
    : how === 'field' ? '夜が、いつのまにか白く明けていた。……草むらだと思っていたのは、青い麦だ。'
    : '霧の中に、青い麦畑がどこまでも続いている。';
  setTimeout(() => { if (scene === 'level10') toast(msg, 6); }, 2100);
}
function l10Say(id, text, sec = 5) { if (l10.msg[id]) return false; l10.msg[id] = true; toast(text, sec); return true; }

// ---------- 音 ----------
let l10Snd = null;
function l10Audio() {
  if (!actx || l10Snd) return;
  const loop = (type, freq, q) => { const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = actx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(bus); s.start(0, Math.random()); return { f, g }; };
  l10Snd = { wind: loop('bandpass', 240, .9), wheat: loop('bandpass', 3400, .5), roar: loop('lowpass', 130, 1.2), water: loop('bandpass', 1500, .8) };
}
function l10Quiet() { if (l10Snd) for (const k in l10Snd) l10Snd[k].g.gain.setTargetAtTime(0, actx.currentTime, .3); }
function l10Step() {
  if (level10.inHut) { noiseHit(.12, 'lowpass', 240, 1, .3); noiseHit(.1, 'bandpass', 800, 1, .08); return; }
  if (l10Bare(level10, cam.x, cam.y) > .5) { noiseHit(.12, 'lowpass', 300, 1, .26); noiseHit(.14, 'bandpass', 1700 + Math.random() * 500, .8, .08, .01); return; }       // 土の道
  noiseHit(.32, 'bandpass', 2300 + Math.random() * 900, .7, .13, .06); noiseHit(.14, 'lowpass', 220, 1, .16);                                                             // 麦をかき分ける
}

// ---------- 毎フレーム ----------
function updateLevel10(dt) {
  if (!l10) return;
  const w = level10, wx = w.weather;
  l10Stream(w);
  w.inHut = l10HutAt(w, cam.x, cam.y);
  // ---- 風 ----
  if (state === 'game') { l10.gustT -= dt; if (l10.gustT < 0) { if (l10.gust) { l10.gust = 0; l10.gustT = 16 + Math.random() * 22; } else { l10.gust = 1; l10.gustT = 5 + Math.random() * 4; l10Say('gust', '急に、強い風が吹いてきた。……麦が、波のように倒れていく。', 4.5); } } }
  const tor = w.tor, td = tor ? Math.hypot(tor.x - cam.x, tor.y - cam.y) : 99, near = tor ? Math.max(0, 1 - td / 14) * tor.k : 0;
  wx.wind += ((l10.gust ? 1.35 : .35) + near * 1.4 - wx.wind) * (1 - Math.exp(-dt * 1.3));
  w.windT += dt * (.5 + wx.wind); w.windC += dt;
  w.dim = 1 - near * .32; const fl = cheat.bright ? 1 : 1 - near * .3;
  w.fog[0] = 190 * fl; w.fog[1] = 198 * fl; w.fog[2] = 203 * fl;
  w.fogK = cheat.bright ? .02 : .062 + (w.white || 0) * .5;
  if (l10Snd) {
    const t = actx.currentTime, g = (n, v) => n.g.gain.setTargetAtTime(v, t, .35), q = w.inHut ? .35 : 1, sw = .75 + .25 * Math.sin(w.windT * .8) * Math.sin(w.windT * .33);
    let ld = 99; for (const c of w.chunks.values()) for (const l of c.lumps) ld = Math.min(ld, Math.hypot(l.x - cam.x, l.y - cam.y));
    g(l10Snd.wind, wx.wind * .24 * sw * q); g(l10Snd.wheat, (.03 + wx.wind * .055) * sw * q); g(l10Snd.roar, near * near * 1.1); g(l10Snd.water, .11 * Math.max(0, 1 - ld / 6));
    l10Snd.wind.f.frequency.setTargetAtTime(180 + wx.wind * 130 * sw, t, .5);
  }
  // 目の高さ：穴の中では低い
  const th = l10.inHole ? .17 : l10.dig ? .42 : w.eye; l10.h += (th - l10.h) * (1 - Math.exp(-dt * 4)); if (state === 'game') cam.h = l10.h;
  l10Tornado(dt, td); l10Angel(dt);
  if (state !== 'game') return;

  const moved = Math.hypot(cam.x - l10.px, cam.y - l10.py); l10.walk += moved; l10.tired = Math.min(1, l10.tired + moved / 300);
  l10Km += moved * L10_KM;
  // 強い風に、少しだけ押される
  if (wx.wind > 1 && !w.inHut && !l10.inHole && !l10.dig) { const p = (wx.wind - 1) * .35 * dt, X = cam.x + wx.dx * p, Y = cam.y + wx.dy * p; if (!blockedAt(X, Y)) { cam.x = X; cam.y = Y; } }
  l10.px = cam.x; l10.py = cam.y;
  // ---- 穴掘り ----
  if (l10.dig) {
    l10.dig += dt / (l10.hoe ? 1.6 : 4); l10.digS = (l10.digS || 0) - dt;
    if (l10.digS < 0) { l10.digS = .45; noiseHit(.2, 'lowpass', 420, 1, .4, .01); noiseHit(.16, 'bandpass', 1900, .8, .1, .03); }
    if (l10.dig >= 1) { l10.dig = 0; l10.inHole = true; w.hole = { x: cam.x, y: cam.y, r: .55 }; l10Gather(w); toast('掘った穴に伏せて、両腕で頭と首を守った。', 4); }
  }
  moveMul = l10.dig || l10.inHole ? 0 : 1 - Math.max(0, l10.tired - .5) * .5;
  if (l10.tired > .85 && l10Say('tired', '足が重い。……どこかで休むか、何か飲みたい。', 4.5)) l10.msg.tired = true;
  // ---- 気づき ----
  if (w.inHut) l10Say('hut', '小屋の中には、農具や干し草が置きっぱなしになっている。人の気配は、まったく無い。', 5.5);
  if (l10Ways(moved)) return;
  setPrompt(useLabel());
}

// ---------- 出口 ----------
const L10_STEPS = [[4, '歩き出してすぐなのに、もう何 km も来た気がする。……ここでは、距離の感じ方がおかしい。'], [25, 'もう 25 km は歩いただろうか。景色は、何ひとつ変わらない。'], [50, '50 km。……霧の向こうには、霧しか無い。'], [75, '75 km。足もとの土が、少しずつ固くなってきた気がする。'], [92, '遠くで、車の走る音がした気がする。']];
function l10Ways(moved) {
  const w = level10;
  for (const [k, t] of L10_STEPS) if (l10Km >= k && l10Km < k + 12) l10Say('km' + k, t, 5);
  if (l10Km >= 100) {
    if (!w.city || Math.hypot(w.city.x - cam.x, w.city.y - cam.y) > 46) { const D = 25; w.city = l10City(cam.x + Math.cos(cam.a) * D, cam.y + Math.sin(cam.a) * D, cam.a); l10Say('city', '霧の中に、突然、ビルの影が立ち上がった。……さっきまで、何も無かったのに。', 6); }
    const q = l9Loc({ x: w.city.x, y: w.city.y, c: Math.cos(w.city.a), s: Math.sin(w.city.a) }, cam.x, cam.y);
    if (q[0] > -1.2 && Math.abs(q[1]) < 12) { w.city = null; l10Km = 0; l10.msg = { ...l10.msg, city: false, km25: false, km50: false, km75: false, km92: false }; l10ToCity(); return true; }
  } else if (l10.walk > 90 && !w.tor && !w.inHut && Math.random() < moved / 800) {                     // 彷徨っているうちに
    l10.walk = 0; l10NotYet('LEVEL 958', '霧が、急に濃くなった。伸ばした自分の手も見えない。麦の音が消え、足もとの感触も変わった。<br>この先（Level 958）は……まだ作られていません。', '……霧が薄れると、麦の音が戻ってきた。', true); return true;
  }
  return false;
}
// 街並みの中へ：Level 11
function l10ToCity() {
  state = 'transition'; setPrompt(''); toast('麦の間に、舗装された道が見えた。', 3); fadeTo(1, 1.8, '#fff');
  setTimeout(() => { if (scene === 'level10') { animFn = null; moveMul = 1; fxFilter = ''; enterLevel11('wheat'); } }, 2300);
}
function l10NotYet(name, text, back, fog) {
  state = 'transition'; setPrompt('');
  if (fog) { let t = 0; animFn = dt => { t += dt; level10.white = Math.min(1, t / 1.6); }; }
  fadeTo(1, fog ? 2.4 : 1.4, '#fff');
  setTimeout(() => {
    if (scene !== 'level10') return;
    if (fog) animFn = null;
    unlockMouse();
    showMsg(`<div>${name}</div><div class="jp">${text}</div><div class="k">PRESS ENTER</div>`, () => {
      if (scene !== 'level10') return;
      level10.white = 0; l10.px = cam.x; l10.py = cam.y;
      state = 'game'; fadeTo(0, 1.6, '#fff'); toast(back, 4.5);
    });
  }, fog ? 2500 : 1500);
}

// ---------- 竜巻 ----------
function l10TorStart() {
  const w = level10, a = Math.random() * 6.28;
  w.tor = { x: cam.x + Math.cos(a) * 24, y: cam.y + Math.sin(a) * 24, vx: 0, vy: 0, k: 0, t: 0, pass: false };
  const side = Math.cos(a) * -Math.sin(cam.a) + Math.sin(a) * Math.cos(cam.a), front = Math.cos(a - cam.a);
  toast(`霧の奥から、低い唸りが近づいてくる。……${Math.abs(front) > .7 ? (front > 0 ? '前' : '後ろ') : side > 0 ? '右' : '左'}だ。竜巻だ！\n地面に穴を掘って、伏せろ。`, 6);
}
function l10Tornado(dt, d) {
  const w = level10, o = w.tor;
  if (!o) { if (state === 'game' && l10Km < 97) { l10.torT -= dt; if (l10.torT < 0) l10TorStart(); } return; }
  o.t += dt; o.k = o.t > 48 ? Math.max(0, o.k - dt * .3) : Math.min(1, o.k + dt * .4);
  if (o.t > 48 && o.k <= 0) { w.tor = null; l10.torT = 110 + Math.random() * 90; if (state === 'game' && l10.inHole) toast('唸りが遠ざかっていった。……もう、起き上がっても大丈夫そうだ。', 5); return; }
  // まっすぐには来ない。ふらつきながら近づき、通り過ぎていく
  if (d < 1.2) o.pass = true;
  if (!o.pass && o.t < 30) { const q = Math.atan2(cam.y - o.y, cam.x - o.x) + Math.sin(o.t * .7) * .5, k = 1 - Math.exp(-dt * .9); o.vx += (Math.cos(q) * 1.15 - o.vx) * k; o.vy += (Math.sin(q) * 1.15 - o.vy) * k; }
  o.x += o.vx * dt; o.y += o.vy * dt;
  if (state !== 'game') return;
  if (d < 6) { const s = (1 - d / 6) * (l10.inHole ? .6 : 1); cam.a += (Math.random() - .5) * s * .03; cam.pitch = Math.max(-PH * .45, Math.min(PH * .45, cam.pitch + (Math.random() - .5) * s * 7)); if (Math.random() < dt * 3) noiseHit(.3, 'bandpass', 300 + Math.random() * 900, 3, .2 * s, .02); }
  if (d < 6 && w.inHut) l10Say('hutTor', '小屋の板が、一枚ずつ剥がれていく。……ここでは、もたない！', 4);
  if (d < 1.8 && l10.inHole) l10Say('over', '轟音が、頭の上を通り過ぎていく。', 4);
  if (d < 1.6 && !l10.inHole) l10Thrown();
}
// 巻き上げられて、遠くへ飛ばされる
function l10Thrown() {
  const w = level10; state = 'transition'; setPrompt(''); l10.dig = 0;
  toast('足が、地面から離れた。', 2.5); noiseHit(2.6, 'lowpass', 500, 1, .9, .2); doGlitch(1.2);
  let t = 0; const p0 = cam.pitch;
  animFn = dt => { t += dt; cam.h = l10.h + t * t * 1.3; cam.a += dt * (2 + t * 3); cam.pitch = p0 - Math.sin(t * 2) * 40; };
  fadeTo(1, 1.9);
  setTimeout(() => {
    if (scene !== 'level10') return;
    animFn = null; w.tor = null; l10.torT = 130 + Math.random() * 90;
    let x = cam.x, y = cam.y; const a = Math.random() * 6.28;
    for (let k = 0; k < 40; k++) { x = cam.x + Math.cos(a + k) * (34 + k * .5); y = cam.y + Math.sin(a + k) * (34 + k * .5); placePlayer({ x, y, a }); l10Stream(w); if (!blockedAt(x, y) && !l10HutAt(w, x, y)) break; cam.x = l10.px; cam.y = l10.py; }
    l10.px = x; l10.py = y; l10.h = .14; l10.tired = Math.min(1, l10.tired + .3);
    thump(0); fadeTo(0, 3); state = 'game';
    toast('……背中から、麦の上に落ちた。生きている。青い麦が、受け止めてくれたらしい。\nここが、さっきの場所からどれだけ離れているのかは、分からない。', 7);
  }, 2600);
}

// ---------- 天使の影 ----------
function l10Angel(dt) {
  const w = level10, o = w.angel;
  if (!o) { if (state !== 'game' || w.tor || w.inHut) return; l10.angT -= dt; if (l10.angT < 0) { const a = cam.a + (Math.random() - .5) * .9; w.angel = { x: cam.x + Math.cos(a) * 24, y: cam.y + Math.sin(a) * 24, k: 0, seen: 0, t: 0 }; } return; }
  o.t += dt;
  const dx = o.x - cam.x, dy = o.y - cam.y, d = Math.hypot(dx, dy); if ((dx * Math.cos(cam.a) + dy * Math.sin(cam.a)) / d > .9) o.seen += dt;
  if (d < 22) { o.x += dx / d * (22 - d); o.y += dy / d * (22 - d); }                                 // 近づこうとしても、近づけない
  const go = o.seen > 6 || o.t > 26 || w.tor; o.k = Math.max(0, Math.min(1, o.k + (go ? -dt * .5 : dt * .22)));
  if (go && o.k <= 0) { w.angel = null; l10.angT = 100 + Math.random() * 120; if (o.seen > 1.5 && state === 'game') l10Say('angel', '……今、霧の奥に、誰かが浮かんでいなかったか。背中に、翼のようなものがあった。', 6); }
}

// ---------- 調べられる物 ----------
FLOOR_USE.push({
  label: () => { if (scene !== 'level10' || !l10) return ''; if (l10.inHole) return '[E] 穴から出る'; if (l10.dig) return `穴を掘っている…… ${Math.floor(l10.dig * 100)}%`; return level10.tor && !level10.inHut ? '[E] 地面に穴を掘って伏せる' : !l10.msg.wheat && l10.walk > 6 && l10Bare(level10, cam.x, cam.y) < .2 ? '[E] 麦を調べる' : ''; },
  use: () => {
    if (scene !== 'level10' || !l10) return;
    if (l10.inHole) { l10.inHole = false; level10.hole = null; l10Gather(level10); rustle(); return; }
    if (l10.dig) return;
    if (level10.tor && !level10.inHut) { l10.dig = .001; toast(l10.hoe ? '鍬を振り下ろした。' : '素手で、必死に土を掻き出す。', 2.5); return; }
    if (!l10.msg.wheat && l10Bare(level10, cam.x, cam.y) < .2) { rustle(); l10Say('wheat', '穂は出ているのに、どれも青く、中身が無い。……この麦は、いつまで待っても実らない。', 5.5); }
  },
});
const l10Look = (id, label, text, snd) => { SPRITE_LABEL[id] = label; SPRITE_USE[id] = () => { (snd || rustle)(); toast(text, 5); }; };
l10Look('l10mill', '[E] 石臼を見る', '重い石臼。挽くはずの麦は、一度も実らなかったのだろう。溝には、粉ひとつ残っていない。', () => noiseHit(.5, 'lowpass', 300, 1, .3, .1));
l10Look('l10plow', '[E] 鋤を見る', '木の柄の、古い鋤。刃についた土は、まだ湿っている。', () => noiseHit(.2, 'bandpass', 1800, 6, .1));
l10Look('l10sickle', '[E] 鎌を見る', '錆びた鎌だ。刃はこぼれていない。……使う機会が、無かったらしい。', () => noiseHit(.2, 'bandpass', 3200, 8, .09));
l10Look('l10hide', '[E] 毛皮を見る', '壁に広げた、動物の毛皮。何の動物なのか、形からは分からない。');
l10Look('l10bone', '[E] 骨を見る', '動物の骨だ。きれいに乾いている。……この畑で、生き物を見た覚えは無い。', () => noiseHit(.12, 'bandpass', 1400, 5, .16));
SPRITE_LABEL.l10hoe = () => l10.hoe ? '' : '[E] 鍬を持っていく';
SPRITE_USE.l10hoe = () => { if (l10.hoe) return; l10.hoe = level10.hoeTaken = true; noiseHit(.2, 'bandpass', 900, 3, .2); toast('鍬を手に入れた。これがあれば、穴を早く掘れそうだ。', 4.5); };
SPRITE_LABEL.l10hay = '[E] 干し草の上で休む';
SPRITE_USE.l10hay = () => {
  state = 'transition'; setPrompt(''); rustle(); fadeTo(1, 1.4);
  setTimeout(() => { if (scene !== 'level10') return; l10.tired = 0; fadeTo(0, 2); state = 'game'; toast('しばらく横になった。足が軽くなった。……外の明るさは、少しも変わっていない。', 5); }, 2800);
};
SPRITE_LABEL.l10lump = '[E] 流れ出る水を飲む';
SPRITE_USE.l10lump = () => { gulp(); l10.tired = 0; toast(l10Say('lump', '') ? '灰色の塊に、無数の穴。そこから、水が途切れずに流れ出ている。……アーモンドウォーターだ。体が軽くなった。' : 'アーモンドウォーターを飲んだ。足の疲れが抜けていく。', 5.5); };
const l10Car = (id, name, first) => {
  SPRITE_LABEL[id] = s => s.opened ? '' : `[E] ${name}を調べる`;
  SPRITE_USE[id] = s => { if (s.opened) return; s.opened = true; noiseHit(.3, 'bandpass', 700, 3, .22, .02); if (s.id < .5) { addBattery(.6); toast(first + '座席の下に、使える電池があった。ライトに入れた。', 5); } else toast(first + '燃料は空で、鍵も無い。', 5); };
};
l10Car('l10tractor', 'トラクター', '赤いトラクター。タイヤの下まで、麦が生えている。');
l10Car('l10car', '自動車', 'ナンバーの無い、古い自動車。');
