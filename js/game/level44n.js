// ---------- Level 44 η（徘徊禁止領域） ----------
// ・黄色い蛍光灯の続く病院。薄暗い所でナースコールが鳴る。／ 出口：床をすり抜けると The Void（まれに 44.4η）。再現できる脱出法はない
let level44n = null;

function enterLevel44n(how) {
  const w = level44n = buildLevel44n(levelSeed()); w.seed = lastSeed;
  bkEnter('level44n', w, 'LEVEL 44η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '黄色い蛍光灯の病院。ハム音がする。薄暗い所から、冷たい風が来る。' });
  Object.assign(bkL, { call: 15 });
}
function updateLevel44n(dt) {
  const s = bkTick('level44n', dt); if (!s) return;
  const { L } = s;
  if (Math.random() < dt * 2) blip(58 + Math.random() * 4, .4, 'sawtooth', .012);
  if ((L.call -= dt) < 0) { L.call = 25 + Math.random() * 25; [880, 660, 880, 660].forEach((f, i) => setTimeout(() => blip(f, .22, 'square', .04), i * 300)); toast('ナースコールが鳴っている。……音のする暗い方へは、行かないほうがいい。', 4); }
  if (s.x > 26 && s.x < 30 && s.y > 17.6 && s.y < 21) { doGlitch(.6); noiseHit(.5, 'lowpass', 220, 1, .35, .12); placePlayer({ x: 34, y: 40, a: 0 }); toast('咀嚼するような水音がして、気づくと廊下の入口に戻っていた。', 4.5); }
  setPrompt(useLabel());
}
bkUses('level44n', {
  sleep: bkNote('ベッドで眠る', 'よく眠れた。起きると、白衣の人影が廊下を曲がっていくところだった。', 5), ward: bkNote('呼び出しランプの部屋を調べる', 'ランプだけが点いている。扉は、開けないことにした。'),
  noclip: ['床の暗い所をすり抜ける', () => { const to = l20Has('Level 44.4 η') && Math.random() < .5 ? 'Level 44.4 η' : 'The Void'; bkGo(to, '足が、床を通り抜けた。'); }],
});
