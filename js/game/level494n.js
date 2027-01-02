// ---------- Level 494 η（対局） ----------
// ・苔むした針葉樹の森と、対局小屋。盤の前に座れば、勝負が始まる。
let level494n = null;

function enterLevel494n(how) {
  const w = level494n = buildLevel494n(levelSeed()); w.seed = lastSeed;
  bkEnter('level494n', w, 'LEVEL 494η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'しんとした杉の森。小屋の中で、盤が待っている。' });
  Object.assign(bkL, {  });
}
function updateLevel494n(dt) {
  const s = bkTick('level494n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level494n', {
  falls: bkAny('川の上流へ歩き続ける', ['Level 93 η', 'Level 452 η', 'Level 468 η'], '滝の音が消えると、別の森だった。'),
  river: bkNote('川の水を飲む', '冷たいアーモンドウォーター。少し落ち着いた。'),
  board: ['[E] 盤の前に座る', (s, L) => { if (L.busy || TALK.on) return; L.busy = true; ask({ name: '対局', text: '向かいの座布団に、誰かの気配。最初の一手は。', choices: ['歩を突く', '飛車を振る', '相手の目を盗んで駒を動かす'] }).then(i => { L.busy = false; if (i === 2) bkGo('The Void', '不正は、すぐに知れた。'); else if (Math.random() < .5) bkGo('Level 178 η', '……勝った。一礼して顔を上げると、宿の中だった。'); else bkGo('Level 137 η', '……負けた。気がつくと、石段の前にいた。'); }); }],
});
