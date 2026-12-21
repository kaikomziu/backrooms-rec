// ---------- Level 0.3（The Icy Rooms：凍りついた部屋） ----------
// ・Level 0.2 の凍りついた部屋のラジオから来る。造りは Level 0 とほとんど同じだが、死ぬほど寒い
// ・じっとしていても体が冷えていく。通気口のそば（霜の霧の中）ではもっと速い。作業員が残したヒーターのそばであたたまれる
// ・ノートパソコンに、Backrooms Remodeling Co. の作業班のメールが残っている（氷を溶かして改装しようとして、連絡を絶った）
// ・オフィスのような木の扉から出ると Level 4
let level03 = null;
let l03 = null;

const L03_MAILS = [
  `<div class="mail"><b>差出人：</b>Backrooms Remodeling Co. 本社 工事管理部<br><b>宛先：</b>第1作業班 班長<br><b>件名：</b>次の現場について</div>
   <p>Level 0.2 の改装、おつかれさまでした。予定より少し遅れましたが、仕上がりは上々です。</p>
   <p>次の現場は、0.2 の奥の「凍った区画」です。社内では 0.3 と呼んでいます。氷を溶かして、0.2 と同じ仕様（白い塗り壁・赤茶のカーペット）に改装してください。</p>
   <p>工期は 2 週間。ヒーターと工具は、ラジオの部屋から搬入済みです。</p>`,
  `<div class="mail"><b>差出人：</b>第1作業班 班長<br><b>宛先：</b>本社 工事管理部<br><b>件名：</b>現場到着</div>
   <p>到着しました。寒いなんてものじゃない。持ってきた温度計は、目盛りの下まで下がって止まりました。</p>
   <p>造りは Level 0 とほぼ同じです。壁紙は青っぽい水玉と山形の柄で、何もかもに霜が付いている。</p>
   <p>ヒーターを 7 台、間隔をあけて置きました。そばを離れると、すぐに指が動かなくなります。</p>`,
  `<div class="mail"><b>差出人：</b>第1作業班 班長<br><b>宛先：</b>本社 工事管理部<br><b>件名：</b>解氷作業の進み</div>
   <p>昨日溶かした壁が、今朝には元どおり凍っていました。</p>
   <p>原因は壁の通気口です。白い霧のような冷気が、止まらずに吹き出している。ふさいでも、翌日には別の通気口から出てきます。</p>
   <p>霧の中は、ほんの数歩先も見えません。作業員には、霧に近づかないよう言ってあります。</p>`,
  `<div class="mail"><b>差出人：</b>第1作業班 班長<br><b>宛先：</b>本社 工事管理部<br><b>件名：</b>【至急】増援をお願いします</div>
   <p>作業員が 1 名、霧の中で見えなくなりました。名前を呼ぶと、ずっと遠くから返事が聞こえます。近づくと、もう聞こえない。</p>
   <p>残りの者も限界です。増援と、もっと強いヒーターを送ってください。</p>`,
  `<div class="mail"><b>差出人：</b>Backrooms Remodeling Co. 本社 工事管理部<br><b>宛先：</b>第1作業班 班長／第2・第3作業班<br><b>件名：</b>増援の派遣</div>
   <p>第2・第3作業班を、追加のヒーターとともに派遣します。</p>
   <p>工期の延長は認められません。0.3 の改装は、予定どおり完了させてください。</p>`,
  `<div class="mail"><b>差出人：</b>第2作業班 班長<br><b>宛先：</b>本社 工事管理部<br><b>件名：</b>第1作業班がいない</div>
   <p>宿営地に着きましたが、第1作業班は誰もいません。ヒーターは点いたまま、工具も置いたままです。</p>
   <p>床に、霧の方へ向かう足跡が続いていました。途中で、ふっと消えています。</p>`,
  `<div class="mail"><b>差出人：</b>第2作業班 班長<br><b>宛先：</b>本社 工事管理部<br><b>件名：</b>（件名なし）</div>
   <p>霧が濃くなっています。無線は雑音ばかりです。第3作業班とも連絡がつきません。</p>
   <p>奥に、オフィスのような木の扉を見つけました。細い窓から、白い光が差し込んでいる。</p>
   <p>みんなを集めて、あの扉まで行ってみます。</p>`,
  `<div class="mail"><b>差出人：</b>Backrooms Remodeling Co. 本社 工事管理部（自動送信）<br><b>宛先：</b>第1・第2・第3作業班<br><b>件名：</b>連絡のお願い</div>
   <p>72 時間以上、作業班からの報告がありません。このメールを読んだ方は、至急本社まで連絡してください。</p>
   <p>――――――――</p>
   <p><i>（下書きフォルダに、送られなかったメールが 1 通残っている。本文は「あたたかい」の一言だけだった）</i></p>`,
];

function enterLevel03(how) {
  level03 = buildLevel03(levelSeed()); level03.seed = lastSeed;
  world = level03; scene = 'level03';
  fxFilter = '';
  setLevelName('LEVEL 0.3');
  saveProgress('level03');
  l03 = { cold: 0, warned: 0, mails: 0, tick: 0, ventT: 2, creakT: 6, warmMsg: false, ventMsg: false, dead: false, fogK: level03.fogK };
  placePlayer(level03.spawn);
  lightLevel = 1;
  if (humGain) humGain.gain.setTargetAtTime(.03, actx.currentTime, .4);
  vlight.on = false;
  state = 'transition';
  doGlitch(.6);
  fadeTo(0, 2.4);
  setTimeout(() => { if (state === 'transition') state = 'game'; }, 1000);
  const msg = how === 'rewind' ? '……テープはここから続いている。'
    : '雑音が途切れた。……寒い。息が真っ白だ。Level 0 に似た部屋が、何もかも青白く凍りついている。';
  setTimeout(() => toast(msg, 6), 2200);
}

function updateLevel03(dt) {
  if (!l03 || l03.dead) return;
  const w = level03;
  // 近くの通気口・ヒーター
  let vd = 99, hd = 99;
  for (const v of w.vents) vd = Math.min(vd, Math.hypot(v.x + .5 + v.nx * .5 - cam.x, v.y + .5 + v.ny * .5 - cam.y));
  for (const h of w.heaters) hd = Math.min(hd, Math.hypot(h.x - cam.x, h.y - cam.y));

  // 霜の霧：通気口のそばは真っ白で前が見えない
  const fogNear = Math.max(0, 1 - vd / 4.5);
  const fogT = l03.fogK + fogNear * .45, fogC = [96 + fogNear * 130, 150 + fogNear * 90, 156 + fogNear * 90];
  w.fogK += (fogT - w.fogK) * (1 - Math.exp(-dt * 2));
  for (let k = 0; k < 3; k++) w.fog[k] += (fogC[k] - w.fog[k]) * (1 - Math.exp(-dt * 2));
  l03.ventT -= dt;
  if (l03.ventT < 0) { if (vd < 10) steamHiss(.5 * (1 - vd / 10) + .1); l03.ventT = 1.2 + Math.random() * 1.5; }
  // 氷のきしむ音
  l03.creakT -= dt;
  if (l03.creakT < 0) { noiseHit(.6, 'bandpass', 300 + Math.random() * 500, 8, .08, .2); l03.creakT = 7 + Math.random() * 10; }

  // 寒さ：0〜1。何もしなくても冷えていき、霧の中はもっと速い。ヒーターのそばであたたまる
  if (state === 'game') {
    if (hd < 2.2) {
      l03.cold = Math.max(0, l03.cold - dt * .06);
      if (!l03.warmMsg && l03.cold < .5) { l03.warmMsg = true; toast('ヒーターの前にしゃがむ。……指先に、少しずつ感覚が戻ってきた。', 4.5); }
    } else l03.cold = Math.min(1, l03.cold + dt * (1 / 200) * (1 + fogNear * 4));
    if (fogNear > .5 && !l03.ventMsg) { l03.ventMsg = true; toast('通気口から、白い霧のような冷気が吹き出している。……ここにいたら、凍える。', 5); }
  }
  const k = l03.cold;
  moveMul = 1 - .45 * k * k;
  const shiver = k > .4 ? Math.sin(performance.now() * .05) * (k - .4) * .004 : 0;
  cam.a += shiver;
  fxFilter = k > .05 ? `saturate(${(1 - k * .6).toFixed(2)}) brightness(${(1 + k * .25).toFixed(2)}) hue-rotate(${(-k * 12).toFixed(1)}deg)` : '';
  const steps = [[.25, '……寒い。歯の根が合わない。どこかで、あたたまらないと。'], [.5, '手足の感覚がない。歩くのも重い。'],
    [.75, '眠い。……眠ったら、もう起きられない気がする。'], [.9, '体が、言うことをきかない。']];
  if (l03.warned < steps.length && k >= steps[l03.warned][0]) { toast(steps[l03.warned][1], 4.5); l03.warned++; }
  if (l03.warned > 0 && k < steps[l03.warned - 1][0] - .15) l03.warned--;   // あたたまったら、また警告できるように
  if (k > .6) { l03.tick -= dt; if (l03.tick < 0) { heartbeat(.08 + k * .15); l03.tick = 1.8 - k * .8; } }
  if (k >= 1 && state === 'game') return frozen();

  if (state !== 'game') return;
  setPrompt(useLabel());
}

// ---------- 凍える ----------
function frozen() {
  l03.dead = true;
  state = 'transition'; setPrompt('');
  moveMul = 0;
  fadeTo(1, 3);
  noiseHit(2.5, 'highpass', 3000, .7, .2, .5);
  setTimeout(() => {
    unlockMouse();
    moveMul = 1; fxFilter = '';
    const again = () => { placePlayer(level03.spawn); l03.cold = 0; l03.warned = 0; l03.dead = false; fadeTo(0, 1.5); state = 'game'; lockMouse(); };
    showMsg('<div>SIGNAL LOST</div><div class="jp">座り込んだら、不思議とあたたかくなってきた。<br>テープはここで途切れている。</div><div class="k">PRESS ENTER</div>', MP.active ? again : backToTitle);
  }, 3200);
}

// ---------- 調べられる物 ----------
SPRITE_LABEL.l03heater = '[E] ヒーターにあたる';
SPRITE_USE.l03heater = () => { toast('ヒーターの前で手をかざす。……あたたかい。でも、ずっとここにはいられない。', 4); };
SPRITE_LABEL.l03mail = '[E] ノートパソコンを見る';
SPRITE_USE.l03mail = s => {
  // 開くたびに、まだ読んでいないメールが 1 通ずつ増える（読んだものは全部めくれる）
  if (!s.read) { s.read = true; l03.mails = Math.min(L03_MAILS.length, l03.mails + 1 + (l03.mails === 0 ? 1 : 0)); }
  if (!l03.mails) l03.mails = 1;
  openReader(L03_MAILS.slice(0, l03.mails), l03.mails - 1);
};
CELL_USE[T_L03VENT] = {
  label: () => '[E] 通気口を調べる',
  use: () => { steamHiss(.8); l03.cold = Math.min(1, l03.cold + .08); toast('手をかざすと、刺すような冷気が吹き出してきた。……奥は真っ暗で、どこにつながっているのか分からない。', 4.5); },
};
CELL_USE[T_L03EXIT] = {
  label: () => '[E] 木の扉を開ける',
  use: () => {
    state = 'transition'; setPrompt('');
    noiseHit(.5, 'bandpass', 700, 3, .25, .02);          // 凍りついた扉が、ばりっと開く
    setTimeout(() => noiseHit(.5, 'bandpass', 420, 2, .2, .05), 200);
    fadeTo(1, .8);
    setTimeout(() => { animFn = null; fxFilter = ''; moveMul = 1; enterLevel4('door'); }, 1000);
  },
};
