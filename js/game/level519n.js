// ---------- Level 519η（裏弓道場） ----------
// ・いつも晴れの弓道場が、東西にどこまでも続く。弓を引ける。4 本続けて中てると（皆中）、裏口が変わる
// ・入口：Level 8η・420η・176η・6.1η・178η・966η ／ 出口：正門（178η）・裏口（20η）・部屋の扉（966η）・的場（420η）
let level519n = null;

function enterLevel519n(how) {
  const w = level519n = buildLevel519n(levelSeed()); w.seed = lastSeed;
  const L = bkEnter('level519n', w, 'LEVEL 519η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '磨かれた板の廊下。弦の鳴る音が、どこかで一度だけ聞こえた。' }); L.hit = 0; L.shot = 0; L.range = 0;
}
function updateLevel519n(dt) {
  const s = bkTick('level519n', dt); if (!s) return; const { L, x, y } = s;
  if (y > 7 && y < 13) bkSay('hall', '射場だ。矢道の向こうに、的が並んでいる。');
  if (y < 7) { bkSay('field', '矢の飛ぶ所に立っている。……人がいたら、危ない場所だ。'); L.range += dt; if (L.range > 40 && !L.busy) { L.range = 0; bkGo('Level 420 η', '的場の土の匂いが、いつのまにか草の匂いに変わっていた。'); } } else L.range = 0;
  setPrompt(useLabel());
}
bkUses('level519n', {
  shoot: ['弓を引く', (s, L) => {
    if (L.t < (L.next || 0)) return; L.next = L.t + 2.2; noiseHit(.5, 'bandpass', 500, 4, .05, .3);
    const hit = Math.random() < .35 + Math.min(.4, L.shot * .02); L.shot++;
    setTimeout(() => { blip(160, .12, 'triangle', .12); setTimeout(() => { noiseHit(.08, hit ? 'bandpass' : 'lowpass', hit ? 1500 : 300, 3, hit ? .35 : .15, .002);
      L.hit = hit ? L.hit + 1 : 0;
      if (L.hit >= 4) { L.hit = 0; L.kaichu = true; toast('4 本とも中った。皆中だ。……裏口の向こうから、誰かの暮らす音がする。', 5); } else toast(hit ? `中り。（続けて ${L.hit} 本）` : '外れ。矢は、的の横の土に刺さった。', 3); }, 450); }, 900);
  }],
  vend: bkTake('自動販売機で飲み物を出す', ['アーモンドウォーター', 'アーモンドウォーター', 'ぬるいお茶', 'ラムネ'], i => `${i}が出てきた。`, 60),
  makiwara: bkNote('巻藁に向かって射る', ['藁に、矢がまっすぐ刺さった。少し落ち着いた。', '姿勢を整えて、もう一度。']),
  gear: bkNote('道具を手に取る', '弓も矢も、よく手入れされている。持ち出しても、また補充されるらしい。'),
  locker: bkNote('ロッカーを開ける', '道着と足袋が、畳んで入っている。'),
  wc: bkNote('手洗いを使う', 'すっきりした。'),
  tea: bkTake('お茶を飲む', ['湯気の立つお茶', '和菓子'], i => `${i}をいただいた。`),
  sleep: ['床で眠る', () => { if (Math.random() < .4 && l20Has('Level 966 η')) bkGo('Level 966 η', '目を開けると、知らない寝室のベッドの上だった。'); else toast('板の間で、少し眠った。', 4); }],
  dorm: bkDoor('寝室の扉を開ける', 'Level 966 η', '扉の向こうは、板張りの長い廊下だった。'),
  back: ['裏口の扉を開ける', (s, L) => { if (L.kaichu) bkGo('Level 966 η', '裏口を出ると、暖かい明かりの廊下だった。'); else bkGo('Level 20 η', '裏口を出ると、駅のホームだった。'); }],
  gate: ['正門をくぐる', () => { const to = ['Level 178 η', 'Level 77 η'].filter(n => l20Has(n)); bkGo(to[Math.random() * to.length | 0], '門をくぐると、景色がすっかり変わっていた。'); }],
});
