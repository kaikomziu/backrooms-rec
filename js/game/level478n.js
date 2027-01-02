// ---------- Level 478 η（操られる住宅街） ----------
// ・日本の地方の住宅街。長く居ると、体が勝手に動く。
let level478n = null;

function enterLevel478n(how) {
  const w = level478n = buildLevel478n(levelSeed()); w.seed = lastSeed;
  bkEnter('level478n', w, 'LEVEL 478η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '夕方の住宅街。穏やかだ。……長居はしないほうがいいという話を思い出す。' });
  Object.assign(bkL, { ctl: 40, spin: 0 });
}
function updateLevel478n(dt) {
  const s = bkTick('level478n', dt); if (!s) return;
  const { L } = s;
  if ((L.ctl -= dt) < 0) { L.ctl = 34 + Math.random() * 20; if (L.t > 60) { L.spin = 2.2; toast('足が勝手に動く。しっかりしないと。', 3.5); } }
  if (L.spin > 0) { L.spin -= dt; cam.a += dt * 1.5; doGlitch(.04); }
  setPrompt(useLabel());
}
bkUses('level478n', {
  candy: bkAny('駄菓子屋に入る', ['Level 56 η'], '奥の戸を開けると、知らない場所だった。'),
  floor: bkAny('屋敷の床をすり抜ける', ['Level 1444 η'], '畳が、水のように沈んだ。'),
  vend: bkAny('自販機をすり抜ける', ['Level 483 η'], '光の箱の中を通り抜けた。'),
  highway: bkAny('高架の道路を見つめる', ['Level 2013 η', 'Level 56 η', 'Level 1444 η'], '目を離すと、景色が変わっていた。'),
  sign: bkNote('止まれの標識を見る', '「止まれ」。……立ち止まると、少し楽になる。'),
});
