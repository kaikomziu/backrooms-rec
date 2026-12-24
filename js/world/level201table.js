// ---------- Level 20.1η（二月駅地下ホーム）の運行表 ----------
// 設定にある列車を、全部そのまま持つ。行き先の階層がゲームに実装されている列車だけが来る（l21Live が自動で確かめる）
// → 今は、名前で書かれた行き先（PL・WPL・A・FR・ES・IT・PT・C の各階層）がどれも未作成なので、1〜11 番線は運休
//   種別でしか書かれていない 3 つ（Train-Z・Train-K・番号だけの電車）は、実装済みの「η 以外」の階層から選んで停まる
const L21_Z = ['Level 1', 'Level 4', 'Level 6.1', 'Level 10', 'Level 11', 'Level 13', 'Level 37', 'Level 958', 'Level -206'];              // 住める所・危険度 0〜1 くらい
const L21_K = ['Level 0', 'Level 2', 'Level 7', 'Level 9', 'Level 12', 'Level 14', 'Level 17', 'Level 28', 'Level ZH 336'];                 // 危険度 2 以上で、存在が乏しい
const L21_N = ['Level 3', 'Level 5', 'Level 6', 'Level 8', 'Level 14 (OLD)', 'Level ZH 338'];                   // 危険度 4 以上くらい
const l21C = s => s.split(',').map(n => 'Level C-' + n), l21L = s => s.split(',').map(n => 'Level ' + n);
// t：番線 / stops：停車駅 / freq・hours・cars・seat・色は level20ntable.js の L20N_KINDS と同じ意味
const L21_KINDS = {
  plic: { t: 1, name: 'PKP Intercity Backrooms', cls: '特急', freq: '数時間に1本', stops: l21L('77 η,519 η,519.13 η,966 η,966.15 η,PL-15,PL-21,PL-🌍'), cars: 5, seat: 'cross', body: [214, 214, 210], low: [40, 62, 108], band: [214, 122, 40], sc: [50, 70, 120], inn: [212, 208, 198] },
  pltlk: { t: 1, name: 'PKP TLK Backrooms', cls: '急行', freq: '数時間に1本', stops: l21L('77 η,177 η,300.1 η,300.2 η,519 η,519.1 η,519.13 η,966 η,966.11 η,966.15 η,PL-11,PL-14,PL-15,PL-21'), cars: 5, seat: 'cross', body: [212, 210, 198], low: [34, 104, 102], band: [236, 232, 214], sc: [44, 104, 100], inn: [204, 200, 184] },
  plos: { t: 1, name: 'Osoby', cls: '普通', freq: '2時間に数本', stops: l21L('PL-0,PL-3,PL-9'), cars: 3, seat: 'cross', body: [92, 104, 66], low: [70, 82, 50], band: [214, 200, 140], sc: [84, 60, 44], inn: [170, 156, 126], old: true },
  plre: { t: 1, name: 'Regio', cls: '普通', freq: '2時間に1本', stops: l21L('PL-1,PL-5'), cars: 3, seat: 'long', body: [212, 208, 196], low: [170, 44, 40], band: [240, 190, 60], sc: [150, 50, 46], inn: [210, 206, 194] },
  wpic: { t: 2, name: 'PKP Intercity Backrooms', cls: '特急', freq: '1時間に1本', stops: l21L('WPL-5,WPL-14,WPL-18'), cars: 5, seat: 'cross', body: [214, 214, 210], low: [40, 62, 108], band: [214, 122, 40], sc: [50, 70, 120], inn: [212, 208, 198] },
  wpre: { t: 2, name: 'Regio', cls: '普通', freq: '1時間に数本', stops: l21L('WPL-2,WPL-8'), cars: 3, seat: 'long', body: [212, 208, 196], low: [170, 44, 40], band: [240, 190, 60], sc: [150, 50, 46], inn: [210, 206, 194] },
  arus: { t: 3, name: '寝台特急 Russia', cls: '寝台', freq: '日中と夜間に1本ずつ', stops: l21L('A-1.1,A-10,A-28,A-51,A-60'), closed: true, cars: 6, seat: 'cross', body: [44, 78, 60], low: [34, 60, 46], band: [200, 176, 100], sc: [110, 50, 40], inn: [142, 108, 70], old: true },
  alo3: { t: 4, name: '普通 3両', cls: '普通', freq: '4時間に数本', hours: [[5, 24]], stops: l21L('A-3,A-11'), closed: true, cars: 3, seat: 'long', body: [70, 104, 70], low: [160, 50, 40], band: [220, 210, 170], sc: [90, 70, 50], inn: [170, 160, 130], old: true },
  alo2: { t: 4, name: '普通 2両', cls: '普通', freq: '4時間に1本', hours: [[5, 24]], stops: l21L('A-1,A-7'), closed: true, cars: 2, seat: 'long', body: [206, 208, 206], low: [150, 60, 50], band: [80, 84, 90], sc: [70, 90, 130], inn: [208, 206, 198] },
  frtg: { t: 5, name: 'TGV', cls: '高速', freq: '2時間に1本', stops: l21L('77.1 η,523-FR'), cars: 6, seat: 'cross', body: [206, 208, 212], low: [90, 98, 116], band: [120, 40, 90], sc: [90, 50, 90], inn: [206, 200, 190] },
  frco: { t: 5, name: 'Corail', cls: '急行', freq: '数時間に1本', stops: l21L('77.1 η,-753 η,523-FR'), cars: 5, seat: 'cross', body: [196, 194, 186], low: [84, 88, 92], band: [222, 110, 40], sc: [190, 100, 50], inn: [210, 200, 180] },
  frte: { t: 5, name: 'TER', cls: '普通', freq: '2時間に数本', stops: l21L('2-FR,10-FR'), cars: 3, seat: 'cross', body: [190, 196, 204], low: [50, 84, 140], band: [230, 230, 224], sc: [50, 90, 150], inn: [210, 210, 204] },
  esal: { t: 6, name: 'Alvia', cls: '高速', freq: '数時間に1本', stops: l21L('77.1 η,77.2 η,-753 η,ES-8'), cars: 5, seat: 'cross', body: [220, 220, 218], low: [208, 208, 206], band: [130, 40, 100], sc: [100, 60, 110], inn: [212, 208, 200] },
  esta: { t: 6, name: 'Talgo', cls: '特急', freq: '数時間に1本', stops: l21L('77.1 η,-753 η,ES-8,ES-18'), cars: 5, seat: 'cross', body: [204, 204, 200], low: [180, 180, 176], band: [180, 40, 40], sc: [150, 50, 50], inn: [206, 200, 184] },
  esce: { t: 6, name: 'Renfe Cercanias', cls: '普通', freq: '1時間に数本', stops: l21L('ES-5,ES-16'), cars: 4, seat: 'long', body: [216, 214, 208], low: [190, 44, 44], band: [240, 240, 234], sc: [170, 50, 50], inn: [214, 212, 204] },
  itpe: { t: 7, name: 'Pendolino', cls: '高速', freq: '数時間に1本', stops: l21L('77.1 η,-753 η,6-IT'), cars: 5, seat: 'cross', body: [214, 214, 210], low: [80, 90, 96], band: [170, 40, 44], sc: [60, 90, 80], inn: [208, 204, 194] },
  itic: { t: 7, name: 'IC', cls: '特急', freq: '数時間に1本', stops: l21L('77.1 η,77.2 η,-753 η,0-IT,6-IT,-33-IT'), cars: 5, seat: 'cross', body: [212, 212, 206], low: [44, 104, 78], band: [60, 80, 140], sc: [60, 100, 90], inn: [206, 200, 186] },
  itr: { t: 7, name: 'R', cls: '普通', freq: '1時間に数本', stops: l21L('1-IT,2-IT'), cars: 3, seat: 'long', body: [206, 206, 200], low: [50, 110, 70], band: [40, 60, 120], sc: [60, 110, 80], inn: [208, 206, 196] },
  ptal: { t: 8, name: 'Alfa Pendular', cls: '高速', freq: '数時間に1本', stops: l21L('77.1 η,-753 η,PT-77'), cars: 5, seat: 'cross', body: [214, 214, 212], low: [180, 184, 186], band: [190, 60, 40], sc: [80, 90, 110], inn: [210, 206, 196] },
  ptic: { t: 8, name: 'IC', cls: '特急', freq: '数時間に1本', stops: l21L('77.1 η,77.2 η,-753 η,PT-17,PT-77'), cars: 5, seat: 'cross', body: [190, 192, 190], low: [70, 80, 90], band: [220, 190, 60], sc: [90, 80, 60], inn: [206, 200, 184] },
  ptir: { t: 8, name: 'InterRegional', cls: '準急', freq: '1時間に数本', stops: l21L('PT-5,PT-13'), cars: 3, seat: 'cross', body: [196, 198, 194], low: [60, 100, 80], band: [230, 200, 80], sc: [70, 100, 80], inn: [206, 204, 192] },
  ptre: { t: 8, name: 'Regional', cls: '普通', freq: '1時間に数本', stops: l21L('PT-1,PT-2'), cars: 2, seat: 'long', body: [190, 180, 150], low: [150, 60, 40], band: [230, 220, 190], sc: [110, 80, 60], inn: [190, 180, 156] },
  cg: { t: 9, name: 'Train-G', cls: '高速', freq: '数時間に1本', hours: [[6, 22]], stops: l21C('61,71,72,117,302,530,535,612,673,798,810'), cars: 6, seat: 'cross', body: [216, 218, 218], low: [204, 206, 208], band: [40, 90, 170], sc: [60, 90, 150], inn: [214, 212, 206] },
  cd: { t: 10, name: 'Train-D', cls: '特急', freq: '1時間に1本', stops: l21C('18,23,61,67,71,72,102,117,286,302,530,535,545,612,668,673,798,810'), cars: 6, seat: 'cross', body: [212, 214, 214], low: [60, 120, 110], band: [230, 230, 220], sc: [60, 110, 110], inn: [210, 208, 200] },
  cc: { t: 11, name: 'Train-C', cls: '特急', freq: '1時間に数本', stops: l21C('18,23,35,61,67,70,71,72,100,102,117,286,302,512,530,535,545,571,612,668,673,750,798,799,810,993'), cars: 6, seat: 'cross', body: [206, 202, 190], low: [160, 60, 50], band: [236, 214, 120], sc: [140, 60, 56], inn: [208, 200, 184] },
  cz: { t: 12, name: 'Train-Z', cls: '直達', freq: '45分に数本', stops: L21_Z, note: '住める階層・危険度 0〜1 の階層に停車', cars: 4, seat: 'cross', body: [34, 70, 124], low: [28, 58, 104], band: [224, 214, 170], sc: [60, 80, 130], inn: [212, 208, 196] },
  ck: { t: 13, name: 'Train-K', cls: '快速', freq: '30分に数本', stops: L21_K, note: '危険度 2 以上で、存在の少ない階層に停車', cars: 4, seat: 'long', body: [156, 40, 36], low: [136, 34, 32], band: [232, 208, 130], sc: [52, 96, 80], inn: [206, 200, 180] },
  cn: { t: 14, name: '6063', cls: '普通', freq: '数分〜十数分に1本', stops: L21_N, note: '危険度 4 以上の階層に停車', cars: 3, seat: 'long', body: [58, 92, 62], low: [48, 78, 52], band: [226, 204, 96], sc: [46, 92, 70], inn: [164, 170, 142], old: true },
};
for (const k of Object.values(L21_KINDS)) k.hours = k.hours || [[0, 24]];
// 番線ごとの案内。zone：どの階層へ行くか
const L21_ZONE = { 1: 'PL 階層', 2: 'WPL 階層', 3: 'A 階層', 4: 'A 階層', 5: 'FR 階層', 6: 'ES 階層', 7: 'IT 階層', 8: 'PT 階層', 9: 'C 階層', 10: 'C 階層', 11: 'C 階層', 12: 'C 階層', 13: 'C 階層', 14: 'C 階層' };
// 実装済みの停車駅。1 つでもあれば、その列車は走る
const l21Live = kind => L21_KINDS[kind].closed ? [] : L21_KINDS[kind].stops.filter(l20Key);
// いまの時刻に走るか
const l21Runs = (kind, min) => { const K = L21_KINDS[kind], h = (min / 60) % 24; return l21Live(kind).length > 0 && K.hours.some(([a, b]) => (h >= a && h < b) || (h + 24 >= a && h + 24 < b)); };
const l21OnTrack = t => Object.keys(L21_KINDS).filter(k => L21_KINDS[k].t === t);
