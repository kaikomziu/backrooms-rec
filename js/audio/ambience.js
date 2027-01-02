// ---------- 階層ごとの環境音と、その階層だけの仕掛け ----------
// ・音はすべて WebAudio で作る。どの音にするかは、下の表。表に無い階層は、Wiki の名前と説明の言葉から決める
// ・仕掛けは、着いた場所の近くに置く物（journey.js の jyPut）か、雨・寒さのように自動で起きるもの。敵は出ない
const AMB_FIX = { level135p1n: 'rain', level545n: 'rain', level9: 'night', level6: '', void: '', level7: 'waves', level221n: 'waves', level37: 'drip', level906n: 'drip', levelm100n: 'wind', level10: 'wind', level568n: 'leaves', level55n: 'leaves', level14: 'leaves', level17n: 'leaves', level20n: 'station', level20x2n: 'station', level1250n: 'station', level386n: 'station', level555n: 'books', level522n: 'books', level901n: 'books', level5: 'hotel', level382: 'hotel', level11: 'city', level2: 'works', level3: 'works', level0: '', manila: '' };
const AMB_WORD = [['rain', /雨/], ['wind', /雪|氷|凍|吹雪|砂漠/], ['waves', /海|波|浜|湖|川/], ['drip', /水|プール|洞窟|地下/], ['station', /駅|電車|列車|ホーム/], ['books', /図書|本|書/], ['hotel', /ホテル|宿|館/], ['leaves', /森|林|草|庭|畑|花|桜/], ['city', /街|町|都市|道路|住宅/], ['works', /工場|配管|機械|倉庫/], ['night', /夜|星|闇/]];
const AMB = { node: null, type: '', scene: '', next: 0 };
function ambType(id) {
  if (id in AMB_FIX) return AMB_FIX[id];
  const l = noteMem.wiki && noteMem.wiki.find(q => q.id === id); if (!l) return null;   // まだ分からない
  const t = l.name + ' ' + l.sum, hit = AMB_WORD.find(([, re]) => re.test(t)); return hit ? hit[0] : '';
}
// 鳴りつづける音：ノイズをこして、ゆっくり揺らす
function ambLoop(type, freq, q, vol, rate, depth) {
  const s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain(), out = actx.createGain(), lfo = actx.createOscillator(), lg = actx.createGain();
  s.buffer = noiseBuf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol; lfo.frequency.value = rate; lg.gain.value = vol * depth;
  lfo.connect(lg); lg.connect(g.gain); s.connect(f); f.connect(g); g.connect(out); out.gain.value = 0; out.connect(bus); s.start(); lfo.start();
  out.gain.setTargetAtTime(1, actx.currentTime, 1.2);
  return { stop() { out.gain.setTargetAtTime(0, actx.currentTime, .5); setTimeout(() => { s.stop(); lfo.stop(); out.disconnect(); }, 2500); } };
}
const AMB_BED = { rain: ['highpass', 1800, .5, .09, .13, .25], wind: ['bandpass', 420, .9, .16, .09, .75], waves: ['lowpass', 640, .7, .2, .11, .9], drip: ['lowpass', 300, .6, .06, .07, .3], station: ['lowpass', 170, .8, .14, .05, .6], books: ['lowpass', 220, .5, .04, .05, .2], hotel: ['lowpass', 260, .5, .05, .06, .2], leaves: ['bandpass', 2600, .6, .045, .16, .8], city: ['lowpass', 240, .7, .15, .08, .5], works: ['bandpass', 130, 2, .16, .4, .3], night: ['lowpass', 360, .6, .07, .05, .5] };
// ときどき鳴る音：[間隔の最小, 幅, 鳴らし方]
const AMB_ONCE = {
  rain: [.15, .5, () => noiseHit(.04, 'bandpass', 900 + Math.random() * 2200, 6, .05, .002)],
  drip: [1.2, 5, () => blip(900 + Math.random() * 900, .07, 'sine', .035)],
  wind: [9, 20, () => noiseHit(1.8, 'bandpass', 300 + Math.random() * 300, 7, .09, .7)],
  waves: [6, 9, () => noiseHit(2.4, 'lowpass', 500, .7, .12, 1.1)],
  station: [22, 35, () => [784, 659, 587, 880].forEach((f, i) => setTimeout(() => blip(f, .5, 'sine', .025), i * 380))],
  books: [6, 14, () => noiseHit(.22, 'highpass', 2200, .8, .07, .05)],
  hotel: [14, 30, () => [523, 659, 784, 1046, 784].forEach((f, i) => setTimeout(() => blip(f, .35, 'triangle', .018), i * 300))],
  leaves: [7, 16, () => noiseHit(.14, 'bandpass', 360, 9, .14, .01)],
  city: [15, 30, () => [370, 294].forEach((f, i) => setTimeout(() => blip(f, .4, 'triangle', .012), i * 420))],
  works: [3, 9, () => noiseHit(.3, 'bandpass', 1500 + Math.random() * 900, 14, .12, .002)],
  night: [10, 25, () => noiseHit(1.2, 'bandpass', 520, 5, .04, .5)],
};
function ambTick(dt) {
  if (!actx || !noiseBuf) return;
  const id = state === 'boot' || scene === 'title' ? 'void' : scene;
  if (id !== AMB.scene) {
    const t = ambType(id); if (t === null) { noteWiki(); return; }
    AMB.scene = id;
    if (t !== AMB.type) { if (AMB.node) AMB.node.stop(); AMB.node = t ? ambLoop(...AMB_BED[t]) : null; AMB.type = t; AMB.next = 3; }
  }
  const o = AMB_ONCE[AMB.type]; if (o && state === 'game' && (AMB.next -= dt) < 0) { AMB.next = o[0] + Math.random() * o[1]; o[2](); }
}

// ---------- 仕掛け ----------
const GIM = { cold: 0, dark: false };
const gimFx = document.createElement('div'); gimFx.id = 'gimFx'; gimFx.setAttribute('aria-hidden', 'true'); $('screen').insertBefore(gimFx, $('flash'));
const GIM_COLD = new Set(['levelm100n']), GIM_RAIN = new Set(['level135p1n', 'level545n']);
const gimSay = (list, sound) => () => { sound(); toast(list[Math.random() * list.length | 0], 5.5); };
const gimTap = () => noiseHit(.08, 'lowpass', 300, 2, .3, .002);
// 階層 → [札, 使ったとき, 見た目（省くと光る点）]
const GIM_AT = {
  level568n: ['草の上に寝ころぶ', () => { state = 'transition'; fadeTo(1, 1.5); setTimeout(() => { if (scene !== 'level568n') return; fadeTo(0, 2.5); state = 'game'; toast('少し眠った。空の色は、眠る前と変わらない。', 5); }, 3500); }],
  level555n: ['開いたままの本を読む', gimSay(['「この棚の本は、読んだ人の歩いた順に並ぶ」', '「三百二十頁より先は、まだ書かれていない」', '「しおりは、返す場所を覚えている」', '白紙だ。……指でなぞると、かすかにへこみがある。', '「静かにしてくれて、ありがとう」'], () => rustle())],
  level221n: ['小舟の縁に腰かける', gimSay(['舟が、少しだけ揺れた。波の音が近くなる。', '水平線に、舟がもう一つ見えた気がした。', '舟底に、乾いた砂が残っている。'], () => noiseHit(1.6, 'lowpass', 400, .7, .2, .6)), 'box'],
  level906n: ['水槽のガラスを軽くたたく', gimSay(['大きな影が、ゆっくり向きを変えた。', '返事のように、遠くで低い音がした。', '泡が、一列になって上っていく。'], gimTap)],
  level1250n: ['時刻表を見る', gimSay(['どの時刻の欄にも「まもなく」とだけ書いてある。', '次の電車は「昨日」と書かれている。', '駅名の欄が、ひとつだけ削り取られている。'], () => [784, 659].forEach((f, i) => setTimeout(() => blip(f, .4, 'sine', .04), i * 300))), 'post'],
  level33n: ['扇風機を回す', gimSay(['首を振るたび、紙がめくれる。夏の匂いがする。', '「強」にした。風鈴の音が、どこかでした。', '羽根の向こうで、声が少し震えて聞こえる。'], () => noiseHit(2, 'bandpass', 500, 1, .2, .4))],
  level40n: ['牢の扉を閉めてみる', gimSay(['重い音が、廊下の端まで響いた。……鍵は、かからない。', '閉めたはずの扉が、隣でもう一つ閉まった。'], () => { noiseHit(.5, 'bandpass', 220, 3, .6, .002); blip(140, .4, 'square', .05); }), 'door'],
  levelpancake: ['地面のパンケーキを一口食べる', gimSay(['あたたかい。蜜の味がする。食べた所は、もう元どおりだ。', '少し焦げた端のほうが、おいしい。'], () => gulp())],
  level167n: ['壁のスイッチを押す', () => { GIM.dark = !GIM.dark; lightLevel = GIM.dark ? .28 : 1; blip(1800, .03, 'square', .05); toast(GIM.dark ? '部屋の明かりが消えた。' : '明かりがついた。', 3); }],
  level37: ['水面に小石を落とす', gimSay(['波の輪が、端のタイルまで届いて戻ってきた。', '石は、なかなか底に着かない。'], () => { blip(420, .09, 'sine', .08); setTimeout(() => noiseHit(.4, 'lowpass', 500, 1, .2), 120); })],
  level11: ['鳴っていない公衆電話を取る', gimSay(['遠くで、駅の放送のような声が何かを読み上げている。', '「おかけになった番号は、いまは街の中にありません」', '受話器の奥で、自分の足音がする。'], () => noiseHit(1, 'bandpass', 1100, 2, .12, .1)), 'post'],
  level4: ['コピー機のボタンを押す', gimSay(['出てきた紙には、黄色い壁の写真が刷ってある。', '「会議は中止です」と刷られた紙が、何枚も出てくる。', '白紙。まだ温かい。'], () => noiseHit(1.4, 'bandpass', 800, 3, .14, .2)), 'box'],
  level5: ['呼び鈴を鳴らす', gimSay(['誰も来ない。廊下の奥で、扉が一つ閉まる音がした。', '少し遅れて、上の階から同じ鈴の音が返ってきた。'], () => blip(1760, .7, 'sine', .07))],
  level2: ['バルブを少し回す', gimSay(['配管の中を、何かが流れていく音がする。', '熱い蒸気が、少しだけ漏れた。', '固くて、これ以上は回らない。'], () => noiseHit(1.2, 'highpass', 3000, .7, .25, .05))],
  levelm100n: ['たき火にあたる', () => { GIM.cold = -45; noiseHit(.6, 'bandpass', 900, 1, .2, .1); toast('指の感覚が戻ってきた。しばらくは寒くない。', 5); }, 'box'],
};
function gimPlace() {
  GIM.dark = false; GIM.cold = 0;
  const g = GIM_AT[scene]; if (g) jyPut({ tex: JY_TEX[g[2] || 'item'], w: .4, h: g[2] === 'door' || g[2] === 'post' ? .7 : .4, label: g[0], act: g[1] }, .3);
}
function gimTick(dt) {
  let cls = '', a = 0;
  if (state === 'game' || state === 'pause' || state === 'photo') {
    if (GIM_RAIN.has(scene) && !JY.bag.umbrella) { cls = 'rain'; a = .7; }
    else if (GIM_COLD.has(scene)) {
      const was = GIM.cold; if (state === 'game') GIM.cold = Math.min(60, GIM.cold + dt);
      cls = 'cold'; a = Math.max(0, Math.min(1, (GIM.cold - 8) / 40));
      if (was < 20 && GIM.cold >= 20) toast('寒い。……どこかで火にあたりたい。', 5);
    }
  }
  if (gimFx.className !== cls) gimFx.className = cls; gimFx.style.opacity = a.toFixed(2);
}
{ const f = spaceTick; spaceTick = function (dt) { f(dt); ambTick(dt); gimTick(dt); }; }
