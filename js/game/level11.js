// ---------- Level 11（The Endless City：無限の都市） ----------
// ・危険度 0/5。いつも晴れで、24℃・湿度 50%。空に太陽は無いのに、光は 45 度で差している（差してくるほうを「南」と呼ぶ）。敵は出ない
// ・店の物は自由に使える。見ていないうちに、何も無い所から補充される。底の知れない穴は、ゴミ捨て場になっている
// ・入口：Level 6.1 の店の扉（表も裏も） / Level 9 の矢印に従う / Level 10 を 100 km 歩く / Level 110η の 3 階 / Level -206 の梯子
// ・出口：Level 0〜5 に似たビルの奥 → その階層 / スナックの裏口 → Level 6.1 / FOX ビルの青い部屋で眠る → Level 1005η / 図書館の個室ブース → Level 11.111η / 遊園地の門 → Level ??? η
//   最初の交差点の横で輝くマンホール → Level -206 / ビルの狭い隙間にある、「!」と書かれた扉 → Level !
//   外側の街で壁の中へ外れ落ちる・外側の街にある白い扉の部屋 → The Void
//   内側の街で壁の中へ外れ落ちる → Level 12 / マンションの奥 → Level 13
//   行き先を作ると現れる：砂の部屋で眠る → 48 / 低木 → 63 / 京風の屋敷 → 178 / 民家の敷地 → 478η / お囃子 → 1660
// ・外側の街へは、地下鉄で行ける
let level11 = null, l11 = null;

function enterLevel11(how) {
  level11 = buildLevel11(levelSeed()); level11.seed0 = lastSeed;
  const w = level11;
  world = w; scene = 'level11';
  fxFilter = ''; moveMul = 1; lightLevel = 1;
  setLevelName('LEVEL 11');
  saveProgress('level11');
  l11 = { msg: {}, px: 0, py: 0, walk: 0, h: 0, push: 0, sigT: 9, side: 0, last: null, taken: 0, song: 150 + Math.random() * 120, songT: 0, beep: 0, busy: false };
  placePlayer(how === 'back' || how === 'front' ? l11SpotAt(w, 'snack', 0) : w.spawn);
  l11Stream(w, 121, 6);
  if (how === 'expcity') { w.under = true; l11Gather(w); placePlayer({ x: w.ug.x + 18.4, y: w.ug.y + 1.7, a: -Math.PI / 2 }); }   // 拡張都市 η の地下街から、歩いて来た
  l11.px = cam.x; l11.py = cam.y;
  l11Audio();
  if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .4);
  state = 'transition';
  doGlitch(.4);
  fadeTo(0, 2.6, '#fff');
  setTimeout(() => { if (state === 'transition' && scene === 'level11') state = 'game'; }, 1000);
  const msg = how === 'rewind' ? '……テープはここから続いている。人のいない、明るい街。'
    : how === 'back' ? '裏口を出ると、昼の街だった。……スナックの看板。店の中は、さっきとは別の、小さな店に見える。'
    : how === 'front' ? '店の扉を出ると、昼の街だった。……振り返ると、スナックの看板。すりガラスの向こうは、もう別の店に見える。'
    : how === 'ladder' ? '重い蓋を押し上げると、昼の街だった。……すぐそばで、マンホールだけが、まだ桃色に光っている。'
    : how === 'expcity' ? '人の声が、ふっと途切れた。……よく似た地下街だけれど、ここには、だれもいない。'
    : how === 'arrow' ? '角を曲がると、急に昼になった。……人のいない、大きな街だ。'
    : how === 'wheat' ? '麦が途切れ、足の裏が舗装を踏んだ。……振り返っても、麦畑は無い。ビルが並んでいるだけだ。'
    : how === 'train' ? '改札の無い出口を抜けると、昼の街だった。……人のいない、大きな街だ。振り返っても、駅は無い。'
    : how === 'elev' ? '3 時間ぶりに、外の光を浴びた。……人のいない、大きな街だ。振り返ると、エレベーターはもう無い。'
    : '人のいない、大きな街。通りが、どこまでもまっすぐ続いている。';
  setTimeout(() => { if (scene === 'level11') toast(msg, 6); }, 2100);
  setTimeout(() => { if (scene === 'level11') l11Say('sun', '暖かい。影は濃いのに、空のどこにも太陽が無い。……光の差してくるほうを「南」と呼ぶことにする。', 6.5); }, 10500);
}
function l11Say(id, text, sec = 5) { if (l11.msg[id]) return false; l11.msg[id] = true; toast(text, sec); return true; }

// ---------- 音 ----------
let l11Snd = null;
function l11Audio() {
  if (!actx || l11Snd) return;
  const loop = (type, freq, q) => { const s = actx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = actx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = actx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(bus); s.start(0, Math.random()); return { f, g }; };
  l11Snd = { city: loop('lowpass', 210, .7), air: loop('bandpass', 620, .5), vent: loop('bandpass', 330, 1.4) };
}
function l11Quiet() { if (l11Snd) for (const k in l11Snd) l11Snd[k].g.gain.setTargetAtTime(0, actx.currentTime, .3); }
function l11Step() {
  const w = level11, o = w.inB;
  if (o && (o.type === 'l0' || o.type === 'l5' || o.type === 'fox')) { noiseHit(.16, 'lowpass', 300, 1, .3); return; }     // カーペット
  if (o && o.type === 'sand') { noiseHit(.2, 'bandpass', 1500 + Math.random() * 500, .7, .12, .04); return; }
  const c = w.under ? null : w.lays.get(l11Key(Math.floor(cam.x / L11.S), Math.floor(cam.y / L11.S)));
  if (!o && c && c.gt === L11G.grass && cam.x > c.x0 && cam.x < c.x1 && cam.y > c.y0 && cam.y < c.y1) { noiseHit(.2, 'bandpass', 2300, .7, .09, .04); noiseHit(.12, 'lowpass', 240, 1, .16); return; }
  noiseHit(.07, 'bandpass', 1300 + Math.random() * 400, 1.3, .17); noiseHit(.1, 'lowpass', 190, 1, .22);
  if (w.under || o) setTimeout(() => noiseHit(.3, 'bandpass', 1000, 1, .05), 130);                                          // 地下と室内は響く
}

// ---------- 毎フレーム ----------
function updateLevel11(dt) {
  if (!l11) return;
  const w = level11;
  l11Stream(w);
  // 紫に光る壁（Level 3999 へ）は、明るさが波打って、落ち着かない
  if (w.violets && !w.under) for (const v of w.violets) { const d = Math.hypot(v.x - cam.x, v.y - cam.y); if (d > 60) continue; const t = performance.now() / 1000; v.q.forEach((q, i) => { const k = .84 + .1 * Math.sin(t * 2.3) + .07 * Math.sin(t * 7.1); for (let j = 0; j < 12; j++) q.L[j] = v.L[i][j] * k; }); if (d < 11 && !w.inB) l11Say('violet', 'ビルの隙間が、紫に光っている。……壁の形が、少しずつ揺れている。', 5); }
  const was = w.inB; w.inB = w.under ? null : l11RoomAt(w, cam.x, cam.y);
  if (w.inB !== was && w.inB) l11Enter(w.inB);
  // ---- 目の高さ：階段に合わせる ----
  w.fz = l11Floor(w, cam.x, cam.y); l11.h += (w.fz - l11.h) * (1 - Math.exp(-dt * 11)); if (state === 'game') cam.h = w.eye + l11.h;
  // ---- 霞：部屋の奥は暗がりに沈む ----
  const deep = w.inB && w.inB.deep, fg = w.under ? [40, 42, 42] : deep ? w.inB.fog : [214, 222, 214]; for (let i = 0; i < 3; i++) w.fog[i] += (fg[i] - w.fog[i]) * (1 - Math.exp(-dt * 7));
  w.fogK += ((w.under ? .02 : deep ? .085 : .0085) - w.fogK) * (1 - Math.exp(-dt * 7));
  // ---- 信号 ----
  w.windT += dt; l11.sigT -= dt; if (l11.sigT < 0) { l11.sigT = 14; w.sigP ^= 1; }
  l11.beep -= dt; if (l11.beep < 0) { l11.beep = 1.25; const S = L11.S, dx = cam.x - Math.round(cam.x / S) * S, dy = cam.y - Math.round(cam.y / S) * S, d = Math.hypot(dx, dy); if (d < 9 && !w.under && !w.inB && l11.sigT > 3 && state === 'game') { const v = .022 * (1 - d / 9); blip(w.sigP ? 1180 : 1560, .11, 'sine', v); setTimeout(() => blip(w.sigP ? 940 : 1900, .13, 'sine', v), 170); } }   // 音響式信号機
  if (l11Snd) { const t = actx.currentTime, g = (n, v) => n.g.gain.setTargetAtTime(v, t, .4), o = !w.under && !w.inB; g(l11Snd.city, o ? .2 : .06); g(l11Snd.air, o ? .012 + .006 * Math.sin(w.windT * .4) : .004); g(l11Snd.vent, w.under ? .05 : w.inB ? .025 : 0); }
  l11Goods();
  if (state !== 'game') return;
  const moved = Math.hypot(cam.x - l11.px, cam.y - l11.py); l11.walk += moved; l11.px = cam.x; l11.py = cam.y;
  if (l11.walk > 26) l11Say('empty', '信号は動いていて、店の明かりも点いている。……人だけが、どこにもいない。', 5.5);
  if (l11.walk > 120) l11Say('far', 'どこまで歩いても、街が続いている。通りの先に、果ては見えない。', 5);
  if (!w.under && l11Outer(w)) l11Say('outer', '見覚えのない街並みだ。……ここは「外側の街」と呼ばれている。壁には、触れないほうがいい。', 6);
  if (w.fz > 1.2 && l11Say('top', '登りきった。……行き先は、壁だ。', 4)) return;
  // 郊外：着いた場所から遠くまで歩くと、二月駅（Level 20η）に行き着くことがある
  if (!w.under && !w.inB) {
    l11.sub = (l11.sub || 0) + moved; const far = Math.hypot(cam.x - w.spawn.x, cam.y - w.spawn.y);
    if (far > 95) l11Say('suburb', 'ビルが、少しずつ低くなってきた。……街の外れが、近いのかもしれない。', 5);
    if (far > 135 && l11.sub > 30) { l11.sub = 0; if (Math.random() < .4) return l11Go('街並みが途切れた。日が、急に傾いていく。……線路の音が聞こえる。', () => enterLevel20n('l11'), '#000', 2.2); }
  }
  if (l11Ways(dt, moved)) return;
  setPrompt(useLabel());
}
const L11_ENTER = {
  store: '自動ドアが開いた。棚には食べ物も道具も、きれいに並んでいる。……店員はいない。', l0: '黄色い壁紙。湿ったカーペットの匂い。……外から見た大きさより、ずっと奥がある。', l1: 'コンクリートの壁に、足音が響く。奥は、霧でかすんでいる。……こんなに広いはずがない。',
  l2: 'むっとする熱気。パイプの這う壁が、ビルの大きさを無視して続いている。', l3: 'レンガの壁の奥から、機械の唸りが聞こえる。……このビルは、どこまで続いているのだろう。', l4: 'がらんとしたオフィスだ。白い光が、どこまでも続いている。', l5: '赤い絨毯と、ジャズ。ホテルのロビーは、外観よりもずっと広い。',
  buffet: '湯気の立つ料理が、並んでいる。……客も店員もいない。奥の扉の向こうだけが、にぎやかだ。',
  snack: '薄暗い、小さなスナック。カウンターの奥に、裏口がある。', fox: 'ビルの中は、壁も床も真っ青だった。……ひどく静かで、眠くなってくる。', lib: '図書館だ。隅に、扉の無い小さな個室ブースがある。', sand: '……砂だ。床が、一面の砂に埋もれている。壁は、ずっと遠くにある。', apart: 'マンションの玄関だ。郵便受けに、名前はひとつも無い。', void: '家具の無い、真っ白な部屋。奥で、白い両開きの扉が開いている。……向こう側が、見えない。',
  bow: '弓具の店だ。台の上に、弓が二つ。……店の奥で、見たことのない機械が、低く唸っている。',
};
function l11Enter(o) { if (o.type === 'store') { blip(1320, .16, 'sine', .035); setTimeout(() => blip(1050, .3, 'sine', .035), 190); } if (L11_ENTER[o.type]) l11Say('in-' + o.type, L11_ENTER[o.type], 5.5); }

// ---------- 出口 ----------
function l11Go(text, fn, col = '#000', sec = 1.6) {
  state = 'transition'; setPrompt(''); toast(text, sec + 1.6); fadeTo(1, sec, col);
  setTimeout(() => { if (scene === 'level11') { animFn = null; moveMul = 1; fxFilter = ''; fn(); } }, sec * 1000 + 500);
}
const L11_TO = {
  0: () => { enterLevel0(true); placePlayer(level0.spawn); lightLevel = 1; state = 'transition'; fadeTo(0, 2.2); setTimeout(() => { if (state === 'transition') state = 'game'; }, 900); toast('振り返ると、出口は無かった。……黄色い部屋が、どこまでも続いている。', 5.5); },
  1: () => enterLevel1('city'), 2: () => enterLevel2('door'), 3: () => enterLevel3('door'), 4: () => enterLevel4('door'), 5: () => enterLevel5('door'),
};
function l11Ways(dt, moved) {
  const w = level11, o = w.inB, F = keys.KeyW || keys.ArrowUp || touchMove.y > .5;
  if (w.under) {
    if (cam.y - w.ug.y > 4.75) { l11Ride(); return true; }
    if (cam.x - w.ug.x > 40.6) l11Say('plat', 'ホームには、電車が扉を開けて待っている。行き先は「' + (l11.side ? '内側の街' : '外側の街') + '」。……運転士の姿は無い。', 6);
    return false;
  }
  if (o) {
    const q = l9Loc(o, cam.x, cam.y), d = q[1] - o.F;
    if (o.type === 'metro' && d > 1.7) { l11Down(); return true; }
    if (o.type === 'apart' && d > 2.4) { l11Go('エレベーターホールの角を曲がった。……外の光が、もう届かない。', () => enterLevel13('apart'), '#000', 1.2); return true; }
    if (o.type === 'void') {
      if (d > 3 && l11Say('voiddoor', '扉の向こうから、冷たい風が吹いてくる。床が、見当たらない。', 4.5)) noiseHit(1.2, 'lowpass', 300, 1, .25, .4);
      if (d > o.dp - .34 && Math.abs(q[0]) < .42) { noiseHit(1, 'bandpass', 500, .7, .3, .2); l11Go('敷居をまたいだ足の下に、何も無かった。', () => enterVoid('door'), '#000', .7); return true; }
    }
    if (o.P.lv !== undefined) {
      if (d > 7) l11Say('deep' + o.P.lv, '進むほど、街の音が遠くなる。……この先は、もうビルの中ではないのかもしれない。', 5);
      if (d > 14) { l11Go('……振り返っても、入口の光が見えない。', L11_TO[o.P.lv]); return true; }
    }
    l11.push = 0; return false;
  }
  // 日本風の民家の敷地
  const c = w.lays.get(l11Key(Math.floor(cam.x / L11.S), Math.floor(cam.y / L11.S)));
  if (c && c.yards) for (const y of c.yards) if (Math.abs(cam.x - y.x) < y.hw && cam.y - y.y > y.y0 + .5 && cam.y - y.y < 3.6) { l11NotYet('Level 478η', '門をくぐると、風鈴の音がした。同じ家、同じ庭。……けれど塀の外に、もう街は無い。', '……門を出ると、元の街だった。', { x: y.x, y: y.y + y.y0 - .8, a: -Math.PI / 2 }); return true; }
  // 壁に体を押し付け続けると、外れ落ちる
  if (F && moved < .002) {
    const x = cam.x + Math.cos(cam.a) * .4, y = cam.y + Math.sin(cam.a) * .4;
    if (c && c.boxes.some(b => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1)) {
      l11.push += dt;
      if (l11.push > 1.6) l11Say('push', '壁が、わずかに沈んだ気がする。……このまま押し続けたら、通り抜けてしまいそうだ。', 4.5);
      if (l11.push > 4.6) { l11.push = 0; l11.msg.push = false; if (l11Outer(w) || voidSlip()) l11Go('壁を抜けた先に、街は無かった。', () => enterVoid('city'), '#000', .9); else l11Go('体が、壁の中へ沈んだ。色が抜け落ち、街の音が消えていく。', () => enterLevel12('city'), '#fff', 1.6); return true; }
    } else l11.push = 0;
  } else if (moved > .002) l11.push = 0;
  return l11Song(dt);
}
const l11Front = o => { const d = o.hd + .8; return { x: o.x + o.n[0] * d, y: o.y + o.n[1] * d, a: Math.atan2(o.n[1], o.n[0]) }; };
function l11NotYet(name, text, back, to, col = '#fff') {
  state = 'transition'; setPrompt(''); fadeTo(1, 1.4, col);
  setTimeout(() => {
    if (scene !== 'level11') return;
    l20Gate(name, text, () => {
      if (scene !== 'level11') return;
      if (to) placePlayer(to); l11.px = cam.x; l11.py = cam.y; level11.inB = null; l11.h = 0;
      state = 'game'; fadeTo(0, 1.6, col); toast(back, 4.5);
    }, 'l11');
  }, 1500);
}
// お囃子：まれに、どこからか聞こえてくる
function l11Song(dt) {
  l11.song -= dt;
  if (l11.song > 0 || !l20Has('Level 1660')) return false;
  if (!l11.songT) { l11.songT = .01; l11.note = 0; l11.noteT = 0; toast('……どこかから、お囃子が聞こえる。笛と、太鼓の音。', 5); }
  l11.songT += dt; l11.noteT -= dt;
  if (l11.noteT < 0) { const v = Math.min(.05, .008 + l11.songT * .0022), n = l11.note++; l11.noteT = .23; if (n % 4 === 0 || n % 8 === 6) noiseHit(.22, 'lowpass', 130, 2, v * 9, .005); if (n % 8 === 3) blip(2300, .05, 'triangle', v * .6); const m = [880, 0, 988, 1175, 988, 880, 784, 0, 880, 988, 1175, 1319, 1175, 0, 988, 0][n % 16]; if (m) blip(m, .24, 'sine', v); }
  if (l11.songT > 11) l11Say('song', 'お囃子が、近づいてくる。……角の向こうに、提灯の明かりが揺れた。', 5);
  if (l11.songT > 19) { l11.songT = 0; l11.song = 1e9; l11NotYet('Level 1660', '角を曲がると、大きな山車がゆっくりと目の前を横切っていった。囃子の音が、体じゅうに響く。知らない町の、祭りの夜だ。', '……囃子は、もう聞こえない。いつもの昼の街だ。', null, '#000'); return true; }
  return false;
}

// ---------- 地下街と地下鉄 ----------
function l11Down() {
  const w = level11, o = w.inB;
  l11Go('階段を下りていく。ひんやりした、少し湿った空気。', () => {
    l11.last = o ? l11Front(o) : null; w.under = true; w.inB = null; l11Gather(w);
    placePlayer({ x: w.ug.x + 1.4, y: w.ug.y, a: 0 }); l11.px = cam.x; l11.py = cam.y; l11.h = 0;
    fadeTo(0, 1.6); state = 'game'; toast('地下街だ。シャッターの下りた店の間に、いくつかだけ明かりが点いている。奥に、改札が見える。', 5.5);
  }, '#000', 1.1);
}
function l11Up() {
  const w = level11;
  l11Go('階段を上る。光が、近づいてくる。', () => {
    w.under = false; placePlayer(l11.last || l11SpotAt(w, 'metro', l11.side)); w.ccx = null; l11Stream(w, 121, 6); l11Gather(w);
    l11.px = cam.x; l11.py = cam.y; l11.h = 0; fadeTo(0, 2, '#fff'); state = 'game';
    toast(l11.side ? '地上に出た。……似ているのに、さっきとはちがう街だ。' : '地上に出た。明るさは、少しも変わっていない。', 5);
  }, '#fff', 1.2);
}
function l11Ride() {
  const w = level11; state = 'transition'; setPrompt('');
  blip(1250, .2, 'sine', .05); setTimeout(() => blip(1000, .35, 'sine', .05), 240);
  setTimeout(() => { noiseHit(.8, 'bandpass', 500, 2, .22, .1); toast('扉が閉まり、電車が動き出した。……車内には、ほかに誰もいない。', 4.5); }, 900);
  let t = 0, k = 0; const a0 = cam.a; animFn = dt => { t += dt; cam.a = a0 + Math.sin(t * 2.1) * .012; if ((k -= dt) < 0 && t > 1.4) { k = .62; noiseHit(.12, 'lowpass', 170, 1, .35); setTimeout(() => noiseHit(.1, 'lowpass', 150, 1, .3), 140); } };
  setTimeout(() => fadeTo(1, 1.8), 3600);
  setTimeout(() => {
    if (scene !== 'level11') return;
    animFn = null; l11.side ^= 1; l11.last = null; placePlayer({ x: w.ug.x + 48, y: w.ug.y + 3.2, a: -Math.PI / 2 }); l11.px = cam.x; l11.py = cam.y; l11.msg.plat = true; l11.msg.outer = false;
    noiseHit(.8, 'bandpass', 420, 2, .2, .12); fadeTo(0, 1.8); state = 'game';
    toast(l11.side ? '駅に着いた。さっきと同じ造りのホームだ。……ここは「外側の街」。地上へは、通路の奥の階段から出られる。' : '「内側の街」の駅に戻ってきた。', 6);
  }, 7400);
}

// ---------- 店の物：見ていないうちに、補充される ----------
function l11Goods() {
  const o = level11.inB; if (!o || !o.goods.length) return;
  for (const g of o.goods) if (g.keep) continue; else if (g.taken) { const dx = g.s.x - cam.x, dy = g.s.y - cam.y, d = Math.hypot(dx, dy); if ((dx * Math.cos(cam.a) + dy * Math.sin(cam.a)) / d < .3 && performance.now() - g.at > 1500) { g.taken = false; g.back = true; } }
    else if (g.back) { const dx = g.s.x - cam.x, dy = g.s.y - cam.y; if ((dx * Math.cos(cam.a) + dy * Math.sin(cam.a)) / Math.hypot(dx, dy) > .8) { g.back = false; if (state === 'game') l11Say('refill', '……さっき取ったはずの物が、棚に戻っている。目を離したのは、ほんの一瞬だ。', 5.5); } }
}
SPRITE_LABEL.l11goods = s => s.g.taken ? '' : { water: '[E] アーモンドウォーターを鞄に入れる', food: '[E] 食べ物を鞄に入れる', cell: '[E] 電池をもらう', tool: '[E] 工具を見る' }[s.g.k];
SPRITE_USE.l11goods = s => {
  const g = s.g; if (g.taken) return; rustle();
  if (g.k === 'tool') { l11.tool = true; return toast('ドライバー、レンチ、ジャッキ。これだけあれば、外の車を直して動かせるかもしれない。……ひとそろい、借りていくことにした。', 5.5); }
  g.taken = true; g.at = performance.now();
  if (g.k === 'cell') { addBattery(.6); toast('棚の電池を、ライトに入れた。お金を払う相手はいない。', 4); return; }
  if (g.k === 'water') l110s.bagW++; else l110s.bagF++;
  l110Save(); toast(`${g.k === 'water' ? 'アーモンドウォーター' : '食べ物'}を鞄に入れた。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 4);
};

// ---------- 調べられる物 ----------
const l11Look = (id, label, text, snd) => { SPRITE_LABEL[id] = label; SPRITE_USE[id] = s => { (snd || rustle)(); toast(typeof text === 'function' ? text(s) : text, 5.5); }; };
SPRITE_LABEL.l11map = '[E] 街の案内図を見る';
SPRITE_USE.l11map = () => {
  // いちばん近い交差点から見て、何ブロック目にあるか
  const w = level11, { S, C0, OUT } = L11, at = w.under ? l11SpotAt(w, 'metro', l11.side) : cam, ix = Math.round(at.x / S), iy = Math.round(at.y / S), base = at.x / S > C0 + OUT / 2 ? C0 + OUT : C0, best = new Map();
  for (const [k, v] of w.ring) { if (!L11_SP[v] || (v === 'void' && base === C0)) continue; const [i, j] = k.split(',').map(Number), dx = base + i - ix, dy = C0 + j - iy, X = dx < 0 ? dx : dx + 1, Y = dy < 0 ? dy : dy + 1, d = Math.abs(X) + Math.abs(Y); if (!best.has(v) || best.get(v).d > d) best.set(v, { d, t: `${X > 0 ? '南' : '北'}へ ${Math.abs(X)}・${Y > 0 ? '西' : '東'}へ ${Math.abs(Y)}` }); }
  const rows = [...best].sort((a, b) => a[1].d - b[1].d).map(([v, o]) => `<span style="display:inline-block;width:46%;text-align:left;white-space:nowrap">${L11_SP[v].name}：${o.t}</span>`).join('');
  unlockMouse(); setPrompt('');
  showMsg(`<div>街の案内図</div><div class="jp" style="font-size:.72em;line-height:1.75">${rows}<br>数字は、いちばん近い交差点から何ブロック目か。光の差してくるほうが「南」。</div><div class="k">PRESS ENTER</div>`, () => { if (scene === 'level11') state = 'game'; });
};
l11Look('l11tom', s => ({ stairs: '[E] 階段を見る', door2: '[E] 2 階の扉を見る', bricked: '[E] 塞がれた窓を見る', pure: '[E] 階段を見る', gate: '[E] 門を見る' }[s.k]), s => L11_LOOK[s.k] + (l11Say('tom', '') ? '\nこの街には、こういう物がやけに多い。' : ''));
l11Look('l11hole', '[E] 穴に物を落としてみる', () => l11Say('hole', '') ? '直径 1 メートルほどの、真っ暗な穴。空き缶を落としてみた。……いつまで待っても、音がしない。\nまわりの袋を見ると、ゴミ捨て場に使われているらしい。' : pick(['小石を落とした。……何も聞こえない。', 'ライトを向けても、底は見えない。', '空き缶を落とした。光の届かない所まで、まっすぐ消えていった。']), () => noiseHit(.12, 'bandpass', 2400, 5, .12));
l11Look('l11car', '[E] 車を調べる', s => s.id < .4 ? 'ドアは開いている。鍵も差したままだが、エンジンは掛からない。……直せば、使えるかもしれない。' : s.id < .7 ? '座席に、うっすらと埃。ついさっきまで、誰かが乗っていたような停め方だ。' : 'ナンバープレートの数字は、どの桁も 1 だった。', () => noiseHit(.3, 'bandpass', 700, 3, .2, .02));
// 工具があれば、鍵の差さった車を直して、郊外まで走れる（→ Level 20η）
{ const look = SPRITE_USE.l11car, ok = s => l11.tool && s.id < .4; SPRITE_LABEL.l11car = s => ok(s) ? '[E] 車を直して、郊外へ走る' : '[E] 車を調べる';
  SPRITE_USE.l11car = s => { if (!ok(s)) return look(s); noiseHit(2.6, 'lowpass', 120, 2, .4, .4); l11Go('エンジンが掛かった。……信号をいくつも過ぎ、ビルが見えなくなるころ、あたりは夜になっていた。', () => enterLevel20n('l11'), '#000', 3); }; }
l11Look('l11bench', '[E] ベンチに座って休む', () => pick(['暖かい日差しの中で、少し休んだ。……影の向きは、いつまでたっても変わらない。', '少し座った。風は無い。どこまでも、気持ちのいい昼だ。']));
SPRITE_LABEL.l11vend = '[E] 自動販売機のボタンを押す';
SPRITE_USE.l11vend = () => { blip(1500, .05, 'square', .04); setTimeout(() => noiseHit(.25, 'lowpass', 320, 1, .5), 350); l110s.bagW++; l110Save(); toast(`お金を入れなくても、アーモンドウォーターが落ちてきた。鞄に入れた。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 4.5); };
l11Look('l11shop', '[E] 店をのぞく', s => ['', '光南飯店。厨房から、湯気が上がっている。……鍋の前には、誰もいない。', '', '', '冷えた飲み物が並んでいる。どれも、日付の所だけが空白だ。', '', '小さな店の棚に、品物がぎっしり並んでいる。値札はすべて「0」だ。'][s.k]);
l11Look('l11book', '[E] 本棚を見る', '知らない国の地図帳、読めない文字の辞書、この街の電話帳。電話帳の名前の欄は、すべて空白だった。', () => noiseHit(.2, 'bandpass', 2600, 2, .08));
SPRITE_LABEL.l11city = '[E] にぎやかな声のするほうへ進む（拡張都市 η）';
SPRITE_USE.l11city = () => l11Go('奥のほうから、人の声が聞こえてくる。……大勢だ。', () => { moveMul = 1; enterExpcity('l11'); }, '#000', 1.2);
SPRITE_LABEL.l11up = '[E] 地上へ上がる'; SPRITE_USE.l11up = () => l11Up();
SPRITE_LABEL.l11buffet = '[E] 奥の扉を開ける';
SPRITE_USE.l11buffet = () => { noiseHit(.12, 'bandpass', 1500, 4, .15, .005); l11Go('扉の向こうから、大勢の話し声と、皿の音があふれてきた。', () => enterLevel61n('l11'), '#fff'); };
SPRITE_LABEL.l11back = '[E] 裏口を開ける';
SPRITE_USE.l11back = () => { noiseHit(.12, 'bandpass', 1800, 4, .15, .005); l11Go('裏口の向こうから、古い音楽が聞こえてくる。', () => enterLevel61('back')); };
SPRITE_LABEL.l11neon = '[E] 輝くマンホールを開けて、下りる';
SPRITE_USE.l11neon = () => { noiseHit(.9, 'bandpass', 380, 5, .3, .1); setTimeout(() => thump(0), 700); l11Go('蓋は、思ったより軽かった。……はしごの下から、桃色の光が上がってくる。', () => enterLevel206('l11'), '#ff9ae4', 2); };
SPRITE_LABEL.l11violet = '[E] 紫に光る壁に、体を預ける';
SPRITE_USE.l11violet = () => { noiseHit(1.4, 'bandpass', 300, 2, .3, .3); [220, 330, 494].forEach((f, i) => setTimeout(() => blip(f, .7, 'sine', .04), i * 160)); Math.random() < .25 && l20Has('Level 399') ? l11Go('壁が、大きく波打った。……向こうに、ネオンの帯が流れている。', () => l20Go('Level 399', 'l11')) : l11Go('壁が、水のように波打った。……紫の光の中へ、体が外れ落ちていく。', () => enterLevel3999('l11'), '#5a18b0', 1.6); };
SPRITE_LABEL.l11bang = '[E] 「!」と書かれた扉を開ける';
SPRITE_USE.l11bang = () => { noiseHit(.3, 'bandpass', 620, 4, .3, .01); l11Go('取っ手は、生温かい。……開けたとたん、赤い光と警報が、路地にあふれた。', () => enterLevelrun('l11'), '#a00808', 1.2); };
SPRITE_LABEL.l11fox = '[E] 床に寝転んで、眠る';
SPRITE_USE.l11fox = () => { rustle(); let t = 0; const h = cam.h; animFn = dt => { t += dt; cam.h = Math.max(.12, h - t * .35); cam.pitch = Math.min(PH * .3, t * 40); }; l11Go('青い床に横になって、目を閉じた。……遠くで、子どもの笑う声がする。', () => enterLevel1005('sleep'), '#0a1440', 2.4); };
// 弓具店：弓を 2 つ持って転送装置に入ると、Level Fantasy へ
SPRITE_LABEL.l11bow = s => s.g.taken ? '' : '[E] 弓を持っていく';
SPRITE_USE.l11bow = s => { if (s.g.taken) return; s.g.taken = true; rustle(); l11.bows = Math.min(2, (l11.bows || 0) + 1); toast(l11.bows < 2 ? '弓をひとつ、肩に掛けた。……思ったより軽い。' : '弓は、これで二つ。両手がふさがった。', 4); };
SPRITE_LABEL.l11gate = () => (l11.bows || 0) >= 2 ? '[E] 弓を持って、転送装置に入る' : '[E] 転送装置を調べる';
SPRITE_USE.l11gate = () => {
  if ((l11.bows || 0) < 2) return toast(l11.bows ? '左のくぼみに弓を当てると、片側だけ明かりが灯った。……もうひとつ、足りない。' : '柱の両側に、弓の形のくぼみがある。左に、ひとつ。右に、ひとつ。……空のままでは、動かないらしい。', 5.5);
  [330, 440, 587, 784, 1047].forEach((f, i) => setTimeout(() => scene === 'level11' && blip(f, .7, 'sine', .04), i * 220)); noiseHit(2.4, 'bandpass', 420, 4, .3, 1.2); setTimeout(() => scene === 'level11' && doGlitch(.8), 1200); l11Go('弓を両側のくぼみに掛けた。床の輪が光り、体の輪郭が、ほどけていく。', () => enterFantasy('l11'), '#e8fbff', 2.4);
};
SPRITE_LABEL.l11booth = '[E] 個室ブースに入る';
SPRITE_USE.l11booth = () => l11Go('狭い個室に体を滑り込ませ、机の上の本を開いた。', () => { cam.a += Math.PI; enterLevel111('book'); });
SPRITE_LABEL.l11sand = '[E] 砂の上で眠る';
SPRITE_USE.l11sand = () => { rustle(); l11NotYet('Level 48', '温かい砂に体を埋めて、目を閉じた。眠りの底で、乾いた風の音がする。まぶたの裏が、ひどく明るい。', '……目が覚めた。砂の部屋に、入口からの光が細く伸びている。', null, '#e8c890'); };
SPRITE_LABEL.l11bush = '[E] 低木の間を潜り抜ける';
SPRITE_USE.l11bush = s => {
  rustle(); noiseHit(.9, 'bandpass', 2200, .7, .16, .15);
  const y = cam.y < s.y ? s.y + .8 : s.y - .8, to = { x: s.x, y, a: cam.y < s.y ? Math.PI / 2 : -Math.PI / 2 };
  if (l20Has('Level 63') && Math.random() < .35) return l11NotYet('Level 63', '枝をかき分けて進む。低木は、いつまでも途切れない。葉の匂いが濃くなり、振り返っても、もう街は見えない。', '……枝の間から這い出すと、元の公園だった。', to, '#1c2a14');
  state = 'transition'; setPrompt(''); fadeTo(1, .5);
  setTimeout(() => { if (scene !== 'level11') return; if (!blockedAt(to.x, to.y)) placePlayer(to); l11.px = cam.x; l11.py = cam.y; state = 'game'; fadeTo(0, .7); toast('枝を抜けると、反対側に出た。……ほんの一瞬、ちがう匂いがした。', 4); }, 700);
};
SPRITE_LABEL.l11kyoto = '[E] 屋敷の戸を開ける';
SPRITE_USE.l11kyoto = () => { noiseHit(.5, 'bandpass', 900, 2, .16, .08); l11NotYet('Level 178', '格子戸を引くと、磨かれた廊下が、奥へ奥へと続いていた。水の音がする。戸を閉めると、街の音が消えた。', '……戸の外に出ると、元の街だった。', { x: cam.x, y: cam.y - .3, a: -Math.PI / 2 }, '#000'); };
SPRITE_LABEL.l11yuen = '[E] 遊園地の門をくぐる';
SPRITE_USE.l11yuen = () => { noiseHit(.5, 'bandpass', 700, 5, .16, .06); l11Go('門の向こうから、オルゴールの音がする。……この門を、知っている。', () => enterLevel22n('city'), '#cfe6ea', 1.8); };
