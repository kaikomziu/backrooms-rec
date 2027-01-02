// ---------- Level 4049η（朽ちたトンネル） ----------
// ・蒸し暑い古いトンネル。ところどころにガス。穴のそばに黒い人影が立っているが、近づくと消える
// ・入口：Level 8η・3008η・63η・The Hub ／ 出口：きれいな壁（8η）・トンネルの果て（4050η）・避難扉（80η など）
let level4049n = null;

function enterLevel4049n(how) {
  const w = level4049n = buildLevel4049n(levelSeed()); w.seed = lastSeed;
  const L = bkEnter('level4049n', w, 'LEVEL 4049η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '蒸し暑いトンネル。橙の灯りが、奥へ点々と続いている。' }); L.walk = 0; L.px = null; L.gas = 0;
}
function updateLevel4049n(dt) {
  const s = bkTick('level4049n', dt); if (!s) return; const { L, x } = s;
  if (L.px !== null) { const d = cam.x - L.px; if (Math.abs(d) < 4) L.walk += d; } L.px = cam.x;
  if (Math.abs(L.walk) > 260 && !L.busy && l20Has('Level 4050 η')) { L.walk = 0; return bkGo('Level 4050 η', 'トンネルの果てに、たどり着いた。'); }
  const gas = x > 22 && x < 26; L.gas = Math.max(0, L.gas + (gas ? dt : -dt * 2));
  fxFilter = L.gas > 1 ? `blur(${Math.min(1.8, L.gas * .3)}px) hue-rotate(${Math.sin(L.t * 3) * 18}deg)` : '';
  if (gas) bkSay('gas', '錆びた鉄のような匂いがする。頭が痛い。早く通り抜けよう。', 4);
  if ((L.drip -= dt) < 0) { L.drip = 2 + Math.random() * 3; blip(900 + Math.random() * 500, .08, 'sine', .018); }
  setPrompt(useLabel());
}
bkUses('level4049n', {
  hole: bkNote('穴をのぞきこむ', 'ぬるりと光っている。……手は、入れないでおく。'),
  door: bkNote('避難扉を調べる', '錆びついていて、動かない。'),
  clean: ['不自然にきれいな壁に体を押しつける', () => { if (Math.random() < .25) { fadeTo(.6, .3); toast('すり抜けそこねた。', 2.5); setTimeout(() => fadeTo(0, .8), 500); } else bkGo('Level 8 η', '壁を抜けると、コンクリートの通路だった。'); }],
  d80: bkDoor('避難扉を開ける', 'Level 80 η', '扉の先は、知らない場所だった。'),
  d100: bkDoor('避難扉を開ける', 'Level 100 η', '扉の先は、知らない場所だった。'),
  d560: bkDoor('避難扉を開ける', 'Level 560 η', '扉の先は、知らない場所だった。'),
  d666: bkDoor('避難扉を開ける', 'Level 666 η', '扉の先は、知らない場所だった。'),
});
