// ---------- Level 901η（書物） ----------
// ・本だらけの家。5 つのフェーズに分かれ、本を読み進めると、いつの間にか次のフェーズになっている（家の形も変わる）
//   1（0/5）3 冊読むと次へ / 2（1/5）湿って泥だらけ。読める本を 3 冊で次へ / 3（4/5）真っ暗。ライトを点けて 3 冊で次へ。床の物で転ぶ・刺さる
//   4（2/5）水没して寒い。本を水に落とす → 水のある階層 ／ 3 冊読むと次へ / 5（5/5）赤い部屋。悪魔の本を読むと部屋がその題材に変わる。壁の裂け目から外れ落ちる → 危険な階層
// ・本の約 1/5 は文字を並べ替えただけの文（よく見れば読める）。約 4/5 は独自の文字。壁の「読み方」のポスターを見ると、その種類の文字だけ読める
//   ポスターの読み方は、階層を出ると忘れる
// ・追ってくる敵はいない。フェーズ 3 の声は、窓の外から聞こえるだけ
// ・入口：Level 11.111η の壁を壊す（Level 900η は未作成）
let level901n = null, l901 = null;
const L901_SAVE = 'brrec-l901', L901_NEED = [0, 3, 3, 3, 3, 99];
const l901On = L => scene === 'level901n' && l901 === L;

// ================= 本の文字 =================
// 4 種類の文字。かな 1 文字を、決まった 1〜2 文字に置きかえる（同じ種類の本なら、いつも同じ対応）
const L901_GLY = ['ijtdηhfyΘwqzλφξrkvbψgδ', 'жщюфыэяђћџлцчшзбгдйпѫѣ', '⊏⊐⋔⌇⌓⍜⍦⎔⎍⏃⏚◬◫◨⟁⟟⟒⋏⊬⊑⌰⍀', 'աբգդեզէըթժիլխծկհձղճմյն'];
const l901H = (a, b) => { let h = 2166136261 ^ (b * 16777619); for (const c of String(a)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h ^ (h >>> 13)) >>> 0; };
function l901Glyph(k, s) { const g = [...L901_GLY[s]], h = l901H(k, s + 3); return g[h % g.length] + (h % 5 < 3 ? g[(h >>> 7) % g.length] : ''); }
const l901Cipher = (t, s) => [...t].map(c => /[ぁ-んァ-ンー]/.test(c) ? l901Glyph(c, s) : c === '。' ? ' ∴' : c === '、' ? ' ' : c).join('');
// 並べ替え：区切りごとに、中の文字の順だけを変える
const l901Ana = (t, n) => t.split(' ').map((w, i) => { const e = /[。、]$/.test(w) ? w.slice(-1) : '', a = [...(e ? w.slice(0, -1) : w)], o = a.join(''); for (let q = a.length - 1; q > 0; q--) { const j = l901H(o + i + q, n) % (q + 1); [a[q], a[j]] = [a[j], a[q]]; } if (a.length > 1 && a.join('') === o) a.push(a.shift()); return a.join('') + e; }).join(' ');
// ここにしかない本。k：かな（単語ごとに区切る） / p：読み解けたときの文
const L901_BOOKS = [
  { h: 'ろうかの ながさ', k: 'ろうかは まいあさ すこしだけ ながくなる。 はかった ものは みな かずを わすれた。', p: '廊下は毎朝、少しだけ長くなる。測った者は皆、その数を忘れた。' },
  { h: 'まどの むこう', k: 'まどの そとは いつも まひる。 けれど だれも たいようを みていない。', p: '窓の外はいつも真昼。けれど、誰も太陽を見ていない。' },
  { h: 'しおりの はなし', k: 'しおりを はさんだ ところから よむと はじめの ほうが かきかわっている。', p: '栞を挟んだ所から読むと、はじめの方が書き換わっている。' },
  { h: 'いえの おぼえがき', k: 'このいえは よまれた ぶんだけ へやを くみかえる。 いそいで よんでは いけない。', p: 'この家は、読まれた分だけ部屋を組み替える。急いで読んではいけない。' },
  { h: 'みずの としょしつ', k: 'みずに おとした ほんは しずまない。 おとした ものの ほうが しずむ。', p: '水に落とした本は沈まない。落とした者の方が沈む。' },
  { h: 'とだなの かぎ', k: 'かぎは とだなの なかに ある。 とだなの かぎも おなじ とだなの なかに ある。', p: '鍵は戸棚の中にある。戸棚の鍵も、同じ戸棚の中にある。' },
  { h: 'あかりの つかいかた', k: 'くらい へやでは あしもとを てらして ゆっくり あるくこと。 はしった ものは かえらない。', p: '暗い部屋では、足もとを照らしてゆっくり歩くこと。走った者は、帰らない。' },
  { h: 'はなもようの へや', k: 'かべがみの はなは よるに なると ひとつ ふえる。 かぞえるのを やめれば とまる。', p: '壁紙の花は、夜になると一つ増える。数えるのをやめれば止まる。' },
  { h: 'なまえの ない てがみ', k: 'これを よんでいる あなたへ。 わたしは となりの へやで おなじ ほんを よんでいます。', p: 'これを読んでいるあなたへ。私は隣の部屋で、同じ本を読んでいます。' },
  { h: 'あかい しょさい', k: 'さいごの へやは あかい。 そこにある ほんは よんだ とおりの へやを つくる。', p: '最後の部屋は赤い。そこにある本は、読んだとおりの部屋を作る。' },
  { h: 'ことばの たね', k: 'おぼえた もじは いえを でると きえる。 てのひらに かいても きえる。', p: '覚えた文字は、家を出ると消える。手のひらに書いても消える。' },
  { h: 'しりすぎた ひと', k: 'せんさつ よんだ ひとは せんいっさつめに なった。', p: '千冊読んだ人は、千一冊目になった。' },
  { h: 'かいだんの ない にかい', k: 'うえの かいから あしおとが する。 このいえに うえの かいは ない。', p: '上の階から足音がする。この家に、上の階は無い。' },
  { h: 'さむい ひの こよみ', k: 'きょうも にがつ。 あしたも にがつ。 はるの ぺーじは やぶられている。', p: '今日も二月。明日も二月。春のページは破られている。' },
];
// フェーズ 5 の本。to：裂け目の先（危険度 3 以上の階層）
const L901_DEMON = {
  fire: { h: '灰の主の書', p: '灰の主は、火のそばにしか立たない。名を呼べば火が増え、忘れれば火が残る。<br>「我を読む者の部屋に、我は炉を築く」', msg: '本の行から、熱が立ちのぼった。……赤い部屋の壁に、火の筋が走っている。', to: 'Level 3' },
  ice: { h: '白い息の契約', p: '凍った湖の底に座る悪魔は、訪れた者の息を一つだけ預かる。返してもらった者の話は、書かれていない。', msg: '自分の息が、白い。……壁も棚も、内側から凍りついていく。', to: 'Level ZH 338' },
  wood: { h: '枝角の祈祷書', p: '枝の角を持つものは、森を連れて歩く。その足跡からは、決まって黒い木が生える。<br>道を尋ねてはならない。必ず、正しく教えてくれるからだ。', msg: '本棚の木目が、うごいた。……部屋の中に、黒い木が立っている。', to: 'Level 14 (OLD)' },
  clock: { h: '十三時の訪問者', p: '十三回目の鐘で扉を叩くのが、その悪魔である。中に入れなくてもよい。もう、中にいる。', msg: '無数の時計が、同じ時刻を指して止まっている。……十三時。', to: 'Level 5' },
  sea: { h: '黒い潮の福音', p: '潮の底の悪魔には顔が無い。水面をのぞいた者の顔を借りて、浮かんでくる。', msg: '足もとが、冷たい。……赤い水が、床いっぱいに広がっていた。', to: 'Level 8' },
};

// ================= 入る・フェーズを替える =================
function enterLevel901n(how, phase) {
  const seed = levelSeed(); let ph = phase >= 1 && phase <= 5 ? phase | 0 : 1;
  if (how === 'rewind') { const v = +localStorage.getItem(L901_SAVE); if (v >= 1 && v <= 5) ph = v; }
  const L = l901 = { seed, ph, th: null, read: 0, need: 0, total: 0, know: {}, seen: {}, msg: {}, hp: 1, mind: 1, cold: 0, t: 0, held: false, busy: false, dead: false, evT: 9, dripT: 3, trip: 0, px: 0, py: 0, seq: 0, noLight: 0, warned: 0 };
  setLevelName('LEVEL 901η'); saveProgress('level901n'); l901Load(how);
  const msg = how === 'rewind' ? '……テープはここから続いている。紙と、古い糊の匂い。' : how === 'l111' ? '壁の向こうへ放り出された。……窓のある、細長い廊下だ。どこかで、紙をめくる音がした。' : '……窓のある、細長い廊下。開いた戸口の奥に、本棚がいくつも見える。';
  if (ph === 1 || how === 'rewind') setTimeout(() => { if (l901On(L) && !L.busy) toast(msg, 5.5); }, 1800);
  if (ph === 1) setTimeout(() => { if (l901On(L) && L.ph === 1 && !L.total) toast('どの部屋にも、本が詰まっている。……一冊、読んでみようか。（本棚を調べる）', 5.5); }, 9000);
}
// 今のフェーズの家を作って、そこへ立たせる（フェーズの移り変わりでは enterLevel901n を通らない）
function l901Load(how) {
  const L = l901, R = mulberry32((L.seed + L.ph * 31) >>> 0), post = L.ph <= 2 && (R(), R() < .62) ? (L.seed + L.ph) % 4 : -1;
  level901n = buildLevel901n(L.seed + (L.th ? L901_THEMES.indexOf(L.th) + 1 : 0), L.ph, { th: L.th, poster: post }); const w = level901n; w.seed = L.seed; world = w; scene = 'level901n';
  if (!(typeof MP !== 'undefined' && MP.active)) try { localStorage.setItem(L901_SAVE, L.ph); } catch (e) {}
  animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; L.need = 0; L.held = false; L.busy = false; L.evT = 7; L.t = 0; L.trip = 0; L.hp = 1; L.cold = 0;
  placePlayer(w.spawn); cam.pitch = 0; cam.h = w.eye; L.px = cam.x; L.py = cam.y;
  if (L.ph === 3 && vlight.battery < .5) vlight.battery = .5;             // 真っ暗な家で、いきなり電池切れにならないように
  if (humGain) humGain.gain.setTargetAtTime(L.ph === 5 ? .05 : .01, actx.currentTime, .5);
  state = 'transition'; doGlitch(L.ph === 5 ? .8 : .3); fadeTo(0, 2, L.ph === 5 ? '#5a0808' : '#000');
  setTimeout(() => { if (l901On(L) && state === 'transition' && !L.busy) state = 'game'; }, 900);
  const intro = [null, null, ['……いつの間にか、部屋の形が変わっている。空気が湿っていて、泥の匂いがする。', '泥をかぶった本が多い。読めるものは、少なそうだ。'], ['……真っ暗だ。夜が、家の中まで入ってきている。', L.ph === 3 && IS_TOUCH ? '足もとに、何かが無数に転がっている。ライトを点けて、ゆっくり歩こう。' : '足もとに、何かが無数に転がっている。ライトを点けて（F）、走らずに歩こう。'],
    ['……冷たい。床が、水に沈んでいる。', '水面に、別の場所の天井が映った気がした。……手に取った本を水に落としたら、どうなるだろう。'], L.th ? null : ['……部屋が、赤い。', 'ここの本は、どれも悪魔について書かれている。壁のどこかに、裂け目がある。……長くは、いられない。']][L.ph];
  if (intro && how !== 'rewind') intro.forEach((s, k) => setTimeout(() => { if (l901On(L) && world === w && !L.busy) toast(s, 5.5); }, 1500 + k * 6200));
}
function l901Next() {
  const L = l901; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); const to = L.ph + 1;
  toast(['', 'もう一行だけ。……もう一行だけ。', 'ページが、指に貼りつく。めくった先が、暗い。', '読み終えたとき、足首に冷たいものが触れた。', '文字が、赤くにじんでいく。'][L.ph], 3); rustle(); fadeTo(1, 1.7, to === 5 ? '#5a0808' : '#000');
  setTimeout(() => { if (!l901On(L)) return; L.ph = to; L.th = null; L.mind = 1; l901Load('phase'); }, 2200);
}

// ================= 本を読む =================
const l901Esc = s => s.replace(/</g, '&lt;');
SPRITE_LABEL.u901book = s => l901.ph === 3 && !(vlight.on && vlight.battery > 0) ? '[E] 本を取る（暗くて読めない）' : l901.ph === 4 && l901.held ? '[E] 別の本を取る' : l901.ph === 5 ? '[E] 赤い背表紙の本を開く' : s.mud ? '[E] 泥のついた本を取る' : '[E] 本を取る';
SPRITE_USE.u901book = s => {
  const L = l901; if (L.busy) return; const n = l901H(s.n + ':' + L.seq++, L.seed);
  if (L.ph === 3 && !(vlight.on && vlight.battery > 0)) { rustle(); return toast(vlight.battery > 0 ? '本を開いたが、真っ暗で何も見えない。……ライトで照らさないと読めない。' : '本を開いたが、真っ暗で何も見えない。ライトの電池が切れている。……窓の外が、ときどき白む。その隙に読むしかない。', 4), void (vlight.battery <= 0 && (vlight.battery = .12)); }
  if (L.ph === 2 && s.mud && L.seen[s.n + 'm'] !== undefined) return toast('さっきの棚だ。どの本も、泥で固まっている。', 3);
  if (L.ph === 2 && s.mud) { L.seen[s.n + 'm'] = 1; rustle(); return toast(pick(['ページが泥水で貼りついて、開かない。', '泥で、一文字も読めない。……ほかの棚を探そう。', '開いたとたん、濁った水が指のあいだからこぼれた。もう読めない。']), 3.5); }
  if (L.ph === 5) return l901Demon(n);
  const b = L901_BOOKS[n % L901_BOOKS.length], roll = (n >>> 8) % 100, known = Object.keys(L.know).map(Number); let html;
  if (roll < 20) html = [`<h3>${l901Ana(b.h, 1)}</h3><p>${l901Ana(b.k, 2)}</p><p class="k">（見おぼえのある文字だ。……順番だけが、おかしい）</p>`];
  else {
    const s2 = known.length && roll < 60 ? pick(known) : (n >>> 16) % 4, page = `<h3>${l901Esc(l901Cipher(b.h, s2))}</h3><p style="word-break:break-all">${l901Esc(l901Cipher(b.k, s2))}</p>`;
    html = L.know[s2] ? [page + '<p class="k">（……読める。ポスターで見た文字だ）→ ページをめくる</p>', `<h3>${b.h.replace(/ /g, '')}</h3><p>${b.p}</p><p class="k">（頭の中で、文字がほどけていく）</p>`] : [page + `<p class="k">（どの国の文字でもない。${L.ph <= 2 && !known.length ? 'どこかに、読み方の手がかりがあればいいのだが' : '眺めているだけで、目の奥が重い'}）</p>`];
  }
  openReader(html, 0); readerOnClose = () => { if (!l901On(L) || L.busy) return; l901Read(); };
};
function l901Read() {
  const L = l901; L.need++; L.total++; const left = L901_NEED[L.ph] - L.need; if (L.ph === 4) L.held = true;
  if (left <= 0) return l901Next();
  const m = { 1: ['本を棚に戻した。……背表紙の並びが、さっきと少し違う。', 'あと一冊だけ読んだら、やめよう。……そう思った。'], 2: ['床板が、きしんだ。部屋が、少し狭くなった気がする。', '窓の光が、弱くなっていく。もう一冊読んだら、夜になりそうだ。'], 3: ['窓の外の声が、少し近い。……けれど、読み進めるほど足もとが冷えていく。', '水の音がする。あと一冊で、この夜は終わる気がする。'], 4: ['本を閉じて、手に持った。……このまま水に落とすことも、別の本を読むこともできる。', '奥の部屋が、かすかに赤い。もう一冊読めば、戻れない気がする。本を水に落とすなら、今だ。'] }[L.ph];
  toast(m[Math.min(m.length - 1, L.need - 1)], 5);
}
function l901Demon(n) {
  const L = l901, ks = L901_THEMES.filter(k => k !== L.th), k = ks[n % ks.length], b = L901_DEMON[k], c = n % 4;
  openReader([`<h3>${l901Esc(l901Cipher('あくまのしょ', c))}</h3><p style="word-break:break-all">${l901Esc(l901Cipher('よむな よむな よんだ とおりに なる', c))}</p><p class="k">（読めない文字のはずなのに、ページをめくる手が止まらない）→</p>`, `<h3>${b.h}</h3><p>${b.p}</p>`], 0);
  readerOnClose = p => {
    if (!l901On(L) || L.busy) return; if (p < 1) return toast('題名が読めてしまう前に、本を閉じた。', 3.5);
    L.busy = true; state = 'transition'; setPrompt(''); L.mind = Math.max(.15, L.mind - .12); heartbeat(.6); staticBurst(.6, .2); fadeTo(1, 1.1, '#5a0808');
    setTimeout(() => { if (!l901On(L)) return; const mind = L.mind; L.th = k; l901Load('theme'); L.mind = mind; setTimeout(() => { if (l901On(L) && !L.busy) toast(b.msg, 5.5); }, 1300); setTimeout(() => { if (l901On(L) && !L.busy && L.th === k) toast('壁の裂け目が、深くなっている。……その奥に、別の場所の気配がする。', 5); }, 8000); }, 1500);
  };
}
// 読み方のポスター
SPRITE_LABEL.u901post = '[E] ポスターを見る（文字の読み方）';
SPRITE_USE.u901post = () => {
  const L = l901, s = (L.seed + L.ph) % 4, ks = [...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'], first = !L.know[s];
  openReader([`<h2>文字の よみかた</h2><p style="line-height:2">${ks.map(k => `<b>${l901Glyph(k, s)}</b>＝${k}`).join('　')}</p><p class="k">この階層を出ると、よみかたは忘れます。</p>`], 0);
  readerOnClose = () => { if (!l901On(L)) return; L.know[s] = true; if (first) toast('この種類の文字なら、読めるようになった。……ほかの文字は、まだ読めない。', 5); };
};

// ================= 出口 =================
// 階層を出る：ポスターの読み方は忘れる
function l901Leave(name, how, text, col = '#000', sec = 2.2) {
  const L = l901; L.busy = true; state = 'transition'; setPrompt(''); toast(text, 4); fadeTo(1, sec, col); const knew = Object.keys(L.know).length;
  if (knew) setTimeout(() => { if (l901On(L)) toast('……覚えたはずの文字が、一つずつ頭から抜けていく。', 3); }, sec * 1000 + 300);
  setTimeout(() => { if (!l901On(L)) return; L.know = {}; animFn = null; fxFilter = ''; moveMul = 1; try { localStorage.removeItem(L901_SAVE); } catch (e) {} if (!l20Go(name, how)) { L.busy = false; state = 'game'; fadeTo(0, 1); } }, sec * 1000 + (knew ? 3000 : 700));
}
// フェーズ 4：水のある階層へ
const L901_WATER = ['Level 7', 'Level 37', 'Level 8'];
FLOOR_USE.push({
  label: () => scene === 'level901n' && l901 && l901.ph === 4 && l901.held && !l901.busy ? '[E] 持っている本を、水の中に落とす' : '',
  use: () => { const L = l901; noiseHit(.5, 'lowpass', 700, 1, .5, .005); noiseHit(.9, 'bandpass', 1400, 1, .12, .02); let t = 0; const h0 = cam.h, p0 = cam.pitch; animFn = dt => { t += dt; const k = Math.min(1, t / 2.4); cam.h = h0 + (.08 - h0) * k * k; cam.pitch = p0 + (-PH * .3 - p0) * Math.min(1, t); };
    l901Leave(pick(L901_WATER), 'l901', '本は、沈まなかった。……沈んでいくのは、自分のほうだ。', '#0c2a34', 2.4); },
});
// フェーズ 5：裂け目から外れ落ちる
SPRITE_LABEL.u901crack = '[E] 壁の裂け目に、体を預ける（外れ落ちる）';
SPRITE_USE.u901crack = () => { const L = l901; if (L.busy) return; doGlitch(1); staticBurst(.8, .3); fallSound(); let t = 0; const a0 = cam.a; animFn = dt => { t += dt; cam.a = a0 + Math.sin(t * 2) * .2; cam.h = Math.max(.1, .52 - t * t * .1); }; l901Leave(L.th ? L901_DEMON[L.th].to : 'Level 6', 'l901', '壁が、体を受け止めなかった。', '#2a0404', 1.6); };

// ================= 転ぶ・力つきる =================
function l901Dead(text) {
  const L = l901; if (L.dead) return; L.dead = L.busy = true; state = 'transition'; setPrompt(''); heartbeat(.6);
  let t = 0; const h0 = cam.h; animFn = dt => { t += dt; const k = Math.min(1, t / 1.2); cam.h = h0 + (.1 - h0) * k * k; cam.pitch += (PH * .3 - cam.pitch) * dt * 2; };
  setTimeout(() => { if (l901On(L)) fadeTo(1, 1.6); }, 1400);
  setTimeout(() => { if (!l901On(L)) return; animFn = null; fxFilter = ''; moveMul = 1; unlockMouse(); showMsg(`<div>SIGNAL LOST</div><div class="jp">${text}</div><div class="k">PRESS ENTER</div>`, () => MP.active ? enterLevel901n('rewind') : backToTitle()); }, 3200);
}
function l901Trip(q) {
  const L = l901; q.used = L.t; L.trip = 1.5; const dmg = q.sharp ? .3 : .12; L.hp -= dmg; thump(0); noiseHit(.3, 'bandpass', q.sharp ? 1700 : 500, 2, .3, .005); doGlitch(.25); heartbeat(.4);
  if (L.hp <= 0) return l901Dead('足もとの何かに、もう一度つまずいた。起き上がる力は、残っていなかった。<br>暗い床の上で、開いたままの本だけが映っている。');
  toast(q.sharp ? (L.hp < .45 ? '鋭いものが、足に刺さった。……これ以上は、まずい。止まって休もう。' : '鋭いものが、足に刺さった。') : pick(['何かを踏んで、足をすべらせた。', '踏んだものが、ぐにゃりと形を変えた。体勢が崩れる。']), 3.5);
  if (!L.msg.trip) { L.msg.trip = true; setTimeout(() => { if (l901On(L) && !L.busy) toast('ライトで足もとを照らして、よけながら歩けば転ばない。', 5); }, 4200); }
}
const L901_CURSE = ['「それを、よむな」', '「でていけ」', '「おまえの本は、もう書き終わっている」', '「へたくそ」', '「だれも、さがしていない」', '「うるさい、うるさい、うるさい」'];
// 足音（audio.js から呼べる）
function l901Step() { if (l901.ph === 4 || (l901.ph === 5 && l901.th === 'sea')) { noiseHit(.3, 'bandpass', 700 + Math.random() * 500, 1, .16, .02); noiseHit(.25, 'lowpass', 260, 1, .2, .01); } else { noiseHit(.11, 'bandpass', 520 + Math.random() * 200, 1.5, .16); noiseHit(.14, 'lowpass', 190, 1, .24); if (Math.random() < .12) noiseHit(.3, 'bandpass', 360, 9, .08, .08); } }

// ================= 毎フレーム =================
function updateLevel901n(dt) {
  const L = l901, w = level901n; if (!L || state !== 'game') return; L.t += dt; const lit = vlight.on && vlight.battery > 0;
  const moved = Math.hypot(cam.x - L.px, cam.y - L.py), sp = moved / Math.max(dt, .001); L.px = cam.x; L.py = cam.y; L.evT -= dt;
  let h = w.eye, mul = 1, fx = '';
  if (L.trip > 0) { L.trip -= dt; const k = Math.sin(Math.min(1, Math.max(0, L.trip / 1.5)) * Math.PI); h -= .3 * k; mul = .15; }
  if (L.ph === 2) { if ((L.dripT -= dt) < 0) { L.dripT = 2 + Math.random() * 5; blip(700 + Math.random() * 500, .06, 'sine', .02); } if (L.evT < 0) { L.evT = 24 + Math.random() * 16; toast(pick(['壁紙の裏で、水の伝う音がする。', '泥水のしみが、天井で広がっている。', '泥をかぶっていない棚なら、まだ読めそうだ。']), 4); } }
  if (L.ph === 3) {
    L.hp = Math.min(1, L.hp + dt * (moved < .001 ? .03 : .008)); mul *= .85;
    if (moved > 0 && L.trip <= 0) for (const q of w.hazards) if (Math.hypot(q.x - cam.x, q.y - cam.y) < q.r && (q.used === undefined || L.t - q.used > 8)) { q.used = L.t; if (Math.random() < (sp > 1.5 ? .95 : lit ? .3 : .7)) { l901Trip(q); if (L.busy) return; } break; }
    if (L.evT < 0) { L.evT = 11 + Math.random() * 12; const p = Math.random() * 2 - 1; if (Math.random() < .5) { l14Howl(p, .16); L.mind = Math.max(.3, L.mind - .06); if (!L.msg.howl) { L.msg.howl = true; toast('外で、何かが吠えた。……狼の声では、ない。', 4.5); } } else { l5Voice(p, .12, 1.6, true); L.mind = Math.max(.3, L.mind - .08); toast(`（窓の外から、ささやき声がする）${pick(L901_CURSE)}`, 4); } }
    const m = 1 - L.mind; cam.a += swayK() * (Math.sin(L.t * .9) * m * dt * .12); fx = `saturate(${(1 - m * .5).toFixed(2)}) contrast(${(1 + m * .2).toFixed(2)})`;
    if (!lit && (L.noLight += dt) > 14) { L.noLight = 0; toast(vlight.battery > 0 ? '暗い。……ライトを点けよう。' : 'ライトの電池が切れている。手さぐりで、本棚を探すしかない。', 4); }
  }
  if (L.ph === 4) {
    L.cold = Math.min(1, L.cold + dt / 110); mul *= .74 - L.cold * .16; h += Math.sin(L.t * 23) * .0022 * L.cold; fx = `saturate(${(1 - L.cold * .45).toFixed(2)}) hue-rotate(${(L.cold * 8).toFixed(1)}deg) brightness(${(1 - L.cold * .1).toFixed(2)})`;
    if (L.evT < 0) { L.evT = 20 + Math.random() * 14; toast(L.held ? '持っている本が、重い。……本棚から離れて、足もとの水に落としてみようか。' : L.cold > .6 ? '指の感覚が無くなってきた。長くいる所ではない。' : '息が白い。本棚の下の段は、水に沈んでいる。', 4.5); }
  }
  if (L.ph === 5) {
    L.mind -= dt / 210; const m = 1 - L.mind; if (Math.random() < dt * (.25 + m * .7)) heartbeat(.15 + m * .4); fx = `saturate(${(1.1 + m * .5).toFixed(2)}) contrast(${(1 + m * .25).toFixed(2)})`;
    for (const b of w.boxes) if (b.flame !== undefined) b.z1 = b.zb + .07 + .04 * Math.sin(L.t * 7 + b.flame) + .02 * Math.sin(L.t * 17 + b.flame * 3);
    if (L.th === 'sea') mul *= .8;
    if (L.warned < 1 && L.mind < .6) { L.warned = 1; toast('読んだ文が、頭の中で勝手に続きを始めている。……裂け目を探して、ここを出よう。', 5); } if (L.warned < 2 && L.mind < .28) { L.warned = 2; toast('自分の名前が、出てこない。早く、壁の裂け目へ。', 5); }
    if (L.mind <= 0) return l901Dead('知りすぎてしまった。<br>赤い部屋の棚に、背表紙の新しい本が、一冊増えている。');
    if (L.evT < 0) { L.evT = 15 + Math.random() * 12; l5Voice(Math.random() * 2 - 1, .08, 1.4, true); if (w.crackAt && Math.random() < .6) { const c = w.crackAt, a = Math.atan2(Math.sin(Math.atan2(c.y + .5 - cam.y, c.x + .5 - cam.x) - cam.a), Math.cos(Math.atan2(c.y + .5 - cam.y, c.x + .5 - cam.x) - cam.a)); toast(`${Math.abs(a) < .7 ? '正面' : Math.abs(a) > 2.4 ? '後ろ' : a > 0 ? '右' : '左'}のほうから、冷たい風が吹いてくる。……裂け目は、そっちだ。`, 4.5); } }
  }
  cam.h += (h - cam.h) * (1 - Math.exp(-dt * 9)); moveMul = mul; if (fx !== fxFilter) fxFilter = fx;
  setPrompt(useLabel());
}
