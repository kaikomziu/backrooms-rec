// ---------- Level 340 η（スーパージャングル） ----------
// ・どこまでも続くスーパーマーケット。居るほど腹が減り、気が立ってくる。／ 出口：非常ドア（野菜：15η ／ 肉：6.1η ／ 飲み物：411η は未作成）・自動ドア（341η は未作成）
let level340n = null;

function enterLevel340n(how) {
  const w = level340n = buildLevel340n(levelSeed()); w.seed = lastSeed;
  bkEnter('level340n', w, 'LEVEL 340η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '明るいスーパー。商品が、どこまでも並んでいる。急に腹が減ってきた。' });
  Object.assign(bkL, { hunger: 20, stage: 0 });
}
function updateLevel340n(dt) {
  const s = bkTick('level340n', dt); if (!s) return;
  const { L } = s;
  if ((L.hunger -= dt) < 0) { L.hunger = 30; L.stage++; toast(['喉が渇いて仕方がない。', '腹の奥が、じりじりする。何でもいいから口に入れたい。', '自分の足音にも腹が立つ。早く出たほうがいい。'][Math.min(2, L.stage - 1)], 4); }
  fxFilter = L.stage >= 3 ? 'saturate(1.25) contrast(1.12)' : '';
  setPrompt(useLabel());
}
bkUses('level340n', {
  veg: bkDoor('野菜コーナーの非常ドアに入る', 'Level 15 η', '非常ドアの先は、土の匂いがした。'), meat: bkDoor('肉コーナーの非常ドアに入る', 'Level 6.1 η', 'ドアの向こうには、ちゃんとした料理が並んでいた。'), drink: bkDoor('飲み物コーナーの非常ドアに入る', 'Level 411 η', '非常ドアを抜けた。'), auto: bkDoor('自動ドアから外に出る', 'Level 341 η', '自動ドアが開いた。'),
  goods: bkNote('商品を見る', '包みの表示が読めない。持って行く気にはなれなかった。'), cold: bkNote('冷蔵ケースをのぞく', '飲み物は冷えている。飲むと、もっと欲しくなりそうだ。'),
});
