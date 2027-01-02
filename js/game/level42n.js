// ---------- Level 42η（望郷の箱庭） ----------
// ・懐かしいようで、どこか違う町。違和感のある物には触らないほうがいい
// ・入口：Level 178η・17η ほか ／ 出口：見覚えのある路地（3η）・奥の見えない道とトンネル（The Void）
let level42n = null;

function enterLevel42n(how) {
  const w = level42n = buildLevel42n(levelSeed()); w.seed = lastSeed;
  bkEnter('level42n', w, 'LEVEL 42η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '夕方の住宅街。見たことがある気がするのに、どこか違う。' });
}
function updateLevel42n(dt) {
  const s = bkTick('level42n', dt); if (!s) return; const { L, x, y } = s;
  if (y < 5 && x > 13 && x < 19) bkSay('road', '道の先が、黒く塗りつぶされたように見えない。');
  if (x > 26 && y > 12 && y < 18) bkSay('tunnel', 'トンネルから冷たい風が吹いてくる。覗きこまないほうがいい。');
  if ((L.drip -= dt) < 0) { L.drip = 10 + Math.random() * 12; blip(523, .8, 'sine', .022); setTimeout(() => blip(415, 1.2, 'sine', .022), 700); }
  setPrompt(useLabel());
}
const q42Void = (label, q) => [label, () => ask({ name: label, text: q, choices: ['引き返す', 'それでも進む'] }).then(i => { if (i === 1) bkGo('The Void', '一歩ごとに、足音が消えていった。'); })];
bkUses('level42n', {
  signal: ['緑の信号を見る', () => { doGlitch(.4); toast('5 つとも緑。渡ってはいけない気がして、目をそらした。', 4.5); }],
  road: q42Void('奥の見えない道', 'この先は、何も見えない。戻れないかもしれない。'),
  tunnel: q42Void('古いトンネル', '低い声のような音がする。戻れないかもしれない。'),
  shed: bkNote('骨組みの小屋を見る', '何のための小屋か、思い出せそうで思い出せない。'),
  store: bkTake('商店の台を見る', ['ラムネ', '菓子パン', '絆創膏'], i => `${i}をもらった。……次に来ても、補充はされなさそうだ。`, 9999),
  alley: bkDoor('見覚えのある路地に入る', 'Level 3 η', '夕飯の匂いがした。昭和の町並みだ。'),
  blade: ['違和感のあるカッターを手に取る', () => ask({ name: 'カッター', text: '刃だけが、やけに新しい。これで体を傷つけると、別の場所へ行くという。', choices: ['置いていく', '腕に当てる'] }).then(i => { if (i === 1) bkGo('Level 15 η', '痛みが走った。血の匂いと一緒に、景色が裏返った。'); })],
  jizo: bkNote('地蔵を見る', 'こちらに背を向けている。回りこんでも、やはり背中だった。'),
});
