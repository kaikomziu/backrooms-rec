// ---------- Level 543 η（晩秋の山道） ----------
// ・紅葉の里山の道。太陽は、いつも目に入る所にある。
let level543n = null;

function enterLevel543n(how) {
  const w = level543n = buildLevel543n(levelSeed()); w.seed = lastSeed;
  bkEnter('level543n', w, 'LEVEL 543η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '少し肌寒い昼下がり。落ち葉の道を、太陽がずっと追ってくる。' });
  Object.assign(bkL, { walk: 0, px: 0, py: 0 });
}
function updateLevel543n(dt) {
  const s = bkTick('level543n', dt); if (!s) return;
  const { L } = s;
  if (Math.random() < dt * .5) blip(2200 + Math.random() * 700, .08, 'sine', .014); if ((L.walk += Math.hypot(cam.x - L.px, cam.y - L.py) < 1 ? Math.hypot(cam.x - L.px, cam.y - L.py) : 0) > 90) bkSay('cloud', '雲が出てきた。空が暗くなる。', 4); L.px = cam.x; L.py = cam.y;
  setPrompt(useLabel());
}
bkUses('level543n', {
  woods: bkAny('道を外れて森を進む', ['Level 3645 η'], '木漏れ日の先は、穏やかな森だった。'),
  cloudy: bkAny('曇るまで山道を歩き続ける', ['Level 544 η', 'Level 3645 η'], '曇り空の下で、道の様子が変わった。'),
  sign: bkNote('道しるべを読む', '字はかすれて、距離だけが読める。'),
});
