// ============================================================
//  CheatMenu（管理者専用・公開版でも使える）
//  開き方：F9（パソコン） / タイトルの「v0.x.x」を 5 回タップ（スマホ）
//  合言葉で一度ロックを外すと、その端末では次から合言葉なしで開ける
//  合言葉の変更：node tools/admin-hash.js 新しい合言葉
// ============================================================
(() => {
  // 合言葉から作った鍵 K の SHA-256（コードには K そのものは書かない）
  const ADMIN_HASH = '72b73171a3e963150d04779fa88fd7c08ea12595f596af6949ca919eef34a884';
  const SALT = 'backrooms-rec/admin/v1', ITER = 200000, STORE = 'brrec_admin';

  const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  const sha = async bytes => hex(await crypto.subtle.digest('SHA-256', bytes));
  const fromHex = h => new Uint8Array(h.match(/../g).map(x => parseInt(x, 16)));
  async function deriveKey(pass) {
    const enc = new TextEncoder();
    const base = await crypto.subtle.importKey('raw', enc.encode(pass.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
    return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(SALT), iterations: ITER, hash: 'SHA-256' }, base, 256));
  }
  // 端末に保存した鍵が正しいか
  async function savedKeyOk() {
    const k = localStorage.getItem(STORE);
    if (!k || !/^[0-9a-f]{64}$/.test(k) || !ADMIN_HASH) return false;
    return (await sha(fromHex(k))) === ADMIN_HASH;
  }

  // ---------- チートの状態 ----------
  const cheat = window.cheat = { admin: false, god: false, bright: false, battery: false };
  const fogSaved = new Map(); // 明るくする前の霧の濃さ（ワールドごと）
  // 「明るく」で足す明るさ。もともと明るい階層に足すと天井が白飛びするので、ライトマップの中央の値を見て決める
  const lifts = new WeakMap();
  function lift(w) {
    if (!lifts.has(w)) { const s = w.lmap ? Array.from(w.lmap).filter((v, i) => i % 7 === 0).sort((a, b) => a - b) : []; lifts.set(w, s.length && s[s.length >> 1] > .75 ? 1 : 1.6); }
    return lifts.get(w);
  }

  // 毎フレーム効かせるもの
  (function tick() {
    if (cheat.admin) {
      if (cheat.battery && typeof vlight !== 'undefined') vlight.battery = 1;
      if (cheat.bright && typeof world !== 'undefined' && world) {
        if (!fogSaved.has(world)) fogSaved.set(world, world.fogK);
        lightLevel = Math.max(lightLevel, lift(world));
        world.fogK = Math.min(world.fogK, .012);
      }
      if (cheat.god && typeof scene !== 'undefined' && scene === 'level2' && typeof l2 !== 'undefined') l2.walked = 0;
      if (cheat.god && typeof scene !== 'undefined' && scene === 'level03' && typeof l03 !== 'undefined' && l03) l03.cold = 0;
      if (cheat.god && typeof scene !== 'undefined' && scene === 'level6' && typeof l6 !== 'undefined' && l6) l6.fear = 0;
    }
    requestAnimationFrame(tick);
  })();
  function brightOff() {
    for (const [w, k] of fogSaved) w.fogK = k;
    fogSaved.clear();
    lightLevel = 1;
  }

  // 無敵：テープが途切れる処理を止める
  let godToast = 0;
  const godMsg = text => { if (performance.now() - godToast > 2500) { godToast = performance.now(); toast(text); } };
  function guard(name, onBlock) {
    const orig = window[name];
    if (typeof orig !== 'function') return;
    window[name] = function (...a) {
      if (cheat.admin && cheat.god) { onBlock(...a); return; }
      return orig.apply(this, a);
    };
  }
  guard('boiled', () => { l2.walked = 0; godMsg('[無敵] 暑さを消しました'); });
  guard('frozen', () => { l03.cold = 0; godMsg('[無敵] 寒さを消しました'); });
  guard('l5nDead', () => godMsg('[無敵] 黒い人影は、近づけない'));
  guard('l6Dead', () => { l6.fear = 0; godMsg('[無敵] 不安を消しました'); });
  guard('fxDead', () => { fxCalm(); godMsg('[無敵] 狐を追い払いました'); });
  guard('l53Dead', () => { l53.mind = 1; godMsg('[無敵] 声を遠ざけました'); });
  guard('l53Struck', () => godMsg('[無敵] 電車がすり抜けた'));
  guard('l7Dead', () => { if (l7.shadow) l7.shadow.leaving = true; godMsg('[無敵] 影を追い払いました'); });
  guard('l8Dead', () => { Object.assign(l8, { hp: 1, cold: 0, sink: 0 }); godMsg('[無敵] 傷を消しました'); });
  guard('l9Faint', () => { l9.cold = 0; godMsg('[無敵] 寒さを消しました'); });
  guard('l10Thrown', () => { level10.tor.pass = true; });
  guard('l3Hit', () => { l3n.hp = 1; godMsg('[無敵] 店員の手がすり抜けた'); });
  guard('l61Attack', () => { l61.warned = 0; godMsg('[無敵] 店の人たちは、見逃してくれた'); });
  guard('blasted', () => godMsg('[無敵] 破裂を防ぎました'));
  guard('l5Dead', () => godMsg('[無敵] ロビーには入れません'));

  // ---------- 画面 ----------
  const root = document.createElement('div');
  root.id = 'cheat';
  root.className = 'osd-text';
  document.body.appendChild(root);
  const fab = document.createElement('div'); // スマホで本編中に開くボタン（管理者の端末だけ）
  fab.id = 'cheatFab'; fab.textContent = 'ADMIN';
  document.body.appendChild(fab);
  const isTouch = matchMedia('(pointer: coarse)').matches;
  const showFab = () => { fab.style.display = cheat.admin && isTouch ? '' : 'none'; };
  showFab();

  // 開いている間は、ゲームに入力を渡さない
  for (const ev of ['mousedown', 'mouseup', 'click', 'pointerdown', 'pointerup', 'touchstart', 'touchend', 'wheel'])
    root.addEventListener(ev, e => e.stopPropagation());
  fab.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); open(); });
  fab.addEventListener('touchstart', e => e.stopPropagation());

  let isOpen = false, wasPaused = false;
  function open() {
    if (isOpen) return;
    isOpen = true;
    wasPaused = state === 'pause'; // 開くとマウスのロックが外れて一時停止になる。閉じたらそれを戻す
    if (typeof keys !== 'undefined') for (const k in keys) keys[k] = false;
    if (typeof unlockMouse === 'function') unlockMouse();
    root.classList.add('show');
    cheat.admin ? drawMenu() : drawLogin();
  }
  function close(relock = true) {
    if (!isOpen) return;
    isOpen = false;
    root.classList.remove('show');
    root.innerHTML = '';
    if (!relock) return;
    if (state === 'pause' && !wasPaused) resumeGame();
    else if (state === 'game' && !isTouch) lockMouse();
  }

  function drawLogin(err = '') {
    root.innerHTML = `<div class="box">
      <div class="hd">ADMIN ACCESS<span class="x" data-a="close">×</span></div>
      <div class="note">管理者専用です。合言葉を入れてください。</div>
      <form><input type="password" autocomplete="off" spellcheck="false" placeholder="合言葉"><button>OK</button></form>
      <div class="err">${err}</div></div>`;
    const input = root.querySelector('input');
    input.focus();
    root.querySelector('form').onsubmit = async e => {
      e.preventDefault();
      const pass = input.value;
      if (!pass) return;
      root.querySelector('.err').textContent = '確認中…';
      const k = await deriveKey(pass);
      if ((await sha(fromHex(k))) === ADMIN_HASH && ADMIN_HASH) {
        localStorage.setItem(STORE, k);
        await unlock();
        drawMenu();
      } else {
        input.value = '';
        root.querySelector('.err').textContent = '合言葉が違います';
        if (typeof blip === 'function' && typeof actx !== 'undefined' && actx) blip(180, .2);
      }
    };
  }

  // 階層の移動などは開発用コマンド（js/dev/console.js）を使う。公開版では管理者になったときに読み込む
  function loadDev() {
    if (window.dev) return Promise.resolve();
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'js/dev/console.js?v=' + VERSION;
      s.onload = res; s.onerror = rej;
      document.body.appendChild(s);
    });
  }
  async function unlock() {
    await loadDev();
    cheat.admin = true;
    showFab();
  }

  // 移動先の表：[番号, 呼び名, 実行, scene の名前（今いる階層を光らせるため）]。階層を足したら、ここに 1 行足す
  const GROUPS = [
    ['番号の階層', [
      ['0', 'ロビー', () => dev.start(), 'level0'], ['0.1', '危険地帯', () => dev.level01(), 'level01'], ['0.2', '改装された階', () => dev.level02(), 'level02'], ['0.3', '凍った階', () => dev.level03(), 'level03'], ['1', '倉庫', () => dev.level1(), 'level1'],
      ['2', '配管の通路', () => dev.level2(), 'level2'], ['3', '電気室', () => dev.level3(), 'level3'], ['4', '廃オフィス', () => dev.level4(), 'level4'], ['5', 'ホテル', () => dev.level5(), 'level5'],
      ['6', '消灯', () => dev.level6(), 'level6'], ['6.1', '古いバー', () => dev.level61(), 'level61'], ['7', '浸水した家', () => dev.level7(), 'level7'], ['8', '洞窟網', () => dev.level8(), 'level8'],
      ['9', '暗闇の郊外', () => dev.level9(), 'level9'], ['10', '小麦畑', () => dev.level10(), 'level10'], ['11', '無限の都市', () => dev.level11(), 'level11'], ['12', '白い部屋', () => dev.level12(), 'level12'],
      ['13', '無限マンション', () => dev.level13(), 'level13'], ['14', '赤い森', () => dev.level14(), 'level14'], ['14 旧', '軍事病院', () => dev.level14old(), 'level14old'], ['28', '嵐が石砦', () => dev.level28(), 'level28'],
      ['17', '廃貨物船', () => dev.level17(), 'level17'], ['18', '在りし日の思い出', () => dev.level18(), 'level18'], ['37', 'プールの部屋', () => dev.level37(), 'level37'], ['71', '奈落の地下室', () => dev.level71(), 'level71'], ['188', '窓々の中庭', () => dev.level188(), 'level188'], ['245', 'ソビエトの倦怠', () => dev.level245(), 'level245'], ['958', '天体観測', () => dev.level958(), 'level958'], ['-206', '輝く下水道', () => dev.level206(), 'level206'], ['!', '赤い廊下', () => dev.levelrun(), 'levelrun'],
    ]],
    ['η の階層', [
      ['4η', 'プレイルーム', () => dev.level4n(), 'level4n'], ['5η', '遠い昔の思い出', () => dev.level5n(), 'level5n'], ['14η', '潰えた闘争', () => dev.level14n(), 'level14n'], ['394η', 'チューリップ畑', () => dev.level394(), 'level394'], ['420η', '古代の草原', () => dev.level420(), 'level420'],
      ['8η', '地下通路', () => dev.level8n(), 'level8n'], ['11.111η', '書斎', () => dev.level111(), 'level111'], ['20η', '二月駅', () => dev.level20n(), 'level20n'], ['20.1η', '地下ホーム', () => dev.level201n(), 'level201n'],
      ['53η', '駅のホーム', () => dev.level53(), 'level53'], ['110η', 'エレベーター', () => dev.level110(), 'level110'], ['254η', '虚空回廊', () => dev.level254(), 'level254'], ['256η', '空島', () => dev.level256(), 'level256'], ['901η', '書物', () => dev.level901n(), 'level901n'],
      ['6.1η', '万国ビュッフェ', () => dev.level61n(), 'level61n'], ['107η', 'クッキー', () => dev.level107n(), 'level107n'], ['421', 'ボールの海', () => dev.level421(), 'level421'], ['3999', 'ゲームセンター', () => dev.level3999(), 'level3999'], ['521', '改修中の地下室', () => dev.level521(), 'level521'], ['0.6η', 'グリッチロビー', () => dev.level06n(), 'level06n'], ['1005η', '青い部屋', () => dev.level1005(), 'level1005'], ['-382η', 'チーズプリン', () => dev.level382(), 'level382'], ['-1.5η', '生存可能地階', () => dev.levelm15(), 'levelm15'], ['??? η', '遊園地', () => dev.level22n(), 'level22n'], ['3008η', 'ホームセンター', () => dev.level3008n(), 'level3008n'], ['📦η', '段ボール', () => dev.levelbox(), 'levelbox'], ['43η', '裏裏路地', () => dev.level43n(), 'level43n'], ['176η', '貸しコンテナの街', () => dev.level176(), 'level176'], ['263η', '石の遺跡', () => dev.level263(), 'level263'], ['63η', '人工の煉獄', () => dev.level63(), 'level63'], ['333η', '青空の子供部屋', () => dev.level333(), 'level333'], ['-1η', '無人地階', () => dev.levelm1(), 'levelm1'], ['64η', '放浪路', () => dev.level64(), 'level64'], ['334η', '青いガムの部屋', () => dev.level334(), 'level334'], ['393η', '桜並木', () => dev.level393(), 'level393'], ['3645η', '安らぎの森', () => dev.level3645(), 'level3645'],
    ]],
    ['そのほかの階層', [
      ['-27η', '足元にご注意', () => dev.levelm27n(), 'levelm27n'],
      ['-100η', '凍てついた山脈', () => dev.levelm100n(), 'levelm100n'],
      ['966.11η', 'コンピューター室', () => dev.level966p11n(), 'level966p11n'],
      ['4635η', '衰退の遊戯室', () => dev.level4635n(), 'level4635n'],
      ['1250η', '民ノ道駅', () => dev.level1250n(), 'level1250n'],
      ['The ηrooms', '融合する中継地', () => dev.levelerooms(), 'levelerooms'],
      ['Fogη', 'この道', () => dev.levelfog(), 'levelfog'],
      ['🥞η', 'パンケーキの釜戸', () => dev.levelpancake(), 'levelpancake'],
      ['980η', '沢山の部屋部屋', () => dev.level980n(), 'level980n'],
      ['906η', '水族館', () => dev.level906n(), 'level906n'],
      ['775η', '楽園への道', () => dev.level775n(), 'level775n'],
      ['695η', '川', () => dev.level695n(), 'level695n'],
      ['685η', 'こわれたベランダ', () => dev.level685n(), 'level685n'],
      ['616η', '裏道', () => dev.level616n(), 'level616n'],
      ['570η', 'レモン街', () => dev.level570n(), 'level570n'],
      ['568η', 'おやすみの森', () => dev.level568n(), 'level568n'],
      ['555η', '果てのない図書館', () => dev.level555n(), 'level555n'],
      ['545η', '雨の夜光街', () => dev.level545n(), 'level545n'],
      ['522η', '知識迷宮', () => dev.level522n(), 'level522n'],
      ['386η', '乗り換え通路', () => dev.level386n(), 'level386n'],
      ['295η', 'これ以上ない廊下', () => dev.level295n(), 'level295n'],
      ['195η', '金属の森', () => dev.level195n(), 'level195n'],
      ['167η', 'ホームメイロ', () => dev.level167n(), 'level167n'],
      ['158η', '空っぽの商業施設', () => dev.level158n(), 'level158n'],
      ['55η', '帰りたい森', () => dev.level55n(), 'level55n'],
      ['40η', '刑務所', () => dev.level40n(), 'level40n'],
      ['33η', '夏は再び', () => dev.level33n(), 'level33n'],
      ['135.1η', '雨音の唄', () => dev.level135p1n(), 'level135p1n'],
      ['429η', '要求過多の住宅地', () => dev.level429n(), 'level429n'],
      ['221η', '海の見える島', () => dev.level221n(), 'level221n'],
      ['149η', '不可能網路', () => dev.level149n(), 'level149n'],
      ['0.7', '狭い通路', () => dev.level07(), 'level07'],
      ['0.66', '凍ったロビー', () => dev.level066(), 'level066'],
      ['0.01', '出口のような廊下', () => dev.level001(), 'level001'],
      ['25η', '作りかけの階層', () => dev.level25n(), 'level25n'],
      ['320η', '階段と廊下の迷宮', () => dev.level320n(), 'level320n'],
      ['825η', '錆びた鉄塔の野', () => dev.level825n(), 'level825n'],
      ['860η', '誰もいないパーティー', () => dev.level860n(), 'level860n'],
      ['160η', '蒸し暑い柱の階', () => dev.level160n(), 'level160n'],
      ['46', '砂漠の遺跡', () => dev.level46(), 'level46'],
      ['0.002', '瞬く大廊下', () => dev.level0002f(), 'level0002f'],
      ['0.-1', '赤い月の野原', () => dev.level0m1f(), 'level0m1f'],
      ['0.0', '見覚えのあるアパート', () => dev.level00f(), 'level00f'],
      ['27', '洞窟の温泉', () => dev.level27(), 'level27'],
      ['0.5', '水没した医務室', () => dev.level05w(), 'level05w'],
      ['0.2 Remodeled Mess', '改装されたロビー', () => dev.level02w(), 'level02w'],
      ['0.1 Zenith Station', '星の見える基地', () => dev.level01w(), 'level01w'],
      ['0.98', 'のっぺりした迷路', () => dev.level098(), 'level098'],
      ['0.8', '浸水したロビー', () => dev.level08(), 'level08'],
      ['0.41', '朽ちたロビー', () => dev.level041(), 'level041'],
      ['0.11', '水浸しの部屋', () => dev.level011(), 'level011'],
      ['-0.1η', '閉店した喫茶店', () => dev.levelm01n(), 'levelm01n'],
      ['-0η', '紫のロビー', () => dev.levelm0n(), 'levelm0n'],
      ['0.91η', '黒いロビー', () => dev.level091n(), 'level091n'],
      ['0.89η', '壊れたロビー', () => dev.level089n(), 'level089n'],
      ['0.7η', '和のマニラルーム', () => dev.level07n(), 'level07n'],
      ['0.66η', '赤い図書館', () => dev.level066n(), 'level066n'],
      ['0.43η', '落ちた日の景色', () => dev.level043n(), 'level043n'],
      ['0.4η', '雨の屋敷', () => dev.level04n(), 'level04n'],
      ['0.12η', '木の家', () => dev.level012n(), 'level012n'],
      ['0.0η', '城の見える公園', () => dev.level00n(), 'level00n'],
      ['0.01η', '青い商業施設', () => dev.level001n(), 'level001n'],
      ['68η', '果てない果樹園', () => dev.level68n(), 'level68n'],
      ['612η', '果てない道と草原', () => dev.level612n(), 'level612n'],
      ['204η', '音のない扉の部屋', () => dev.level204n(), 'level204n'],
      ['399η', '無限の銭湯', () => dev.level399n(), 'level399n'],
      ['232η', '初夏の麦畑と湖', () => dev.level232n(), 'level232n'],
      ['600η', '冷たい海の廃墟', () => dev.level600n(), 'level600n'],
      ['128η', 'ひらがなの商店街', () => dev.level128n(), 'level128n'],
      ['226η', '終わらないトイレ通路', () => dev.level226n(), 'level226n'],
      ['90η', '改修工事', () => dev.level90n(), 'level90n'],
      ['-1', '黒い扉の廊下', () => dev.levelm1a(), 'levelm1a'],
      ['264η', 'タイルの監獄', () => dev.level264n(), 'level264n'],
      ['75η', '重なる古い日本家屋', () => dev.level75n(), 'level75n'],
      ['670η', '階段の続く家', () => dev.level670n(), 'level670n'],
      ['-14η', '穏やかな枯れ森', () => dev.levelm14n(), 'levelm14n'],
      ['142', 'アースジャンプスタジオ', () => dev.level142(), 'level142'],
      ['375η', '自分の家だと思うマンション', () => dev.level375n(), 'level375n'],
      ['810η', '雪のトンネル', () => dev.level810n(), 'level810n'],
      ['560η', 'タイルの迷路', () => dev.level560n(), 'level560n'],
      ['1165η', 'とある路地', () => dev.level1165n(), 'level1165n'],
      ['294η', '終わらない駐車場', () => dev.level294n(), 'level294n'],
      ['252η', '聞いている部屋', () => dev.level252n(), 'level252n'],
      ['140η', '衣装の部屋々', () => dev.level140n(), 'level140n'],
      ['450', '叶えられた街', () => dev.level450(), 'level450'],
      ['494η', '対局', () => dev.level494n(), 'level494n'],
      ['46η', '無限の廊下', () => dev.level46n(), 'level46n'],
      ['52', '学校', () => dev.level52(), 'level52'],
      ['194η', 'ザ・プレイルーム', () => dev.level194n(), 'level194n'],
      ['-111η', '悠か忘却の都市', () => dev.levelm111n(), 'levelm111n'],
      ['137η', '杉沢村', () => dev.level137n(), 'level137n'],
      ['774η', '秘密基地', () => dev.level774n(), 'level774n'],
      ['22η', '猫の部屋', () => dev.level22cn(), 'level22cn'],
      ['80η', '真昼の森林公園', () => dev.level80n(), 'level80n'],
      ['750η', '退屈かリスクかの部屋', () => dev.level750n(), 'level750n'],
      ['109η', '日没後の遊園地', () => dev.level109n(), 'level109n'],
      ['999η', '旅の終わりの土地', () => dev.level999n(), 'level999n'],
      ['629η', '森の舗装路', () => dev.level629n(), 'level629n'],
      ['364η', '19時の裏路地', () => dev.level364n(), 'level364n'],
      ['117η', '最後に居た場所の気候', () => dev.level117n(), 'level117n'],
      ['97η', '階段と小ホール', () => dev.level97n(), 'level97n'],
      ['19η', '熱帯の島', () => dev.level19n(), 'level19n'],
      ['543η', '晩秋の山道', () => dev.level543n(), 'level543n'],
      ['27η', '施錠された扉の街', () => dev.level27n(), 'level27n'],
      ['Electric Lightη', '電灯の塔', () => dev.levelelightn(), 'levelelightn'],
      ['888η', '終わらない縁日', () => dev.level888n(), 'level888n'],
      ['500η', '青い団地', () => dev.level500n(), 'level500n'],
      ['338η', '緑の夜間灯の廊下', () => dev.level338n(), 'level338n'],
      ['31η', '観光地の遊園地', () => dev.level31n(), 'level31n'],
      ['2.07η', '海上プラント', () => dev.level2x07n(), 'level2x07n'],
      ['665η', '遊歩道の鍾乳洞', () => dev.level665n(), 'level665n'],
      ['258η', '孤島の小屋', () => dev.level258n(), 'level258n'],
      ['676η', '古書店', () => dev.level676n(), 'level676n'],
      ['49η', '暗い部屋の迷路', () => dev.level49n(), 'level49n'],
      ['696η', '高層階と照葉樹の森', () => dev.level696n(), 'level696n'],
      ['23.3η', '無限の社', () => dev.level23x3n(), 'level23x3n'],
      ['693η', '蝕の夜の街', () => dev.level693n(), 'level693n'],
      ['1.2η', '扉の続く廊下', () => dev.level1x2n(), 'level1x2n'],
      ['424η', '雪の工場通路', () => dev.level424n(), 'level424n'],
      ['203η', '炬燵の中', () => dev.level203n(), 'level203n'],
      ['478η', '操られる住宅街', () => dev.level478n(), 'level478n'],
      ['995η', '果てない小麦畑', () => dev.level995n(), 'level995n'],
      ['340η', 'スーパージャングル', () => dev.level340n(), 'level340n'],
      ['21η', '錆び果てた工場', () => dev.level21n(), 'level21n'],
      ['10η', '落下地点', () => dev.level10n(), 'level10n'],
      ['7η', 'ジャンクヤード', () => dev.level7n(), 'level7n'],
      ['99η', '人類の夜明け', () => dev.level99n(), 'level99n'],
      ['47η', '視線の監獄', () => dev.level47n(), 'level47n'],
      ['101η', '廃れた地下鉄', () => dev.level101n(), 'level101n'],
      ['50η', '静かな茶室', () => dev.level50n(), 'level50n'],
      ['45η', '無限のお化け屋敷', () => dev.level45n(), 'level45n'],
      ['26η', 'グラファイトの商店街', () => dev.level26n(), 'level26n'],
      ['44η', '徘徊禁止領域', () => dev.level44n(), 'level44n'],
      ['113η', '夕刻の住宅街', () => dev.level113n(), 'level113n'],
      ['28η', '図書館つき研究所', () => dev.level28n(), 'level28n'],
      ['73η', '孤島の城', () => dev.level73n(), 'level73n'],
      ['57η', '巨頭村', () => dev.level57n(), 'level57n'],
      ['111η', '繁華街', () => dev.level111n(), 'level111n'],
      ['24η', '氷菓子の洞窟', () => dev.level24n(), 'level24n'],
      ['18η', '警告色の町', () => dev.level18n(), 'level18n'],
      ['11η', '一服分の夜景', () => dev.level11n(), 'level11n'],
      ['-178η', '温泉ホステル', () => dev.levelm178n(), 'levelm178n'],
      ['77.2η', '魔法の家', () => dev.level77x2n(), 'level77x2n'],
      ['196η', '廃れし地域型商店街', () => dev.level196n(), 'level196n'],
      ['-999η', '最後の裏世界', () => dev.levelm999n(), 'levelm999n'],
      ['36η', '暗き病院', () => dev.level36n(), 'level36n'],
      ['666η', 'Hell 2', () => dev.level666n(), 'level666n'],
      ['42.1η', '雪の箱庭', () => dev.level421x1n(), 'level421x1n'],
      ['77.01η', 'NEON MALL', () => dev.level7701n(), 'level7701n'],
      ['-25η', '裏住宅地域', () => dev.levelm25n(), 'levelm25n'],
      ['20.2η', '洞門駅', () => dev.level20x2n(), 'level20x2n'],
      ['1.1η', '逆転', () => dev.level1x1n(), 'level1x1n'],
      ['1.5η', '収容所', () => dev.level1x5n(), 'level1x5n'],
      ['35η', '太古社', () => dev.level35n(), 'level35n'],
      ['48η', '和室の残影', () => dev.level48n(), 'level48n'],
      ['41η', '絹の道', () => dev.level41n(), 'level41n'],
      ['2η', '工場地帯', () => dev.level2n(), 'level2n'],
      ['77.1η', 'ネオンのルテティア', () => dev.level771n(), 'level771n'],
      ['339η', '公共建造物群', () => dev.level339n(), 'level339n'],
      ['100η', '発電区画', () => dev.level100n(), 'level100n'],
      ['-2η', '階層ホテル', () => dev.levelm2n(), 'levelm2n'],
      ['1η', 'ザ・リミナルルームズ', () => dev.level1n(), 'level1n'],
      ['178.1η', '神々の休憩所', () => dev.level1781n(), 'level1781n'],
      ['15η', '草原', () => dev.level15n(), 'level15n'],
      ['4848', '伝統的な村', () => dev.level4848(), 'level4848'],
      ['353η', '肌寒い街', () => dev.level353n(), 'level353n'],
      ['42η', '望郷の箱庭', () => dev.level42n(), 'level42n'],
      ['61η', '薄暗い通路', () => dev.level61x(), 'level61x'],
      ['30η', 'スピーカールーム', () => dev.level30n(), 'level30n'],
      ['118', '雪桜', () => dev.level118(), 'level118'],
      ['77η', 'ネオンの街', () => dev.level77n(), 'level77n'],
      ['56η', '駄菓子屋', () => dev.level56n(), 'level56n'],
      ['330', '生ぬるいホテル', () => dev.level330(), 'level330'],
      ['93η', 'キノコの森', () => dev.level93n(), 'level93n'],
      ['335η', 'ネオン草原', () => dev.level335n(), 'level335n'],
      ['420.1η', 'ユーラシアの屋敷', () => dev.level4201n(), 'level4201n'],
      ['-3η', 'ロッカールーム', () => dev.levelm3n(), 'levelm3n'],
      ['1216η', '専用オフィス', () => dev.level1216n(), 'level1216n'],
      ['4049η', '朽ちたトンネル', () => dev.level4049n(), 'level4049n'],
      ['23.1η', 'BackRooms寺院', () => dev.level231n(), 'level231n'],
      ['16η', '紅葉の渓谷', () => dev.level16n(), 'level16n'],
      ['723η', '暗闇と灯り', () => dev.level723n(), 'level723n'],
      ['3η', '色褪せない記憶', () => dev.level3n(), 'level3n'],
      ['66η', '現代式の古城', () => dev.level66n(), 'level66n'],
      ['569η', '塩の街', () => dev.level569n(), 'level569n'],
      ['69η', '廃キャンプ場', () => dev.level69n(), 'level69n'],
      ['23η', 'BackRoom教会', () => dev.level23n(), 'level23n'],
      ['200η', '完璧なる世界', () => dev.level200n(), 'level200n'],
      ['13η', '山の民', () => dev.level13n(), 'level13n'],
      ['9η', '雨の公園', () => dev.level9n(), 'level9n'],
      ['519η', '裏弓道場', () => dev.level519n(), 'level519n'],
      ['966η', '東欧の長屋', () => dev.level966n(), 'level966n'],
      ['6η', '壊れかけの街', () => dev.level6n(), 'level6n'],
      ['-753η', '古の浴場', () => dev.levelm753n(), 'levelm753n'],
      ['162η', 'ネオンパラダイス', () => dev.level162n(), 'level162n'],
      ['399', 'ネオン色の楽園', () => dev.level399(), 'level399'],
      ['9223372036854775807', '本当の最終階層', () => dev.levelfinal(), 'levelfinal'],
      ['178η', '京都の夢', () => dev.level178n(), 'level178n'],
      ['17η', '静寂、あるいは喧騒の森', () => dev.level17n(), 'level17n'],
      ['The T4g G 4M3η', '鬼ごっこ', () => dev.leveltag(), 'leveltag'],
      ['-10000η', '特異点', () => dev.levelm10000(), 'levelm10000'],
      ['72', '白昼夢', () => dev.level72(), 'level72'],
      ['FUN', 'パーティー =)', () => dev.levelfun(), 'levelfun'], ['HUB', 'The Hub', () => dev.hub(), 'hub'], ['GR3Y', '陰りゆく灰', () => dev.gray(), 'gray'], ['MANILA', 'マニラルーム', () => dev.enterManila(), 'manila'], ['拡張都市 η', '展望台', () => dev.expcity('deck'), 'expcity'], ['VOID', '虚空', () => dev.thevoid(), 'void'], ['[REDACTED]', 'ダウンルームズ', () => dev.downrooms(), 'downrooms'], ['FANTASY', '社と人里の平原', () => dev.fantasy(), 'fantasy'], ['FRONTROOMS', '帰還の結末', () => dev.frontrooms(), 'frontrooms'], ['ZH 336', '暇道', () => dev.level336(), 'level336'], ['ZH 338', '奇妙なモール', () => dev.level338(), 'level338'],
    ]],
    ['場面の途中から', [
      ['0', '白い扉の前', () => { if (scene !== 'level0') dev.start(); dev.remodel(); }], ['0', '8η への通路の前', () => dev.tunnel0()], ['0.2', 'ラジオの前', () => dev.radio()], ['4', '開いたエレベーター', () => dev.elev110()], ['256η', '夜', () => dev.night256()], ['3008η', '閉店', () => dev.level3008n('night')],
      ['GR3Y', '1One', () => dev.gray('one')], ['GR3Y', '2Two', () => dev.gray('two')], ['GR3Y', '3three', () => dev.gray('three')], ['GR3Y', '4Four', () => dev.gray('four')], ['GR3Y', 'L0ST H0P3', () => dev.gray('lost')], ['GR3Y', '2 F4R', () => dev.gray('far')], ['GR3Y', 'TH3 3ND', () => dev.gray('end')],
      ['[REDACTED]', '亜階層 1', () => dev.downrooms(1)], ['[REDACTED]', '亜階層 2', () => dev.downrooms(2)], ['[REDACTED]', '亜階層 3', () => dev.downrooms(3)], ['[REDACTED]', '亜階層 4', () => dev.downrooms(4)], ['[REDACTED]', '亜階層 5', () => dev.downrooms(5)],
      ['17', '上階', () => dev.level17('upper')], ['17', '船橋', () => dev.level17('bridge')], ['17', '船倉', () => dev.level17('hold')], ['17', '機関室', () => dev.level17('engine')], ['18', '学校の廊下', () => dev.level18('school')], ['18', '昔の居間', () => dev.level18('living')], ['18', '遊園地の門', () => dev.level18('fair')], ['18', '暗くなった思い出', () => dev.level18('amber')], ['拡張都市 η', '地上', () => dev.expcity('top')], ['拡張都市 η', '地下街', () => dev.expcity('mall')], ['拡張都市 η', '裏都市', () => dev.expcity('ura')], ['4η', '風船の体育館', () => { dev.level4n(); setTimeout(() => { if (scene === 'level4n') l4nWarp('gym'); }, 1300); }], ['5η', '夜', () => dev.level5n('night')], ['420η', '市の立つ町', () => dev.level420('town')], ['394η', '寝転んで', () => dev.level394('l438')], ['14η', '夜', () => dev.level14n('night')], ['245', '団地の中', () => dev.level245('flat')], ['245', '薬局', () => dev.level245('shop')], ['245', '底の見えない穴', () => dev.level245('pit')], ['245', '村', () => dev.level245('village')], ['245', '雪を降らせる', () => dev.snow245()], ['245', '眠気を起こす', () => dev.sleep245()], ['254η', '空の見える扉の前', () => dev.level254('sky')], ['254η', 'ロッカー室', () => dev.level254('room')], ['254η', '窓の前', () => dev.level254('window')], ['958', '小麦畑', () => dev.level958('wheat')], ['958', '川岸', () => dev.level958('river')], ['958', '山地', () => dev.level958('mount')], ['958', '草原', () => dev.level958('grass')], ['958', '牧草地', () => dev.level958('pasture')], ['3645η', '月の夜', () => dev.level3645('night')], ['14η', 'ポスターの前', () => dev.poster14()],
      ['ZH 336', '町', () => dev.level336('town')], ['ZH 336', '農地', () => dev.level336('farm')], ['ZH 336', '3 号山', () => dev.level336('mount')],
      ['901η', 'フェーズ 2', () => dev.level901n(2)], ['901η', 'フェーズ 3', () => dev.level901n(3)], ['901η', 'フェーズ 4', () => dev.level901n(4)], ['901η', 'フェーズ 5', () => dev.level901n(5)],
    ]],
  ];
  // 上の 3 つのまとまりは、書いた場所に関係なく、番号の形で振り分けて番号順に並べ直す（階層を足すときは、どこに 1 行足してもよい）
  // 数字で始まって η で終わる → η の階層 ／ 数字だけで始まる → 番号の階層 ／ それ以外（名前の階層） → そのほか。マイナスの階層はうしろ
  {
    const all = GROUPS.splice(0, 3).flatMap(g => g[1]), kind = w => !/^-?\d/.test(w[0]) ? 2 : /η$/.test(w[0]) ? 1 : 0;
    const rank = w => { const n = parseFloat(w[0]); return n >= 0 ? n : 1e30 - n; };
    GROUPS.unshift(...['番号の階層', 'η の階層', 'そのほかの階層'].map((t, k) => [t, all.filter(w => kind(w) === k).sort((a, b) => k < 2 ? rank(a) - rank(b) : 0)]));
  }
  const L5EV = ['whisper', 'tap', 'face', 'voices', 'item', 'corner', 'phone', 'pa', 'machine'];
  let exitN = 0;
  const inGame = () => state === 'game';

  // 今いる階層だけで使える操作：scene の名前 → [文字, data-a]
  const LOCAL = { level3: [['ブレーカーを全部入れる', 'power']], level5: [['現象を起こす', 'l5ev']] };
  let query = '';                                                                 // 検索の文字（描き直しても残す）
  const norm = t => t.normalize('NFKC').toLowerCase().replace(/level|\s/g, '');
  function hits(g, w) { const q = norm(query); return !q || norm(w[0]).startsWith(q) || norm(w[1]).includes(q); }

  // OBJ の試し置き：手元のファイルを選んで、今いる階層に置く（自分の画面だけ。どこにも送らない）
  let obj = null;
  const pick = document.createElement('input'); pick.type = 'file'; pick.multiple = true; pick.accept = '.obj,.mtl,image/*';
  pick.addEventListener('change', async () => {
    const fs = [...pick.files], f = fs.find(q => /\.obj$/i.test(q.name)); pick.value = '';
    if (!f) { if (fs.length) toast('OBJ ファイルを選んでください（MTL と画像も、一緒に選べます）'); return; }
    toast('読み込み中… ' + f.name); const o = await dev.obj(f, {}, fs);
    if (o.err) { toast('読み込めません：' + o.err.message); return; }
    obj = o; o.name = f.name; toast([`${f.name}：${o.m.nt} 面を置きました`, o.m.nt > 20000 ? '面が多いので、重くなることがあります' : '', ...o.m.warn].filter(Boolean).join('\n'), 6); close();
  });
  const objMul = k => { objSet(obj, { scale: obj.scale * k }); toast(`高さ ${(obj.z1 - obj.z0).toFixed(2)} マス（天井は 1）`); };
  // 階層のコードに書くための 1 行
  const objLine = () => `objPut(w, 'models/${obj.name}', { x: ${obj.x.toFixed(2)}, y: ${obj.y.toFixed(2)}, z: ${obj.z.toFixed(2)}, a: ${Math.round(obj.a)}, scale: ${+obj.scale.toFixed(3)}, solid: true });`;

  function drawMenu() {
    if (obj && obj.w !== world) obj = null;
    const here = typeof scene !== 'undefined' ? scene : '-', top = root.querySelector('.body')?.scrollTop || 0;
    const cur = GROUPS.flatMap(g => g[1]).find(w => w[3] === here), sw = (a, name, on, val) => `<button data-a="${a}" class="sw ${on ? 'on' : ''}" aria-pressed="${!!on}"><i>${name}</i><b>${val || (on ? 'ON' : 'OFF')}</b></button>`;
    const local = (LOCAL[here] || []).map(([t, a]) => `<button data-a="${a}">${t}</button>`).join('');
    root.innerHTML = `<div class="box wide menu">
      <div class="hd">CHEAT MENU <span class="sub">現在地：${cur ? cur[0] + '　' + cur[1] : 'タイトル'}</span><span class="x" data-a="close" role="button" aria-label="閉じる">×</span></div>
      <div class="sws">${sw('god', '無敵', cheat.god)}${sw('noclip', '壁抜け', noclip)}${sw('bright', '明るく', cheat.bright)}${sw('battery', '電池無限', cheat.battery)}${sw('speed', '速さ', speedMul > 1, '×' + speedMul)}</div>
      <div class="acts"><button data-a="exit" ${inGame() ? '' : 'disabled'}>出口の前へ</button><button data-a="tear" ${inGame() ? '' : 'disabled'}>テープの傷み</button><button data-a="obj" ${inGame() || state === 'pause' ? '' : 'disabled'}>OBJ を置く</button>${local}</div>
      ${obj ? '<div class="acts"><button data-a="objBig">大きく</button><button data-a="objSmall">小さく</button><button data-a="objTurn">45° 回す</button><button data-a="objCopy">置く 1 行をコピー</button><button data-a="objDel">モデルを消す</button></div>' : ''}
      ${MP.active && !MP.open ? '<div class="warn">マルチプレイ中：階層を移ると、部屋の全員が一緒に移動します</div>' : ''}
      <input class="find" type="search" autocomplete="off" spellcheck="false" placeholder="階層をさがす（番号か名前）">
      <div class="body">${GROUPS.map((g, i) => `<section data-g="${i}"><div class="sec">${g[0]}</div><div class="warps">${g[1].map((w, j) => `<button data-a="warp" data-g="${i}" data-i="${j}" class="${w[3] === here ? 'here' : ''}"><b>${w[0]}</b><i>${w[1]}</i></button>`).join('')}</div></section>`).join('')}<div class="none">見つかりません</div></div>
      <div class="foot"><button data-a="title">タイトルへ</button><button data-a="logout">この端末から外す</button><span>F9 / Esc で閉じる</span></div></div>`;
    const f = root.querySelector('.find'); f.value = query; filter(); root.querySelector('.body').scrollTop = top;
    f.addEventListener('input', () => { query = f.value; filter(); });
    f.addEventListener('keydown', e => { if (e.key === 'Enter' && query) root.querySelector('.warps button:not([hidden])')?.click(); });
    if (!isTouch) f.focus({ preventScroll: true });
  }
  // 検索に合うものだけを残す
  function filter() {
    let n = 0;
    for (const s of root.querySelectorAll('section')) { let m = 0; for (const b of s.querySelectorAll('.warps button')) { const g = GROUPS[+b.dataset.g]; b.hidden = !hits(g, g[1][+b.dataset.i]); if (!b.hidden) m++; } s.hidden = !m; n += m; }
    root.querySelector('.none').hidden = !!n;
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (!b || b.disabled) return;
    const a = b.dataset.a;
    if (a === 'close') return close();
    if (!cheat.admin) return;
    switch (a) {
      case 'warp': noteMem.skip = Date.now(); query = ''; close(false); $('pause').classList.remove('show'); GROUPS[+b.dataset.g][1][+b.dataset.i][2](); if (!isTouch) lockMouse(); return;
      case 'title': close(false); dev.title(); return;
      case 'god': cheat.god = !cheat.god; break;
      case 'noclip': noclip = !noclip; break;
      case 'speed': speedMul = { 1: 2, 2: 4, 4: 1 }[speedMul] || 1; break;
      case 'bright': cheat.bright = !cheat.bright; if (!cheat.bright) brightOff(); break;
      case 'battery': cheat.battery = !cheat.battery; break;
      case 'exit': {
        const n = (world.exits || []).length;
        if (!n) { toast('この階層には出口がありません'); break; }
        dev.exit(exitN++ % n); close(); return;
      }
      case 'power': dev.power(); toast('ブレーカーを全部入れました'); break;
      case 'l5ev': { const ev = L5EV[Math.floor(Math.random() * L5EV.length)]; close(); dev.l5ev(ev); return; }
      case 'obj': pick.click(); return;
      case 'objBig': objMul(1.25); break;
      case 'objSmall': objMul(.8); break;
      case 'objTurn': objSet(obj, { a: obj.a + 45 }); break;
      case 'objCopy': navigator.clipboard?.writeText(objLine()).then(() => toast('コピーしました'), () => toast(objLine(), 12)); break;
      case 'objDel': objDrop(obj); obj = null; break;
      case 'tear': close(); dev.tear(); return;
      case 'logout':
        localStorage.removeItem(STORE);
        Object.assign(cheat, { admin: false, god: false, battery: false });
        if (cheat.bright) { cheat.bright = false; brightOff(); }
        noclip = false; speedMul = 1; showFab();
        close(); toast('この端末の管理者を外しました'); return;
    }
    drawMenu();
  });

  // F9 で開閉、開いている間はキーをゲームに渡さない
  addEventListener('keydown', e => {
    if (e.code === 'F9') { e.preventDefault(); e.stopImmediatePropagation(); isOpen ? close() : open(); return; }
    if (!isOpen) return;
    if (e.code === 'Escape') { e.preventDefault(); close(); }
    e.stopImmediatePropagation();
  }, true);

  // スマホ：タイトルのバージョン表記を 3 秒以内に 5 回タップ
  let taps = [];
  document.getElementById('ver')?.parentElement?.addEventListener('pointerdown', () => {
    const t = performance.now();
    taps = taps.filter(x => t - x < 3000); taps.push(t);
    if (taps.length >= 5) { taps = []; open(); }
  });

  // 前にロックを外した端末なら、そのまま管理者
  savedKeyOk().then(ok => { if (ok) unlock(); }).catch(() => {});
})();
