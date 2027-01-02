// ---------- Level 149 η（不可能網路） ----------
// ・折れ曲がる壁にはさまれた、狭くて白い隙間。木の扉がどこまでも並ぶ。
let level149n = null;

function enterLevel149n(how) {
  const w = level149n = buildLevel149n(levelSeed()); w.seed = lastSeed;
  bkEnter('level149n', w, 'LEVEL 149 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '自分の音しか聞こえない。扉は、どれも同じに見える。' });
  Object.assign(bkL, {  });
}
function updateLevel149n(dt) {
  const s = bkTick('level149n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level149n', {
  lift: bkAny('エレベーターの扉をこじ開ける', ['Level 110 η'], '扉のすき間に、体を滑りこませた。'),
  fire: bkAny('防火ドアを開く', ['Level 150 η'], '重い扉の向こうは、別の網だった。'),
  name: bkAny('名札のある扉を開く', ['Level 51 η'], '名札の字は、読めなかった。'),
  door: bkNote('扉に耳を当てる', 'どの扉の向こうも、同じ静けさだ。'),
});
