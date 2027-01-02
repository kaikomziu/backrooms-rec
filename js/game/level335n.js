// ---------- Level 335η（ネオン草原） ----------
// ・草も花も光る、夜の都心の公園。遊具と池がある
// ・入口：Level 8η・334η ／ 出口：食堂の建物（6.1η）
let level335n = null;

function enterLevel335n(how) {
  const w = level335n = buildLevel335n(levelSeed()); w.seed = lastSeed;
  bkEnter('level335n', w, 'LEVEL 335η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '紫の夜。足もとの花が、ひとつずつ光っている。' });
}
function updateLevel335n(dt) {
  const s = bkTick('level335n', dt); if (!s) return; const { L, x, y } = s;
  if (Math.hypot(x - 16, y - 16) > 12) bkSay('city', '高い建物は、いくら歩いても同じ大きさに見える。');
  if (V335_POND(x, y)) bkSay('pond', '池の水は、アーモンドウォーターだった。');
  if (L.swing > L.t) cam.pitch = Math.sin((L.swing - L.t) * 2.4) * .12 * H;
  setPrompt(useLabel());
}
bkUses('level335n', {
  swing: ['ブランコをこぐ', (s, L) => { L.swing = L.t + 6; glitch = 0; toast('きい、と鳴る。光の海が、近づいては離れた。', 5); }],
  gym: bkNote('ジャングルジムに登る', '上から見ると、光る花が道のように続いていた。'),
  sand: bkNote('砂場に触る', '砂まで、うっすら光っている。'),
  water: bkNote('水を飲む', 'アーモンドウォーターだった。よく冷えている。'),
  wc: bkNote('手洗いに入る', '中は清潔で、静かだった。'),
  bench: ['ベンチに座る', () => { cam.h = .4; setTimeout(() => { cam.h = .5; }, 4500); toast('涼しい風。しばらく、何も考えなかった。', 4.5); }],
  pond: bkNote('池をのぞく', '水底の光る草が、ゆっくり揺れている。'),
  diner: bkDoor('食堂の戸を開ける', 'Level 6.1 η', '温かい料理の匂いがした。'),
});
