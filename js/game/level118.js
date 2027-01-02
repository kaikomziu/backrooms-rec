// ---------- Level 118（雪桜） ----------
// ・いつも雪の降る、静かな桜の村
// ・入口：Level 23.1η・6.1η・178η ほか ／ 出口：道路標識（11）・古い旅館（178η）・道場（519η）
let level118 = null;

function enterLevel118(how) {
  const w = level118 = buildLevel118(levelSeed()); w.seed = lastSeed;
  bkEnter('level118', w, 'LEVEL 118', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '雪と桜。音がみんな吸いこまれて、自分の足音だけが聞こえる。' });
}
function updateLevel118(dt) {
  const s = bkTick('level118', dt); if (!s) return; const { L, x, y } = s;
  if (y > 13 && y < 19 && Q118_BRIDGE(x | 0)) bkSay('river', '橋の下の川は、凍るように冷たそうだ。');
  moveMul = y >= 14 && y < 18 ? 1 : .88;
  if ((L.drip -= dt) < 0) { L.drip = 8 + Math.random() * 10; blip(740, 2.4, 'sine', .016); }
  setPrompt(useLabel());
}
bkUses('level118', {
  tea: bkTake('桜茶をもらう', ['桜の花の浮いた、熱いお茶'], i => `${i}を飲んだ。香りだけで、不安がほどけていく。`, 50),
  talk: bkTalk(['「雪は 1 メートルより深くはならないんですよ」', '「道場なら、橋の向こうの戸です」', '「お茶の祭りのときは、みんな手を止めるんです」']),
  tokyo: bkDoor('「東京」の標識のほうへ歩く', 'Level 11', '雪が雨に変わり、気づくと舗装の上にいた。'),
  inn: bkDoor('古びた旅館の戸を開ける', 'Level 178 η', '帳場の奥で、柱時計が鳴った。'),
  dojo: bkDoor('道場の戸を開ける', 'Level 519 η', '磨かれた板の匂いがした。'),
  spa: bkDoor('「いわくつき温泉宿」に入る', 'Level 178.1 η', '引き出しの並ぶ帳場に出た。'),
  hosta: bkDoor('ギボウシの葉の下をくぐる', 'Level 92', '葉の影が、どこまでも続いた。'),
});
