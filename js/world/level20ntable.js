// ---------- Level 20η（二月駅）の運行表 ----------
// 設定の表を、全部の行そのまま持つ。o：停車 / .：通過 / E：終点 / -：表に記載なし
// 列の順：ホームライナー・特別快速・TLK Backrooms・Interregio η・Regio η・各駅停車（異世界）
// 行き先の階層がゲームに実装されているときだけ、その列車が来て停車する（l20Key が、階層の一覧から自動で確かめる）
// → 新しい階層を LEVEL_LABEL（か MP_LABEL）と MP_WORLDS と enterLevelXX に登録すれば、ここを直さなくても電車が通るようになる
const L20N_TABLE = [
  ['Level -753 η', 'ooooo.'], ['Level -420 η', 'o.ooo.'], ['Level -379 η', '..o...'], ['Level -178 η', 'ooooo.'], ['Level -111 η', 'ooo...'],
  ['Level -69 η', '..o...'], ['Level -45 η', '.oooo.'], ['Level -34 η', '..o...'], ['Level -33 η', 'ooo...'], ['Level -25 η', 'o.o...'],
  ['Level -24 η', '....o.'], ['Level -22 η', '....o.'], ['Level -18 η', 'ooo...'], ['Level -11 η', 'ooo...'], ['Level -5 η', 'o.o...'],
  ['Level -1.5 η', '..o...'], ['Level 6.1 η', 'o..oo.'], ['Level 13 η', 'ooooo.'], ['Level 14 η', '....o.'], ['Level 19 η', '....o.'],
  ['Level 23 η', 'ooooo.'], ['Level 23.1 η', 'ooooo.'], ['Level 23.2 η', 'ooooo.'], ['Level 23.3 η', 'ooooo.'], ['Level 24 η', '....o.'],
  ['Level 24.01 η', '....o.'], ['Level 24.02 η', '....o.'], ['Level 24.03 η', '....o.'], ['Level 24.04 η', '....o.'], ['Level 24.1 η', '....o.'],
  ['Level 28 η', 'o..oo.'], ['Level 30 η', '....o.'], ['Level 36 η', 'o.o...'], ['Level 38 η', '.....o'], ['Level 41 η', '...oo.'],
  ['Level 42.1 η', 'ooo.o.'], ['Level 45 η', '....o.'], ['Level 50 η', 'o..oo.'], ['Level 52 η', '....o.'], ['Level 54 η', 'o...o.'],
  ['Level 56 η', '...oo.'], ['Level 57 η', '....o.'], ['Level 66 η', 'ooo...'], ['Level 68 η', '....o.'], ['Level 73 η', '....o.'],
  ['Level 77 η', 'ooooo.'], ['Level 77.01 η', '...oo.'], ['Level 77.1 η', 'ooooo.'], ['Level 77.2 η', 'ooooo.'], ['Level 93 η', 'o...o.'],
  ['Level 106 η', '....o.'], ['Level 108 η', '.....o'], ['Level 111 η', 'ooo..o'], ['Level 113 η', '.....o'], ['Level 121 η', '....o.'],
  ['Level 132 η', '.....o'], ['Level 146 η', 'ooo...'], ['Level 160 η', '..o...'], ['Level 162 η', '..o...'], ['Level 167 η', '.oooo.'],
  ['Level 177 η', '..ooo.'], ['Level 178 η', 'ooooo.'], ['Level 178.1 η', 'ooooo.'], ['Level 179 η', '..ooo.'], ['Level 180 η', '.oo.o.'],
  ['Level 180.1 η', '....o.'], ['Level 180.2 η', '....o.'], ['Level 180.3 η', '..o.o.'], ['Level 180.4 η', '.oo.o.'], ['Level 181 η', '..ooo.'],
  ['Level 182 η', '....o.'], ['Level 191 η', '.....o'], ['Level 195 η', 'o...o.'], ['Level 196 η', '..o..o'], ['Level 200 η', 'ooooo.'],
  ['Level 203.1 η', '..o.o.'], ['Level 230 η', '.oo...'], ['Level 234 η', '..o...'], ['Level 239 η', 'ooooo.'], ['Level 240 η', '.oo...'],
  ['Level 243 η', 'o.o...'], ['Level 290 η', '.....o'], ['Level 300 η', '.....o'], ['Level 300.1 η', 'o.ooo.'], ['Level 300.2 η', 'o.ooo.'],
  ['Level 339 η', 'ooo...'], ['Level 355 η', 'ooo...'], ['Level 399 η', '..o...'], ['Level 420 η', 'ooooo.'], ['Level 420.1 η', 'ooooo.'],
  ['Level 420.3 η', 'ooooo.'], ['Level 422 η', '....o.'], ['Level 513 η', '.....o'], ['Level 519 η', '..ooo.'], ['Level 519.1 η', '..ooo.'],
  ['Level 519.13 η', '..ooo.'], ['Level 523 η', '....o.'], ['Level 555 η', 'o.....'], ['Level 571 η', '..o...'], ['Level 572 η', '..o...'],
  ['Level 574 η', '.....o'], ['Level 604 η', '....o.'], ['Level 610 η', 'ooo...'], ['Level 628 η', 'ooo.o.'], ['Level 648 η', 'ooo...'],
  ['Level 699 η', 'ooo...'], ['Level 721 η', '....o.'], ['Level 728 η', 'ooo...'], ['Level 774 η', 'o..oo.'], ['Level 794 η', '.....o'],
  ['Level 797 η', 'ooo...'], ['Level 800 η', '.....o'], ['Level 818 η', '..o..o'], ['Level 829 η', '....o.'], ['Level 829.01 η', '....oE'],
  ['Level 829.1 η', '...oo-'], ['Level 966 η', 'ooooo-'], ['Level 966.11 η', 'o..oo-'], ['Level 966.15 η', 'ooooo-'], ['Level 995.1 η', '....o-'],
  ['Level 995.11 η', '....o-'], ['Level 995.12 η', '....o-'], ['Level 995.13 η', '....o-'], ['Level 1165 η', '..o.o-'], ['Level 1216 η', 'o..oo-'],
  ['Level 1986 η', 'o..oo-'], ['Level 3008 η', '....o-'], ['The Monochrome Room η', 'ooo..-'], ['Level 🥞 η', '..o..-'], ['Level 🍔🍕🥙 η', '..oEE-'],
  ['Level -150', 'ooo---'], ['Level -148', '.oo---'], ['Level -100', '..o---'], ['Level -23', '..o---'], ['Level -10', '..o---'],
  ['Level -9', '..o---'], ['Level 4', 'o.o---'], ['Level 11', 'ooo---'], ['Level 11.5', 'ooo---'], ['Level 20', 'o..---'], ['Level 36', '.oo---'],
  ['Level 58', '..o---'], ['Level 69', '..o---'], ['Level 87', '.oo---'], ['Level 90', '..o---'], ['Level 92', '..o---'], ['Level 118', '..o---'],
  ['Level 120', '..o---'], ['Level 129', '..o---'], ['Level 150', '..o---'], ['Level 153', 'ooo---'], ['Level 232', 'ooo---'],
  ['Level 347', 'ooo---'], ['Level 399', 'ooo---'], ['Level 450', 'ooo---'], ['Level 699', 'ooo---'], ['Level 900', 'ooo---'],
  ['Level 916', '..o---'], ['Level 950', 'ooo---'], ['Level 966', 'ooo---'], ['Level 1009', '..o---'], ['Level 1033', 'o..---'],
  ['Level 1224', 'ooo---'], ['Level 1276', '..o---'], ['Level 1390', 'ooo---'], ['Level 1738', 'ooo---'], ['Level 1883', 'ooo---'],
  ['Level 1980', 'ooo---'], ['Level 2354', '..o---'], ['Level 2754', 'ooo---'], ['Level 3511', 'ooo---'], ['Level 4848', '..o---'],
  ['Level 6092', 'ooo---'], ['Level Fantasy', 'ooo---'], ['The Backrooms Expansion City η', 'EEE---'],
];
// 表の名前と、ゲームの中の表示名がちがう階層だけを、ここに書く（表の名前 → 階層のキー）
// Level 0η は Level 0 と、Level 178 は Level 178η と同じ階層
const L20N_ALIAS = { 'LEVEL 0η': 'level0', 'LEVEL -22η': 'level22n', 'THE VOID': 'void', 'LEVEL REDACTED': 'downrooms', 'LEVEL 178': 'level178n' };
// 普通列車の行き先（運行表とは別に、設定の「出口」にあるもの）
const L20N_LOCAL = {
  local6: ['Level 8 η', 'Level 26 η', 'Level 62 η', 'Level 64 η'],
  local2: ['Level 3 η', 'Level 6 η', 'Level 7 η', 'Level 42 η', 'Level -10', 'Level 29'],
  oneman: ['Level 11 η', 'Level 17 η', 'Level 69 η'],
  old: ['Level 3 η', 'Level 44 η', 'Level 60 η', 'Level 666 η', 'Level 9'],
};
// 列車の種別。hours：走る時間帯（24 を超えたら翌日） / track 0：1 番線（東行き）・1：2 番線（西行き） / cars：両数 / seat：long（ロングシート）か cross（クロスシート）
const L20N_KINDS = {
  liner: { col: 0, name: 'ホームライナー', cls: '1等車・2等車', freq: '朝に数本', hours: [[5, 10]], track: 0, cars: 5, seat: 'cross', body: [214, 208, 192], low: [48, 62, 104], band: [206, 168, 84], sc: [112, 40, 48], inn: [206, 196, 172] },
  rapid: { col: 1, name: '特別快速', cls: '3等車', freq: '朝と夕方に数本', hours: [[6, 9], [16, 20]], track: 0, cars: 6, seat: 'long', body: [176, 180, 182], low: [168, 172, 174], band: [222, 112, 34], sc: [60, 84, 122], inn: [206, 206, 198] },
  tlk: { col: 2, name: 'TLK Backrooms', cls: '2等車', freq: '日中と夜に数本', hours: [[10, 16], [19, 27]], track: 0, cars: 5, seat: 'cross', body: [212, 210, 198], low: [34, 104, 102], band: [236, 232, 214], sc: [44, 104, 100], inn: [204, 200, 184] },
  inter: { col: 3, name: 'Interregio η', cls: '3等車', freq: '数時間に1本', hours: [[0, 24]], track: 1, cars: 6, seat: 'cross', body: [172, 28, 28], low: [150, 22, 24], band: [238, 232, 220], sc: [150, 40, 40], inn: [214, 206, 190], vvvf: true, logo: 'INTERREGIO η' },
  regio: { col: 4, name: 'Regio η', cls: '3等車', freq: '数時間に数本', hours: [[0, 24]], track: 1, cars: 6, seat: 'long', body: [204, 206, 206], low: [196, 198, 200], band: [30, 86, 178], sc: [52, 92, 158], inn: [210, 212, 208], vvvf: true },
  isekai: { col: 5, name: '各駅停車（異世界）', cls: '3等車', freq: '1時間に1本', hours: [[0, 24]], track: 0, cars: 4, seat: 'long', body: [104, 88, 132], low: [74, 58, 104], band: [226, 206, 130], sc: [104, 78, 130], inn: [196, 186, 204] },
  local6: { name: '普通 6両', cls: '3等車', freq: '数時間に数本', hours: [[0, 24]], track: 0, cars: 6, seat: 'long', body: [218, 210, 184], low: [208, 198, 170], band: [70, 126, 84], sc: [78, 118, 84], inn: [206, 200, 180] },
  local2: { name: '普通 2両', cls: '3等車', freq: '1時間に数本', hours: [[5, 24]], track: 1, cars: 2, seat: 'long', body: [204, 172, 108], low: [112, 74, 52], band: [226, 214, 186], sc: [120, 70, 50], inn: [196, 184, 156] },
  oneman: { name: 'ワンマン', cls: '3等車', freq: '1時間に数本', hours: [[5, 24]], track: 1, cars: 1, seat: 'long', body: [224, 224, 214], low: [216, 216, 204], band: [150, 176, 48], sc: [92, 120, 60], inn: [208, 208, 194] },
  old: { name: '普通（古い電車）', cls: '3等車', freq: '1時間に数本', hours: [[0, 24]], track: 1, cars: 2, seat: 'cross', body: [98, 58, 40], low: [84, 48, 34], band: [70, 40, 28], sc: [52, 84, 66], inn: [142, 96, 58], old: true },
  mel: { name: 'Melancholic', cls: '―', freq: '不定期', hours: [[0, 24]], track: 1, cars: 3, seat: 'long', body: [74, 88, 106], low: [60, 72, 90], band: [44, 52, 66], sc: [58, 66, 92], inn: [120, 130, 142], dim: true, logo: 'Melancholic' },
};

// ---------- その階層が、ゲームに入っているか ----------
const l20Norm = s => s.replace(/\s+η/g, 'η').replace(/\s+/g, ' ').trim().toUpperCase().replace(/Η/g, 'η');   // toUpperCase は η（イータ）まで大文字にするので戻す
const l20EnterName = key => 'enter' + key[0].toUpperCase() + key.slice(1);
function l20Key(name) {
  const n = l20Norm(name), L = Object.assign({}, typeof MP_LABEL === 'undefined' ? {} : MP_LABEL, LEVEL_LABEL);
  if (n === 'LEVEL 20η') return null;
  const key = L20N_ALIAS[n] || Object.keys(L).find(k => l20Norm(L[k]) === n);
  return key && MP_WORLDS[key] && typeof window[l20EnterName(key)] === 'function' ? key : null;
}
// 実装済みの階層へ入る。how は相手の階層が知らなければ、ふつうの着き方になる
function l20Go(name, how) { const k = l20Key(name); if (!k) return false; if (k === 'level0') arriveLevel0(); else window[l20EnterName(k)](how); return true; }   // enterLevel0 は位置決めと暗転の解除をしない
// 行き先のどれかが作ってあるか。無ければ、その出口は置かない・起こさない（作って登録すると、次に入ったときから現れる）
const l20Has = (...names) => names.flat().some(n => l20Norm(n) === 'LEVEL 20η' || !!l20Key(n));
// 新しい出口は、置くときに l20Has(行き先) を確かめ、使ったときに、ここを通すだけでよい。行き先（name）が登録されていれば、そのまま入る。無ければ「まだ作られていません」と出して、閉じたら back を呼ぶ
// 画面が暗くなってから呼ぶ。how：相手の階層に渡す着き方 / leave：入る前に、いまの階層を片づける処理
function l20Gate(name, text, back, how, leave) {
  if (l20Key(name)) { if (leave) leave(); animFn = null; moveMul = 1; fxFilter = ''; lightLevel = 1; return l20Go(name, how); }
  const n = name.replace(/ η$/, 'η'); unlockMouse();
  showMsg(`<div>${n.toUpperCase().replace(/Η/g, 'η')}</div><div class="jp">${text}<br>この先（${n}）は……まだ作られていません。</div><div class="k">PRESS ENTER</div>`, back); return false;
}
// その種別の停車駅（表の順）。live：実装済みだけ
function l20Stops(kind) {
  const c = L20N_KINDS[kind].col;
  return kind === 'mel' ? ['Level 53 η'] : c === undefined ? L20N_LOCAL[kind] : L20N_TABLE.filter(r => 'oE'.includes(r[1][c])).map(r => r[0]);
}
const l20Live = kind => l20Stops(kind).filter(l20Key);
const l20Runs = (kind, min) => { const h = (min / 60) % 24; return L20N_KINDS[kind].hours.some(([a, b]) => (h >= a && h < b) || (h + 24 >= a && h + 24 < b)); };
