// ---------- 「くり返す区画」の階層の、共通の動き ----------
let bkL = null;
// 階層へ入る。o：{ msg, spawn, lantern }
function bkEnter(key, w, label, o) {
  world = w; scene = key; setLevelName(label); saveProgress(key);
  const L = bkL = { key, t: 0, msg: {}, took: {}, quiet: 0, busy: false, drip: 2 };
  placePlayer(o.spawn || w.spawn);
  animFn = null; fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false; setPrompt('');
  state = 'transition'; doGlitch(.5); fadeTo(0, 2);
  setTimeout(() => { if (bkL === L && state === 'transition' && !L.busy) state = 'game'; }, 1000);
  setTimeout(() => { if (bkL === L && scene === key) { L.quiet = L.t + 5; toast(o.msg, 5); } }, 1800);
  return L;
}
const bkSay = (id, s, sec = 5) => { const L = bkL; if (!L || L.msg[id] || L.quiet > L.t) return; L.msg[id] = 1; L.quiet = L.t + sec + 1; toast(s, sec); };
// 別の階層へ。まだ無い階層なら何もしない
function bkGo(to, text) {
  const L = bkL; if (!L || L.busy || !l20Has(to)) return; L.busy = true; state = 'transition'; setPrompt(''); if (TALK.on) talkClose(); toast(text, 4); fadeTo(1, 1.8);
  setTimeout(() => { if (bkL === L && scene === L.key) { fxFilter = ''; moveMul = 1; lightLevel = 1; vlight.on = false; l20Go(to, 'bk'); } }, 2600);
}
// 毎フレーム。区画を越えたら送り返して、区画の中の位置を返す
function bkTick(key, dt) {
  const L = bkL; if (!L || L.key !== key) return null; L.t += dt; if (state !== 'game') return null;
  for (const k of ['x', 'y']) { if (cam[k] < BK_P) cam[k] += BK_P; else if (cam[k] >= BK_P * 2) cam[k] -= BK_P; }
  return { L, x: cam.x - BK_P, y: cam.y - BK_P };
}
// 触れる物の表を登録する。table：{ id: [札（文字か関数）, 使ったとき] }
function bkUses(key, table) {
  SPRITE_LABEL[key] = s => { const L = bkL; if (!L || L.busy || !table[s.o]) return ''; const t = table[s.o][0]; return typeof t === 'function' ? t(s, L) : t.startsWith('[E]') ? t : '[E] ' + t; };
  SPRITE_USE[key] = s => { const L = bkL; if (L && !L.busy && table[s.o]) table[s.o][1](s, L); };
}
// 何度も取れる物（少し時間がたつと、また使える）
const bkTake = (label, items, make, cool = 120) => [(s, L) => L.took[s.id] > L.t ? '' : '[E] ' + label, (s, L) => { L.took[s.id] = L.t + cool; rustle(); toast(make ? make(items[Math.random() * items.length | 0]) : items[Math.random() * items.length | 0], 4); }];
const bkTalk = lines => ['話しかける', () => { for (let i = 0; i < 4; i++) setTimeout(() => blip(190 + Math.random() * 170, .09, 'triangle', .045), i * 120); toast(lines[Math.random() * lines.length | 0], 4.5); }];
const bkNote = (label, text, sec = 4.5) => [label, () => toast(Array.isArray(text) ? text[Math.random() * text.length | 0] : text, sec)];
const bkDoor = (label, to, text) => [label, () => bkGo(to, text)];
// いくつかの行き先のうち、ある階層のどれかへ
const bkAny = (label, list, text) => [label, () => { const a = list.filter(n => l20Has(n)); if (a.length) bkGo(a[Math.random() * a.length | 0], text); else toast('……この先は、まだ続いていないらしい。', 3.5); }];
