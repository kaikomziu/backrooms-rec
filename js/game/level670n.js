// ---------- Level 670 η（階段の続く家） ----------
// ・日本の二階建ての家と、その上にどこまでも続くかね折れ階段。
let level670n = null;

function enterLevel670n(how) {
  const w = level670n = buildLevel670n(levelSeed()); w.seed = lastSeed;
  bkEnter('level670n', w, 'LEVEL 670η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '温度も湿度もちょうどいい。誰かの家の匂いがする。' });
  Object.assign(bkL, {  });
}
function updateLevel670n(dt) {
  const s = bkTick('level670n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level670n', {
  wood: bkAny('階段の途中の木のドアにふれる', ['Level 324 η', 'Level 343 η', 'Level 0'], '木目に手が沈んだ。'),
  manhole: bkAny('階段に現れたマンホールに入る', ['Level 8 η'], '下りた先は、地下の通路だった。'),
  fridge: bkAny('冷蔵庫の中に入る', ['Level 24 η'], '冷気の奥へ、体が通り抜けた。'),
  plant: bkAny('階段の鉢植えをすり抜ける', ['Level 68 η'], '葉の匂いが、外の匂いに変わった。'),
  veranda: bkNote('ベランダの戸を調べる', '開かない。ガラスの向こうは、白いだけだ。'),
  ref: bkTake('冷蔵庫とゴミ箱を見る', ['麦茶', 'プリン'], i => `${i}がいつの間にか入っていた。`, 45),
});
