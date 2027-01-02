// ---------- Level 35η（太古社） ----------
// ・高床の社と外廊下。誰もいないのに、足音と視線を感じることがある
// ・入口：Level 8η・339η ほか ／ 出口：弓道場（519η）・鳥居（42η）・閉め切った部屋（47η）・瞑想（99η）・常闇（-35η）
let level35n = null;

function enterLevel35n(how) {
  const w = level35n = buildLevel35n(levelSeed()); w.seed = lastSeed;
  bkEnter('level35n', w, 'LEVEL 35η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '朱塗りの廊下と社。灯籠が、赤橙色にともりはじめた。' });
}
function updateLevel35n(dt) {
  const s = bkTick('level35n', dt); if (!s) return; const { L } = s;
  if ((L.drip -= dt) < 0) { L.drip = 9 + Math.random() * 14; if (Math.random() < .6) { for (let i = 0; i < 4; i++) setTimeout(() => noiseHit(.07, 'lowpass', 260, 2, .12, .005), i * 430); bkSay('step' + (L.t / 60 | 0), 'うしろで、板を踏む音がした。振り返っても、誰もいない。'); } else blip(196, 3, 'sine', .03); }
  setPrompt(useLabel());
}
bkUses('level35n', {
  archery: ['弓道場の入口を開ける', () => bkGo('Level 519 η', '磨かれた板の匂いの玄関に出た。')],
  torii: ['鳥居をくぐる', () => bkGo('Level 42 η', '夕方の住宅街に立っていた。')],
  closed: ['閉め切った部屋で何日も過ごす', () => bkGo('Level 47 η', '戸を開けると、知らない畳の部屋だった。')],
  med: ['深く瞑想する', () => { if (l20Has('Level 99 η')) bkGo('Level 99 η', '呼吸の音だけになった。'); else { fadeTo(.85, 1.2); setTimeout(() => fadeTo(0, 1.5), 2200); toast('心が静まり、疲れが抜けていった。', 4); } }],
  dark: ['「常闇」の部屋に入る', () => bkGo('Level -35 η', '戸を閉めると、何も見えなくなった。')],
});
