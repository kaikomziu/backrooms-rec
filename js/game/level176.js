// ---------- Level 176η（Loot Box） ----------
// ・白い波板の壁と黄色い扉の貸しコンテナが、どこまでも積まれている屋外。曇りか雨。昼と夜があり、夜は街灯だけが頼り。危険度 3/5
// ・扉は 4 桁の暗証番号で開く。多くは 1111（前哨基地の掲示板か、一度開けると覚える）。違うものは、扉の番号札がそのまま番号になっている
// ・中身：衣服・家具・毒の入った瓶・傷んだ食料・頭の無いマネキン。まれに、水・食料・部品・工具・発煙筒
// ・はじめから開いている扉と、音のする扉は罠：中へ入った者は、危険な階層へ落ちる（Y176_BAD）
// ・街灯の消えた一帯に、夜だけ、四本足の獣が 1 頭いる。うなり声が合図。明るい所までは追ってこない。発煙筒か、ビデオライトを向けると、ひるんで逃げる
// ・入口：Level 43η の公園のベンチで眠る。115η・339η（未作成）からも来られるようにする
// ・出口：石の遺跡のポスター（三角の印の扉の中） → Level 263η ／ 行き先を作ると現れる： 的に石を投げる → 519η・くり抜かれたコンテナ → 977η・ゆがんだ建物 → -2η・顔の無いマネキン → 500η
let level176 = null, y176 = null;
const Y176_OUT = { poster: 'Level 263 η', target: 'Level 519 η', tunnel: 'Level 977 η', house: 'Level -2 η', doll: 'Level 500 η' }, Y176_BAD = ['Level 6', 'Level 9', 'Level 5', 'Level 333 η', 'Level 3'], Y176_DAY = 900;
const y176On = L => scene === 'level176' && y176 === L, y176D = o => Math.hypot(ydW(o.x + YD.M - cam.x), ydW(o.y + YD.M - cam.y)), y176Say = (id, s, sec = 5) => { const L = y176; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1.5; toast(s, sec); return true; };

function enterLevel176(how) {
  const w = buildLevel176(levelSeed()); w.seed = lastSeed; level176 = w; world = w; scene = 'level176'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false;
  const L = y176 = { how, t: 0, msg: {}, quiet: 0, walk: 0, busy: false, hp: 3, hurtT: 0, fl: 1, code: false, day0: .52, rain: .5, rainT: 80 + Math.random() * 80, amb: 0, knock: 5, growl: 0, bT: 9, anim: null, warp: 0, rest: 0 };
  w.blockFn = y176Block; w.wrapP = YD.P; setLevelName('LEVEL 176η'); saveProgress('level176'); placePlayer(w.spawn); w.feet = 0; L.px = cam.x; L.py = cam.y; y176Time(0); w.rain = L.rain; w.wet = 1; yaBake(w, yaNear(w, cam.x - YD.M, cam.y - YD.M).filter(e => e[0] < 34), 700); if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .5);
  state = 'transition'; doGlitch(.3); fadeTo(0, 2.2); setTimeout(() => { if (y176On(L) && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  setTimeout(() => { if (y176On(L)) { L.quiet = L.t + 7; toast(how === 'rewind' ? '……テープはここから続いている。白いコンテナと、黄色い扉の並ぶ中庭だ。' : how === 'l43n' ? '目を開けると、ベンチは無かった。……濡れた地面に、横になっている。白いコンテナが、二段、三段と積まれていた。' : '濡れたアスファルトの匂い。……白いコンテナが、二段、三段と積まれている。黄色い扉が、どこまでも並んでいた。', 5.5); } }, 1700);
}
// 一日は 15 分。昼 8 : 夜 12 の割合。w.on：街灯の明るさ
function y176Time(dt) {
  const L = y176, w = level176, d = w.hour = MP.active ? Date.now() / 1000 / Y176_DAY % 1 : (L.day0 + L.t / Y176_DAY) % 1, sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  w.night = d < .4 ? 1 - sm(0, .05, d) : d < .97 ? sm(.36, .43, d) : 1; if (d < .4) w.night = Math.max(w.night, sm(.36, .43, d)); w.on = sm(.35, .6, w.night); if ((L.rainT -= dt) < 0) { L.rain = L.rain ? 0 : .45 + Math.random() * .5; L.rainT = (L.rain ? 90 : 60) + Math.random() * 100; } w.rain += (L.rain - w.rain) * (1 - Math.exp(-dt * .25)); if (w.rain < .004) w.rain = 0; w.wet += ((w.rain > .05 ? 1 : .3) - w.wet) * (1 - Math.exp(-dt * .05));
}
// 階段は上れる。段の差が大きい所と、踏み外す所には進めない
function y176Block(x, y) { const w = level176, X = x - YD.M, Y = y - YD.M, f = w.feet, h = w.hAt(X, Y); if (h > f + .2 || h < f - .25) return true; for (let k = 0; k < 8; k++) { const c = Math.cos(k * .7854), s = Math.sin(k * .7854); if (w.hAt(X + c * .17, Y + s * .17) > f + .22 || w.hAt(X + c * .08, Y + s * .08) < f - .25) return true; } return false; }
function y176Step() { const w = level176; if (w && w.feet > .05) { noiseHit(.12, 'bandpass', 900 + Math.random() * 250, 6, .14); noiseHit(.2, 'bandpass', 2100, 9, .03, .01); return; } noiseHit(.08, 'lowpass', 260, 1, .24); noiseHit(.06, 'bandpass', 1500 + Math.random() * 400, 1.2, .07); if (w && w.wet > .6 && Math.random() < .6) noiseHit(.14, 'highpass', 2600, .8, .06, .01); }
const y176Later = (L, ms, f) => setTimeout(() => { if (y176On(L)) f(); }, ms);

function updateLevel176(dt) {
  const L = y176, w = level176; if (!L || !w) return; L.t += dt; w.t = L.t; y176Time(dt); y176Doors(dt); y176Flares(dt); y176Beast(dt); if (state !== 'game') return;
  const { M, P } = YD; for (const k of ['x', 'y']) { const p = 'p' + k; if (cam[k] < M) { cam[k] += P; L[p] += P; } else if (cam[k] >= M + P) { cam[k] -= P; L[p] -= P; } }
  L.walk += Math.hypot(cam.x - L.px, cam.y - L.py); L.px = cam.x; L.py = cam.y; const X = cam.x - M, Y = cam.y - M; w.feet = noclip ? w.feet : w.hAt(X, Y); cam.h += (w.eye + w.feet - cam.h) * (1 - Math.exp(-dt * 12)); L.hurtT = Math.max(0, L.hurtT - dt); if (L.hp < 3 && (L.rest += dt) > 70) { L.rest = 0; L.hp++; } moveMul = L.hp < 2 ? .85 : 1;
  // ---- 気づくこと ----
  const b = (ydB(Y) >> 4) * 4 + (ydB(X) >> 4), dk = w.dark[b]; if (L.walk > 9) y176Say('door', '黄色い扉の脇に、小さな盤が付いている。4 桁の暗証番号で開くらしい。', 5); if (dk && w.night > .6) y176Say('dark', '街灯が、消えている。……割れたガラスが落ちている。だれかが、壊したように見える。', 5); if (w.kind[b] === 'base') y176Say('base', '柵の中に、天幕が張ってある。だれかの、前哨基地だ。……今は、だれもいない。', 5); if (w.feet > .8) y176Say('up', '上の段からは、少し遠くまで見える。……見えるのは、コンテナの屋根ばかりだ。', 5); if (L.walk > 90) y176Say('far', 'どちらへ歩いても、同じ黄色い扉だ。……足もとの舗装だけが、少しずつ違う。', 5); if (w.night < .4) y176Say('day', '空が白んできた。厚い雲のまま、昼になるようだ。街灯が、順に消えていく。', 5);
  y176Glitch(dt); y176Sound(dt); if (y176On(L) && !L.busy && state === 'game') setPrompt(useLabel());
}
// ================= 扉と中身 =================
// いま手の届くもの：{ u, a }
function y176Pick() {
  const L = y176, w = level176; if (scene !== 'level176' || !L || L.busy || state !== 'game') return null; const X = cam.x - YD.M, Y = cam.y - YD.M, c = Math.cos(cam.a), s = Math.sin(cam.a); let best = null, bd = 9;
  for (const u of w.uses) { if (Math.abs(w.feet - u.z) > .4) continue; const dx = ydW(u.x - X), dy = ydW(u.y - Y), d = Math.hypot(dx, dy); if (d > u.r + .42 || d > bd || (dx * c + dy * s) < d * .72) continue; if (!y176Label(u)) continue; bd = d; best = u; } return best;
}
const Y176_TAKE = { water: '[E] 水とアーモンドウォーターを取る', food: '[E] 缶詰を取る', parts: '[E] 機械の部品を調べる', tool: '[E] 工具箱を開ける', flare: '[E] 発煙筒を取る', bottle: '[E] 濁った瓶を調べる', rot: '[E] 箱の中を見る', doll: '[E] マネキンを見る', cloth: '[E] 衣服を見る', furn: '[E] 家具を見る', poster: '[E] 遺跡のポスターに触れる', face: '[E] 顔の無いマネキンに抱きつく' };
function y176Label(u) {
  const L = y176, y = u.bay; if (!y) { if (u.id === 'house') return l20Has(Y176_OUT.house) ? '[E] ゆがんだ扉に手を伸ばす' : ''; return { cot: '[E] 寝床で休む', desk: '[E] 無線を聞く', gen: '[E] 発電機を見る', crate: L.got && L.got[u.base] ? '' : '[E] 補給箱を開ける', board: '[E] 掲示板を読む' }[u.id] || ''; }
  if (y.tunnel) return '[E] くり抜かれたコンテナをくぐる'; if (y.ajar) return '[E] 開いた扉をくぐる'; if (y.target && !y.op) return '[E] 的に石を投げつける'; if (y.op > 0 && y.op < 1) return ''; if (y.op >= 1) return y.taken ? '' : Y176_TAKE[y.it] || '';
  return y.noisy ? '[E] 音のする扉を開ける' : L.code && !y.tried ? '[E] 1111 を入れる' : '[E] 暗証番号を入れる';
}
FLOOR_USE.push({ label: () => { if (scene !== 'level176' || !y176 || y176.busy) return ''; const u = y176Pick(); if (y176Threat() && y176.fl > 0) return `[E] 発煙筒を投げる（あと ${y176.fl}）`; return u ? y176Label(u) : ''; }, use: () => { if (scene !== 'level176') return; if (y176Threat() && y176.fl > 0) return y176Throw(); const u = y176Pick(); if (u) y176Use(u); } });
function y176Use(u) {
  const L = y176, y = u.bay; if (!y) return u.id === 'house' ? y176Out('house', '取っ手をつかんだはずの手が、扉の中へ沈んだ。……床も、壁も、もう無い。', 1.6) : Y176_BASE[u.id](u, L);
  if (y.tunnel) return y176Out('tunnel', '腰をかがめて、くり抜かれたコンテナの奥へ進む。……向こう側の光が、だんだん白くなる。', 2, '#e8eef2'); if (y.ajar) return y176Bad(y, '中は、見た目より奥が深い。……背中で、扉がひとりでに閉まった。'); if (y.target && !y.op) { noiseHit(.1, 'highpass', 1800, 1, .1); return y176Later(L, 330, () => { noiseHit(.5, 'bandpass', 420, 7, .4); y176Out('target', '石は、的の真ん中に当たった。……金属の響きが、いつまでも止まない。足もとまで、震えている。', 1.8); }); }
  if (y.op >= 1) return y.taken || y176Take(y, L); if (L.code && !y.tried && !y.noisy) return y176Code(y, '1111'); y176Pad(y);
}
const y176Key = y => y.odd ? String(y.no) : '1111';
async function y176Pad(y) {
  const L = y176; talkOpen(); const l = L.code && !y.tried ? ['1111 を入れる', '番号を打ち込む', 'やめる'] : ['番号を打ち込む', 'やめる']; const i = await ask(l, '', y.noisy ? '中から、何かが扉をこすっている。……開けると、危険かもしれない。' : `扉の番号札は「${y.no}」。4 桁の暗証番号を求めている。`); if (!y176On(L)) return; if (i === l.length - 1) return talkClose(); let v = '1111'; if (l.length === 2 || i === 1) v = await askText('4 桁の数字', 4); if (!y176On(L)) return; talkClose(); v = v.replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 65248)); if (v) y176Code(y, v);
}
function y176Code(y, v) {
  const L = y176; for (let k = 0; k < Math.min(4, v.length); k++) setTimeout(() => y176On(L) && blip(1180, .05, 'square', .035), k * 95);
  y176Later(L, 470, () => { if (v !== y176Key(y)) { blip(210, .28, 'square', .05); y.tried = v === '1111' || y.tried; return toast(v === '1111' ? `開かない。この扉は、番号が違うらしい。……番号札には「${y.no}」とある。` : '開かない。', 4); } blip(1560, .09, 'square', .04); noiseHit(.08, 'bandpass', 1900, 5, .25); if (v === '1111' && !L.code) { L.code = true; toast('1111 で開いた。……ほかの扉も、同じ番号かもしれない。', 4.5); } L.anim = y; y.opening = true; noiseHit(1.15, 'bandpass', 620, 2.2, .3, .08); noiseHit(1.1, 'highpass', 2600, 1.5, .07, .06); });
}
function y176Doors(dt) { const L = y176, y = L.anim; if (!y) return; y.op = Math.min(1, y.op + dt / 1.05); y.s.q = [y.op < 1 || !y.s.q[0] ? ydMake(level176, y.s, 0) : null, y.s.q[1]]; if (y.op < 1) return; y.s.q = [null, null]; yaBake(level176, [[0, y.s], [99, y.s]], 99); L.anim = null; noiseHit(.12, 'lowpass', 300, 1, .4); if (y.noisy) return y176Later(L, 350, () => y176Bad(y, '奥には、何もいない。……音だけが、すぐ後ろへ回りこんだ。')); const s = { none: '空だ。床に、四角い物を置いていた跡だけが残っている。', poster: '荷物の奥に、色あせたポスターが貼ってある。石で出来た、遺跡の絵だ。', doll: '……人が立っている、と思った。頭の無い、マネキンだ。', face: '顔の無いマネキンが、一つだけ、こちらを向いて立っている。' }[y.it]; if (s) toast(s, 4.5); }
function y176Take(y, L) {
  const take = () => { y.taken = true; y.s.q = [null, null]; yaBake(level176, [[0, y.s], [99, y.s]], 99); rustle(); }, r = y.no % 3; switch (y.it) {
    case 'water': take(); l110s.bagW += 2; l110Save(); return toast(`封の切れていない水と、アーモンドウォーターだ。……これは、飲める。${l36Bag()}`, 4.5);
    case 'food': take(); l110s.bagF += 2; l110Save(); return toast(`缶詰だ。へこみも、さびも無い。${l36Bag()}`, 4.5);
    case 'flare': take(); L.fl += 2; return toast(`発煙筒を 2 本見つけた。（${L.fl} 本）\n何かがうなっている方へ、投げればいい。`, 4.5);
    case 'tool': take(); addBattery(.5); return toast(['工具のあいだに、電池が入っていた。ライトに使えそうだ。', '弾の無い信号拳銃と、電池だ。……電池だけ、もらっておく。', '工具箱の底に、電池が転がっていた。'][r], 4.5);
    case 'parts': return toast(['歯車と、軸と、太い管だ。何の機械だったのかは、わからない。', '油の付いた部品だ。……ごく最近、だれかが磨いたように光っている。', '機械の部品だ。持ち歩くには、重すぎる。'][r], 4);
    case 'bottle': return toast('水銀のような粒と、油の膜と、甘いアーモンドの匂い。……いろいろな物が混ざっている。飲んではいけない。', 5);
    case 'rot': return toast('食料だった物だ。もう、元の形がわからない。……ひどい匂いがする。', 4);
    case 'doll': return toast(['頭の無いマネキンだ。首の断面は、はじめから付いていなかったように、なめらかだ。', 'マネキンの手が、少しだけ持ち上がっている。……さっきからだろうか。', 'どのマネキンにも、頭が無い。値札も、店の名前も無い。'][r], 4.5);
    case 'cloth': return toast(['知らない人の上着だ。袖口が、すり切れている。', '子供の服と、大人の服が、同じ数だけ掛けてある。', '畳まれた服の上に、名札がある。文字は、にじんで読めない。'][r], 4);
    case 'furn': return toast(['小さな机と、椅子だ。引っ越しの途中のまま、止まっている。', '椅子の座面が、まだ少しくぼんでいる。', '机の裏に、鉛筆で背くらべの線が引いてある。'][r], 4);
    case 'poster': noiseHit(.3, 'bandpass', 1500, 3, .1, .05); return y176Out('poster', '指先が、紙の中へ沈んだ。……乾いた土の匂いがする。石の壁が、すぐそこにある。', 2, '#e8dcc4');
    case 'face': return y176Out('doll', '抱きしめると、体温があった。……いつの間にか、まわりに、大勢が立っている。', 2);
  }
}
const Y176_BASE = {
  cot: (u, L) => { L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.4); rustle(); y176Later(L, 2400, () => { L.day0 += .2; L.hp = 3; L.rest = 0; level176.beast = null; L.bT = 20; L.busy = false; state = 'game'; fadeTo(0, 1.6); toast('少し眠った。柵の外で、一度だけ、うなり声がした気がする。……体は、だいぶ軽い。', 5); }); },
  desk: (u, L) => { noiseHit(1.6, 'bandpass', 1700, 1.4, .1, .1); toast(['「……街灯の消えている所には、入るな。くり返す……」', '「……はじめから開いている扉は、開けたやつがいる、ということだ。のぞくな……」', '「……うなり声がしたら、そっちへ発煙筒を投げろ。明るい所までは来ない……」'][L.radio = ((L.radio ?? -1) + 1) % 3] + '\n録音のようだ。同じ所を、くり返している。', 5.5); },
  gen: () => toast('小さな発電機だ。止まっているのに、まだ、ほんのり温かい。', 4),
  crate: (u, L) => { (L.got ||= {})[u.base] = 1; L.fl += 2; l110s.bagW++; l110s.bagF++; l110Save(); noiseHit(.14, 'bandpass', 700, 3, .2); toast(`「必要な分だけ、どうぞ」と書いてある。発煙筒を 2 本（${L.fl} 本）と、水と食べ物をもらった。${l36Bag()}`, 5); },
  board: (u, L) => { L.code = true; rustle(); openReader(['<h3>前哨基地からのお知らせ</h3><p>・扉の番号は、だいたい <b>1111</b>。だめなら、扉の番号札の数字を、そのまま入れてみること。</p><p>・はじめから開いている扉と、音のする扉には、さわらない。入った人は、だれも戻っていない。</p><p>・瓶の中身は飲まない。封の切れていない物だけ。</p>', '<h3>見回りの記録</h3><p>・黒地に<b>丸と三角の印</b>を付けた扉は、中を確かめてある。奥の壁に、遺跡のポスターがある。触ると、石の遺跡へ出る。</p><p>・街灯の消えた一帯は、夜は通らない。うなり声がしたら、発煙筒を投げるか、ライトを向けて、明るい所まで走る。</p><p>・家やビルが見えても、近づかない。あれは、形が定まっていない。</p>'], 0); },
};
// ================= 出ていく =================
function y176Leave(name, text, sec, col, how) { const L = y176; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); doGlitch(.4); toast(text, 4.5); fadeTo(1, sec, col); y176Later(L, sec * 1000 + 800, () => { animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; l20Go(name, how); }); }
function y176Out(o, text, sec = 1.8, col = '#000') { if (l20Has(Y176_OUT[o])) y176Leave(Y176_OUT[o], text, sec, col, 'l176'); }
function y176Bad(y, text) { const l = Y176_BAD.filter(n => l20Has(n)); if (!l.length) return toast('奥は、行き止まりだ。', 3); staticBurst(.6, .16); noiseHit(1.6, 'lowpass', 90, 1, .5, .5); y176Leave(l[y.no % l.length], text, 1.7, '#000', 'l176'); }
// 形の定まらない建物：近づくほど、映像が乱れ、体に響く
function y176Glitch(dt) { const L = y176, w = level176; let d = 99; for (const o of w.spots.houses) d = Math.min(d, y176D(o)); if (d < 9) y176Say('house', '建物だ。……輪郭が、定まらない。窓の数が、見るたびに違う。', 5); if (d > 4.6) return void (L.warp = 0); if ((L.warp -= dt) < 0) { L.warp = 1.1 + Math.random(); doGlitch(.25 + Math.random() * .3); staticBurst(.2, .08); L.near = (L.near || 0) + 1; if (L.near % 5 === 4 && !cheat.god) { toast('頭の奥が、しびれる。……ここから、離れたほうがいい。', 3); y176Hurt('建物の輪郭が、こちらまで広がってきた。', true); } } }
function y176Hurt(end, soft) { const L = y176; if (cheat.god || L.hurtT > 0 || L.busy) return; L.hurtT = 2.5; L.hp--; L.rest = 0; doGlitch(.7); if (!soft) { noiseHit(.25, 'lowpass', 220, 1, .7, .004); cam.pitch = -PH * .2; } if (L.hp <= 0) y176End(end); }
function y176End(jp) { const L = y176; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); doGlitch(1); staticBurst(1.2, .2); fadeTo(1, 1.6); y176Later(L, 2300, () => { animFn = null; fxFilter = ''; moveMul = 1; unlockMouse(); showMsg(`<div>SIGNAL LOST</div><div class="jp">${jp}<br>……カメラは、鍵の掛かったコンテナの中から見つかった。</div><div class="k">PRESS ENTER</div>`, () => MP.active ? enterLevel176('rewind') : backToTitle()); }); }
// ================= 獣と発煙筒 =================
const y176Threat = () => { const b = level176 && level176.beast; return !!(b && b.st !== 'flee' && b.k > .3 && y176D(b) < 9); };
function y176Throw() { const L = y176, w = level176, b = w.beast; if (L.fl <= 0) return; L.fl--; const X = cam.x - YD.M, Y = cam.y - YD.M, a = b ? Math.atan2(ydW(b.y - Y), ydW(b.x - X)) : cam.a, d = b ? Math.min(5, Math.max(1.4, y176D(b) * .8)) : 4; let r = .3; while (r < d && w.hAt(X + Math.cos(a) * (r + .15), Y + Math.sin(a) * (r + .15)) < .3) r += .1; w.flares.push({ x: X, y: Y, x0: X, y0: Y, x1: X + Math.cos(a) * r, y1: Y + Math.sin(a) * r, z: w.feet + .5, z0: w.feet + .5, a: a + .8, t: 0, k: 0 }); noiseHit(.7, 'highpass', 2400, 1, .2, .02); toast('発煙筒を擦って、暗がりへ投げた。', 2.5); }
function y176Flares(dt) { const L = y176, w = level176; for (const f of w.flares) { f.t += dt; const u = Math.min(1, f.t / .65); f.x = f.x0 + (f.x1 - f.x0) * u; f.y = f.y0 + (f.y1 - f.y0) * u; f.z = u < 1 ? f.z0 * (1 - u) + Math.sin(u * 3.14) * .7 : .0; if (u < 1) f.a += dt * 11; f.k = Math.min(1, f.t * 3) * Math.min(1, (34 - f.t) / 6) * (.86 + .14 * Math.sin(f.t * 31) * Math.sin(f.t * 17)); if (f.t < 30 && (f.s = (f.s || 0) - dt) < 0) { f.s = .9; noiseHit(1.1, 'highpass', 3200, .8, .07 / (1 + y176D(f) * .25), .1); } if (u >= 1 && f.t < 30 && w.beast && w.beast.st !== 'flee' && Math.hypot(ydW(f.x - w.beast.x), ydW(f.y - w.beast.y)) < 5.5) y176Flee(f, '赤い光に、獣が身をひるがえした。……爪の音が、遠ざかっていく。'); } w.flares = w.flares.filter(f => f.t < 34); }
function y176Flee(f, s) { const L = y176, b = level176.beast; b.st = 'flee'; b.t = 0; b.fx = f.x; b.fy = f.y; blip(300, .3, 'sawtooth', .04); noiseHit(.4, 'bandpass', 700, 3, .25); toast(s, 4); }
const y176Lit = (x, y) => { const w = level176; return w.night < .6 || w.lampAt(x, y) * w.on > .3; };
function y176Beast(dt) {
  const L = y176, w = level176, X = cam.x - YD.M, Y = cam.y - YD.M; let b = w.beast; const dk = w.dark[(ydB(Y) >> 4) * 4 + (ydB(X) >> 4)], play = state === 'game' && !L.busy;
  if (!b) { if (play && dk && w.night > .7 && w.feet < .3 && !y176Lit(X, Y) && (L.bT -= dt) < 0) { const F = y176Field(X, Y); L.bT = 2; for (let t = 0; t < 40; t++) { const a = Math.random() * 6.283, d = 8 + Math.random() * 5, x = ydB(X + Math.cos(a) * d), y = ydB(Y + Math.sin(a) * d); if (F[Math.floor(y * 2.5) * 160 + Math.floor(x * 2.5)] > 12 && y176Free(x, y) && !y176Lit(x, y)) { w.beast = { x, y, a: a + 3.14, g: 0, v: 0, k: 0, t: 0, st: 'stalk', crouch: 1, open: 0, dir: Math.random() < .5 ? 1 : -1 }; L.growl = 0; break; } } } return; }
  b.t += dt; const dx = ydW(X - b.x), dy = ydW(Y - b.y), d = Math.hypot(dx, dy); b.k = b.st === 'flee' && b.t > 3.5 ? 0 : 1; if (b.st === 'flee' && b.t > 4 || d > 24 || w.night < .5) { w.beast = null; L.bT = 45 + Math.random() * 30; return; } if (!play) { b.v *= .9; return; }
  if ((L.growl -= dt) < 0 && b.st !== 'flee') { L.growl = b.st === 'rush' ? .7 : 2.4 + Math.random(); const v = Math.max(.15, 1 - d / 15); noiseHit(1.1, 'lowpass', 160, 5, .8 * v, .2); blip(62 + Math.random() * 10, 1, 'sawtooth', .07 * v); blip(66, .9, 'sawtooth', .05 * v); y176Say('growl', '暗がりの奥で、低いうなり声がした。……狼に、似ている。', 4.5); }
  // ビデオライトを正面から向けられると、ひるむ
  if (vlight.on && b.st !== 'flee' && d < 5 && (-dx * Math.cos(cam.a) - dy * Math.sin(cam.a)) / d > .93) { b.glare = (b.glare || 0) + dt; if (b.glare > .9) return y176Flee({ x: X, y: Y }, 'ライトの光に、獣が目をそらした。……低くうなりながら、闇へ下がっていく。'); } else b.glare = 0;
  const safe = y176Lit(X, Y) || w.feet > .3; let ta = Math.atan2(dy, dx), sp = 0; if (b.st === 'stalk') { sp = d > 5 ? .8 : .25; if (d < 6) { ta += b.dir * 1.35; sp = .6; } if (b.t > 7 && !safe && d < 7.5) { b.st = 'rush'; b.t = 0; L.growl = 0; toast('来る。', 1.5); } } else if (b.st === 'rush') { sp = safe ? 0 : 2.15; if (safe) { b.st = 'stalk'; b.t = 1; y176Say('light', '獣は、街灯の光の手前で止まった。……明るい所までは、来ないらしい。', 4.5); } else if (d < .75) { y176Hurt('暗がりから、四本足の何かが飛びかかってくる。……テープは、うなり声で終わっている。'); b.st = 'back'; b.t = 0; if (!L.busy) toast(L.hp > 1 ? '腕に、焼けるような痛みが走った。……明るい所へ。' : '足が、もつれる。次は、もう……', 3.5); } } else if (b.st === 'back') { ta += 3.14; sp = 1.8; if (b.t > 2.2) { b.st = 'stalk'; b.t = 2; } } else { ta = Math.atan2(ydW(b.y - b.fy), ydW(b.x - b.fx)); sp = 2.9; }
  // 見えない所にいるときは、道順をたどる
  if ((b.st === 'rush' || b.st === 'stalk' && d > 5) && sp > 0) { if ((b.way = (b.way || 0) - dt) < 0) { b.way = .4; b.fld = y176Field(X, Y); } const h = y176Next(b); if (h !== null) ta = h; }
  if (b.st === 'rush' && b.t > 14) { b.st = 'stalk'; b.t = 0; }
  // 壁を避けて進む
  let ok = false; for (const o of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3]) { const a = ta + o * (b.dir || 1), x = b.x + Math.cos(a) * (sp * dt + .04), y = b.y + Math.sin(a) * (sp * dt + .04); if (!y176Free(x, y) || (b.st !== 'flee' && b.st !== 'back' && y176Lit(x, y) && !y176Lit(b.x, b.y))) continue; b.x = ydB(b.x + Math.cos(a) * sp * dt); b.y = ydB(b.y + Math.sin(a) * sp * dt); const q = Math.atan2(Math.sin(a - b.a), Math.cos(a - b.a)); b.a += q * (1 - Math.exp(-dt * 8)); ok = sp > 0; break; }
  if (!ok) { b.dir *= -1; const q = Math.atan2(Math.sin(Math.atan2(dy, dx) - b.a), Math.cos(Math.atan2(dy, dx) - b.a)); b.a += q * (1 - Math.exp(-dt * 4)); } b.v += ((ok ? Math.min(1, sp / 1.8) : 0) - b.v) * (1 - Math.exp(-dt * 8)); b.g += dt * (ok ? 3 + sp * 5 : 0); b.crouch += ((b.st === 'stalk' ? 1 : 0) - b.crouch) * (1 - Math.exp(-dt * 5)); b.open = b.st === 'rush' ? 1 : .3 + .3 * Math.sin(b.t * 2);
}
function y176Free(x, y) { const w = level176; if (w.hAt(x, y) > .1) return false; for (let k = 0; k < 8; k++) if (w.hAt(x + Math.cos(k * .7854) * .24, y + Math.sin(k * .7854) * .24) > .1) return false; return true; }
// 道順：プレイヤーからの歩数の地図（0.4 マスごと。明るい所は通らない）
function y176Field(X, Y) {
  const w = level176, N = 160, S = 2.5, R = 40; if (!w.free) { w.free = new Uint8Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) w.free[j * N + i] = y176Free((i + .5) / S, (j + .5) / S) && w.lampAt((i + .5) / S, (j + .5) / S) <= .3 ? 1 : 0; }
  const f = new Int16Array(N * N).fill(-1), q = [], ci = Math.floor(ydB(X) * S), cj = Math.floor(ydB(Y) * S); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = (cj + j + N) % N * N + (ci + i + N) % N; f[k] = 0; q.push(k); }
  for (let h = 0; h < q.length; h++) { const k = q[h], i = k % N, j = k / N | 0; if (f[k] > R * 2) break; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (j + b + N) % N * N + (i + a + N) % N; if (f[n] < 0 && w.free[n]) { f[n] = f[k] + 1; q.push(n); } } } return f;
}
function y176Next(b) { const f = b.fld, N = 160, S = 2.5, i = Math.floor(b.x * S), j = Math.floor(b.y * S), c = f[(j + N) % N * N + (i + N) % N]; let best = c < 0 ? 1e9 : c, h = null; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const at = (a, d) => f[(j + d + N) % N * N + (i + a + N) % N], v = at(x, y); if (v < 0 || v >= best || (x && y && (at(x, 0) < 0 || at(0, y) < 0))) continue; best = v; h = Math.atan2(ydW((j + y + .5) / S - b.y), ydW((i + x + .5) / S - b.x)); } return best > 1 ? h : null; }
function y176Sound(dt) {
  const L = y176, w = level176; if ((L.amb -= dt) < 0) { L.amb = 4 + Math.random() * 2.5; noiseHit(5.5, 'lowpass', 240, .6, .05, 2); if (w.rain > .05) { noiseHit(6.5, 'highpass', 2200, .4, .05 * w.rain, 1.6); noiseHit(6.5, 'bandpass', 900, .5, .055 * w.rain, 1.6); } if (Math.random() < .3) noiseHit(1.4, 'bandpass', 240 + Math.random() * 120, 14, .12, .3); }
  if ((L.knock -= dt) < 0) { L.knock = 2.6 + Math.random() * 3; for (const y of w.noisy) { const d = y176D(y); if (d > 8 || y.op) continue; const v = (1 - d / 8) ** 1.5; cap('扉を叩く音', Math.atan2(ydW(y.y + YD.M - cam.y), ydW(y.x + YD.M - cam.x))); for (let k = 0, n = 2 + (Math.random() * 3 | 0); k < n; k++) y176Later(L, k * 230, () => { noiseHit(.16, 'bandpass', 330, 5, .5 * v, .004); noiseHit(.3, 'highpass', 2100, 4, .05 * v, .02); }); if (d < 3) y176Say('noisy', '扉の内側から、音がする。……風では、ない。', 4); break; } }
  let l = 9; for (const o of w.lamps) l = Math.min(l, y176D(o)); if (w.on > .3 && l < 2.6 && (L.hum = (L.hum || 0) - dt) < 0) { L.hum = .9; blip(120, 1, 'sine', .01 * (1 - l / 2.6)); }
}
