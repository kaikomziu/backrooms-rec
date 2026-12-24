// ---------- Level ZH 336（闲暇之路・暇道） ----------
// ・いつも真夜中の、ふつうの町。5 つの広い公園がある。建物はみな閉まっていて、動いているのは自動販売機だけ（ごくまれに、昼のことがある）
// ・東のきれいな道 → 農地（道が細くなって消え、果ての無い畑になる） ／ 北の登山口 → カッツ・ヒマラヤ山脈の 3 号山
// ・暗い所に、ライトも点けずに長くいると、人の形をした影が近づいてくる。明るい所へ出るか、ライトを点けると消える（襲われても死なず、公園へ戻される）
// ・入口：Level ZH 338 の「11111」の扉・白い駅の果て ／ 以前の Level 14 の「336」と書かれた包帯 ／ ZH 337・ZH 336.1（未作成）
// ・出口：山頂で後日星へ向かう → The Void ／ 床星に吸い込まれる → ZH 337（作ると現れる） ／ 山の岩肌に外れ落ちる → Level 0
//        町を出ようとする → ZH 336.1 か Level 68（作ると現れる） ／ 「258258」の扉 → ZH 338 か Level 13 ／ 閉まった売店 → ZH 338
let level336 = null, l336 = null;
const Z6_ZONE = ['town', 'farm', 'mount', 'farmback', 'mountback'];

function enterLevel336(how) {
  const seed = levelSeed(), keep = l336 && scene === 'level336' && Z6_ZONE.includes(how) ? l336 : null;
  const L = l336 = keep || { msg: {}, t: 0, seed, drinks: 0, took: {}, dark: 0, belly: 0, sips: 0 }; if (MP.active) L.seed = seed;
  const zone = how === 'farm' ? 'farm' : how === 'mount' ? 'mount' : 'town', w = zone === 'farm' ? buildZh336Farm(L.seed) : zone === 'mount' ? buildZh336Mount(L.seed) : buildZh336(L.seed);
  w.seed = seed; level336 = w; world = w; scene = 'level336'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1;
  Object.assign(L, { zone, busy: false, sit: null, dark: 0, walk: 0, amb: 3, evT: 20 });
  if (zone === 'town') w.items.forEach((s, i) => { if (L.took[i]) z6Hide(s); });
  setLevelName('LEVEL ZH 336'); saveProgress('level336');
  placePlayer(w.at[{ farmback: 'farm', mountback: 'mount', town: 'town', farm: 'farm', mount: 'mount' }[how]] || w.spawn); L.px = L.sx = cam.x; L.py = L.sy = cam.y; cam.h = w.eye + z6Ground();
  z6Sort(); if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .5);
  state = 'transition'; doGlitch(.25); fadeTo(0, 2.2);
  setTimeout(() => { if (scene === 'level336' && l336 === L && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  const msg = { rewind: '……テープはここから続いている。真夜中の、公園の道だ。', farm: 'きれいなコンクリートの道が、暗い農地のほうへ、まっすぐ続いている。', mount: '岩だらけの坂道が、星空へ向かって続いている。……体が、少し軽い。', farmback: '町の明かりが見えてきた。', mountback: '山を下りて、町へ戻ってきた。', zh338: '扉の向こうは、夜の公園だった。……冷房の音が、ふっと消える。', town: '町の大通りに出た。どの建物にも、明かりは無い。' }[how] || '夜の公園の、石畳の道に立っていた。落ち葉の匂いがする。……人の気配は、無い。';
  setTimeout(() => { if (scene === 'level336' && l336 === L && L.zone === zone) toast(w.day ? '……空が、明るい。この町に朝が来ることは、ほとんど無いはずだ。' : msg, 5.5); }, 1700);
}
const z6Say = (id, s, sec = 5) => { if (l336.msg[id]) return; l336.msg[id] = true; toast(s, sec); };
const z6Ground = () => l336.zone === 'mount' ? vlH(level336.vale, cam.x, cam.y) : 0;
const z6Hide = s => { s.use = null; s.hidden = true; for (const b of s.bs) b.hidden = true; };
function z6Sort() {
  const w = level336, x = cam.x, y = cam.y, D = b => Math.hypot(Math.max(b.x0 - x, x - b.x1, 0), Math.max(b.y0 - y, y - b.y1, 0)), all = w.base ? w.base.concat(...w.big.map(o => o.bs)) : w.boxes;
  w.boxes = all.map(b => [D(b), b]).sort((a, b) => a[0] - b[0]).map(q => q[1]); l336.sx = x; l336.sy = y;
}
function z6Step() {
  const L = l336, w = level336, k = L.zone === 'mount' ? 'rock' : [4, 0, 5].includes(w.floorVar[(cam.y | 0) * w.MW + (cam.x | 0)]) && !(L.zone === 'farm' && Math.abs(cam.y - Z6.FC) < 1.3 * (1 - (cam.x - 14) / 64)) ? 'leaf' : 'hard';
  if (k === 'leaf') { noiseHit(.16, 'highpass', 2600 + Math.random() * 1500, .8, .07, .01); noiseHit(.12, 'lowpass', 240, 1, .24); } else if (k === 'rock') { noiseHit(.1, 'bandpass', 1500 + Math.random() * 700, 1.4, .14); noiseHit(.12, 'lowpass', 200, 1, .24); } else { noiseHit(.07, 'bandpass', 1300 + Math.random() * 300, 1.4, .13); noiseHit(.1, 'lowpass', 200, 1, .22); if (Math.random() < .3) noiseHit(.12, 'highpass', 3000, .8, .04, .02); }
}

// ================= 立てる場所 =================
function z6Block(x, y) {
  if (l336.zone === 'farm') return cam.x < 100 && Math.abs(y - Z6.FC) > 17 && Math.abs(y - Z6.FC) > Math.abs(cam.y - Z6.FC);
  if (l336.zone !== 'mount') return false;
  if (Math.hypot(x - Z6_TOP[0], y - Z6_TOP[1]) < 4.2) return false; const a = Math.abs(x - z6Px(y)); return y > 113 || (a > .95 && a > Math.abs(cam.x - z6Px(cam.y)) - .001);
}

// ================= 毎フレーム =================
function updateLevel336(dt) {
  const L = l336, w = level336; if (!L || !w) return; L.t += dt; lightLevel = 1; w.blockFn = z6Block; if (state !== 'game') return;
  if (L.sit && Math.hypot(cam.x - L.sit.x, cam.y - L.sit.y) > .05) L.sit = null;
  const moved = Math.hypot(cam.x - L.px, cam.y - L.py); L.walk += moved; L.px = cam.x; L.py = cam.y; if (Math.hypot(cam.x - L.sx, cam.y - L.sy) > 2.5) z6Sort();
  cam.h += (w.eye + z6Ground() - (L.sit ? .13 : 0) - cam.h) * (1 - Math.exp(-dt * 9)); L.belly = Math.max(0, L.belly - dt); moveMul = L.belly > 0 ? .62 : 1; if (L.belly > 0) cam.a += swayK() * (Math.sin(L.t * 1.4) * dt * .05);
  // 夜風。山では、強く吹く
  if ((L.amb -= dt) < 0) { L.amb = 3.5 + Math.random() * 3; noiseHit(4.4, 'lowpass', L.zone === 'mount' ? 520 : 340, .6, L.zone === 'mount' ? .12 : .05, 1.6); if (L.zone === 'town' && Math.random() < .5) noiseHit(2.4, 'highpass', 3200, .5, .018, .9); }
  if (L.zone === 'town') z6Town(dt, moved); else if (L.zone === 'farm') z6Farm(moved); else z6Mount();
  if (scene === 'level336' && l336 === L && !L.busy) setPrompt(useLabel());
}
function z6Town(dt, moved) {
  const L = l336, w = level336, x = cam.x, y = cam.y, lit = z6L(w, x, y), T = Z6T;
  if (L.walk > 9) z6Say('quiet', '街灯の下だけが、切り取ったように明るい。……落ち葉を踏む音が、やけに大きい。'); if (L.walk > 34) z6Say('way', '道なりに歩けば、町に出られそうだ。東は農地、北には、星を隠すほど高い山が見える。', 6);
  if (fvAt(w, x, y) === 2) z6Say('town', '道路は、黒い汚れに覆われている。店も家も、全部閉まっているのに、自動販売機だけが光っている。', 5.5); if (x > 92 && fvAt(w, x, y) === 3) z6Say('clean', 'ここから先の道だけ、汚れがひとつも無い。'); if (Math.abs(x - 67) < 8 && y < 26 && y > 18) z6Say('hosp', '病院だ。窓は全部暗い。……中で、何かの機械が動いている音がする。');
  // 理屈に合わないこと：街灯がいっせいに消える・無人のブランコが鳴る・遠くの時計が鳴る
  if ((L.evT -= dt) < 0) { L.evT = 28 + Math.random() * 40; const q = Math.random(); if (q < .35) { doGlitch(.3); L.out = 2.6; noiseHit(.3, 'bandpass', 1800, 6, .1); } else if (q < .65) { for (let k = 0; k < 4; k++) setTimeout(() => { if (scene === 'level336') blip(k & 1 ? 1180 : 1040, .34, 'sine', .012); }, k * 900); z6Say('swing', '……どこかで、ブランコが揺れている。風は、ほとんど無い。'); } else { for (let k = 0; k < 3; k++) setTimeout(() => { if (scene === 'level336') blip(392, 1.6, 'sine', .02); }, k * 1500); } }
  if (L.out > 0) { L.out -= dt; lightLevel = Math.random() < .2 ? .6 : .32; }
  // ---- 暗い所にいるもの ----
  const s = w.shade, safe = w.day || lit > .3 || vlight.on && vlight.battery > 0 || cheat.god || L.sit; L.dark = safe ? Math.max(0, L.dark - dt * 6) : L.dark + dt;
  if (L.dark > 14) z6Say('dark', '……暗がりに、誰かがいる気がする。明るい所へ出るか、ライトを点けたほうがいい。', 5.5);
  if (L.dark > 22 && s.hidden) { const a = cam.a + (Math.random() - .5) * 1.1; s.x = x + Math.cos(a) * 7.5; s.y = y + Math.sin(a) * 7.5; s.hidden = false; noiseHit(1.6, 'lowpass', 160, 1, .3, .4); }
  if (!s.hidden) {
    const dx = x - s.x, dy = y - s.y, d = Math.hypot(dx, dy); if (safe || d > 13) { s.hidden = true; if (safe) { L.dark = 0; staticBurst(.2, .08); z6Say('gone', '明るくなった途端、影は、最初からいなかったように消えた。', 4.5); } return; }
    s.x += dx / d * dt * .42; s.y += dy / d * dt * .42; if ((L.beat = (L.beat || 0) - dt) < 0) { L.beat = Math.max(.4, d * .2); heartbeat(.3); }
    if (d < .7) { L.busy = true; s.hidden = true; state = 'transition'; setPrompt(''); staticBurst(.8, .25); doGlitch(1); fadeTo(1, .4); setTimeout(() => { if (scene !== 'level336' || l336 !== L) return; L.busy = false; L.dark = 0; placePlayer(w.at.park); z6Sort(); state = 'game'; fadeTo(0, 2.6); toast('……気がつくと、最初の公園の道に倒れていた。上着のポケットが、裏返っている。', 5.5); if (l110s.bagW > 0) { l110s.bagW--; l110Save(); } }, 1900); }
  }
}
const fvAt = (w, x, y) => w.floorVar[(y | 0) * w.MW + (x | 0)];
function z6Farm(moved) {
  const L = l336, w = level336, { FC, PER } = Z6; if (cam.x > 16) z6Say('nar', '道の幅が、さっきより狭い。両側から、畑が迫ってくる。'); if (cam.x > 46) z6Say('nar2', '道は、もう肩幅ほどしかない。……作物の葉が、腕に触れる。'); if (cam.x > 82) z6Say('end', '道が、無くなった。どちらを見ても、同じ畑が続いている。', 5.5);
  if (L.walk > 170) z6Say('far', '戻ろうと思えば、西へ歩けばいい。……西が、どちらだったかを覚えていれば。', 6);
  const shift = (dx, dy) => { cam.x += dx; cam.y += dy; L.px += dx; L.py += dy; for (const o of w.big) { o.x += dx; o.y += dy; for (const b of o.bs) { b.x0 += dx; b.x1 += dx; b.y0 += dy; b.y1 += dy; } } z6Sort(); };
  if (cam.x > 136) shift(-PER, 0); if (cam.x > 106 && Math.abs(cam.y - FC) > 10) shift(0, cam.y > FC ? -20 : 20);
  // 果ての無い畑の小屋は、見失うたびに、大きさが変わる
  if (cam.x > 100) {
    let ch = false; w.big = w.big.filter(o => { const far = Math.hypot(o.x - cam.x, o.y - cam.y) > 36 + o.s * 1.5; if (far) ch = true; return !far; });
    while (w.big.length < 2) { const s = pick([.16, .3, .55, 2.6, 4.5, 7.5]), a = cam.a + (w.big.length ? (Math.random() - .5) * 5 : (Math.random() - .5) * .8), r = 23 + s * 1.5, x = cam.x + Math.cos(a) * r, y = cam.y + Math.sin(a) * r; w.big.push({ x, y, s, bs: z6Shack(x, y, s) }); ch = true; } if (ch) z6Sort();
    for (const o of w.big) { const d = Math.hypot(o.x - cam.x, o.y - cam.y); if (o.s > 2 && d < 20) z6Say('giant', '小屋……だと思った。扉だけで、三階建ての家ほどもある。'); if (o.s < .6 && d < 5) z6Say('tiny', '足もとに、膝くらいの高さの小屋がある。扉も、窓も、ちゃんと付いている。'); }
  }
}
function z6Mount() {
  const y = cam.y; if (y < 100) z6Say('m1', '重力が、弱い。岩が、ありえない形のまま積み重なっている。', 5); if (y < 78) z6Say('m2', '振り返ると、町の明かりが、もう点にしか見えない。……そんなに歩いただろうか。', 5.5); if (y < 50) z6Say('m3', '雪だ。踏んでも、少しも溶けない。'); if (Math.hypot(cam.x - Z6_TOP[0], y - Z6_TOP[1]) < 4) z6Say('top', '山頂だ。足もとの本星と、黄色い後日星、半分だけ見える床星。……三つの星が、一度に見える。', 7);
}

// ================= 触れるもの =================
const z6Use = (id, label, use) => { SPRITE_LABEL[id] = label; SPRITE_USE[id] = s => { if (l336.busy) return; use(s, l336); }; };
function z6Go(sec, col, f, sound) { const L = l336; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, sec, col); if (sound) sound(); setTimeout(() => { if (scene === 'level336' && l336 === L) { animFn = null; moveMul = 1; f(L); } }, sec * 1000 + 150); }
// まだ無い階層への出口。作られていれば、そのままつながる
function z6Try(name, text, back, after) {
  z6Go(1.5, '#000', L => { if (l20Go(name, 'zh336')) return; unlockMouse(); showMsg(`<div>${l20Name(name)}</div><div class="jp">${text}<br>この先（${name}）は……まだ作られていません。</div><div class="k">PRESS ENTER</div>`, () => { if (scene !== 'level336' || l336 !== L) return; if (after) after(); L.busy = false; L.px = cam.x; L.py = cam.y; state = 'game'; fadeTo(0, 1.6); toast(back, 5); }); });
}
z6Use('z6bench', () => l336.sit ? '[E] ベンチで空を見上げる' : '[E] ベンチに座る', (s, L) => { if (!L.sit) { placePlayer({ x: s.sx, y: s.sy, a: s.sa }); cam.h = level336.eye - .13; L.sit = { x: cam.x, y: cam.y }; rustle(); return toast(pick(['ベンチに腰を下ろした。……急ぐ用事は、何も無い。', '木のベンチは、少し湿っている。街灯の光に、落ち葉がゆっくり落ちてくる。', '座ると、町の静けさがよく分かる。']), 4.5); } cam.pitch = 90; toast(pick(['星の数が、知っている空より多い。黄色い星がひとつ、まわりの光を曲げている。', '北の空が、大きく欠けている。……雲ではない。山だ。']), 5.5); });
z6Use('z6fount', '[E] 噴水を見る', () => toast('水は、とっくに涸れている。底に、見たことのない国の硬貨が、一枚だけ落ちている。', 5));
z6Use('z6swing', '[E] ブランコに触れる', () => { blip(1100, .3, 'sine', .015); toast('鎖が、少しだけ温かい。……さっきまで、誰かが握っていたように。', 5); });
z6Use('z6clock', '[E] 時計を見る', () => toast('針は 3 時 14 分を指したまま、動かない。秒針の音だけがしている。', 4.5));
z6Use('z6pond', '[E] 池をのぞく', () => toast('黒い水面に、星が映っている。……空より、ひとつ多い。', 5));
z6Use('z6hosp', '[E] 病院の扉を押す', () => { thump(0); toast('鍵がかかっている。……奥から、心電図のような音が、一定の間隔で聞こえる。', 5); });
z6Use('z6post', '[E] 郵便局のシャッターを叩く', () => { thump(0); toast('返事は無い。隙間から、宛名の無い封筒が何通もはみ出している。', 5); });
z6Use('z6vend', '[E] 自動販売機のボタンを押す', (s, L) => { blip(1500, .06); if (L.drinks >= 3) return toast('「売切」の赤い字が、全部のボタンに灯っている。', 3.5); L.drinks++; setTimeout(() => thump(0), 420); if (s.bad === undefined) s.bad = Math.random() < .2; if (s.bad) return toast('何かが落ちる音がした。……取り出し口には、落ち葉が一枚だけ入っていた。', 4.5); l110s.bagW++; l110Save(); toast(`お金は要らないらしい。アーモンドウォーターが出てきた。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 4.5); });
z6Use('z6item', s => ({ water: '[E] アーモンドウォーターを拾う', food: '[E] 包みを拾う', cell: '[E] 電池を拾う', note: '[E] 紙切れを拾う' })[s.kind], (s, L) => { const i = level336.items.indexOf(s); L.took[i] = true; z6Hide(s); rustle(); if (s.kind === 'cell') { addBattery(.5); return toast('電池だ。ライトの残りが増えた。', 3.5); } if (s.kind === 'note') return toast('紙切れ：「' + pick(['3 号山の頂上で、黄色い星を見つめすぎないこと。歩き出したくなる。', '売店は閉まっている。でも、入れる。入ると、寒い店に出る。', '「258258」と書いてある扉を探せ。家は、二階建てだ。', '山道の途中に、向こうが透けて見える岩がある。黄色い部屋が見えた。', '暗い所で立ち止まるな。明かりの下なら、あれは来ない。', '農地の道は、戻るときだけ広くなる。']) + '」', 7); l110s[s.kind === 'water' ? 'bagW' : 'bagF']++; l110Save(); toast(`${s.kind === 'water' ? 'アーモンドウォーター' : 'まだ新しい、包みのパン'}だ。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 4); });
z6Use('z6door', '[E] 「258258」と書かれた扉を開ける', () => z6Go(.9, '#000', () => Math.random() < .5 ? enterLevel338('zh336') : enterLevel13('zh336'), () => noiseHit(.7, 'bandpass', 420, 6, .2, .1)));
z6Use('z6kiosk', '[E] 閉まった売店に入る', () => { toast('準備中の札をくぐると、中は思ったより、ずっと広い。……冷たい風が吹いてくる。', 4); z6Go(1.6, '#dfe8ec', () => enterLevel338('zh336'), () => noiseHit(1.4, 'bandpass', 480, 1, .2, .5)); });
z6Use('z6farm', '[E] きれいな道を、東へ進む', () => z6Go(1, '#000', () => enterLevel336('farm')));
z6Use('z6mount', '[E] 3 号山へ登る', () => z6Go(1, '#000', () => enterLevel336('mount')));
z6Use('z6back', '[E] 町へ戻る', () => z6Go(1, '#000', () => enterLevel336('farmback')));
z6Use('z6down', '[E] 山を下りる', () => z6Go(1, '#000', () => enterLevel336('mountback')));
z6Use('z6out', '[E] 町を出る', () => { const h = l20Has('Level ZH 336.1'), a = h && l20Has('Level 68') ? Math.random() < .5 : h; z6Try(a ? 'Level ZH 336.1' : 'Level 68', a ? '町の出口を過ぎると、道が坂になった。……見上げると、廃墟が、空に浮かんでいる。' : 'いくら歩いても、町の明かりが小さくならない。……ふいに、足もとの道が途切れた。', '……町の出口に、立っていた。どれだけ歩いても、ここへ戻ってくる。', () => placePlayer({ x: 2.4, y: 52, a: 0 })); });
z6Use('z6tractor', '[E] トラクターを調べる', () => { noiseHit(.5, 'lowpass', 160, 1, .3); toast('鍵は刺さったままだ。回すと、一度だけ低くうなって、止まった。', 4.5); });
z6Use('z6scare', '[E] かかしを見る', () => toast(pick(['麦わら帽子の下に、顔は無い。……道のほうを向いて立っている。', 'さっきのかかしと、同じ服を着ている。', '袖の中に、軍手が詰めてある。片方だけ、まだ湿っている。']), 4.5));
z6Use('z6shack', '[E] 鉄板の小屋をのぞく', (s, L) => { if (s.took) return toast('鍬と、空の袋。……もう、使えそうな物は無い。', 3.5); s.took = true; l110s.bagF++; l110Save(); toast(`農具の隅に、缶詰がひとつ残っていた。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 4.5); });
z6Use('z6snow', '[E] 雪を口に含む', (s, L) => { L.sips++; noiseHit(.2, 'highpass', 3000, 1, .1); toast('冷たい。……飲めるが、煮沸したほうがいい。', 3.5); if (!cheat.god) setTimeout(() => { if (scene === 'level336' && l336 === L) { L.belly = 22; toast('腹が、きりきりと痛みだした。しばらく、ゆっくりしか歩けない。', 4.5); } }, 6000); });
z6Use('z6fall', '[E] 透けて見える岩肌に、体を預ける', () => { toast('岩が、水のように沈む。向こう側に、黄色い壁紙が見えた。', 4); z6Go(1.4, '#000', () => { arriveLevel0(); }, () => { staticBurst(.8, .25); doGlitch(1); }); });
z6Use('z6sun', '[E] 後日星へ向かって歩き出す', s => { const x0 = cam.x, y0 = cam.y, h0 = cam.h; let t = 0; toast('黄色い光が、手の届きそうな所にある。……足もとの岩が、いつの間にか終わっていた。', 5); animFn = dt => { t += dt; const a = Z6_SUN[0]; cam.a += (a - cam.a) * dt * 2; cam.x = x0 + Math.cos(a) * t * 1.1; cam.y = y0 + Math.sin(a) * t * 1.1; cam.h = h0 + t * .5; }; z6Go(4.2, '#000', () => { animFn = null; enterVoid('zh336'); }, () => noiseHit(4, 'lowpass', 300, .6, .2, 2)); });
z6Use('z6bed', '[E] 床星に手を伸ばす', () => z6Try('Level ZH 337', '縞模様の大気が、少しずつ近づいてくる。……落ちているのは、自分のほうだった。', '……気がつくと、山頂の雪の上に倒れていた。', () => placePlayer({ x: Z6_TOP[0], y: Z6_TOP[1], a: -Math.PI / 2 })));
FLOOR_USE.push({ label: () => scene === 'level336' && l336 && l336.zone === 'farm' && !l336.busy && cam.x > 24 && Math.abs(cam.y - Z6.FC) > 1.3 * Math.max(0, 1 - (cam.x - 14) / 64) + .1 ? '[E] 作物をもいで食べる' : '', use: () => {
  const L = l336; noiseHit(.14, 'highpass', 2200, 1, .14); if (cam.x < 80) { if (!L.ate) { L.ate = true; l110s.bagF++; l110Save(); return toast(`甘い。ちゃんと、野菜の味がする。少し持っていくことにした。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 5); } return toast('みずみずしい。……十分に食べた。', 3.5); }
  toast(L.full ? 'もう入らない。……なのに、体に力が入らない。' : '味がしない。それなのに、一口で、腹がいっぱいになった。……栄養は、たぶん無い。', 5); L.full = true;
} });
