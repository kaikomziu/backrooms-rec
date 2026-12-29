// ---------- Level 162η（ネオンパラダイス） ----------
// ・ネオンに染まったカラオケの複合施設。どこまでも続く（1 区画ぶん歩くごとに送り返す）。異常な存在はいない
// ・入口：Level 0 の、ネオンに照らされた扉 ／ Level 6.1η の「EXIT」のネオンの扉（どちらも js/game 側の置き方は各階層）
// ・出口：番号の扉（その番号の階層）／ 通路の継ぎ目に外れ落ちる（Level 0）／ 案内の人に頼る ／ EXIT・銭湯の扉（行き先が出来ると開く）
let level162n = null, v162n = null;
const r162On = L => scene === 'level162n' && v162n === L, r162Later = (L, ms, f) => setTimeout(() => { if (r162On(L)) f(); }, ms);
const r162Say = (id, s, sec = 5) => { const L = v162n; if (L.msg[id] || L.quiet > L.t) return false; L.msg[id] = 1; L.quiet = L.t + sec + 1; toast(s, sec); return true; };

function enterLevel162n(how) {
  const w = level162n = buildLevel162n(levelSeed()); w.seed = lastSeed; world = w; scene = 'level162n'; animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false;
  const L = v162n = { t: 0, msg: {}, quiet: 0, busy: false, sing: null, took: {}, foot: 0, beat: 0 };
  // ミラーボールの光：歌っている間だけ、色の点が回る
  w.parts.push(w.spots = { x: 0, y: 0, r: 4, far: 30, ext: true, q: [], dyn: () => r162Spots(w, L) });
  setLevelName('LEVEL 162η'); saveProgress('level162n'); placePlayer(how === 'l61n' ? w.spawnHall : w.spawn); cam.h = w.eye;
  state = 'transition'; if (!settings.calm) doGlitch(.3); fadeTo(0, 2.2); r162Later(L, 1000, () => { if (state === 'transition' && !L.busy) state = 'game'; });
  const m = { rewind: '……テープは、ここから続いている。どこかの部屋で、伴奏が鳴っている。', l61n: '扉の先は、赤と青の通路だった。……壁の向こうから、曲がいくつも聞こえる。' };
  r162Later(L, 1700, () => { L.quiet = L.t + 6; toast(m[how] || '赤い明かり。白いソファー。……だれかが、歌いおわったばかりのような部屋だ。', 5.5); });
}
function r162Spots(w, L) {
  const S = L.sing; if (!S) return []; const t = performance.now() / 1000, [mx, my] = S.room, out = w.spotQ ||= [], n = LDM ? 14 : 34, W2 = w.w2 ||= { near: r162Tex().white, far: r162Tex().white };
  while (out.length < n) out.push({ P: new Array(12).fill(0), U: [0, 0, 1, 0, 1, 1, 0, 1], L: new Array(12).fill(1.3), nx: 0, ny: 0, nz: 1, two: true, tex: W2, cr: 1, cg: 1, cb: 1 });
  w.spots.x = mx; w.spots.y = my;
  out.forEach((q, i) => { const a = i * 2.399 + t * (.5 + (i % 3) * .08), r = .35 + (i % 7) * .27, x = mx + Math.cos(a) * r * 1.25, y = my + Math.sin(a) * r, s = .045, top = i % 2, z = top ? .994 : .004, c = [C162.pink, C162.cyan, C162.yel, C162.white, C162.grn][i % 5]; q.P.splice(0, 12, x - s, y - s, z, x + s, y - s, z, x + s, y + s, z, x - s, y + s, z); q.cr = c[0] / 200; q.cg = c[1] / 200; q.cb = c[2] / 200; q.nz = top ? -1 : 1; });
  return out;
}

function updateLevel162n(dt) {
  const L = v162n, w = level162n; if (!L || !w) return; L.t += dt; if (state !== 'game') return;
  const { P } = R162;
  // 1 区画ぶんを越えたら、同じ形の所へ送り返す
  for (const k of ['x', 'y']) { if (cam[k] < P) { cam[k] += P; L.moved = k; } else if (cam[k] >= P * 2) { cam[k] -= P; L.moved = k; } }
  const lx = cam.x % P, ly = cam.y % P, i = (cam.y | 0) * w.MW + (cam.x | 0), z = w.zone[i];
  if (L.sing) { const [mx, my] = L.sing.room; if (Math.hypot(cam.x - mx, cam.y - my) > 4) { L.sing = null; toast('伴奏が、途中で止まった。', 3); } else r162Sing(L, dt); }
  if (z === 2) { r162Say('hall', '曲が、何重にも重なって鳴っている。照明が点滅する。……長居はしないほうがいい。', 5.5); if (!settings.calm && (L.flash = (L.flash || 0) - dt) < 0) { L.flash = .5; lightLevel = .7 + Math.random() * .55; } } else lightLevel = 1;
  if (z === 1) r162Say('room', 'テーブルの上に、曲を選ぶ端末とマイク。……電池の要らないもののようだ。', 5);
  if (L.t > 40) r162Say('gaze', '……今、だれかに見られていた気がする。気にするほどでもない。', 4.5);
  // 曲：部屋の外では、遠くの音がこもって聞こえる。大広間では重なる
  if (!L.sing && (L.beat -= dt) < 0) { L.beat = z === 2 ? .14 : .36; const n = [262, 330, 392, 440, 392, 330, 294, 349][(L.note = (L.note || 0) + 1) % 8]; if (z === 2) { blip(n * (1 + (L.note % 3) * .5), .12, 'square', .03); if (L.note % 2) noiseHit(.1, 'lowpass', 140, 1, .28, .003); } else if (z === 1) blip(n, .2, 'triangle', .022); else if (L.note % 2) noiseHit(.12, 'lowpass', 190, 2, .09, .004); }
  // 通路の継ぎ目：踏みつづけると、外れ落ちる
  if (l20Has('Level 0') && lx > 15.3 && lx < 16.7 && ly > 8.2 && ly < 8.6 && !L.busy) { L.seam = (L.seam || 0) + dt; r162Say('seam', '床の継ぎ目が、やわらかい。', 2.5); if (L.seam > 1.2) { const to = ['Level 0', 'Level 0.1', 'Level 1'].filter(n => l20Has(n)); return r162Go(to[Math.random() * to.length | 0], '足が、床をすり抜けた。'); } } else L.seam = 0;
  setPrompt(useLabel());
}
function r162Go(to, text, how = 'l162') { const L = v162n; if (L.busy) return; L.busy = true; state = 'transition'; setPrompt(''); if (TALK.on) talkClose(); L.sing = null; toast(text, 4); fadeTo(1, 1.8); r162Later(L, 2600, () => { animFn = null; fxFilter = ''; lightLevel = 1; l20Go(to, how); }); }

// ---------- 歌う（曲も歌詞も、この階層だけの架空のもの） ----------
const R162_SONG = [
  { t: '赤いあかりの帰り道', k: [392, 440, 494, 440, 392, 330, 294, 330], l: ['♪ 赤いあかりが　ともる廊下で', '♪ きみの声だけ　たどって歩く', '♪ 番号の扉　いくつ過ぎても', '♪ 帰る場所なら　きっとあるから'] },
  { t: 'ミラーボールの朝', k: [523, 587, 659, 587, 523, 440, 494, 523], l: ['♪ くるくる回る　銀色の粒', '♪ 眠らない部屋に　朝を呼ぶ', '♪ 手を振れば　壁も歌いだす', '♪ まだ帰らない　もう一曲だけ'] },
  { t: '204号室より', k: [330, 392, 440, 392, 494, 440, 392, 330], l: ['♪ ソファーの端で　冷めた水', '♪ 選びかけた　あの曲のまま', '♪ だれもいない　拍手が聞こえる', '♪ ここにいたこと　忘れないでね'] }];
async function r162Pick(s) {
  const L = v162n; if (L.sing) { L.sing = null; return toast('演奏を止めた。', 2.5); } talkOpen(); const k = await ask([...R162_SONG.map(o => o.t), 'やめる'], '', '端末の画面に、曲の名前が並んでいる。'); if (v162n !== L) return; if (TALK.on) talkClose(); const song = R162_SONG[k]; if (!song) return;
  L.sing = { song, room: s.room, t: 0, line: -1, n: 0, next: 0 }; level162n.spots.x = s.room[0]; level162n.spots.y = s.room[1];   // 光を描くかどうかは、この位置で決まる
}
function r162Sing(L, dt) {
  const S = L.sing; S.t += dt; if ((S.next -= dt) < 0) { S.next = .32; const f = S.song.k[S.n++ % S.song.k.length]; blip(f, .3, 'triangle', .05); if (S.n % 4 === 1) blip(f / 2, .5, 'sine', .04); if (S.n % 2) noiseHit(.06, 'highpass', 5000, 1, .035, .002); }
  const line = Math.floor(S.t / 4.2); if (line !== S.line) { S.line = line; if (line < S.song.l.length) toast(S.song.l[line], 4); else { L.sing = null; toast(`「${S.song.t}」を歌いおえた。……胸が、すこし軽い。`, 4.5); } }
}
// ---------- 案内の人 ----------
async function r162Guide() {
  const L = v162n, N = '案内の人'; talkOpen(); const end = () => { if (TALK.on) talkClose(); };
  if (!L.met) { L.met = true; await say(N, 'いらっしゃい。……大丈夫、ここには何も出ないよ。\n私たちも、外でひどい目にあって、ここに流れ着いた口でね。'); if (v162n !== L) return; }
  const k = await ask(['物を分けてもらう', '出口を案内してもらう', 'ここのことを聞く', 'また後で'], N, '何がいる？'); if (v162n !== L) return;
  if (k === 0) await say(N, L.gave ? 'さっき渡したぶんがあるだろう。部屋を回れば、ひとりでに湧いてるよ。' : (L.gave = true, 'アーモンドウォーターと、固い栄養の棒だ。持っていきな。'));
  else if (k === 1) { const opts = R162_NUM.filter(([to]) => l20Has(to)); const j = await ask([...opts.map(([, n]) => `${n} 番の扉`), 'やめる'], N, '番号の扉は、その番号の階層に出る。どれにする？'); if (v162n !== L) return; if (opts[j]) { end(); return r162Go(opts[j][0], `案内の人について、「${opts[j][1]}」の扉をくぐった。`); } }
  else if (k === 2) await say(N, '歌える部屋が、いちばん多い。物置には、使える物も、空の缶も湧く。\n大広間は、うるさくて目がくらむから、すすめないな。\n通路の紫の継ぎ目は、踏みつづけると落ちるよ。');
  if (v162n === L) end();
}
const R162_ITEM = ['アーモンドウォーター', 'エネルギーバー', 'ロープと懐中電灯', '弾が 1 発だけ入った拳銃（置いていくことにした）', 'ナイフ（置いていくことにした）', '空の注射器', '何も書かれていない紙切れ', 'からの袋', 'つぶれた空き缶', '壊れたライター'];
const r162Door = (to, text) => ({ label: () => scene === 'level162n' && state === 'game' ? '[E] 扉を開ける' : '', use: () => l20Has(to) ? r162Go(to, text) : toast('鍵がかかっている。', 3) });
R162_NUM.forEach(([to, n], i) => { CELL_USE[240 + 11 + i] = { label: () => scene === 'level162n' && state === 'game' ? `[E] 「${n}」の扉を開ける` : '', use: () => r162Go(to, `「${n}」と書かれた扉を開けた。`) }; });
const r162Exit = () => ['Level 77 η', 'Level 77.01 η', 'Level 77.1 η', 'Level 77.2 η'].filter(n => l20Has(n));
CELL_USE[248] = { label: () => scene === 'level162n' && state === 'game' ? '[E] 「EXIT」の扉を開ける' : '', use: () => { const to = r162Exit(); if (to.length) r162Go(to[Math.random() * to.length | 0], '「EXIT」の扉を開けた。'); else toast('「EXIT」の扉。……向こうは、まだ塗りつぶされたように何もない。開かない。', 4); } };
CELL_USE[249] = { label: () => scene === 'level162n' && state === 'game' ? '[E] 「銭湯」の扉を開ける' : '', use: () => { if (l20Has('Level -178 η')) r162Go('Level -178 η', '湯気の匂いがする扉を開けた。'); } };
SPRITE_LABEL.r162 = s => { const L = v162n; if (!L || L.busy) return ''; return s.o === 'denmoku' ? (L.sing ? '[E] 演奏を止める' : '[E] 曲を入れて歌う') : s.o === 'supply' ? (L.took[s.id] ? '' : '[E] 物資を調べる') : s.o === 'guide' ? '[E] 話しかける' : s.o === 'chair' ? '[E] 椅子に座る' : s.o === 'toilet' ? '[E] 手を洗う' : s.o === 'stairs' ? '[E] 階段を見上げる' : s.o === 'hall' ? '[E] 耳をすます' : ''; };
SPRITE_USE.r162 = s => {
  const L = v162n; if (!L || L.busy) return;
  if (s.o === 'denmoku') r162Pick(s);
  else if (s.o === 'guide') r162Guide();
  else if (s.o === 'supply' && !L.took[s.id]) { L.took[s.id] = 1; rustle(); toast(`${R162_ITEM[Math.random() * R162_ITEM.length | 0]}を見つけた。`, 4); }
  else if (s.o === 'chair') toast('部屋の真ん中に、椅子がひとつだけ。……座ると、遠くの歌が少し大きくなる。', 4.5);
  else if (s.o === 'toilet') { noiseHit(1.2, 'highpass', 2200, .6, .1, .08); toast('水は、ちゃんと出る。鏡には、自分が映っている。', 3.5); }
  else if (s.o === 'stairs') toast('階段の上も、同じ色の天井だ。……この建物に、終わりの階は無いらしい。', 4.5);
  else if (s.o === 'hall') toast('いくつもの曲。どれがどれか、分からない。', 3.5);
};

// ================= 入口：Level 0 の、ネオンに照らされた扉 =================
const T_162DOOR = 218;
function r162Put0(w, seed) {
  if (!l20Key('Level 162 η')) return; const st = w.station, v = l20PlaceDoor(w, T_162DOOR, r162Tex().walls[8], seed ^ 0x162, 14, 70); w.station = st; if (v) w.neonDoor = v;
}
CELL_USE[T_162DOOR] = { label: () => scene === 'level0' && state === 'game' ? '[E] ネオンに照らされた扉を開ける' : '', use: () => {
  const w = level0; if (scene !== 'level0') return; state = 'transition'; setPrompt(''); [392, 494, 587].forEach((f, i) => setTimeout(() => blip(f, .4, 'triangle', .04), i * 180)); toast('黄色い壁に、桃色の光がこぼれている。……扉の向こうから、かすかに曲が聞こえる。', 4); fadeTo(1, 1.8); setTimeout(() => { if (scene === 'level0' && world === w) enterLevel162n('l0'); }, 2600);
} };
