// ---------- Level 375 η（自分の家だと思うマンション） ----------
// ・百階建てのマンションのエントランス。長く居ると、自分の家だと思いこむ。
let level375n = null;

function enterLevel375n(how) {
  const w = level375n = buildLevel375n(levelSeed()); w.seed = lastSeed;
  bkEnter('level375n', w, 'LEVEL 375η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '磨かれたエントランス。落ち着く。……自分は何号室だったか。' });
  Object.assign(bkL, { home: 35 });
}
function updateLevel375n(dt) {
  const s = bkTick('level375n', dt); if (!s) return;
  const { L } = s;
  if ((L.home -= dt) < 0) { L.home = 40; toast('早く部屋に帰ろう、と思った。ここは自分の家じゃない。', 4); }
  setPrompt(useLabel());
}
bkUses('level375n', {
  out: bkAny('回転扉から外へ出る', ['Level 11'], '外は、ふつうの街に見えた。'),
  lift: bkAny('エレベーターで、でたらめにボタンを押す', ['Level !', 'Level 14', 'Level 517.5 η', 'Level 60 η', 'Level 999 η', 'Level 3 η'], '扉が開くと、知らない階だった。'),
  stair: bkAny('階段で足を踏み外す', ['Level 9223372036854775807'], '落ちる。落ち続ける。階段の数が、数えきれなくなる。'),
  window: bkAny('部屋の窓を割って中に入る', ['The Void'], '窓の向こうには、何もなかった。'),
  post: bkNote('郵便受けを見る', 'どの札も空白だ。ひとつだけ、自分の名字に見えた。'),
});
