// ---------- Level 69η（廃キャンプ場） ----------
// ・真夜中の白樺の森。テントのランタンだけが光る。まわりで笑い声や足音がするが、姿は無い
// ・入口：Level 9・11・20η・64η・178η ／ 出口：3 日眠る（9）・ランタンが消える（6）・歩き続ける（-100）・まれな雨（9η）
let level69n = null;

function enterLevel69n(how) {
  const w = level69n = buildLevel69n(levelSeed()); w.seed = lastSeed;
  const L = bkEnter('level69n', w, 'LEVEL 69η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '白樺の森。空は真っ黒で、後ろの小さなテントだけが、ぼんやり明るい。' });
  Object.assign(L, { days: 0, walk: 0, px: null, py: 0, snd: 8, rainAt: 240, rain: bkRain(w, l69nTex().paint), out: 0, off: 0 });
}
function updateLevel69n(dt) {
  const s = bkTick('level69n', dt); if (!s) return; const { L, x, y } = s;
  if (Math.hypot(x - 16, y - 16) > 12) bkSay('far', 'テントの明かりが、もう見えない。木の肌だけが、白く浮かんでいる。');
  // 歩き続けた距離（立ち止まると戻る）
  if (L.px !== null) { let d = Math.hypot(cam.x - L.px, cam.y - L.py); if (d > 4) d = 0; if (d > .002) { L.walk += d; L.off = 0; } else if ((L.off += dt) > 2) L.walk = 0; }
  L.px = cam.x; L.py = cam.y;
  if (L.walk > 220 && !L.busy) { L.walk = 0; if (l20Has('Level -100')) return bkGo('Level -100', 'まっすぐ歩き続けた。いつのまにか、足音の響き方が変わっていた。'); toast('どこまで歩いても、同じ木が続く。', 4); }
  if ((L.snd -= dt) < 0) { L.snd = 11 + Math.random() * 14; const k = Math.random() * 3 | 0;
    if (k === 0) { for (let i = 0; i < 5; i++) setTimeout(() => bkL === L && blip(520 + Math.random() * 240, .1, 'triangle', .018), i * 130); toast('……どこかで、子どものような笑い声がした。', 3); }
    else if (k === 1) { for (let i = 0; i < 4; i++) setTimeout(() => bkL === L && noiseHit(.12, 'lowpass', 240, 1, .09, .01), i * 520); toast('すぐ後ろで、落ち葉を踏む音がした。', 3); }
    else toast(['足もとを、影が横切った気がする。', '焼いた菓子のような匂いがする。', '急に、鉄のような匂いがした。'][Math.random() * 3 | 0], 3.5); }
  if (L.t > L.rainAt && L.rain.off && !L.busy) { if (Math.random() < .35) { L.rain.off = false; L.out = L.t + 14; toast('雨が降り出した。……空の端が、白みはじめている。', 5); } L.rainAt = L.t + 200; }
  if (L.out && L.t > L.out && !L.busy) { L.out = 0; bkGo('Level 9 η', '夜が明けた。あたりは、雨の公園になっていた。'); }
  setPrompt(useLabel());
}
bkUses('level69n', {
  lantern: ['ランタンを吹き消す', () => bkGo('Level 6', '明かりが消えた。何も見えない。')],
  water: bkTake('アーモンドウォーターを飲む', ['アーモンドウォーター'], () => '冷えた水を飲んだ。瓶は、また 2 本に戻っている。'),
  duck: ['アヒルのおもちゃを押す', () => { blip(880, .18, 'square', .06); toast('キュウ、と鳴った。森の笑い声が、少しだけ止んだ。', 3.5); }],
});
// テントの中で眠ると、1 日が過ぎる。3 日目に出ると、Level 9 の家の前
SPRITE_USE.level69n = (use => s => {
  const L = bkL; if (s.o !== 'sleep') return use(s); if (!L || L.busy) return;
  L.busy = true; state = 'transition'; setPrompt(''); fadeTo(1, 1.5);
  setTimeout(() => { if (bkL !== L) return; L.days++; L.walk = 0; if (L.days >= 3) { L.busy = false; bkGo('Level 9', 'テントを出ると、目の前に一軒家の玄関があった。'); if (!L.busy) { fadeTo(0, 1.5); state = 'game'; } return; } fadeTo(0, 2); L.busy = false; state = 'game'; toast(`目が覚めた。外は、まだ真夜中だ。（${L.days} 日目）`, 4.5); }, 2200);
})(SPRITE_USE.level69n);
SPRITE_LABEL.level69n = (lab => s => s.o === 'sleep' ? (bkL && !bkL.busy ? '[E] テントで眠る' : '') : lab(s))(SPRITE_LABEL.level69n);
