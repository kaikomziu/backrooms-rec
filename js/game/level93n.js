// ---------- Level 93η（キノコの森） ----------
// ・胞子の舞う、湿ったキノコの森
// ・入口：Level 14η・420η ／ 出口：川上（13η）・川下（16η）・買取の屋台（420.1η）・キノコの無い空き地（3645η）
let level93n = null;

function enterLevel93n(how) {
  const w = level93n = buildLevel93n(levelSeed()); w.seed = lastSeed;
  bkEnter('level93n', w, 'LEVEL 93η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '蒸した森の匂い。どこを見てもキノコだ。念のため、口もとを袖で覆った。' });
}
function updateLevel93n(dt) {
  const s = bkTick('level93n', dt); if (!s) return; const { L, x, y } = s;
  if (x < 11 && y < 10) bkSay('house', 'キノコの形の家がある。窓に明かりがついている。入らないほうがいい、と聞いたことがある。');
  if (KIN_RIVER(x)) bkSay('river', '浅い川だ。冷たくて気持ちがいい。');
  if ((L.drip -= dt) < 0) { L.drip = 6 + Math.random() * 10; rustle(); }
  setPrompt(useLabel());
}
bkUses('level93n', {
  pick: bkTake('キノコを採る', ['香りのいい茶色いキノコ', '大きな傘のキノコ', '見たことのない色のキノコ', '少し怪しいキノコ'], i => `${i}を採った。`, 45),
  river: bkNote('川を見る', '川上は山のほう、川下は紅葉の谷へ続いているらしい。'),
  up: bkDoor('川を上る', 'Level 13 η', '流れをさかのぼるうち、空気が薄くなっていった。'),
  down: bkDoor('川を下る', 'Level 16 η', '水面に、赤い葉が浮かびはじめた。'),
  house: ['キノコの家に入る', (s, L) => {
    L.busy = true; state = 'transition'; setPrompt(''); toast('中は、いちばん落ち着く部屋の形をしていた。……扉が、内側から開かない。', 5); fadeTo(1, 2.5);
    setTimeout(() => { if (bkL !== L || scene !== L.key) return; placePlayer({ x: BK_P + 6, y: BK_P + 7, a: Math.PI / 2 }); fadeTo(0, 2); L.busy = false; state = 'game'; toast('外から誰かが開けてくれた。ずいぶん眠っていた気がする。もう入らないでおこう。', 6); }, 5200);
  }],
  stall: ['屋台の人に声をかける', () => ask({ name: '買取の屋台', text: '「採ったキノコなら買いますよ。拠点まで運ぶ荷車も出ます」', choices: ['荷車に乗る', 'やめる'] }).then(i => { if (i === 0) bkGo('Level 420.1 η', '荷車に揺られていると、屋敷の門が見えた。'); })],
  bare: bkDoor('キノコの無いほうへ進む', 'Level 3645 η', 'キノコの匂いが消え、静かな森に出た。'),
});
