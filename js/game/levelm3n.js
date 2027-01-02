// ---------- Level -3η（ロッカールーム） ----------
// ・鍵のかかったロッカーが並ぶ白い廊下。中身はたいてい空
// ・入口：Level -1η・254η ／ 出口：小部屋のハッチ（-1η・254η）・旅行ポスター（66η）
let levelm3n = null;

function enterLevelm3n(how) {
  const w = levelm3n = buildLevelm3n(levelSeed()); w.seed = lastSeed;
  bkEnter('levelm3n', w, 'LEVEL -3η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '白い廊下に、ロッカーがどこまでも並んでいる。どこかで、金属がきしんだ。' });
}
function updateLevelm3n(dt) {
  const s = bkTick('levelm3n', dt); if (!s) return; const { L } = s;
  if ((L.drip -= dt) < 0) { L.drip = 14 + Math.random() * 16; noiseHit(.25, 'bandpass', 900, 4, .05); bkSay('knock', 'ロッカーのひとつが、内側から鳴った気がする。'); }
  setPrompt(useLabel());
}
bkUses('levelm3n', {
  locker: ['ロッカーを開ける', (s, L) => {
    if (L.took[s.id]) return toast('もう調べた。扉は開いたままだ。', 3); L.took[s.id] = 1; noiseHit(.18, 'bandpass', 1400, 3, .08, .005);
    const r = Math.random();
    if (r < .45) toast('空だった。', 3);
    else if (r < .6) toast('鍵がかかっている。', 3);
    else if (r < .72) toast('未開封の水が 1 本。念のため匂いを確かめた。普通の水だ。', 4.5);
    else if (r < .82) toast('ラズベリーのような甘い匂いのする、赤い塗料の缶。触らずに閉めた。', 4.5);
    else if (r < .92) toast('誰かの荷物。「取らないでください」と貼り紙がある。', 4.5);
    else toast('小さな鍵が 1 つ。この階層の鍵らしい。', 4);
  }],
  hatch: ['ハッチを開ける', () => {
    const list = [['はしごを上る', 'Level -1 η', 'はしごの先は、コンクリートの匂いがした。'], ['はしごを下りる', 'Level 254 η', '下りるほど、足音の響きが遠くなった。']].filter(x => l20Has(x[1]));
    ask({ name: '床のハッチ', text: '丸い蓋の下に、はしごが上と下へ続いている。', choices: [...list.map(x => x[0]), 'やめる'] }).then(i => { if (list[i]) bkGo(list[i][1], list[i][2]); });
  }],
  poster: bkDoor('旅行ポスターに体を預ける', 'Level 66 η', '紙の向こうへ倒れこむと、石の床だった。'),
  lift: bkDoor('エレベーターに乗る', 'Level 1 η', '扉が閉まり、かごが上がっていく。'),
});
