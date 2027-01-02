// ---------- Level 49 η（暗い部屋の迷路） ----------
// ・弱い灯りの部屋が入り組んで続く。とても静かで、幻聴がする。
let level49n = null;

function enterLevel49n(how) {
  const w = level49n = buildLevel49n(levelSeed()); w.seed = lastSeed;
  bkEnter('level49n', w, 'LEVEL 49η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '暗くて静かな部屋。誰かに呼ばれた気がする。' });
  Object.assign(bkL, { voice: 20 });
}
function updateLevel49n(dt) {
  const s = bkTick('level49n', dt); if (!s) return;
  const { L } = s;
  if ((L.voice -= dt) < 0) { L.voice = 18 + Math.random() * 20; blip(320 + Math.random() * 120, .5, 'sine', .02); toast(['名前を呼ばれた気がした。', '隣の部屋で、水の落ちる音がした。', 'すぐ後ろで、息の音がした。'][Math.random() * 3 | 0], 3); }
  setPrompt(useLabel());
}
bkUses('level49n', {
  bright: bkAny('明るく照らされた扉を開ける', ['Level 11'], '扉の先は、アパートの外廊下だった。'),
  chair: bkAny('行き止まりの椅子をすり抜ける', ['Level 4'], '椅子の向こうは、静かな事務所だった。'),
  sinklit: bkAny('光の当たる手洗い台をすり抜ける', ['Level 37'], '水の匂いのする白い場所へ出た。'),
  sinkdark: bkAny('暗い手洗い台をすり抜ける', ['Level 37.1', 'Level -34'], '冷たい水の中を抜けた。'),
  mirror: bkAny('自分が映らない鏡を見つめる', ['Level 49.14 η'], '映っていないと気づいた瞬間、鏡の向こうに立っていた。'),
});
