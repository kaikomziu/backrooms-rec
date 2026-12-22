// ---------- Level 6.1（The Snackrooms） ----------
// ・Level 6 の床のコードに引っかかって転ぶと、まれにここへ落ちる
// ・暗闇の中に、古めかしいバーやダイナーが点在している。外の空気は光を吸うので、店は音と匂いで探す
// ・店の中には、頭が黒い煙の人たちがいる。客・バーテンダー・料理人。英語（フロントルームズの言葉）しか話さない
// ・注文は無料。料理人は黒い煙の中から材料を取り出し、残りは黒い炎のゴミ箱へ捨てる。料理はとてもおいしい
// ・店の物を持ち出そうとしたり、壊そうとしたりすると、店じゅうから襲われる
// ・裏口（STAFF ONLY）の先は Level 11、「-206」の下り道の先は Level -206（未作成）
let level61 = null, l61 = null;

// 客のひとこと（英語と、その意味）
const L61_TALK = [
  ['Evening. Nice night for it, ain\'t it?', 'こんばんは。いい夜だね。'],
  ['Try the pie. Cherry. Best in town.', 'パイを頼んでみな。チェリーのやつ。この街でいちばんだ。'],
  ['You\'re new around here, huh? Pull up a stool.', '見ない顔だね。まあ座りなよ。'],
  ['Don\'t go poking behind the counter, pal.', 'カウンターの奥には手を出すなよ。'],
  ['My wife says the coffee here never gets cold.', '女房が言うには、ここのコーヒーは冷めないんだと。'],
  ['Somebody keeps playing that same record.', '誰かが、ずっと同じレコードをかけてる。'],
  ['Out there? Nothing out there but the dark, honey.', '外？ 外には暗闇しかないよ。'],
  ['The back door? Sometimes it opens somewhere else.', '裏口？ たまに別の所につながるんだ。'],
  ['Mind your manners and they\'ll mind theirs.', '行儀よくしてりゃ、向こうも行儀よくしてくれる。'],
  ['I came here for one drink. Can\'t remember when.', '一杯だけのつもりで来たんだ。いつだったかは思い出せない。'],
];
// 料理（名前・英語・説明）
const L61_MENU = [
  ['チーズバーガーとフライドポテト', 'One cheeseburger, fries on the side!', '料理人は冷蔵庫の扉の黒い煙に腕を突っ込み、生の挽き肉とチーズを取り出した。'],
  ['チェリーパイとコーヒー', 'Slice of cherry pie and a cup of joe!', '料理人は自分の煙の頭に手を入れ、焼きたてのパイをひと切れ取り出した。'],
  ['ベーコンエッグとトースト', 'Two eggs, bacon, toast — coming up!', '料理人は倉庫の扉の隙間から漏れる黒い煙の中から、卵とベーコンを取り出した。'],
  ['ミートローフとマッシュポテト', 'Meatloaf special, extra gravy!', '料理人は冷蔵庫の黒い煙の中を長いこと探って、大きな肉の塊を取り出した。'],
  ['クラブサンドイッチ', 'Club sandwich, hold the pickles!', '料理人は煙の頭の中から、パンと野菜を次々と取り出した。'],
];
const L61_TASTE = [
  '……おいしい。今まで食べた何よりも。',
  '一口食べただけで、胸の奥があたたかくなった。',
  'こんなにおいしいものがあるなんて。ここに住みたくなってくる。',
];

function enterLevel61(how) {
  level61 = buildLevel61(levelSeed()); level61.seed = lastSeed;
  world = level61; scene = 'level61';
  fxFilter = ''; moveMul = 1;
  setLevelName('LEVEL 6.1');
  saveProgress('level61');
  l61 = { musicT: 1, voiceT: 2, clinkT: 3, smokeT: 0, smellMsg: {}, inside: -1, warned: 0, angry: 0, dead: false,
    orders: 0, cooking: null, food: [], talkI: (Math.random() * L61_TALK.length) | 0, airMsg: false, humMsg: false };
  placePlayer(level61.spawn);
  lightLevel = 1;
  if (humGain) humGain.gain.setTargetAtTime(0, actx.currentTime, .4);
  state = 'transition';
  doGlitch(.6);
  fadeTo(0, 2.6);
  setTimeout(() => { if (state === 'transition') state = 'game'; }, 1000);
  const msg = how === 'rewind' ? '……テープはここから続いている。暗闇の向こうに、小さな明かりが見える。'
    : how === 'back' ? '裏口を抜けると、真っ暗だった。湿った、暖かい空気。……暗闇の向こうに、店の明かりが見える。'
    : '……床が無かった。落ちて、平らで硬い地面に叩きつけられた。周りは真っ暗だ。どこか遠くで、音楽が鳴っている。';
  setTimeout(() => toast(msg, 7), 2200);
  setTimeout(() => { if (scene === 'level61') toast('暖かい。湿った空気。かすかに、揚げ物とコーヒーの匂いがする。', 5); }, 10000);
}

// 店の範囲までの距離（中なら 0）
function l61BarDist(b, x, y) {
  const dx = Math.max(b.x0 - x, 0, x - (b.x1 + 0)), dy = Math.max(b.y0 - y, 0, y - (b.y1 + 0));
  return Math.hypot(dx, dy);
}
// 店の中にいるか
const l61In = (b, x, y) => x > b.x0 + 1 && x < b.x1 - 1 && y > b.y0 + 1 && y < b.y1;

// ---------- 店から漏れる音 ----------
// 音のする方へのパン（-1〜1）と、壁越しのこもり具合
function l61Out(b, d, inside) {
  const a = Math.atan2(b.y0 + 4.5 - cam.y, b.x0 + 5.5 - cam.x) - cam.a;
  return behindWall(inside ? Math.sin(a) * .3 : Math.max(-1, Math.min(1, Math.sin(a))), inside ? 5000 : Math.max(500, 2600 - d * 90));
}
// 古いジャズの和音（店ごとに調が違う）
function l61Chord(b, d, inside) {
  if (!actx) return;
  const out = l61Out(b, d, inside), t = actx.currentTime, vol = (inside ? .05 : .07) * Math.pow(Math.max(0, 1 - d / 30), 2);
  if (vol < .002) return;
  const prog = [[0, 4, 7, 11], [5, 9, 12, 16], [2, 5, 9, 12], [7, 11, 14, 17]], root = 46 + (b.idx % 5);
  const ch = prog[((t / 2.4) | 0) % 4];
  for (const iv of ch) {
    const o = actx.createOscillator(), g = actx.createGain(); o.type = 'triangle';
    o.frequency.value = 440 * 2 ** ((root + 12 + iv - 69) / 12);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0005, t + 2.2);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + 2.3);
  }
  // ウッドベース
  const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine';
  o.frequency.value = 440 * 2 ** ((root + ch[0] - 69 - 12) / 12);
  g.gain.setValueAtTime(vol * 1.6, t); g.gain.exponentialRampToValueAtTime(.0005, t + .9);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + 1);
}
// グラスの触れ合う音
function l61Clink(b, d, inside) {
  if (!actx) return;
  const out = l61Out(b, d, inside), t = actx.currentTime, vol = (inside ? .05 : .03) * Math.pow(Math.max(0, 1 - d / 22), 2);
  if (vol < .002) return;
  for (const f of [2600 + Math.random() * 800, 3900 + Math.random() * 900]) {
    const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0003, t + .5);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + .55);
  }
}
// ジュウジュウ焼ける音
function l61Sizzle(len = 3) {
  if (!actx) return;
  const t = actx.currentTime, s = actx.createBufferSource(); s.buffer = noiseBuf;
  const f = actx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3000;
  const g = actx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .3); g.gain.linearRampToValueAtTime(.04, t + len - .4); g.gain.linearRampToValueAtTime(0, t + len);
  s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random(), len + .1);
}

function updateLevel61(dt) {
  if (!l61) return;
  const w = level61;
  // いちばん近い店
  let near = null, nd = 1e9;
  for (const b of w.bars) { const d = l61BarDist(b, cam.x, cam.y); if (d < nd) { nd = d; near = b; } }
  const inside = near && l61In(near, cam.x, cam.y);
  // 外の空気は光を吸う（店から離れるほど、ライトも店の明かりも届かない）
  const k = Math.min(1, Math.max(0, nd - .5) / 4);
  w.fogK = (cheat.bright ? .03 : .05 + .08 * k);
  w.lightAbsorb = cheat.bright ? 0 : .55 * k;

  if (state !== 'game') return;
  // 煙の頭がゆらめく・黒い炎が揺れる
  l61.smokeT += dt;
  if (l61.smokeT > .14) {
    l61.smokeT = 0;
    for (const s of w.sprites) {
      if (s.smoke) s.tex = l61Smoke[((performance.now() / 140 + s.ph * 3) | 0) % 3];
      else if (s.flame) s.tex = l61BlackFlame[((performance.now() / 180) | 0) % 2];
    }
  }
  // 店から漏れる音（近い 3 軒）
  l61.musicT -= dt;
  if (l61.musicT < 0) {
    l61.musicT = 2.4;
    const ds = w.bars.map(b => [b, l61BarDist(b, cam.x, cam.y)]).sort((p, q) => p[1] - q[1]).slice(0, 3);
    for (const [b, d] of ds) l61Chord(b, d, inside && b === near);
  }
  l61.voiceT -= dt;
  if (l61.voiceT < 0) {
    l61.voiceT = .8 + Math.random() * 1.6;
    if (nd < 14) {
      const a = Math.atan2(near.y0 + 4.5 - cam.y, near.x0 + 5.5 - cam.x) - cam.a;
      l5Voice(inside ? Math.random() * 1.6 - .8 : Math.max(-1, Math.min(1, Math.sin(a))), (inside ? .05 : .03) * Math.max(0, 1 - nd / 14), .6 + Math.random() * 1.4, Math.random() < .5);
    }
  }
  l61.clinkT -= dt;
  if (l61.clinkT < 0) { l61.clinkT = 1 + Math.random() * 3; if (nd < 12) l61Clink(near, nd, inside); }

  // 匂い（初めて近づいた店で）
  if (nd < 7 && !l61.smellMsg[near.idx] && !inside) {
    l61.smellMsg[near.idx] = true;
    toast(pick(['揚げ物と、焦げたバターの匂い。すぐ近くに店がある。', 'コーヒーと、煙草の匂い。暗闇の中に、レンガの壁が見えてきた。', '甘いパイの匂いがする。音楽も、だんだんはっきり聞こえてくる。']), 4.5);
  }
  if (!l61.airMsg && nd > 6 && vlight.on) { l61.airMsg = true; toast('ライトを点けても、光がすぐに闇に吸われてしまう。店の明かりを探すしかない。', 5); }
  // 店に入った
  const inIdx = inside ? near.idx : -1;
  if (inIdx !== l61.inside) {
    l61.inside = inIdx;
    if (inIdx >= 0) {
      toast(`「${near.name}」——中は暖かく、明るい。客たちの頭は、どれも黒い煙だった。……誰も、こちらを気にしていない。`, 6);
      if (!l61.humMsg) { l61.humMsg = true; setTimeout(() => { if (scene === 'level61' && l61.inside >= 0) toast('壁の温度計は 22℃、湿度計は 60% を指している。', 4); }, 7000); }
    }
  }
  // 料理ができあがる
  if (l61.cooking) {
    l61.cooking.t -= dt;
    if (l61.cooking.t <= 0) l61Serve();
  }
}

// ---------- 店の人と話す・注文する ----------
SPRITE_LABEL.l61talk = '[E] 話しかける';
SPRITE_USE.l61talk = () => {
  if (l61.angry) return;
  const [en, ja] = L61_TALK[l61.talkI++ % L61_TALK.length];
  l5Voice(0, .06, 1.2, Math.random() < .5);
  toast(`「${en}」<br><span style="opacity:.7">（${ja}）</span>`, 5.5);
};
SPRITE_LABEL.l61staff = () => l61 && l61.cooking ? '[E] バーテンダー（料理を待っている）' : '[E] 注文する';
SPRITE_USE.l61staff = s => {
  if (l61.angry) return;
  if (l61.cooking) { toast('「Hang tight, it\'s on the grill.」<br><span style="opacity:.7">（もう少し待ってな、焼いてるところだ）</span>', 4); return; }
  l5Voice(0, .06, 1, true);
  const pages = L61_MENU.map(([name, en], i) => `<h3>MENU（${i + 1} / ${L61_MENU.length}）</h3><p style="font-size:1.4em">${name}</p><p>「What'll it be?」<br>（何にする？）</p><p style="opacity:.7">お代はいらないらしい。<br>このページで閉じると注文する（← → で選ぶ）</p>`);
  pages.push('<h3>やめておく</h3><p>「No? Suit yourself.」<br>（いらない？ お好きに）</p><p style="opacity:.7">このページで閉じると、何も頼まない</p>');
  openReader(pages, 0);
  readerOnClose = p => { if (p < L61_MENU.length) l61Order(s.bar, p); };
};
function l61Order(barIdx, i) {
  const b = level61.bars[barIdx], [name, en, how] = L61_MENU[i];
  l61.orders++;
  toast(`「${en}」<br>バーテンダーが奥へ声をかけた。`, 4);
  setTimeout(() => { if (scene === 'level61') { toast(how, 6); l61Sizzle(5); } }, 3500);
  setTimeout(() => { if (scene === 'level61') { toast('切れ端と包み紙は、黒い炎の燃えるゴミ箱に放り込まれた。炎は音もなく、それを呑み込んだ。', 5); noiseHit(.6, 'lowpass', 200, 1, .2, .05); } }, 9500);
  l61.cooking = { t: 14, bar: barIdx, name };
}
// 料理を出す：プレイヤーのいちばん近いカウンターの上に、皿を置く
function l61Serve() {
  const c = l61.cooking; l61.cooking = null;
  const b = level61.bars[c.bar];
  const x = Math.max(b.x0 + 1.4, Math.min(b.x0 + 7.4, cam.x)), y = b.counterY + .28;
  const boxes = [
    { x0: x - .17, y0: y - .14, x1: x + .17, y1: y + .14, z0: .39, z1: .405, tex: l61PlateTex, ts: 128 },
    { x0: x - .09, y0: y - .07, x1: x + .09, y1: y + .07, z0: .405, z1: .44, col: [170, 110, 60] },
    { x0: x + .2, y0: y - .04, x1: x + .27, y1: y + .03, z0: .39, z1: .44, col: [236, 232, 222] },
  ];
  level61.boxes.push(...boxes);
  const sp = { x, y: y + .1, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: 'l61food', boxes, name: c.name };
  level61.sprites.push(sp);
  blip(900, .06, 'sine', .04); setTimeout(() => blip(1200, .06, 'sine', .04), 90);
  toast(`「Order up!」——${c.name}が、カウンターに置かれた。湯気が立っている。`, 5);
}
SPRITE_LABEL.l61food = s => `[E] ${s.name}を食べる`;
SPRITE_USE.l61food = s => {
  const w = level61;
  w.sprites = w.sprites.filter(o => o !== s);
  w.boxes = w.boxes.filter(o => !s.boxes.includes(o) || o === s.boxes[0]);   // 空の皿は残る
  vlight.battery = Math.min(1, vlight.battery + .25);
  noiseHit(.3, 'bandpass', 600, 1, .08, .02);
  toast(pick(L61_TASTE) + '<br><span style="opacity:.7">（少し元気が出た。手が止まらなかった）</span>', 5);
};
SPRITE_LABEL.l61cook = '[E] 料理人に話しかける';
SPRITE_USE.l61cook = () => {
  if (l61.angry) return;
  l5Voice(0, .06, 1, true);
  toast('「Kitchen\'s my business, friend. Order at the bar.」<br><span style="opacity:.7">（厨房はおれの仕事場だ。注文はカウンターで）</span>', 5);
};
SPRITE_LABEL.l61fridge = '[E] 冷蔵庫を開ける';
SPRITE_USE.l61fridge = () => l61Steal('冷蔵庫の扉を開けると、中は黒い煙で満ちていた。底が見えない。手を入れかけた瞬間——');
SPRITE_LABEL.l61trash = '[E] ゴミ箱をのぞく';
SPRITE_USE.l61trash = () => toast('ゴミ箱の中で、黒い炎が燃えている。熱くない。何かを燃やしているのに、煙も匂いも無い。', 5);

// 酒瓶の棚：取ろうとすると怒られる
CELL_USE[T_L61SHELF] = {
  label: () => scene === 'level61' ? '[E] 酒瓶を取る' : '',
  use: () => l61Steal('棚の酒瓶に手を伸ばした。——'),
};
function l61Steal(what) {
  if (l61.angry) return;
  l61.warned++;
  addSin('steal');              // Level 53η で責められる
  if (l61.warned === 1) {
    staticBurst(.2, .15);
    heartbeat && heartbeat(.6);
    toast(`${what}<br>店じゅうの客が、一斉に話すのをやめた。黒い煙の頭が、全部こちらを向いている。<br>「<b>Don't.</b>」（やめておけ）`, 7);
    return;
  }
  l61Attack();
}
// 店の物に手を出した：襲われる
function l61Attack() {
  if (l61.dead) return;
  l61.angry = 1;
  toast('音楽が止まった。椅子が倒れる音。煙の頭の人たちが、こちらに向かってくる——', 3);
  staticBurst(.5, .4); doGlitch(.8);
  for (let k = 0; k < 6; k++) setTimeout(() => { thump(Math.random() * 2 - 1); noiseHit(.2, 'lowpass', 300, 1, .5, .005); }, 600 + k * 260);
  setTimeout(() => l61Dead(), 2400);
}
function l61Dead() {
  if (l61.dead) return;
  l61.dead = true;
  state = 'transition'; setPrompt('');
  doGlitch(1.2); staticBurst(1.2, .5);
  fadeTo(1, .4);
  setTimeout(() => {
    unlockMouse();
    showMsg('<div>SIGNAL LOST</div><div class="jp">無数の手に押さえつけられた。<br>黒い煙が、顔の上に覆いかぶさってきた。</div><div class="k">PRESS ENTER</div>',
      () => MP.active ? enterLevel61('rewind') : backToTitle());
  }, 1600);
}

// 裏口（STAFF ONLY）：Level 11
CELL_USE[T_L61BACK] = {
  label: () => '[E] 裏口（STAFF ONLY）を開ける',
  use: () => {
    state = 'transition'; setPrompt(''); noiseHit(.12, 'bandpass', 1800, 4, .15, .005);
    toast('裏口を開けると、まぶしい昼の光が差し込んできた。', 3); fadeTo(1, 1.3, '#fff');
    setTimeout(() => { if (scene === 'level61') { moveMul = 1; enterLevel11('back'); } }, 1900);
  },
};
// 下水へ下りる道：Level -206
CELL_USE[T_L61SEWER] = {
  label: () => '[E] 「-206」の階段を下りる',
  use: () => l61NotYet('LEVEL -206', '階段を下りていくと、水の流れる音と、下水の匂い。<br>この先（Level -206）は……まだ作られていません。'),
};
function l61NotYet(title, text) {
  state = 'transition'; setPrompt('');
  const back = { x: cam.x, y: cam.y, a: cam.a };
  noiseHit(.12, 'bandpass', 1800, 4, .15, .005);
  fadeTo(1, 1.2);
  setTimeout(() => {
    unlockMouse();
    showMsg(`<div>${title}</div><div class="jp">${text}</div><div class="k">PRESS ENTER</div>`, () => {
      placePlayer(back); state = 'game'; fadeTo(0, .9);
    });
  }, 1300);
}
