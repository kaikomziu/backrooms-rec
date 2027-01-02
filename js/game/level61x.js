// ---------- Level 61η（薄暗い通路） ----------
// ・古い民家の廊下が入り組む。灯りの届かない所には長く居ない
// ・入口：Level 8η・178η ／ 出口：真新しい戸（178η）・食卓で眠る（6.1η）・仏壇（23.1η）・玄関（42η）・埃の山（63η）
let level61x = null;

function enterLevel61x(how) {
  const w = level61x = buildLevel61x(levelSeed()); w.seed = lastSeed;
  bkEnter('level61x', w, 'LEVEL 61η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : 'カビと埃の匂い。木の廊下の先で、裸電球がひとつ揺れている。' });
  bkL.dark = 0;
}
function updateLevel61x(dt) {
  const s = bkTick('level61x', dt); if (!s) return; const { L, x, y } = s, dark = Q61_DARK(x, y);
  L.dark = dark ? L.dark + dt : 0; lightLevel = dark ? .25 : 1;
  if (dark) bkSay('dark', '灯りが届かない。奥で、何かが身じろぎした。');
  if (L.dark > 4) { L.dark = 0; lightLevel = 1; doGlitch(.8); noiseHit(.5, 'lowpass', 200, 1, .2, .02); placePlayer({ x: BK_P + 1, y: BK_P + 14, a: -Math.PI / 2 }); toast('暗がりから離れようと走った。気づくと、最初の電球の下にいた。', 5); }
  if ((L.drip -= dt) < 0) { L.drip = 9 + Math.random() * 12; noiseHit(.15, 'lowpass', 300, 2, .07, .01); }
  setPrompt(useLabel());
}
bkUses('level61x', {
  machine: bkNote('機械を調べる', ['見たことのない形の機械。錆びて動かない。', 'つまみを回したが、何も起きない。', '部品がいくつか抜き取られている。']),
  dust: bkDoor('埃の山に手を入れる', 'Level 63 η', '舞い上がった埃で、何も見えなくなった。'),
  butsudan: ['仏壇の前で経を唱える', () => bkGo('Level 23.1 η', '目を閉じて唱えた。線香の匂いが、濃くなった。')],
  dining: ['食卓で眠る', () => bkGo('Level 6.1 η', '突っ伏して眠った。料理の匂いで目が覚めた。')],
  toilet: bkNote('便所をのぞく', '古いが、水は流れた。'),
  newdoor: bkDoor('真新しい戸を開ける', 'Level 178 η', '戸の向こうは、手入れのされた廊下だった。'),
  genkan: bkDoor('玄関を出る', 'Level 42 η', '外は、夕方の住宅街だった。'),
});
