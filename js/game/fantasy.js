// ---------- Level Fantasy（超常の力を持つ人たちの暮らす平原） ----------
// ・昼の平原。社・人里・ネオンの色に光る湖・水車の発電所・M.E.G. の前哨基地・大塔。住民はみな友好的で、頼めば家も貸してくれる
// ・凧の子に教わると、空を飛べる（Space で上がる・C で下がる。見上げて進むと上がり、見下ろして進むと下がる。スマホは見上げて進む）
//   酔い対策の設定（settings.steady）では、飛ぶ速さを抑え、帰るときのカメラの移動も省く
// ・危ういものは、社の裏の林に 1 体だけ。のろくて、石を投げると、そちらへ拾いに行ってしまう。捕まっても、参道へ戻されるだけ
// ・入口：Level 9 の「Fantasy」と書かれた扉の家、Level 14 の地面の薄い所、Level 11 の転送装置（弓を 2 つ持って入る）、Level 20η の電車
// ・出口：社の番人に頼む → The Frontrooms（帰還の結末。js/game/frontrooms.js）、人里の真ん中の駅 → Level 20η
let fantasy = null, lF = null;
const fnOn = L => lF === L && scene === 'fantasy', fnTurnTo = f => { f.want = Math.atan2(cam.y - f.y, cam.x - f.x) - Math.PI / 2; };
function enterFantasy(how) {
  const w = buildFantasy(levelSeed()); w.seed = lastSeed; fantasy = w; world = w; scene = 'fantasy'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; resetVideoLight();
  const L = lF = { how, t: 0, msg: {}, talk: {}, got: {}, n: {}, busy: false, gift: false, alt: 0, vz: 0, walk: 0, quiet: 0, amb: 1, bird: 3, chime: 9, creak: 0, hum: 0, swift: 0, glow: 0, rent: false, cool: 0, pt: 0 };
  setLevelName('LEVEL FANTASY'); saveProgress('fantasy'); const at = w.at[how]; placePlayer(at ? { x: at[0], y: at[1], a: at[2] } : w.spawn); L.px = cam.x; L.py = cam.y; if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .5);
  state = 'transition'; doGlitch(.2); fadeTo(0, 2.6); setTimeout(() => { if (fnOn(L) && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  const m = { l9: '扉の向こうは、家の中ではなかった。……青い空と、どこまでも続く平原だ。', l14: '長く落ちた気がした。……背中の下は、やわらかい草だ。赤い色は、どこにも無い。', l11: '光がほどけると、石畳の上に立っていた。……手の中の弓は、二つとも消えている。', run: '絵の具の色が、本物の草と空になった。……もう、足音は追ってこない。', l20n: '駅の階段を上がると、里の真ん中に出た。……誰かが、手を振っている。', rewind: '……テープはここから続いている。社へ続く、石畳の道だ。' };
  setTimeout(() => { if (fnOn(L)) toast(m[how] || '石畳の参道が、まっすぐに伸びている。……その先に、黒い瓦屋根の社が見える。', 5.5); }, 1700);
}
const fnSay = (id, s, sec = 5) => { const L = lF; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = true; L.quiet = L.t + sec + 2; toast(s, sec); return true; }, fnNear = (k, r) => Math.hypot(cam.x - FN_AT[k][0], cam.y - FN_AT[k][1]) < r;
function fnBlock(w, x, y, r) {
  const L = lF, z = L ? L.alt : 0; if (z < .16) { const q = .1; for (const [a, b] of [[q, 0], [-q, 0], [0, q], [0, -q]]) if (fnKindAt(w, x + a, y + b) === FN_K.lake) return true; }
  if (!fnHit(w, x, y, r * .7, z)) return false; return !(L && fnHit(w, cam.x, cam.y, r * .7, z) && w.solids.every(s => Math.hypot(x - s.x, y - s.y) >= Math.hypot(cam.x - s.x, cam.y - s.y) || !fnHit({ solids: [s] }, x, y, r * .7, z)));   // もし物にめり込んでいたら、離れる向きにだけ動ける
}
function fnStep() {
  const L = lF; if (!L || L.alt > .12) return; const k = fnKindAt(fantasy, cam.x, cam.y), K = FN_K;
  if (k === K.pave) { noiseHit(.05, 'bandpass', 1700 + Math.random() * 500, 1.6, .13); noiseHit(.09, 'lowpass', 260, 1, .2); } else if (k === K.gravel) { noiseHit(.13, 'highpass', 2200 + Math.random() * 900, .9, .1, .01); noiseHit(.09, 'lowpass', 240, 1, .14); } else if (k === K.plank) { noiseHit(.1, 'bandpass', 340 + Math.random() * 80, 2.4, .3); } else if (k === K.brook || k === K.paddy) { noiseHit(.22, 'bandpass', 760 + Math.random() * 400, 1.2, .2, .012); blip(880 + Math.random() * 500, .12, 'sine', .012); }
  else if (k === K.dirt) { noiseHit(.09, 'bandpass', 820 + Math.random() * 260, 1, .08); noiseHit(.12, 'lowpass', 190, 1, .2); } else { noiseHit(.16, 'highpass', 1500 + Math.random() * 1000, .8, .07, .012); noiseHit(.12, 'lowpass', 200, 1, .17); }
}

// ================= 毎フレーム =================
function updateFantasy(dt) {
  const L = lF, w = fantasy; if (!L || !w) return; L.t += dt; w.t = L.t;
  for (const f of w.folk) { const to = f.want === undefined ? f.a0 : f.want, d = Math.atan2(Math.sin(to - f.a), Math.cos(to - f.a)); f.a += d * (1 - Math.exp(-dt * 4)); if (f.want !== undefined && state === 'game' && Math.hypot(f.x - cam.x, f.y - cam.y) > 3.2) f.want = undefined; }
  if (state !== 'game') return; const x = cam.x, y = cam.y, moved = Math.hypot(x - L.px, y - L.py); L.walk += moved;
  fnFly(dt, w, L); fnBeastMove(dt, w, L, moved); if (!fnOn(L) || L.busy) return; if (L.swift > 0 && (L.swift -= dt) <= 0) toast('足の軽さが、もとに戻った。', 3);
  const calm = settings.steady; moveMul = (L.alt > .15 ? (calm ? 1.15 : 1.75) : 1) * (L.swift > 0 ? 1.35 : 1) * (L.alt < .1 && fnKindAt(w, x, y) === FN_K.paddy ? .7 : 1);
  // ---- 気づくこと ----
  const cd = Math.hypot(x - FN.C, y - FN.C); if (cd > FN.R) return fnLost();
  if (y < 86 && fnNear('shrine', 18)) fnSay('shrine', '黒い瓦の、大きな社だ。太い縄に、白い紙が揺れている。……風は、吹いていないのに。', 5.5); if (fnNear('town', 8)) fnSay('town', '人里だ。提灯に、電線は無い。それでも、どれも明るく灯っている。', 5); if (fnNear('lake', 17)) fnSay('lake', '湖が、ネオンのような色で光っている。……底から、何色もの光が、ゆっくり湧いてくる。', 5.5);
  if (fnNear('power', 5)) fnSay('power', '水車小屋だ。輪は、上から下へではなく、下から上へ水を運んでいる。', 5); if (fnNear('meg', 7)) fnSay('meg', 'M.E.G. の前哨基地だ。……天幕の柱に、鈴と、小さなお守りが下げてある。', 5); if (fnNear('tower', 13)) fnSay('tower', '見上げるほどの、木の塔だ。釘が、1 本も使われていない。', 5);
  if (y < 65 && L.alt < 1) fnSay('wood', '社の裏は、昼でも暗い林だ。……奥で、何か大きなものが、枝を踏んだ。', 5); if (L.alt > 5.5) fnSay('high', '里も、湖も、ずっと下にある。……平原の終わりは、どこにも見えない。', 5.5); if (L.alt > 1 && fnNear('lake', 11)) fnSay('over', '湖の上を、飛んでいる。光が、足の裏まで届いてくる。', 4.5); if (L.walk > 110 && y > 72) fnSay('warm', 'すれ違うたびに、誰かが頭を下げてくれる。……ここでは、身構えなくていいらしい。', 5);
  L.px = cam.x; L.py = cam.y; fnSound(dt, L, moved); if (fnOn(L) && !L.busy) setPrompt(useLabel());
}
// 空を飛ぶ：上がり下がりは、ゆっくり。体の揺れは付けない
function fnFly(dt, w, L) {
  if (L.gift) {
    const fwd = keys.KeyW || keys.ArrowUp || touchMove.y > .3, up = keys.Space || fwd && cam.pitch > PH * .17, dn = keys.KeyC || keys.ControlLeft || fwd && cam.pitch < -PH * .17, v = up ? (settings.steady ? .6 : 1) : dn ? (settings.steady ? -.7 : -1.2) : 0;
    L.vz += (v - L.vz) * (1 - Math.exp(-dt * 3)); if (!v && Math.abs(L.vz) < .01) L.vz = 0; let z = Math.max(0, Math.min(FN.TOP, L.alt + L.vz * dt)); if (z < L.alt) { if (fnHit(w, cam.x, cam.y, .15, z)) z = L.alt; if (fnKindAt(w, cam.x, cam.y) === FN_K.lake) z = Math.max(Math.min(L.alt, .3), z); if (z === L.alt) L.vz = 0; }
    if (z > .15 && L.alt <= .15 && !L.air) { L.air = true; noiseHit(.9, 'bandpass', 500, .8, .1, .3); fnSay('air', '足の裏から、地面が離れた。……落ちる気が、まったくしない。', 4); } if (z <= .02 && L.air) { L.air = false; noiseHit(.12, 'lowpass', 220, 1, .22); } L.alt = z; if (z > .12) { walkAmt = 0; cam.phase = 0; }
  }
  cam.h = w.eye + L.alt;
}
// 平原の果て：どこまで行っても、里へ戻る
function fnLost() { const L = lF, w = fantasy; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.4, '#eef2ee'); setTimeout(() => { if (!fnOn(L)) return; placePlayer({ x: 80, y: 97, a: Math.PI / 2 }); L.alt = L.vz = 0; L.air = false; L.px = cam.x; L.py = cam.y; L.busy = false; state = 'game'; fadeTo(0, 1.8, '#eef2ee'); L.n.lost = (L.n.lost || 0) + 1; toast(L.n.lost === 1 ? '平原は、どこまでも続いていた。……気がつくと、里へ向かう道に立っている。' : 'また、里への道だ。……この平原は、旅の人を迷わせておかないらしい。', 5.5); }, 1700); }
function fnSound(dt, L, moved) {
  if ((L.amb -= dt) < 0) { L.amb = 3.6 + Math.random() * 3; const h = Math.min(1, L.alt / 4); noiseHit(4.6, 'lowpass', 420 + h * 400, .6, .03 + h * .04, 1.8); noiseHit(3.2, 'highpass', 2500, .5, .012, 1.4); } if (L.alt > .4 && moved > dt * .8 && (L.wind = (L.wind || 0) - dt) < 0) { L.wind = .7; noiseHit(1.3, 'bandpass', 700 + Math.min(7, L.alt) * 60, .6, .05, .5); }
  if ((L.bird -= dt) < 0) { L.bird = 5 + Math.random() * 9; if (L.alt < 4) for (let k = 0, n = 2 + (Math.random() * 4 | 0), f = 2300 + Math.random() * 800; k < n; k++) setTimeout(() => fnOn(L) && blip(f + (k & 1 ? 240 : 0), .07, 'sine', .01), k * 120); }
  if ((L.chime -= dt) < 0) { L.chime = 8 + Math.random() * 12; if (fnNear('town', 10) || fnNear('shrine', 16)) { const f = pick([1760, 1976, 2349, 2637]); blip(f, 1.3, 'sine', .018); blip(f * 2.76, .6, 'sine', .006); } }
  if (fnNear('power', 10) && (L.creak -= dt) < 0) { L.creak = 1.1 + Math.random() * .5; const v = 1 - Math.hypot(cam.x - 97.2, cam.y - 95.6) / 10; noiseHit(.4, 'bandpass', 260, 6, .14 * v, .08); noiseHit(1, 'bandpass', 800, .9, .07 * v, .3); } if (fnNear('lake', 19) && (L.hum -= dt) < 0) { L.hum = 2.2; const v = 1 - Math.max(0, Math.hypot(cam.x - 113, cam.y - 101) - 10) / 9; blip(pick([220, 277, 330, 415]), 2.4, 'sine', .014 * v); }
}

// ================= 山のもの（社の裏の林に 1 体だけ） =================
function fnBeastMove(dt, w, L, moved) {
  const b = w.beast, dx = cam.x - b.x, dy = cam.y - b.y, d = Math.hypot(dx, dy); L.cool -= dt; b.t -= dt;
  for (const p of w.pebbles) { p.k = Math.min(1, p.k + dt / .8); p.x = p.x0 + (p.x1 - p.x0) * p.k; p.y = p.y0 + (p.y1 - p.y0) * p.k; p.z = .5 + Math.sin(p.k * Math.PI) * .7 - .48 * p.k; if (p.k === 1 && !p.done) { p.done = true; noiseHit(.08, 'bandpass', 900, 2, .2); } }
  if (d > 45) return; const wood = cam.y < 66.5 && L.alt < .9, far = L.alt > .9;
  if (b.mode === 'roam') { if (b.t < 0) { b.t = 5 + Math.random() * 6; const a = Math.random() * 6.28, r = Math.random() * 7; b.gx = FN_AT.wood[0] + Math.cos(a) * r; b.gy = FN_AT.wood[1] + Math.sin(a) * r; } if (wood && d < (moved > dt * 1.5 ? 11 : 7.5) && L.cool < 0) { b.mode = 'chase'; noiseHit(1.1, 'lowpass', 150, 2, .5, .2); toast('藁をかぶった、大きなものが、こちらに気づいた。……足は、遅そうだ。', 4.5); L.quiet = L.t + 5; } }
  else if (b.mode === 'chase') { b.gx = cam.x; b.gy = cam.y; if (d > 15 || !wood) { b.mode = 'roam'; b.t = 3; b.gx = FN_AT.wood[0]; b.gy = FN_AT.wood[1]; L.cool = 6; toast(far ? '大きなものは、空を見上げて、口を開けている。……どこへ行ったのか、分からないらしい。' : '大きなものは、林の端で足を止めた。……もう、忘れてしまったようだ。', 4.5); } else if (d < .95) return fnCaught(); }
  else if (b.mode === 'stone') { if (Math.hypot(b.gx - b.x, b.gy - b.y) < .7 && !b.at) { b.at = true; b.t = 9; if (d < 20) toast('大きなものは、しゃがみこんで、石を数えはじめた。……ひとつ。……ひとつ。……ひとつ。', 5); } if (b.at && b.t < 0) { b.mode = 'roam'; b.at = false; b.t = 0; L.cool = 5; w.pebbles.length = 0; } }
  const gx = b.gx - b.x, gy = b.gy - b.y, g = Math.hypot(gx, gy), sp = b.mode === 'chase' ? .94 : b.mode === 'stone' ? 1.1 : .4; if (g < .5 || b.at) return; let a = Math.atan2(gy, gx);
  for (const o of [0, .5, -.5, 1.1, -1.1, 1.8, -1.8]) { const c = a + o, x = b.x + Math.cos(c) * sp * dt, y = b.y + Math.sin(c) * sp * dt; if (!w.solids.some(s => Math.hypot(x + Math.cos(c) * .2 - s.x, y + Math.sin(c) * .2 - s.y) < (s.r || Math.sqrt(s.R)) + .3) && y > 40) { b.x = x; b.y = y; a = c; break; } } const t = a - Math.PI / 2, e = Math.atan2(Math.sin(t - b.a), Math.cos(t - b.a)); b.a += e * (1 - Math.exp(-dt * 5)); b.t2 = (b.t2 || 0) + dt * sp * 6; if ((b.st = (b.st || 0) - dt * sp) < 0) { b.st = .5; if (d < 14) noiseHit(.2, 'lowpass', 90, 1, .5 * (1 - d / 14)); }
}
function fnCaught() { const L = lF, w = fantasy; L.busy = true; state = 'transition'; setPrompt(''); noiseHit(.4, 'lowpass', 160, 1, .5); fadeTo(1, .9); toast('襟首を、大きな手につまみ上げられた。', 3); setTimeout(() => { if (!fnOn(L)) return; const b = w.beast; [b.x, b.y] = FN_AT.wood; b.mode = 'roam'; b.t = 4; L.cool = 14; placePlayer({ x: 80, y: 84, a: -Math.PI / 2 }); L.alt = L.vz = 0; L.px = cam.x; L.py = cam.y; L.busy = false; state = 'game'; fadeTo(0, 1.8); toast('……参道の真ん中に、そっと置かれていた。体は、どこも痛くない。', 5); }, 2300); }
const fnStoneOK = () => { const L = lF, w = fantasy; if (scene !== 'fantasy' || !L || L.busy || L.alt > .5) return false; const b = w.beast; return (b.mode === 'chase' || b.mode === 'roam' && cam.y < 66.5) && Math.hypot(b.x - cam.x, b.y - cam.y) < 9; };
FLOOR_USE.push({ label: () => fnStoneOK() ? '[E] 石を拾って、遠くへ投げる' : '', use: () => { const L = lF, w = fantasy, b = w.beast, a = Math.atan2(b.y - cam.y, b.x - cam.x) + (Math.random() < .5 ? .8 : -.8); let x = cam.x + Math.cos(a) * 9, y = Math.max(43, Math.min(64, cam.y + Math.sin(a) * 9)); w.pebbles = [{ x0: cam.x, y0: cam.y, x1: x, y1: y, x: cam.x, y: cam.y, z: .5, k: 0 }]; noiseHit(.14, 'bandpass', 1300, .8, .12); b.mode = 'stone'; b.at = false; b.gx = x; b.gy = y; L.n.stone = (L.n.stone || 0) + 1; toast('石は、木の間へ飛んでいった。……大きなものは、うれしそうに、そちらを追いかけていく。', 4.5); } });

// ================= 触れるもの =================
const FN_LB = { ema: '絵馬を読む', temizu: '手を清める', saisen: '鈴を鳴らして、手を合わせる', futon: '布団で休む', irori: '囲炉裏にあたる', station: '駅の階段を下りる', well: '井戸の水を飲む', board: '案内板を見る', coil: '光る柱を見る', radio: '無線機を見る', tower: '塔の扉を押してみる', lake: '湖の水に、手を入れる' };
SPRITE_LABEL.fnobj = s => { const L = lF; if (!L || L.busy || L.alt > .4) return ''; if (s.o === 'folk') return `[E] ${FN_WHO[s.id].name}に話しかける`; if (s.o === 'futon' && !L.rent) return '[E] 空いている家を見る'; return '[E] ' + FN_LB[s.o]; };
SPRITE_USE.fnobj = s => { const L = lF; if (!L || L.busy || L.alt > .4 || state === 'talk') return; if (s.o === 'folk') return fnTalk(s); FN_DO[s.o]?.(s, L); };
const fnTurn = (L, k, a) => { L.n[k] = (L.n[k] || 0) + 1; return a[(L.n[k] - 1) % a.length]; };
const FN_DO = {
  ema: (s, L) => toast(fnTurn(L, 'ema', ['「凧が、もっと高く上がりますように」\n……子どもの字だ。となりに「上がりました」と書き足してある。', '「山のものが、今年こそ十まで数えられますように」', '「迷ってきたけれど、親切にしてもらいました。番人さんに頼んで、うちへ帰ります」\n……日付は、昨日になっている。', '「湖の色が、好きな色になりますように」', '「仲間が、無事にここへ着きますように」\n……M.E.G. の印が押してある。']), 6),
  temizu: (s, L) => { noiseHit(.7, 'bandpass', 900, 1, .14, .05); toast(fnTurn(L, 'temizu', ['水は、手に触れると、鈴のような音をたてて流れていった。', 'こぼした水が、ひとりでに鉢へ戻っていく。']), 4); },
  saisen: (s, L) => { for (let k = 0; k < 5; k++) setTimeout(() => { if (fnOn(L)) { blip(1480 + Math.random() * 260, .3, 'triangle', .03); noiseHit(.08, 'highpass', 5200, 3, .05); } }, k * 95); toast(fnTurn(L, 'saisen', ['鈴の音が、奥へ奥へと、長く響いていった。……扉の向こうは、思ったより広いらしい。', '手を合わせると、少しだけ、背中が軽くなった。', '……扉のすきまから、朝の匂いがした。知っている町の、朝の匂いだ。']), 5); },
  irori: () => { noiseHit(.05, 'highpass', 2600, 2, .06); toast('灰の上で、小さな火が燃えている。……薪は、いつまでたっても減らない。', 4.5); },
  futon: (s, L) => { if (!L.rent) return toast('誰も住んでいない、手入れの行き届いた家だ。……里の人に聞けば、貸してもらえるだろうか。', 5); L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.5); setTimeout(() => { if (!fnOn(L)) return; L.busy = false; state = 'game'; fadeTo(0, 2); toast('日なたの匂いのする布団だった。……目を覚ますと、枕もとに、おにぎりの包みが置いてあった。', 5.5); if (!L.got.rice) { L.got.rice = true; l110s.bagF += 2; l110Save(); } }, 2300); },
  station: () => fnGo('階段の下から、列車の案内が聞こえてくる。……ひんやりした風が、顔に当たった。', '#000', () => enterLevel20n('l0')),
  well: (s, L) => { gulp(); L.swift = 45; l110s.bagW = Math.max(l110s.bagW, 3); l110Save(); toast(`冷たい水だ。飲むと、足が羽のように軽くなった。${l36Bag()}`, 4.5); },
  board: () => toast('平原の案内図だ。\n北：社　南：人里　東：水車小屋と、光る湖　西：M.E.G. の前哨基地と、大塔\n「林の奥には、ひとりで入らないこと。もし会ったら、石を投げること」', 8),
  coil: (s, L) => toast('銅の柱の先で、青い光がふくらんでいる。……触れていないのに、髪が、ふわりと持ち上がった。', 5),
  radio: (s, L) => { noiseHit(.5, 'bandpass', 1800, 2, .1, .02); toast(fnTurn(L, 'radio', ['「……こちら前哨基地。定時連絡。異常なし。今日の昼は、里でそばをごちそうになった。どうぞ」', '「……隊員が三名、任務の延長を希望。理由は、特になし。どうぞ」', '「……報告書の『危険度』の欄は、まだ空けてある。どう書けばいいか、誰にも分からない。どうぞ」']), 6); },
  tower: (s, L) => toast(L.gift ? '扉は開かない。中から、木を組む音だけが聞こえる。……上の屋根までなら、飛んで行けそうだ。' : '扉は開かない。中から、木を組む音だけが聞こえる。……まだ、上へ伸ばしているらしい。', 5),
  lake: (s, L) => { noiseHit(.5, 'bandpass', 760, 1, .16, .05); [523, 659, 784].forEach((f, i) => setTimeout(() => fnOn(L) && blip(f, .9, 'sine', .03), i * 160)); toast(fnTurn(L, 'lake', ['水は、ぬるい。引き上げた指先が、しばらく、七つの色に光っていた。', '手を入れたところから、光の輪が、岸まで広がっていった。……魚の形をした光が、輪をくぐっていく。']), 5); },
};
function fnGo(text, col, fn, sec = 1.6) { const L = lF; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, sec, col); toast(text, 4.5); setTimeout(() => { if (!fnOn(L)) return; animFn = null; moveMul = 1; fxFilter = ''; cam.pitch = 0; fn(); }, sec * 1000 + 700); }

// ================= 住民 =================
async function fnTalk(s) {
  const L = lF, w = fantasy, id = s.id, N = FN_WHO[id].name; talkOpen(); L.busy = true; fnTurnTo(s.f); const c = L.talk[id] = (L.talk[id] || 0) + 1, ok = () => fnOn(L) && TALK.on, menu = async (list, q) => { for (;;) { const k = await ask([...list.map(l => l[0]), 'もう行く'], N, q); if (!ok() || k >= list.length) return; const r = await list[k][1](); if (!ok() || r === 'end') return r; q = 'ほかに、何か。'; } };
  let end;
  if (id === 'guide') {
    if (c === 1) { await say(N, 'おや、珍しい。歩いて来た顔じゃないね。落ちてきたか、扉を間違えたか。'); if (ok()) await say(N, 'まあいい。ここは、来てしまった人を追い返さない所だ。\n面は気にしないで。素顔だと、自分でも誰だか分からなくなるのでね。'); }
    if (ok()) await menu([['ここは、どういう所？', () => say(N, '見てのとおりの、広い平原さ。北に社、南に里、東に光る湖。\nみんな、少しずつ変わった力を持っている。……君にも、うつるかもしれないよ。')], ['空を飛べるって、本当？', () => say(N, L.gift ? 'もう飛べるんだろう？　見上げて進めば上がる、見下ろして進めば下がる。\n落ちる心配は、しなくていい。' : '里から湖へ行く道で、凧を揚げている子に聞いてごらん。\nあの子が、いちばん教えるのがうまい。')], ['危ないものは、いる？', () => say(N, '社の裏の林に、ひとつ。大きいが、足は遅いし、頭のほうは、もっと遅い。\n石を投げれば、君のことなど忘れて、拾いに行くよ。')], ['元の世界へ帰りたい', () => say(N, 'それなら、社の番人に頼むといい。ほら、社の前で箒を持っている、あの人だ。\n頼まれれば、いつでも道を開けてくれる。')]], c === 1 ? 'さて、何から聞きたい？' : 'また会ったね。何か、困りごとかい。');
  } else if (id === 'keeper') {
    if (c === 1) { await say(N, 'よう来なさった。……ああ、箒は気にせんでくれ。\n離しても、ひとりで掃いておる。'); }
    if (ok()) end = await menu([['この社は、何の社？', () => say(N, 'さてな。建てた者も、もう覚えておらん。\nただ、この扉はな、開ける者が行きたい所へつながるんじゃ。')], ['元の世界へ、帰りたい', async () => {
      await say(N, '……そうか。待っている人が、おるんじゃな。\nなに、難しいことではない。扉をくぐれば、朝の町じゃ。'); if (!ok()) return; const k = await ask(['帰る', 'まだ、ここにいる'], N, 'くぐったら、この旅は、そこで終わりじゃ。……心は、決まったかの。'); if (!ok()) return; if (k) { await say(N, 'うむ。急ぐことはない。いつでも、声をかけなさい。'); return; } await say(N, '達者でな。……帰り道は、振り返らんでええ。'); return ok() ? 'end' : 0;
    }]], c === 1 ? 'わしに、用かの。' : 'おお、また来なさったか。');
  } else if (id === 'inn') {
    if (!L.rent) { await say(N, 'まあ、旅の方。よくご無事で。\nおなかは、すいていませんか。'); if (ok()) await say(N, '里の西の、戸の開いている家。あそこは、今、誰も使っていないんです。\nどうぞ、好きなだけ使ってください。お代なんて、いりませんよ。'); if (ok()) { L.rent = true; l110s.bagF += 2; l110s.bagW += 1; l110Save(); await say('', `焼きたての団子と、お茶をもらった。${l36Bag()}`); } }
    else await say(N, fnTurn(L, 'inn', ['ゆっくり休めましたか。\n夜は、里の者が交代で見張っていますから、安心してくださいね。', 'やかんですか？　ええ、浮いていますね。\n置く場所が無いと言ったら、自分で浮いてくれたんです。', 'お帰りになりたくなったら、社の番人さんに。\n……でも、もう一晩くらい、いいでしょう？']));
  } else if (id === 'kite') {
    if (!L.gift) { await say(N, 'あ、旅の人だ！　ねえ、いま、地面に立ってるでしょ。\nなんで？'); if (ok()) { const k = await ask(['なんで、と言われても……', '重いから？'], N, '立ってないと、だめなの？'); if (!ok()) return; await say(N, k ? 'ちがうよ。重さはね、持ってるだけ。\n持ってるものは、置いていけるんだよ。' : 'みんな、そう言うんだ。\n重さはね、持ってるだけなの。置いていけばいいんだよ。'); } if (ok()) await say(N, 'ほら、この凧の糸、ちょっと持って。……で、重さのほうを、ぽいって。'); if (ok()) { L.gift = true; blip(660, .5, 'sine', .05); setTimeout(() => blip(990, .8, 'sine', .05), 160); doGlitch(.15); await say('', '糸を握ると、かかとが、すっと浮いた。\n……体の重さを、どこかに置いてきたようだ。'); } if (ok()) { await say('', IS_TOUCH ? '〔 空を飛べるようになった 〕\n見上げて進むと上がり、見下ろして進むと下がる。' : '〔 空を飛べるようになった 〕\nSpace：上がる　C：下がる　（見上げて進んでも上がり、見下ろして進むと下がる）'); } }
    else await say(N, fnTurn(L, 'kite', ['ね、簡単でしょ。\n大塔のてっぺんまで行くと、里がおまんじゅうくらいになるよ。', '湖の上も飛んでみて！　下から光が来るから、影が上にできるんだよ。', '風なんて、吹いてないよ？\n凧が、上がりたいから上がってるだけ。']));
  } else if (id === 'wheel') {
    if (c === 1) await say(N, '見なよ、うちの水車。水のほうが、坂を登りたがるのさ。\nだから、回すより、止めるほうが骨でね。'); if (ok()) await menu([['この電気は、何に使う？', () => say(N, '里の提灯と、あとは湖だね。\n……いや、逆か。湖の光をもらって、水車を回しているんだったかな。')], ['湖が光るのは、なぜ？', () => say(N, '底に、昔の誰かが、街の灯りを沈めたって話だよ。\nうそか本当かは、潜った者にしか分からないね。戻ってきて、笑うばかりで教えてくれないんだ。')], ['水は、飲んでも平気？', () => say(N, '里の井戸は、飲んでごらん。足が軽くなる。\n湖のほうは、手を入れるくらいにしておきな。三日は、くしゃみが光るからね。')]], c === 1 ? '何か聞きたそうな顔だね。' : 'ああ、あんたか。油の匂いがするだろ、ごめんよ。');
  } else if (id === 'farm') await say(N, fnTurn(L, 'farm', ['やあ。いい稲だろう。\n植えたのは今朝だよ。……夕方には、刈れるかな。', '林の山のものかい？　悪いやつじゃない。人をつまんで、道まで運ぶのが癖なんだ。\n石を投げてやると、喜んで数えはじめる。三つから先は、覚えられないがね。', 'あの家なら、宿の女将さんに言えば、貸してくれるよ。\nここじゃ、空いた家があるのに寝る所が無いなんて、恥ずかしいことだからね。']));
  else {
    if (c === 1) await say(N, '人間の方ですか！　失礼、最近は、見分けがつかなくて。\nM.E.G. の前哨基地です。……といっても、里の皆さんに、守ってもらっている側ですが。'); if (ok()) await menu([['ここは、安全？', () => say(N, '記録では、危険度は「未定」です。物理法則が当てにならないので、測りようがなくて。\nただ、里にいるかぎり、怪我をした隊員は一人もいません。')], ['帰れるって、本当？', () => say(N, '社の番人に頼めば、The Frontrooms へ帰れます。実際に、何人も帰りました。\n……私ですか？　次の補給が来たら、考えます。もう三回、来たんですけどね。')], ...(l20Has('Level 20η') ? [['ほかの出口は？', () => say(N, '里の真ん中に、駅の入口があります。Level 20η の、二月駅です。\n旅を続けるなら、そちらへ。')]] : [])], c === 1 ? '何か、お手伝いできることは？' : 'お疲れさまです。何かありましたか。');
  }
  if (!fnOn(L)) return; const alive = TALK.on; if (alive) talkClose(); L.px = cam.x; L.py = cam.y; if (end === 'end') return fnHomeward(L); L.busy = false;
}
// 社の扉が開き、朝の光がさす
function fnHomeward(L) {
  const w = fantasy; L.busy = true; state = 'transition'; setPrompt(''); L.alt = 0; const go = () => { if (!fnOn(L)) return; animFn = null; moveMul = 1; fxFilter = ''; cam.pitch = 0; enterFrontrooms('fantasy'); }, bell = () => { for (let k = 0; k < 6; k++) setTimeout(() => fnOn(L) && blip(1480 + (k & 1) * 220, .4, 'triangle', .03), k * 110); }, open = () => { w.gateLight.off = false; noiseHit(1.5, 'lowpass', 240, 2, .3, .3); [392, 494, 587, 784].forEach((f, i) => setTimeout(() => fnOn(L) && blip(f, 3, 'sine', .03), i * 260)); toast('社の扉が、音も無く開いた。……まぶしい。どこかで、朝の町の音がする。', 5); };
  const x0 = cam.x, y0 = cam.y, a0 = cam.a, p0 = cam.pitch, h0 = cam.h, tx = FN_AT.shrine[0], ty = FN_AT.shrine[1] + 4.2, da = Math.atan2(Math.sin(-Math.PI / 2 - a0), Math.cos(-Math.PI / 2 - a0)); let t = 0, op = false, wh = false; bell();
  if (settings.steady) { fadeTo(1, .5); setTimeout(() => { if (!fnOn(L)) return; cam.x = tx; cam.y = ty; cam.a = cam.ta = -Math.PI / 2; cam.pitch = 0; cam.h = w.eye; fadeTo(0, .7); open(); setTimeout(() => fnOn(L) && fadeTo(1, 2, '#fffaf0'), 2600); setTimeout(go, 5000); }, 800); return; }
  animFn = dt => { if (!fnOn(L)) { animFn = null; return; } t += dt; const q = Math.min(1, t / 2.4), e = q * q * (3 - 2 * q); cam.x = x0 + (tx - x0) * e; cam.y = y0 + (ty - y0) * e; cam.a = cam.ta = a0 + da * e; cam.pitch = p0 * (1 - e); cam.h = h0 + (w.eye - h0) * e; if (t > 2 && !op) { op = true; open(); } if (t > 4) cam.y = ty - (t - 4) * .5; if (t > 4.4 && !wh) { wh = true; fadeTo(1, 2, '#fffaf0'); } if (t > 6.8) { animFn = null; go(); } };
}
