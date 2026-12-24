// ---------- The Manila Room ----------
// ・天井の大きな蛍光灯の明るさが周期的に増減する
// ・最も明るいとき、躁状態 / 鬱状態のような異常が起きる
// ・最も暗いとき、部屋の外から獣の唸り声・叫び声・機械の音が聞こえる
// ・長く滞在していると、何かが壁に頭を打ち付けながら部屋の外を回る音がする
let manila = null;
let manilaT = 0, manilaStay = 0, mood = null, calm = 0, heartT = 0, nextOutside = 2, nextThumps = 30;
const LIGHT_PERIOD = 46; // 明るさの周期（秒）

function enterManila() {
  state = 'transition';
  setPrompt('');
  doGlitch(.25);
  fadeTo(1, .35, '#f4ead0');
  setTimeout(() => {
    if (!manila) manila = buildManila();
    world = manila; scene = 'manila';
    setLevelName('THE MANILA ROOM');
    placePlayer(manila.spawnW);
    manilaT = LIGHT_PERIOD * .3; manilaStay = 0; mood = null; nextThumps = 30;
    fadeTo(0, .9);
    state = 'game';
  }, 420);
}

// どちらの入口から出ても Level 0 に戻る
function leaveManila(side) {
  state = 'transition';
  setPrompt('');
  fxFilter = '';
  fadeTo(1, .35);
  doGlitch(.25);
  setTimeout(() => {
    const door = manilaDoor;
    removeManilaDoor();                 // 入ってきた入口は、もう無い
    enterLevel0(false);
    const w = level0, MW = w.MW;
    let spot = null;
    if (side === 'W' && door) {
      // 入ってきた入口から出ると元の場所に立っている
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = door.cx + ox, y = door.cy + oy;
        if (!w.map[y * MW + x] && w.reach[y * MW + x] >= 0) { spot = { x: x + .5, y: y + .5, a: Math.atan2(oy, ox) }; break; }
      }
    }
    if (!spot) {
      // もう一方から出ると、Level 0 のどこか知らない場所に出る
      for (let tries = 0; tries < 500 && !spot; tries++) {
        const x = 2 + (Math.random() * (MW - 4) | 0), y = 2 + (Math.random() * (w.MH - 4) | 0), i = y * MW + x;
        if (w.map[i] || w.floor[i] || w.pit[i] || w.reach[i] < 0) continue;
        if (w.exits.some(e => Math.hypot(e.x - x, e.y - y) < 6)) continue;
        spot = { x: x + .5, y: y + .5, a: Math.random() * Math.PI * 2 };
      }
    }
    placePlayer(spot || w.spawn);
    lightLevel = 1;
    fadeTo(0, .9);
    state = 'game';
  }, 420);
}

function updateManila(dt) {
  manilaT += dt; manilaStay += dt; calm -= dt;

  // 照明の周期（0:真っ暗 〜 1:最も明るい）
  const s = .5 - .5 * Math.cos((manilaT % LIGHT_PERIOD) / LIGHT_PERIOD * Math.PI * 2);
  lightLevel = .04 + 1.22 * Math.pow(s, 1.4);
  if (humGain) humGain.gain.setTargetAtTime(.015 + .1 * s, actx.currentTime, .1);

  // 最も明るいとき：気分がおかしくなる（水を飲んだ直後は平気）
  if (s > .93 && calm <= 0) { if (!mood) mood = Math.random() < .5 ? 'mania' : 'depress'; }
  else if (s < .85 || calm > 0) mood = null;
  const k = mood ? Math.min(1, (s - .93) / .05) : 0;
  if (mood === 'mania') {
    fxFilter = `saturate(${(1 + 1.3 * k).toFixed(2)}) hue-rotate(${(Math.sin(manilaT * 2.3) * 28 * k).toFixed(1)}deg)`;
    cam.zoom = cam.tzoom = 1 + Math.sin(manilaT * 3.4) * .05 * k * swayK();
  } else if (mood === 'depress') {
    fxFilter = `saturate(${(1 - .85 * k).toFixed(2)}) brightness(${(1 - .3 * k).toFixed(2)})`;
    cam.zoom = cam.tzoom = 1;
  } else { fxFilter = ''; cam.zoom = cam.tzoom = 1; }
  if (mood) {
    heartT -= dt;
    if (heartT < 0) { heartbeat(.12 + .15 * k); heartT = mood === 'mania' ? .42 : 1.5; }
  }

  // 最も暗いとき：外から、別の階層のような音が聞こえる
  if (s < .07) {
    nextOutside -= dt;
    if (nextOutside < 0) {
      const r = Math.random();
      r < .4 ? growl() : r < .7 ? scream() : machine();
      nextOutside = 2.5 + Math.random() * 3;
    }
  } else nextOutside = Math.min(nextOutside, 1 + Math.random());

  // 長くいると、何かが壁に頭を打ち付けながら部屋の外を回る
  if (manilaStay > 50) {
    nextThumps -= dt;
    if (nextThumps < 0) { thumpsAround(); nextThumps = 45 + Math.random() * 40; }
  }

  if (state !== 'game') return;
  const hit = touchingCell();
  if (hit && hit.t === T_EXIT) return leaveManila(hit.cx === 0 ? 'W' : 'E');
  setPrompt(useLabel());
}

function thumpsAround() {
  const n = 12, start = Math.random() * Math.PI * 2;
  let k = 0;
  const iv = setInterval(() => {
    if (scene !== 'manila') { clearInterval(iv); return; }
    thump(Math.sin(start + k / n * Math.PI * 2));
    if (++k >= n) clearInterval(iv);
  }, 620);
}

// ---------- 調べる ----------
SPRITE_USE.pamphlet = () => openReader();
SPRITE_USE.water = () => drinkWater();
function drinkWater() {
  gulp();
  calm = 35; mood = null;
  toast('アーモンドウォーターを飲んだ。少し落ち着いた気がする。');
}

// 有志が作ったパンフレット
const PAMPHLET = [
  `<h2>THE BACKROOMS<br>迷い込んだあなたへ</h2>
   <p>このパンフレットは、この部屋を訪れた有志が書いたものです。なくなる頃に、いつも誰かが補充しています。</p>
   <p>あなたが今いるのは <b>The Manila Room</b> と呼ばれる部屋です。Level 0 の中で数少ない、落ち着いて休める場所です。</p>`,
  `<h2>LEVEL 0 について</h2>
   <p>黄色い壁紙、湿ったカーペット、鳴り止まない蛍光灯。それが Level 0 です。</p>
   <p>どこまで歩いても似た景色が続きますが、同じ場所に戻ってくることはほとんどありません。</p>
   <p>床に開いた<b>穴</b>や、下へ続く<b>階段</b>を見つけたら、それは下の階層への道です。ただし、戻ってこられる保証はありません。</p>`,
  `<h2>この部屋での注意</h2>
   <p>・灯りが最も明るくなるとき、気分が大きく揺れることがあります。ほかの人とは距離を取ってください。</p>
   <p>・灯りが消えている間に外から聞こえる音には、応えないでください。</p>
   <p>・サーバーの水（アーモンドウォーター）は安全です。飲むと少し落ち着きます。</p>
   <p>・この部屋にもともとあった物は、なぜか壊れません。</p>`,
  `<h2>最後に</h2>
   <p>壁の向こうから何かがぶつかるような音が聞こえても、外へ確かめに行かないでください。</p>
   <p>あれは、この部屋の周りをずっと回り続けています。</p>
   <p style="text-align:right">── あなたが無事に出られますように</p>`,
];
let page = 0;
let readerPages = PAMPHLET;   // 今読んでいる文書（パンフレット・Level 0.3 のメールログなど）
function openReader(pages = PAMPHLET, start = 0) {
  readerPages = pages;
  state = 'reading'; page = start;
  rustle();
  setPrompt('');
  showPage();
  $('reader').classList.add('show');
}
function showPage() {
  $('reader').querySelector('.page').innerHTML = readerPages[page];
  $('reader').querySelector('.nav').textContent = IS_TOUCH
    ? `← ${page + 1} / ${readerPages.length} →　　左右をタップでめくる／真ん中で閉じる`
    : `← ${page + 1} / ${readerPages.length} →　　E / ESC：閉じる`;
}
function flipPage(d) {
  const n = Math.max(0, Math.min(readerPages.length - 1, page + d));
  if (n !== page) { page = n; rustle(); showPage(); }
}
// 閉じたときに呼ぶ関数（そのとき開いていたページ番号を渡す。Level 6.1 の注文で使う）
let readerOnClose = null;
function closeReader() {
  if (!$('reader').classList.contains('show')) return;
  $('reader').classList.remove('show');
  if (state === 'reading') state = 'game';
  const cb = readerOnClose; readerOnClose = null;
  if (cb) cb(page);
}
