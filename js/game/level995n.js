// ---------- Level 995 η（果てない小麦畑） ----------
// ・どこまでも続く小麦畑と、遠い山。小屋が点々とある。
let level995n = null;

function enterLevel995n(how) {
  const w = level995n = buildLevel995n(levelSeed()); w.seed = lastSeed;
  bkEnter('level995n', w, 'LEVEL 995η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '風に穂が鳴っている。見渡すかぎりの小麦畑。' });
  Object.assign(bkL, {  });
}
function updateLevel995n(dt) {
  const s = bkTick('level995n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level995n', {
  tool: bkAny('食料棚の下をすり抜ける', ['Level 6.1 η'], '棚の奥は、料理の匂いがした。'),
  manhole: bkAny('道のマンホールを開ける', ['Level 8 η'], 'はしごの下は、乾いた通路だった。'),
  ladder: bkAny('小屋の地下へはしごを下りる', ['Level 8 η', 'Level 66 η'], '下りた先は、石の匂いがした。'),
  hut: bkAny('小屋に入る', ['Level 234 η', 'Level 966 η'], '戸を閉めて開けると、別の場所だった。'),
  hill: bkAny('山の中でしばらく過ごす', ['Level 16 η'], '木の葉が、いつのまにか赤い。'),
  wheat: bkNote('穂を摘む', '枯れない麦だ。挽けば、パンにも麺にもなる。'),
});
