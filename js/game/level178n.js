// ---------- Level 178η（京都の夢） ----------
// ・どこまでも続く、古い日本の宿と温泉。敵はいない。Level 178 と Level 178η は、同じ階層
// ・昼と夜がめぐる（R178_DAY 秒で 1 日）。1 日ごとに天気が決まり、雨の日もある。布団で眠ると、時間が進む
// ・人が休んでいる。親切だが、よそよそしい。大広間の食事はただ
// ・入口：Level 5 の襖 ／ Level 7 のベッドで眠る ／ Level 11 の屋敷 ／ Level 37 で潜る（温泉へ） ／ Level 3999・3008η・420η・6.1η の扉や鳥居 ／ Level 8η の木の床 ／ Level 20η・53η の電車
// ・出口：「遊技場」→ Level 3999 ／「電車」→ Level 20η ／ 炊事場の排気口 → Level 8η ／ 雨の中庭に居続ける・中庭で何日も過ごす → Level 17η ／ 客室で経を唱える・湯の中で古い言葉を話す → Level 420η ／ 襖に体を預ける → Level Fantasy
// ・まだ無い階層への出口は r178Way と R178_DOOR に書いてある。登録されると、次に入ったときから現れる
// ・マルチプレイ：時刻と天気は、全員同じ（世界時計から決まる）
let level178n = null, v178n = null;
const R178_DAY = 600, r178On = L => scene === 'level178n' && v178n === L, r178Later = (L, ms, f) => setTimeout(() => { if (r178On(L)) f(); }, ms);
const r178Say = (id, s, sec = 5) => { const L = v178n; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1; toast(s, sec); return true; };
const r178Hour = () => ((MP.active ? Date.now() / 1000 / R178_DAY : v178n.day) % 1) * 24, r178Night = () => { const h = r178Hour(); return h < 5 || h >= 18.8; };

function enterLevel178n(how) {
  const w = level178n = buildLevel178n(levelSeed()); w.seed = lastSeed; world = w; scene = 'level178n'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false;
  const L = v178n = { t: 0, day: 18.4 / 24, wx: 0, wd: -1, out: -1, msg: {}, quiet: 0, busy: false, wet: 0, stay: 0, px: 0, py: 0, foot: 0, kon: 6, ate: 0, dev: null };
  for (let k = 0; k < 9; k++) w.leaks.push({ p: [w.yu.x + (k % 3 - 1) * 1.05, w.yu.y + ((k / 3 | 0) - 1) * 1.05, .16], n: [0, 0, 1], k: k * .37, big: true });
  const drops = []; for (let k = 0; k < (LDM ? 50 : 130); k++) drops.push({ P: new Array(12).fill(0), U: [.1, .1, .2, .1, .2, .2, .1, .2], L: new Array(12).fill(1), nx: 0, ny: 0, nz: 1, two: true, tex: { near: r178Tex().white, far: r178Tex().white }, cr: .5, cg: .56, cb: .64, s: k * .618 % 1, x: 0, y: 0 });
  w.parts.push(w.rainPart = { x: 0, y: 0, r: 7, far: 30, ext: true, q: [], dyn: () => r178Rain(w, drops) });
  const yu = how === 'l37' || how === 'yu'; setLevelName('LEVEL 178η'); saveProgress('level178n'); placePlayer(yu ? w.onsen : how === 'l3999' || how === 'l20n' ? { x: 26.5, y: R178.Y + .5, a: 0 } : w.spawn); L.px = cam.x; L.py = cam.y; r178Sky(L, w, 0, true);
  state = 'transition'; if (!settings.calm) doGlitch(.3); fadeTo(0, 2.2); r178Later(L, 1000, () => { if (state === 'transition' && !L.busy) state = 'game'; });
  const m = { rewind: '……テープは、ここから続いている。どこかで、竹筒が、石を打った。', l37: '水面から、顔を出した。……熱い。見上げると、灯籠の灯と、夕暮れの空がある。', yu: '目を開けると、別の湯につかっていた。……松の匂いがする。', l3999: '電子音が、背中で途切れた。……板張りの、暗い廊下に立っている。', l20n: '改札を抜けると、足もとが、板張りの廊下に変わった。……発車のベルが、遠ざかっていく。', l53n: '目が覚めると、玄関に座っていた。靴が、きれいにそろえてある。', l7: '目が覚めた。……海の音が、いつのまにか、庭の水の音に変わっている。' };
  r178Later(L, 1700, () => { L.quiet = L.t + 6; toast(m[how] || '木と、畳の匂いがする。……古い宿の、広い玄関だ。だれかが、遠くで食器を片づけている。', 5.5); });
}

// ================= 空・時刻・天気 =================
function r178Sky(L, w, dt, now) {
  if (w.rainPart) { w.rainPart.x = cam.x; w.rainPart.y = cam.y; }
  if (!MP.active) L.day += dt / R178_DAY; const d = Math.floor(MP.active ? Date.now() / 1000 / R178_DAY : L.day); if (d !== L.wd) { L.wd = d; const r = l9Hash(d, w.seed % 9973, 178); L.wx = L.dev ?? (d === 0 ? 0 : r < .12 ? 2 : r < .4 ? 1 : 0); }
  const h = r178Hour(), k = l20Sm(4.8, 7, h) * (1 - l20Sm(17, 19.4, h)), dusk = Math.max(0, 1 - Math.abs(h - 18) / 1.6) + Math.max(0, 1 - Math.abs(h - 5.8) / 1.2), g = L.dev !== null ? L.dev : L.wx, want = h > 9 || d > 0 ? g : 0;
  w.rain += (want - w.rain) * (now ? 1 : 1 - Math.exp(-dt * .3)); const c = Math.min(1, w.rain), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  w.sky = mix(mix(mix([10, 15, 34], [112, 160, 216], k), [92, 78, 120], Math.min(1, dusk) * .7), [96, 102, 110].map(v => v * (.16 + .84 * k)), c * .85); w.skyLow = mix(mix(mix([24, 28, 46], [206, 218, 226], k), [226, 142, 96], Math.min(1, dusk) * .75), [132, 136, 140].map(v => v * (.16 + .84 * k)), c * .85); w.fog = [18 + 40 * k, 15 + 38 * k, 14 + 36 * k];
  const out = (.3 + .62 * k) * (1 - c * .25), q = Math.round(out * 40) / 40; if (now || q !== L.out) { L.out = q; r178Light(w, q); }
}
const r178Garden = (w, x, y) => { const i = (y | 0) * w.MW + (x | 0); return !w.map[i] && !w.ceilMask[i]; };
function r178Rain(w, D) {
  if (w.rain < .08) return []; const t = performance.now() / 1000, out = [], ca = Math.cos(cam.a), sa = Math.sin(cam.a), n = Math.min(D.length, D.length * w.rain * .7), v = .25 + .75 * L178Lum();
  for (let k = 0; k < n; k++) {
    const q = D[k], c = Math.floor(t * 2.3 + q.s), f = t * 2.3 + q.s - c, a = l9Hash(k, c, 3) * 6.283, r = .8 + l9Hash(k, c, 7) * 7, x = cam.x + Math.cos(a) * r, y = cam.y + Math.sin(a) * r; if (!r178Garden(w, x, y)) continue;
    const z = 2.6 * (1 - f), P = q.P, e = .004 + r * .0012; P[0] = P[9] = x + sa * e; P[1] = P[10] = y - ca * e; P[3] = P[6] = x - sa * e; P[4] = P[7] = y + ca * e; P[2] = P[5] = z + .26; P[8] = P[11] = z; q.cr = .5 * v; q.cg = .56 * v; q.cb = .64 * v; out.push(q);
  }
  return out;
}
const L178Lum = () => level178n ? level178n.out : .3;

// ================= 毎フレーム =================
function updateLevel178n(dt) {
  const L = v178n, w = level178n; if (!L || !w) return; L.t += dt; r178Sky(L, w, state === 'game' ? dt : 0); if (state !== 'game' || L.busy) return;
  // 終わらない廊下：4 マスずつ送り返す
  if (cam.x < 11 && cam.y > R178.Y && cam.y < R178.Y + 1) { cam.x += 4; L.px += 4; w.roll++; r178Fill(w); } else if (w.roll && cam.x > 16.5) { cam.x -= 4; L.px -= 4; w.roll--; r178Fill(w); }
  const gd = r178Garden(w, cam.x, cam.y), bath = Math.max(Math.abs(cam.x - w.yu.x), Math.abs(cam.y - w.yu.y)) < 1.7; moveMul = bath ? .5 : 1;
  if (bath) r178Say('yu', '少し熱い湯だ。……肩の力が、抜けていく。', 4.5); if (gd) r178Say('garden', r178Night() ? '灯籠に、灯がともっている。……部屋の明かりが、庭の葉を照らしている。' : '手入れの行き届いた庭だ。小川の水は、かすかに甘い匂いがする。', 5);
  const ox = cam.x - R178.OX; if (ox > 8 && ox < 35 && cam.y < 8.9) r178Say('hall', '何十人も座れる、大広間だ。……だれのぶんとも決まっていない膳が、湯気を立てている。', 5.5); if (ox > 38) r178Say('ice', '息が白い。……氷は、いつ来ても減っていないらしい。', 4.5); else if (ox > 29 && cam.y > 23) r178Say('cook', 'かまどに、火が入っている。……薪も米も、使ったぶんだけ、いつのまにか戻るそうだ。', 5);
  if (w.roll === 2) r178Say('roll', '廊下が、終わらない。……人ひとりぶんの幅のまま、奥へ、奥へと続いている。', 5); if (ox > 8 && ox < 13 && cam.y > 13 && cam.y < 18) r178Say('room', '畳の部屋だ。……テレビは無いのに、Wi-Fi だけは、よくつながる。', 5);
  // 中庭：雨の中に居続ける・何日も過ごすと、森へ
  if (gd && !bath && l20Has('Level 17 η')) { L.stay += dt; if (w.rain > .5) L.wet += dt; if (L.wet > 14) r178Say('wet', '雨が、強くなった気がする。……庭の木が、さっきより多い。', 5); if (L.wet > 45 || L.stay > R178_DAY * 1.6) return r178Go('Level 17 η', '振り返ると、縁側が無い。……どちらを向いても、濡れた木が立っているだけだ。', 'l178n', '#0a1410'); } else L.wet = Math.max(0, L.wet - dt * 2);
  if (gd && w.rain > .5) r178Say('rain', '雨だ。……長く居ると、帰り道がわからなくなると、だれかが言っていた。', 5);
  // 音：竹筒・小川・雨
  L.kon -= dt; const da = Math.atan2(17 - cam.y, R178.OX + 17 - cam.x) - cam.a, dd = Math.hypot(17 - cam.y, R178.OX + 17 - cam.x); if (L.kon < 0) { L.kon = 11 + Math.random() * 9; const v = .26 / (1 + dd * .16); oddNoise(da, .05, 'bandpass', 880, 9, v * 1.6, .002); oddNoise(da, .16, 'bandpass', 430, 6, v, .004); }
  L.am = (L.am || 0) - dt; if (L.am < 0) { L.am = 1.1; oddNoise(da, 1.8, 'bandpass', 1500 + Math.random() * 500, 1.4, .05 / (1 + dd * .2), .5); if (w.rain > .1) noiseHit(1.7, 'bandpass', 2600, .5, Math.min(.12, .06 * w.rain) * (gd ? 1 : .45), .5); }
  if (L.wx === 2 && w.rain > 1.4) { L.th = (L.th ?? 9) - dt; if (L.th < 0) { L.th = 16 + Math.random() * 20; noiseHit(2.6, 'lowpass', 90, 1, .5, .2); } }
  L.px = cam.x; L.py = cam.y; setPrompt(useLabel());
}
function r178Step() {
  const w = level178n, f = w.floorVar[(cam.y | 0) * w.MW + (cam.x | 0)], R = Math.random(), yu = Math.max(Math.abs(cam.x - w.yu.x), Math.abs(cam.y - w.yu.y)) < 1.7;
  if (yu || f === 4) noiseHit(.22, 'bandpass', 700 + R * 260, 1.4, .24, .02); else if (f === 0) noiseHit(.07, 'lowpass', 420 + R * 80, 1, .17); else if (f === 1) { noiseHit(.07, 'bandpass', 300 + R * 70, 2.4, .2); if (R < .16) noiseHit(.16, 'bandpass', 760 + R * 900, 9, .1, .03); } else noiseHit(.08, 'bandpass', f === 3 ? 900 : 1500 + R * 300, 1.1, .16);
}

// ================= 出口 =================
function r178Go(name, text, how = 'l178n', col = '#000', sec = 1.7) {
  const L = v178n; if (L.busy || !l20Has(name)) return false; L.busy = true; state = 'transition'; setPrompt(''); toast(text, 4.5); fadeTo(1, sec, col);
  r178Later(L, sec * 1000 + 900, () => { animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; if (name === 'Level 20 η') enterLevel20n(how); else l20Go(name, how); }); return true;
}
// 玄関・勝手口：時刻と天気で行き先が変わる。行き先がまだ無いときは、外にも同じ場所がある
function r178Way(kind) {
  const n = r178Night(), st = level178n.rain > 1.4, h = r178Hour();
  const c = kind === 'back' ? [n && ['Level 42 η', '戸の外は、月の明るい夜道だった。'], ['Level 4848', '戸の外に、朝の光が差している。']] : [st && ['Level 25 η', '雷が鳴った。……戸の外が、真っ白に光る。'], h > 17 && h < 23 && ['Level 888 η', '祭り囃子が近い。提灯の列が、坂の下まで続いている。'], n && ['Level 69 η', '夜の匂いがする。'], ['Level 118', '戸を引くと、見覚えのない通りに出た。']];
  return c.find(e => e && l20Has(e[0]));
}
const r178Doorway = s => { const k = level178n.roll + 8 - s.j; return s.j * 4 + 2 <= 28 ? [k, r178Door(level178n, k, s.side)] : [k, null]; };
const r178Solid = s => { const x = Math.floor(s.x), y = s.side ? R178.Y + 1 : R178.Y - 1; return level178n.map[y * R178.MW + x] >= R178.D; };
async function r178Ask(list, text) { const L = v178n; L.busy = true; talkOpen(); const k = await ask(list, '', text); if (!r178On(L)) return -1; if (TALK.on) talkClose(); L.busy = false; return k; }

const R178_USE = {
  door: [s => { if (!r178Solid(s)) return ''; const d = r178Doorway(s)[1]; return !d ? '[E] 襖を開ける' : d.t ? `[E] 「${d.t}」の扉を開ける` : { dim: '[E] 薄暗い扉を開ける', west: '[E] 洋風の扉を開ける', wet: '[E] 濡れた障子を開ける', noren: '[E] 暖簾をくぐる' }[d.k]; }, s => {
    const [k, d] = r178Doorway(s); noiseHit(.45, 'bandpass', 620, 2, .2, .06); if (d) return r178Go(d.to, d.x, 'l178n'); toast(['だれもいない客室だ。布団が、きちんとたたんである。', '寝息が聞こえる。……そっと閉めた。', '「はい」と、中から声がした。……間違えたと言うと、「お気になさらず」と返ってきた。', '一人用の、小さな部屋だ。窓の外にも、同じような庭がある。', '中に、また襖がある。その先にも、また襖がある。'][(k * 3 + s.side) % 5], 4); }],
  fusuma: [() => l20Has('Level Fantasy') ? '[E] 襖に、体を預ける' : '[E] 襖にさわる', () => { if (!l20Has('Level Fantasy')) return toast('開かない。……絵の松が、少し揺れた気がした。', 4); if (!settings.calm) doGlitch(.5); r178Go('Level Fantasy', '襖は開かなかった。……体のほうが、紙の向こうへ抜けた。知らない家の、土間の匂いがする。'); }],
  vent: ['[E] 排気口に入る', () => { noiseHit(.3, 'bandpass', 900, 5, .24, .01); r178Go('Level 8 η', '金網を外して、煤けた管を這う。……出口の先で、換気扇が回っている。'); }],
  sutra: ['[E] 経本を開く', async () => { const k = await r178Ask(['声に出して、唱える', '黙って読む', '閉じる'], '見たことのない文字が並んでいる。……なのに、読み方がわかる。'); if (k === 1) return toast('同じ言葉が、何度も出てくる。……意味は、わからない。', 4); if (k) return; if (!settings.calm) fxFilter = 'sepia(.3)'; oddTone(0, [110, 165], 2.6, .09, 'sine', 500); if (!r178Go('Level 420 η', '自分の声が、だんだん、大勢の声になる。……畳が、草に変わっていた。', 'l178n', '#fff', 2.4)) { fxFilter = ''; toast('声が、部屋に吸いこまれていった。', 4); } }],
  yu: ['[E] 肩までつかる', async () => { const list = ['空を見上げる', '頭に浮かんだ、古い言葉を話す', '頭まで潜る', '上がる'], k = await r178Ask(list, '少し熱い。……湯気の向こうで、灯籠の灯がにじんでいる。'); if (k === 0) return toast(level178n.rain > .3 ? '雨が、湯の上で、小さな輪をたくさん作っている。' : r178Night() ? '屋根に切り取られた、四角い夜空だ。……星が、少しだけ見える。' : '屋根に切り取られた、四角い空だ。雲が、ゆっくり流れていく。', 5); if (k === 1) { const to = ['Level 420 η', 'Level -753 η'].filter(n => l20Has(n)); oddTone(0, [98, 147], 2.2, .08, 'sine', 420); if (!to.length || !r178Go(pick(to), '習ったこともない言葉が、口からこぼれていく。……湯が、しだいに、森の泉の色に変わった。', 'l178n', '#dff0ea', 2.4)) toast('湯気が、少し揺れた。', 3); } if (k === 2 && !(Math.random() < .4 && r178Go('Level -753 η', '湯の底が、見えない。……手をかいても、かいても、底に着かない。'))) { l37Splash(.3); toast('底は浅い。……すぐに、息が苦しくなって顔を出した。', 4); } }],
  meal: [s => s.done ? '' : '[E] 膳の前に座って、食べる', s => { s.done = true; s.use = ''; rustle(); r178Later(v178n, 700, () => blip(1900, .05, 'sine', .04)); toast(pick(['焼き魚と、味噌汁と、炊きたてのごはん。……食べ終わると、となりの人が、小さく会釈した。', '湯豆腐と、青菜のおひたし。だしが、体の奥まで染みていく。', '「お代は要りません。そういう決まりですから」……漬物まで、残さず食べた。']), 5.5); if (++v178n.ate === 2) { l110s.bagF++; l110Save(); r178Later(v178n, 5600, () => toast(`おにぎりを、包んで持たせてくれた。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 4)); } }],
  bed: ['[E] 布団で眠る', async () => { if (MP.active) return toast('横になって、天井の木目を見ていた。……少しだけ、眠った。', 4); const k = await r178Ask(['朝まで眠る', '夜まで眠る', 'やめる'], '日なたの匂いがする布団だ。'), L = v178n; if (k !== 0 && k !== 1) return; L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.4); r178Later(L, 2200, () => { const to = k ? 20 : 7, f = (L.day % 1) * 24; L.day += ((to - f + 24) % 24 || 24) / 24; r178Sky(L, level178n, 0, true); fadeTo(0, 1.8); L.busy = false; state = 'game'; toast(level178n.rain > .3 ? '雨の音で、目が覚めた。……枕もとに、水差しが置いてある。' : k ? '目が覚めると、障子の外が暗い。……庭の灯籠に、灯が入っている。' : '障子ごしの、白い光で目が覚めた。だれかが、廊下を掃いている。', 5); }); }],
  river: ['[E] 小川の水をくむ', () => { l37Splash(.15); if (v178n.water) return toast('冷たくて、ほんのり甘い。……鞄の瓶は、もう満たしてある。', 4); v178n.water = 1; l110s.bagW++; l110Save(); toast(`アーモンドウォーターの匂いがする。瓶にくんで、鞄に入れた。（水 ${l110s.bagW}・食べ物 ${l110s.bagF}）`, 5); }],
  desk: ['[E] 宿帳を見る', () => openReader(['<h3>宿帳</h3><p>お名前だけ、お書きください。<br>お代は要りません。<br>掃除と炊事は、手のあいた方で。</p>', `<h3>館内のご案内</h3><p>玄関を上がって左、廊下の奥：${r178Doors().filter(d => d.t).map(d => `「${d.t}」`).join('')}ほか客室<br>正面：中庭・温泉　　右：炊事場・氷室　　中庭の奥：大広間</p>`, '<h3>お願い</h3><p>・雨の日は、中庭に長く居ないでください。戻れなくなった方がいます。<br>・湯の中では、知らない言葉を話さないでください。<br>・客室の経本は、声に出さないでください。<br>・襖にもたれないでください。</p>'], 0)],
  genkan: ['[E] 玄関の戸を引く', () => { noiseHit(.6, 'bandpass', 520, 2, .24, .08); const e = r178Way('genkan'); if (e) return r178Go(e[0], e[1]); toast(['戸の外に、同じ玄関があった。……こちらに背を向けて、だれかが戸を引いている。', '霧で、何も見えない。……一歩出たはずなのに、足もとは、上がりかまちだった。'][(v178n.gn = (v178n.gn || 0) + 1) % 2], 5); }],
  back: ['[E] 勝手口を開ける', () => { const e = r178Way('back'); noiseHit(.4, 'bandpass', 480, 2, .2, .05); if (!e || !r178Go(e[0], e[1])) toast('外から、心張り棒がかけてある。', 3.5); }],
  talk: ['[E] 話しかける', s => r178Talk(s)],
};
SPRITE_LABEL.r178 = s => { if (!v178n || v178n.busy) return ''; const l = R178_USE[s.o][0]; return typeof l === 'function' ? l(s) : l; };
SPRITE_USE.r178 = s => { if (v178n && !v178n.busy) R178_USE[s.o][1](s); };

// ================= 人 =================
const R178_TALK = {
  desk: ['帳場の人', ['いらっしゃいませ。……お一人ですか。お部屋は、空いている所をお使いください。', '夕食は大広間です。温泉は、中庭の真ん中に。……ほかに、ご用は。'], [['ここは、どういう所？', '宿です。いつからあるのかは、だれも知りません。\n旅の途中の方が、休んでいかれます。……それだけです。'], ['外へ出るには？', '玄関を上がって左の廊下に、「遊技場」と「電車」の扉がございます。\n炊事場の排気口から出ていく方も、おられますね。'], ['ずっと、ここに居てもいい？', 'もちろんです。……ただ、ここの者は、あまり踏みこんだ話をいたしません。\n息が詰まるようでしたら、Level 420η の森が、よろしいかと。いつでも、お戻りください。']]],
  cook: ['炊事場の人', ['熱いから、気をつけて。……ああ、いえ、手伝いは足りています。', '割れた皿も、次の朝には棚に戻っているんです。……便利ですよ。ええ、便利です。']], cook2: ['野菜を洗う人', ['大根は、減りません。……減らないものを、毎日洗っています。', '氷室は、右の戸の奥です。上着があったほうが、いいですよ。']],
  eat: ['食事中の人', ['……どうも。', 'ここの味噌汁は、おいしいです。……すみません、それ以上は、うまく言えなくて。']], eat2: ['食事中の人', ['お先に、いただいています。', 'もう半年になります。みなさん、親切で。……でも、名前は、まだだれのも知りません。']], eat3: ['食事中の人', ['となり、空いていますよ。', '客室の窓から、祭りの灯が見えた夜がありました。……だれに聞いても、「そうですか」としか。']],
  clean: ['掃除をする人', ['すみません、すぐ終わりますので。', '襖には、もたれないでくださいね。先週も、ひとり。……いえ、なんでもありません。']], garden: ['縁側の人', ['……いい庭でしょう。', '雨の日に、庭へ出た人がいましてね。\n傘だけ、戻ってきました。……お茶、飲みますか。']],
};
async function r178Talk(s) {
  const L = v178n, T = R178_TALK[s.id]; if (!T || L.busy) return; L.busy = true; talkOpen(); const [N, A, Q] = T, n = L.msg['n' + s.id] = (L.msg['n' + s.id] || 0) + 1; await say(N, A[Math.min(n, A.length) - 1]); if (!r178On(L)) return;
  if (Q) for (;;) { const k = await ask([...Q.map(q => q[0]), 'もういい'], N, '何か、お困りですか。'); if (!r178On(L)) return; if (!(k >= 0 && k < Q.length)) break; await say(N, Q[k][1]); if (!r178On(L)) return; }
  if (TALK.on) talkClose(); L.busy = false;
}
