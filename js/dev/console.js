// ============================================================
//  開発用コンソールコマンド
//  ブラウザの開発者ツール（F12）のコンソールで dev.help() と打つと一覧が出る
//  短い別名：br（例 br.manila()）
// ============================================================
(() => {
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const log = (...a) => console.log('%c[dev]', 'color:#ff4040;font-weight:bold', ...a);
  const needWorld = name => {
    if (world.name !== name) { log(`このコマンドは ${name} の中でだけ使えます（今は ${world.name}）`); return false; }
    return true;
  };

  // タイトルや起動画面を飛ばして、本編を動かせる状態にする
  function quickStart() {
    initAudio();
    if (actx.state === 'suspended') actx.resume();
    if (bus) bus.gain.setTargetAtTime(1, actx.currentTime, .1);
    clearTimeout(introTimer);
    for (const id of ['boot', 'play', 'intro', 'title', 'msg', 'pause', 'reader']) $(id).classList.remove('show');
    msgClose = null;
    $('osd').style.display = '';
    $('recInd').innerHTML = '<span class="dot blink">&#9679;</span> REC';
    recording = true;
    animFn = null;
    moveMul = 1; fxFilter = '';   // 暑さ・寒さの影響を残さない
    fadeTo(0, .01);
  }
  function ensureLevel0() {
    if (scene === 'level0' && level0) return;
    quickStart();
    if (level0) enterLevel0(false); else enterLevel0(true);
    placePlayer(level0.spawn);
    state = 'game';
  }
  // 出口・入口の手前に立って、そちらを向く
  function standInFront(cx, cy, back = 1) {
    const w = world, MW = w.MW;
    for (const [ox, oy] of N4) {
      const x = cx + ox, y = cy + oy;
      if (w.map[y * MW + x]) continue;
      let b = back;
      while (b > 0 && solid(cx + .5 + ox * (b + .5), cy + .5 + oy * (b + .5))) b -= .5;
      placePlayer({ x: cx + .5 + ox * (b + .5), y: cy + .5 + oy * (b + .5), a: Math.atan2(-oy, -ox) });
      return true;
    }
    return false;
  }

  const dev = {
    help() {
      console.log(`%cBackrooms:REC 開発用コマンド`, 'font-weight:bold;font-size:14px');
      console.table({
        'dev.start()': 'イントロを飛ばして Level 0 を新しく始める',
        'dev.title()': 'タイトルに戻る',
        'dev.manila()': '目の前の壁に Manila Room の入口を出す（Level 0）',
        'dev.enterManila()': 'Manila Room に直接入る',
        'dev.leaveManila("W"|"E")': 'Manila Room から出る（W:元の場所 / E:知らない場所）',
        'dev.level02()': 'Level 0.2 に直接行く',
        'dev.remodel()': 'Level 0 の改装区画の白い扉の前へ / Level 0.2 では改装をすぐ起こす',
        'dev.level03()': 'Level 0.3 に直接行く',
        'dev.radio()': 'Level 0.2 の凍った部屋のラジオの前へ',
        'dev.cold(k)': 'Level 0.3 の寒さを 0〜1 にする',
        'dev.level1()': 'Level 1 に直接行く（"pit" を渡すと落下で到着）',
        'dev.level2()': 'Level 2 に直接行く',
        'dev.level3()': 'Level 3 に直接行く',
        'dev.level4()': 'Level 4 に直接行く',
        'dev.level5()': 'Level 5 に直接行く',
        'dev.level6()': 'Level 6 に直接行く',
        'dev.level61()': 'Level 6.1（The Snackrooms）に直接行く',
        'dev.level7()': 'Level 7（Thalassophobia）に直接行く',
        'dev.level8()': 'Level 8（洞窟網）に直接行く',
        'dev.l8to(名前)': 'Level 8 の名所へ（exitEnd / conEnd / oxy / acid / tar / almond / water）',
        'dev.rock()': 'Level 8 で落石を起こす',
        'dev.level9()': 'Level 9（暗闇の郊外）に直接行く',
        'dev.l9to(名前)': 'Level 9 の名所へ（house / room / field / alley / sign）',
        'dev.sky(名前)': 'Level 9 の天気を変える（calm / drizzle / storm / mist）',
        'dev.softWall()': 'Level 6 で、次に触れた壁に手が沈むようにする（Level 9 への入口）',
        'dev.level10()': 'Level 10（小麦畑）に直接行く',
        'dev.l10to(名前)': 'Level 10 の名所へ（hut / lump / car / road / fence）',
        'dev.l10ev(名前)': 'Level 10 の出来事を起こす（tornado / angel / gust / city）',
        'dev.thevoid()': 'The Void（虚空）に直接行く',
        'dev.breakfloor()': 'Level 0 の傷んだ床の前へ行き、踏み割る（The Void への穴）',
        'dev.level11()': 'Level 11（無限の都市）に直接行く',
        'dev.l11to(名前, 中へ)': 'Level 11 の名所へ（store / metro / park / l0〜l5 / snack / apart / fox / lib / kyoto / house / sand / hole / stairs / car）',
        'dev.l11ev(名前)': 'Level 11 の出来事を起こす（song / under / outer）',
        'dev.level12()': 'Level 12（Matrix）に直接行く',
        'dev.l12t(秒, 苦痛)': 'Level 12 の時間を進める（165 で終わり）',
        'dev.level37()': 'Level 37（Pool Rooms）に直接行く',
        'dev.level28(どこから)': 'Level 28（嵐が石砦）に直接行く（paint / vent / far / rewind）',
        'dev.keep(段階)': 'Level 28 の物語の段階を変える（0 はじめ / 1 広間 / 2 庭 / 3 見張り台 / 4 名前のあと / 5 結末のあと / \'life\' 結末を見る）',
        'dev.level338(場所)': 'Level ZH 338（奇妙なショッピングモール）に直接行く（mall / broken / station / beds）',
        'dev.zhf(階)': 'Level ZH 338 の売場の階を変える（-2〜2）',
        'dev.level14old()': '以前の Level 14（軍事病院）に直接行く',
        'dev.hsto(名前)': '軍事病院の場所へ（gate / win / heap / staff / 312 / 409 / kit / ghost / op / ward / hall）',
        'dev.level14()': 'Level 14（血に染まった森）に直接行く',
        'dev.l14to(名前)': 'Level 14 の場所へ（fall / stars / yellow / sword / glitch / mall / arrow / climb / howl / buried / bones / pack / note）',
        'dev.l14m(正気)': 'Level 14 の正気を変える（0〜1）',
        'dev.level13(階)': 'Level 13（無限マンション）に直接行く',
        'dev.l13to(名前)': 'Level 13 の場所へ（door / open / up / dn / elev / exit / red / pipe / sign / panel / home）',
        'dev.l13t(秒)': 'Level 13 の灯りの周期を進める（180 で消灯、288 で点灯）',
        'dev.shadow()': 'Level 7 で、水の下の影をすぐ呼ぶ',
        'dev.level1005()': 'Level 1005η（Foxrooms）に直接行く',
        'dev.foxOn()': 'Level 1005η を活性化させる',
        'dev.blueRoom()': 'Level 0 の青い光の部屋へ移動する',
        'dev.level72()': 'Level 72（白昼夢）に直接行く',
        'dev.levelm10000()': 'Level -10000η（特異点）に直接行く',
        'dev.leveltag()': 'The T4g G 4M3η（鬼ごっこ）に直接行く',
        'dev.level17n()': 'Level 17η（静寂、あるいは喧騒の森）に直接行く',
        'dev.level178n()': 'Level 178η（京都の夢）に直接行く',
        'dev.levelfinal()': 'Level 9223372036854775807（本当の最終階層）に直接行く',
        'dev.level399()': 'Level 399（ネオン色の楽園）に直接行く',
        'dev.level162n()': 'Level 162η（ネオンパラダイス）に直接行く',
        'dev.levelm753n()': 'Level -753η（古の浴場）に直接行く',
        'dev.level6n()': 'Level 6η（壊れかけの街）に直接行く',
        'dev.level966n()': 'Level 966η（東欧の長屋）に直接行く',
        'dev.level519n()': 'Level 519η（裏弓道場）に直接行く',
        'dev.level9n()': 'Level 9η（雨の公園）に直接行く',
        'dev.level13n()': 'Level 13η（山の民）に直接行く',
        'dev.level200n()': 'Level 200η（完璧なる世界）に直接行く',
        'dev.level23n()': 'Level 23η（BackRoom教会）に直接行く',
        'dev.level69n()': 'Level 69η（廃キャンプ場）に直接行く',
        'dev.level569n()': 'Level 569η（塩の街）に直接行く',
        'dev.level66n()': 'Level 66η（現代式の古城）に直接行く',
        'dev.level3n()': 'Level 3η（色褪せない記憶）に直接行く',
        'dev.level723n()': 'Level 723η（暗闇と灯り）に直接行く',
        'dev.level16n()': 'Level 16η（紅葉の渓谷）に直接行く',
        'dev.level231n()': 'Level 23.1η（BackRooms寺院）に直接行く',
        'dev.level4049n()': 'Level 4049η（朽ちたトンネル）に直接行く',
        'dev.level1216n()': 'Level 1216η（専用オフィス）に直接行く',
        'dev.levelm3n()': 'Level -3η（ロッカールーム）に直接行く',
        'dev.level4201n()': 'Level 420.1η（ユーラシアの屋敷）に直接行く',
        'dev.level335n()': 'Level 335η（ネオン草原）に直接行く',
        'dev.level93n()': 'Level 93η（キノコの森）に直接行く',
        'dev.level330()': 'Level 330（生ぬるいホテル）に直接行く',
        'dev.level56n()': 'Level 56η（駄菓子屋）に直接行く',
        'dev.level77n()': 'Level 77η（ネオンの街）に直接行く',
        'dev.level118()': 'Level 118（雪桜）に直接行く',
        'dev.level30n()': 'Level 30η（スピーカールーム）に直接行く',
        'dev.level61x()': 'Level 61η（薄暗い通路）に直接行く',
        'dev.level42n()': 'Level 42η（望郷の箱庭）に直接行く',
        'dev.level353n()': 'Level 353η（肌寒い街）に直接行く',
        'dev.level4848()': 'Level 4848（伝統的な村）に直接行く',
        'dev.level15n()': 'Level 15η（草原）に直接行く',
        'dev.level1781n()': 'Level 178.1η（神々の休憩所）に直接行く',
        'dev.level1n()': 'Level 1η（ザ・リミナルルームズ）に直接行く',
        'dev.levelm2n()': 'Level -2η（階層ホテル）に直接行く',
        'dev.level100n()': 'Level 100η（発電区画）に直接行く',
        'dev.level339n()': 'Level 339η（公共建造物群）に直接行く',
        'dev.level771n()': 'Level 77.1η（ネオンのルテティア）に直接行く',
        'dev.level2n()': 'Level 2η（工場地帯）に直接行く',
        'dev.level41n()': 'Level 41η（絹の道）に直接行く',
        'dev.level48n()': 'Level 48η（和室の残影）に直接行く',
        'dev.level35n()': 'Level 35η（太古社）に直接行く',
        'dev.level1x5n()': 'Level 1.5η（収容所）に直接行く',
        'dev.level1x1n()': 'Level 1.1η（逆転）に直接行く',
        'dev.level20x2n()': 'Level 20.2η（洞門駅）に直接行く',
        'dev.levelm25n()': 'Level -25η（裏住宅地域）に直接行く',
        'dev.level7701n()': 'Level 77.01η（NEON MALL）に直接行く',
        'dev.level421x1n()': 'Level 42.1η（雪の箱庭）に直接行く',
        'dev.level666n()': 'Level 666η（Hell 2）に直接行く',
        'dev.level36n()': 'Level 36η（暗き病院）に直接行く',
        'dev.levelm999n()': 'Level -999η（最後の裏世界）に直接行く',
        'dev.level196n()': 'Level 196η（廃れし地域型商店街）に直接行く',
        'dev.level77x2n()': 'Level 77.2η（魔法の家）に直接行く',
        'dev.levelm178n()': 'Level -178η（温泉ホステル）に直接行く',
        'dev.level11n()': 'Level 11η（一服分の夜景）に直接行く',
        'dev.level18n()': 'Level 18η（警告色の町）に直接行く',
        'dev.level24n()': 'Level 24η（氷菓子の洞窟）に直接行く',
        'dev.level111n()': 'Level 111η（繁華街）に直接行く',
        'dev.level57n()': 'Level 57η（巨頭村）に直接行く',
        'dev.level73n()': 'Level 73η（孤島の城）に直接行く',
        'dev.level28n()': 'Level 28η（図書館つき研究所）に直接行く',
        'dev.level113n()': 'Level 113η（夕刻の住宅街）に直接行く',
        'dev.level44n()': 'Level 44η（徘徊禁止領域）に直接行く',
        'dev.level26n()': 'Level 26η（グラファイトの商店街）に直接行く',
        'dev.level45n()': 'Level 45η（無限のお化け屋敷）に直接行く',
        'dev.level50n()': 'Level 50η（静かな茶室）に直接行く',
        'dev.level101n()': 'Level 101η（廃れた地下鉄）に直接行く',
        'dev.level47n()': 'Level 47η（視線の監獄）に直接行く',
        'dev.level99n()': 'Level 99η（人類の夜明け）に直接行く',
        'dev.level7n()': 'Level 7η（ジャンクヤード）に直接行く',
        'dev.level10n()': 'Level 10η（落下地点）に直接行く',
        'dev.level21n()': 'Level 21η（錆び果てた工場）に直接行く',
        'dev.level340n()': 'Level 340η（スーパージャングル）に直接行く',
        'dev.level995n()': 'Level 995η（果てない小麦畑）に直接行く',
        'dev.level478n()': 'Level 478η（操られる住宅街）に直接行く',
        'dev.level203n()': 'Level 203η（炬燵の中）に直接行く',
        'dev.level424n()': 'Level 424η（雪の工場通路）に直接行く',
        'dev.level1x2n()': 'Level 1.2η（扉の続く廊下）に直接行く',
        'dev.level693n()': 'Level 693η（蝕の夜の街）に直接行く',
        'dev.level23x3n()': 'Level 23.3η（無限の社）に直接行く',
        'dev.level696n()': 'Level 696η（高層階と照葉樹の森）に直接行く',
        'dev.level49n()': 'Level 49η（暗い部屋の迷路）に直接行く',
        'dev.level676n()': 'Level 676η（古書店）に直接行く',
        'dev.level258n()': 'Level 258η（孤島の小屋）に直接行く',
        'dev.level665n()': 'Level 665η（遊歩道の鍾乳洞）に直接行く',
        'dev.level2x07n()': 'Level 2.07η（海上プラント）に直接行く',
        'dev.level31n()': 'Level 31η（観光地の遊園地）に直接行く',
        'dev.level338n()': 'Level 338η（緑の夜間灯の廊下）に直接行く',
        'dev.level500n()': 'Level 500η（青い団地）に直接行く',
        'dev.level888n()': 'Level 888η（終わらない縁日）に直接行く',
        'dev.levelelightn()': 'Level Electric Lightη（電灯の塔）に直接行く',
        'dev.level27n()': 'Level 27η（施錠された扉の街）に直接行く',
        'dev.level543n()': 'Level 543η（晩秋の山道）に直接行く',
        'dev.level19n()': 'Level 19η（熱帯の島）に直接行く',
        'dev.level97n()': 'Level 97η（階段と小ホール）に直接行く',
        'dev.level117n()': 'Level 117η（最後に居た場所の気候）に直接行く',
        'dev.level364n()': 'Level 364η（19時の裏路地）に直接行く',
        'dev.level629n()': 'Level 629η（森の舗装路）に直接行く',
        'dev.level999n()': 'Level 999η（旅の終わりの土地）に直接行く',
        'dev.level109n()': 'Level 109η（日没後の遊園地）に直接行く',
        'dev.level750n()': 'Level 750η（退屈かリスクかの部屋）に直接行く',
        'dev.level80n()': 'Level 80η（真昼の森林公園）に直接行く',
        'dev.level22cn()': 'Level 22η（猫の部屋）に直接行く',
        'dev.level774n()': 'Level 774η（秘密基地）に直接行く',
        'dev.level137n()': 'Level 137η（杉沢村）に直接行く',
        'dev.levelm111n()': 'Level -111η（悠か忘却の都市）に直接行く',
        'dev.level194n()': 'Level 194η（ザ・プレイルーム）に直接行く',
        'dev.level52()': 'Level 52（学校）に直接行く',
        'dev.level46n()': 'Level 46η（無限の廊下）に直接行く',
        'dev.level494n()': 'Level 494η（対局）に直接行く',
        'dev.level450()': 'Level 450（叶えられた街）に直接行く',
        'dev.level140n()': 'Level 140η（衣装の部屋々）に直接行く',
        'dev.level252n()': 'Level 252η（聞いている部屋）に直接行く',
        'dev.level294n()': 'Level 294η（終わらない駐車場）に直接行く',
        'dev.level1165n()': 'Level 1165η（とある路地）に直接行く',
        'dev.level560n()': 'Level 560η（タイルの迷路）に直接行く',
        'dev.level810n()': 'Level 810η（雪のトンネル）に直接行く',
        'dev.level375n()': 'Level 375η（自分の家だと思うマンション）に直接行く',
        'dev.level142()': 'Level 142（アースジャンプスタジオ）に直接行く',
        'dev.levelm14n()': 'Level -14η（穏やかな枯れ森）に直接行く',
        'dev.level670n()': 'Level 670η（階段の続く家）に直接行く',
        'dev.level75n()': 'Level 75η（重なる古い日本家屋）に直接行く',
        'dev.level264n()': 'Level 264η（タイルの監獄）に直接行く',
        'dev.levelm1a()': 'Level -1（黒い扉の廊下）に直接行く',
        'dev.level90n()': 'Level 90η（改修工事）に直接行く',
        'dev.level226n()': 'Level 226η（終わらないトイレ通路）に直接行く',
        'dev.level128n()': 'Level 128η（ひらがなの商店街）に直接行く',
        'dev.level600n()': 'Level 600η（冷たい海の廃墟）に直接行く',
        'dev.level232n()': 'Level 232η（初夏の麦畑と湖）に直接行く',
        'dev.level399n()': 'Level 399η（無限の銭湯）に直接行く',
        'dev.level204n()': 'Level 204η（音のない扉の部屋）に直接行く',
        'dev.level612n()': 'Level 612η（果てない道と草原）に直接行く',
        'dev.level68n()': 'Level 68η（果てない果樹園）に直接行く',
        'dev.level001n()': 'Level 0.01η（青い商業施設）に直接行く',
        'dev.level00n()': 'Level 0.0η（城の見える公園）に直接行く',
        'dev.level012n()': 'Level 0.12η（木の家）に直接行く',
        'dev.level04n()': 'Level 0.4η（雨の屋敷）に直接行く',
        'dev.level043n()': 'Level 0.43η（落ちた日の景色）に直接行く',
        'dev.level066n()': 'Level 0.66η（赤い図書館）に直接行く',
        'dev.level07n()': 'Level 0.7η（和のマニラルーム）に直接行く',
        'dev.level089n()': 'Level 0.89η（壊れたロビー）に直接行く',
        'dev.level091n()': 'Level 0.91η（黒いロビー）に直接行く',
        'dev.levelm0n()': 'Level -0η（紫のロビー）に直接行く',
        'dev.levelm01n()': 'Level -0.1η（閉店した喫茶店）に直接行く',
        'dev.level011()': 'Level 0.11（水浸しの部屋）に直接行く',
        'dev.level041()': 'Level 0.41（朽ちたロビー）に直接行く',
        'dev.level08()': 'Level 0.8（浸水したロビー）に直接行く',
        'dev.level098()': 'Level 0.98（のっぺりした迷路）に直接行く',
        'dev.level01w()': 'Level 0.1 Zenith Station（星の見える基地）に直接行く',
        'dev.level02w()': 'Level 0.2 Remodeled Mess（改装されたロビー）に直接行く',
        'dev.level05w()': 'Level 0.5（水没した医務室）に直接行く',
        'dev.level27()': 'Level 27（洞窟の温泉）に直接行く',
        'dev.level00f()': 'Level 0.0（見覚えのあるアパート）に直接行く',
        'dev.level0m1f()': 'Level 0.-1（赤い月の野原）に直接行く',
        'dev.level0002f()': 'Level 0.002（瞬く大廊下）に直接行く',
        'dev.level46()': 'Level 46（砂漠の遺跡）に直接行く',
        'dev.level160n()': 'Level 160η（蒸し暑い柱の階）に直接行く',
        'dev.level860n()': 'Level 860η（誰もいないパーティー）に直接行く',
        'dev.level825n()': 'Level 825η（錆びた鉄塔の野）に直接行く',
        'dev.level320n()': 'Level 320η（階段と廊下の迷宮）に直接行く',
        'dev.level25n()': 'Level 25η（作りかけの階層）に直接行く',
        'dev.level001()': 'Level 0.01（出口のような廊下）に直接行く',
        'dev.level066()': 'Level 0.66（凍ったロビー）に直接行く',
        'dev.level07()': 'Level 0.7（狭い通路）に直接行く',
        'dev.level149n()': 'Level 149η（不可能網路）に直接行く',
        'dev.level221n()': 'Level 221η（海の見える島）に直接行く',
        'dev.level429n()': 'Level 429η（要求過多の住宅地）に直接行く',
        'dev.level135p1n()': 'Level 135.1η（雨音の唄）に直接行く',
        'dev.level33n()': 'Level 33η（夏は再び）に直接行く',
        'dev.level40n()': 'Level 40η（刑務所）に直接行く',
        'dev.level55n()': 'Level 55η（帰りたい森）に直接行く',
        'dev.level158n()': 'Level 158η（空っぽの商業施設）に直接行く',
        'dev.level167n()': 'Level 167η（ホームメイロ）に直接行く',
        'dev.level195n()': 'Level 195η（金属の森）に直接行く',
        'dev.level295n()': 'Level 295η（これ以上ない廊下）に直接行く',
        'dev.level386n()': 'Level 386η（乗り換え通路）に直接行く',
        'dev.level522n()': 'Level 522η（知識迷宮）に直接行く',
        'dev.level545n()': 'Level 545η（雨の夜光街）に直接行く',
        'dev.level555n()': 'Level 555η（果てのない図書館）に直接行く',
        'dev.level568n()': 'Level 568η（おやすみの森）に直接行く',
        'dev.level570n()': 'Level 570η（レモン街）に直接行く',
        'dev.level616n()': 'Level 616η（裏道）に直接行く',
        'dev.level685n()': 'Level 685η（こわれたベランダ）に直接行く',
        'dev.level695n()': 'Level 695η（川）に直接行く',
        'dev.level775n()': 'Level 775η（楽園への道）に直接行く',
        'dev.level906n()': 'Level 906η（水族館）に直接行く',
        'dev.level980n()': 'Level 980η（沢山の部屋部屋）に直接行く',
        'dev.levelpancake()': 'Level 🥞η（パンケーキの釜戸）に直接行く',
        'dev.levelfog()': 'Level Fogη（この道）に直接行く',
        'dev.levelerooms()': 'The ηrooms（融合する中継地）に直接行く',
        'dev.level1250n()': 'Level 1250η（民ノ道駅）に直接行く',
        'dev.level4635n()': 'Level 4635η（衰退の遊戯室）に直接行く',
        'dev.level966p11n()': 'Level 966.11η（コンピューター室）に直接行く',
        'dev.levelm100n()': 'Level -100η（凍てついた山脈）に直接行く',
        'dev.levelm27n()': 'Level -27η（足元にご注意）に直接行く',
        'dev.level111()': 'Level 11.111η（活字欠乏恐怖症）に直接行く',
        'dev.level20n()': 'Level 20η（二月駅）に直接行く',
        'dev.level201n()': 'Level 20.1η（二月駅地下ホーム）に直接行く',
        'dev.level901n(1〜5)': 'Level 901η（書物）に直接行く（フェーズの番号）',
        'dev.level3008n("night")': 'Level 3008η（ホームセンター）に直接行く。night で閉店から',
        'dev.level4n()': 'Level 4η（プレイルーム）に直接行く',
        'dev.level5n("night")': 'Level 5η（遠い昔の思い出）に直接行く。night で夜から',
        'dev.level14n("night")': 'Level 14η（潰えた闘争）に直接行く。night で夜から',
        'dev.level3999()': 'Level 3999（ゲームセンター）に直接行く。dev.level3999("arcade") などで、その部屋（arcade・food・pool・split・lobby）へ',
        'dev.level107n()': 'Level 107η（クッキーの世界）に直接行く。dev.level107n("tel") で入口の電話の前（Level 3008η）',
        'dev.level421()': 'Level 421（ボールの海）に直接行く。dev.level421("hand") で掴まれる直前、("mass") で塊の手前',
        'dev.gray()': 'TH3 SH4DY GR3Y（陰りゆく灰）に直接行く。dev.gray("one") のように書くと、その亜階層から（zero / one / two / three / four / lost / far / end）',
        'dev.level71()': 'Level 71（奈落の地下室）に直接行く。dev.level71("in") で階段の下、("skin") で皮をまとったものの前、("dog") で犬のようなものの前、("camp") でランタンの前、("exit") で出口の階段の前、("boom") で響く音の直前、("l4") で Level 4 の入口の前',
        'dev.levelfun()': 'Level Fun（=)）に直接行く。dev.levelfun("goer") で Partygoer の前、("table") で長いテーブルの前、("thin") で模様のずれた床の上、("cake") でおかしなケーキの前、("l1") で Level 1 の入口、("l7") で Level 7 のアヒルの前',
        'dev.level01()': 'Level 0.1（危険地帯）に直接行く。dev.level01("dark") で消灯の直前、("skin") で Skin-Stealer の前、("duct") で通気口',
        'dev.level06n()': 'Level 0.6η（グリッチロビー）に直接行く。dev.level06n("em") で電磁波、("slip") で不安定な床',
        'dev.level188()': 'Level 188（窓々の中庭）に直接行く。dev.level188("in") で建物の中',
        'dev.downrooms()': 'Level [REDACTED]（The Downrooms）に直接行く。dev.downrooms(1) のように書くと、その亜階層（0〜5）へ',
        'dev.level61n()': 'Level 6.1η（万国ビュッフェ）に直接行く。dev.level61n(階) で、その階へ：-7〜-1（地下）・1〜5（地上）',
        'dev.level43n()': 'Level 43η（裏裏路地）に直接行く。dev.level43n(名前) で、その前へ：gap 隙間 / big 段ボール / park 公園 / ac 動く室外機 / graf 赤い門 / mind 赤い渦 / deep 底なしの水たまり / acid / man / woman / crow 案山子 / gang 武器を持つ者 / bird 広場 / cat 猫 / plane 紙飛行機 / box / blood',
        'dev.level176()': 'Level 176η（貸しコンテナの街）に直接行く',
        'dev.level263()': 'Level 263η（肉喰石殿）に直接行く',
        'dev.levelrun()': 'Level !（生きるために走れ）に直接行く',
        'dev.fantasy()': 'Level Fantasy（社と人里の平原）に直接行く',
        'dev.frontrooms()': 'The Frontrooms（帰還の結末）に直接行く',
        'dev.level333()': 'Level 333η（子空）に直接行く',
        'dev.level63()': 'Level 63η（人工の煉獄）に直接行く（office / plant で、建物の中から始める）',
        'dev.level64()': 'Level 64η（放浪路）に直接行く',
        'dev.levelm1("b1")': 'Level -1η（無人地階）に直接行く。b1 / b2 / b3：その階 / m1 / m2：階段の踊り場',
        'dev.levelm15()': 'Level -1.5η（生存可能地階）に直接行く',
        'dev.levelbox()': 'Level 📦η（手作りのダンジョン）に直接行く',
        'dev.level334()': 'Level 334η（The Blue Room）に直接行く',
        'dev.level521()': 'Level 521（パレードの二面性）に直接行く',
        'dev.level393("river")': 'Level 393η（桜並木）に直接行く。river で川べりから',
        'dev.level3645("night")': 'Level 3645η（安らぎの森）に直接行く。night で夜、dusk で夕方から',
        'dev.expcity("mall")': 'The Backrooms Expansion City η（拡張都市 η）に直接行く。deck 展望台 / top 地上 / mall 地下街 / food 食料品 / civic 第三層 / ura 裏都市 / lab 亜階層 1 / airport 空港',
        'dev.level958("river")': 'Level 958（天体観測）に直接行く。pasture 牧草地 / wheat 小麦畑 / grass 草原 / mount 山地 / river 川岸（省くと、どれか）',
        'dev.level394("l438")': 'Level 394η（赤いチューリップ畑）に直接行く。l438 で寝転んだ所から',
        'dev.level420("town")': 'Level 420η（古代の草原）に直接行く。town で町から',
        'dev.obj("models/sample.obj", { a: 90 })': 'OBJ のモデルを目の前に置く（CheatMenu の「OBJ を置く」なら、手元のファイルも選べる）',
        'dev.poster14()': 'Level 14η へのポスターを Level 0 に貼って、その前へ行く',
        'dev.tunnel0()': 'Level 0 の、Level 8η へ続く白い通路の前へ行く',
        'dev.level8n()': 'Level 8η（地下通路）に直接行く',
        'dev.level206()': 'Level -206（輝く下水道）に直接行く',
        'dev.level336(場所)': 'Level ZH 336（暇道）に直接行く（park / town / farm / mount）',
        'dev.train20("old")': '二月駅に、その種別の電車をすぐ呼ぶ（liner / rapid / tlk / old / mel など。行き先が無い種別は来ない）',
        'dev.level53()': 'Level 53η（後悔）に直接行く',
        'dev.level382()': 'Level -382η（チーズプリンのホテル）に直接行く',
        'dev.level18("school")': 'Level 18（在りし日の思い出）に直接行く。kinder / school / living / park / road / dinner / pool / clinic / candy / room / fair / amber 暗くなった思い出',
        'dev.level17("bridge")': 'Level 17（廃貨物船）に直接行く。upper 上階 / bridge 船橋 / hold 船倉 / engine 機関室 / flood 水につかった廊下 / russ ロシア語の扉 / cabin 客室（省くと、ふつうの着き方）',
        'dev.level245("flat")': 'Level 245（ソビエトの倦怠）に直接行く。flat 団地の中 / shop 薬局 / pit 穴 / village 村 / lone 町外れ / bench 眠る人（省くと、ふつうの着き方）',
        'dev.snow245()': 'Level 245 に雪を降らせる（もう一度でやむ）。dev.sleep245() で眠気を起こす',
        'dev.level254("sky")': 'Level 254η（虚空回廊）に直接行く。sky 空の見える扉の前 / room ロッカー室 / window 窓の前 / stair 階段（省くと、ふつうの着き方）',
        'dev.hal254("hotel")': 'Level 254η の幻覚を起こす。hotel / plant / err / void / odd / home',
        'dev.level256()': 'Level 256η（無限空島）に直接行く',
        'dev.night256()': 'Level 256η で「夜に堕ちる」（鐘の鳴るところから）',
        'dev.level22n()': 'Level ??? η（見覚えのある遊園地）に直接行く',
        'dev.ride22n(色)': 'Level ??? η の乗り物に乗る（plain・blue・green・yellow・red・purple・coaster）',
        'dev.train(特別か)': 'Level 53η に電車を呼ぶ（true で One Good Turn Deserves Another）',
        'dev.stairs53()': 'Level 53η に地下への階段を出す',
        'dev.sins(n)': '過ちの数を n にする（0 で白紙）',
        'dev.level110()': 'Level 110η（エレベーター）に直接行く',
        'dev.elev110()': 'Level 4 の、扉の開いたエレベーターの前に行く',
        'dev.bag(水, 食べ物)': '鞄に水と食べ物を入れる（Level 110η 用）',
        'dev.elevreset()': 'Level 110η の保存（押した階・荷物）を元に戻す',
        'dev.trip()': 'Level 6 で、コードに引っかかって Level 6.1 の店の中へ落ちる',
        'dev.fear(k)': 'Level 6 の不安を 0〜1 にする',
        'dev.lightsOn()': 'Level 6 で一瞬明かりを点ける',
        "dev.l5ev('face')": 'Level 5 の現象を起こす（whisper/tap/face/voices/item/corner/phone/pa/machine）',
        'dev.power()': 'Level 3 の電気室を全部点ける（非常口が開く）',
        'dev.heat(m)': 'Level 2 で歩いた距離を m にする（暑さ・パイプの密度）',
        'dev.restructure()': 'Level 2 の通路の組み変わりをすぐ起こす',
        'dev.exits()': '今いる階層の出口一覧',
        'dev.exit(n)': 'n 番目の出口の手前にワープ（既定 0）',
        'dev.tp(x, y)': '座標へワープ',
        'dev.where()': '今の場所・向き・状態',
        'dev.map()': '今いる階層の地図を文字で表示（@ が自分）',
        'dev.noclip()': '壁抜けの切り替え',
        'dev.speed(n)': '移動速度の倍率（既定 1）',
        'dev.light("bright"|"dark")': 'Manila Room の照明を最も明るく / 暗くの直前にする',
        'dev.mood("mania"|"depress"|null)': 'Manila Room の異常を起こす / 止める',
        'dev.thumps()': '壁の外を回る打撃音を鳴らす',
        'dev.blackout()': 'Level 1 の停電をすぐ起こす',
        'dev.route(n)': 'Level 1 の The Hub への手順へ（0:鉄の扉 1:行き止まり 2:A・B の部屋 3:同じ部屋）',
        'dev.hub()': 'The Hub に直接行く',
        'dev.battery(n)': 'ライトの電池を 0〜1 にする',
        'dev.sound(name)': 'growl / scream / machine / drip / shuffle / heartbeat / thump / fall / gulp',
        'dev.tear()': 'テープの傷み（コマ止まり＋横ずれ）を起こす',
        'dev.fps()': '1 秒間のフレーム数と描画時間を測る',
      });
    },

    start() { quickStart(); scene = 'title'; enterLevel0(true); placePlayer(level0.spawn); state = 'game'; log('Level 0 を新しく始めました'); },
    title() { quickStart(); backToTitle(); log('タイトルに戻りました'); },

    // ---- Manila Room ----
    manila() {
      ensureLevel0();
      removeManilaDoor();
      const dx = Math.cos(cam.a), dy = Math.sin(cam.a);
      for (let d = .3; d < 12; d += .05) {
        const x = Math.floor(cam.x + dx * d), y = Math.floor(cam.y + dy * d);
        if (!solid(x + .5, y + .5)) continue;
        if (level0.map[y * level0.MW + x] !== T_WALL || x <= 0 || y <= 0 || x >= level0.MW - 1 || y >= level0.MH - 1) break;
        level0.map[y * level0.MW + x] = T_MANILA;
        manilaDoor = { cx: x, cy: y, life: 999, seen: false };
        log(`入口を (${x}, ${y}) に出しました。距離 ${d.toFixed(1)}`);
        return;
      }
      log('目の前に入口を出せる壁がありません。向きを変えて、もう一度試してください');
    },
    enterManila() {
      ensureLevel0();
      if (!manilaDoor) dev.manila();
      enterManila();
      log('Manila Room に入ります');
    },
    leaveManila(side = 'W') { if (needWorld('manila')) leaveManila(side); },
    light(which = 'bright') {
      if (!needWorld('manila')) return;
      calm = 0;
      manilaT = which === 'dark' ? LIGHT_PERIOD - 1.5 : LIGHT_PERIOD * .5 - 1.5;
      log(`照明をもうすぐ最も${which === 'dark' ? '暗く' : '明るく'}なる位置にしました`);
    },
    mood(m = 'mania') {
      if (!needWorld('manila')) return;
      if (m === null) { calm = 60; mood = null; log('異常を止めました（60 秒間起きません）'); return; }
      calm = 0; manilaT = LIGHT_PERIOD * .5; mood = m;
      log(`${m} を起こしました`);
    },
    thumps() { thumpsAround(); log('打撃音を鳴らしています'); },

    // ---- Level 1 ----
    level1(how = 'stairs') { quickStart(); arriveLevel1(how); log(`Level 1 へ（${how}）`); },
    level2() { quickStart(); animFn = null; setPrompt(''); enterLevel2('elevator'); log('Level 2 へ'); },
    level3() { quickStart(); animFn = null; setPrompt(''); enterLevel3('stairs'); log('Level 3 へ'); },
    level4() { quickStart(); animFn = null; setPrompt(''); enterLevel4('exit'); log('Level 4 へ'); },
    level02() { quickStart(); animFn = null; setPrompt(''); enterLevel02('door'); log('Level 0.2 へ'); },
    level03() { quickStart(); animFn = null; setPrompt(''); enterLevel03('radio'); log('Level 0.3 へ'); },
    radio() {
      if (scene !== 'level02') dev.level02();
      const ic = level02.ice;
      if (!ic) return log('この Level 0.2 には凍った部屋がありません');
      placePlayer({ x: (ic.ax + ic.bx) / 2 + .5, y: (ic.ay + ic.by) / 2 + 1.6, a: -Math.PI / 2 });
      log('ラジオの前');
    },
    cold(k = .8) { if (scene !== 'level03') return log('Level 0.3 にいるときだけ使えます'); l03.cold = k; log(`寒さ ${k}`); },
    remodel() {
      if (scene === 'level02') { l02Remodel(); log('改装を進めた'); return; }
      ensureLevel0();
      const d = level0.remodel.door;
      placePlayer({ x: d.x + .5 + d.nx * 1.6, y: d.y + .5 + d.ny * 1.6, a: Math.atan2(-d.ny, -d.nx) });
      log(`改装区画の白い扉の前 (${d.x}, ${d.y})`);
    },
    level5() { quickStart(); animFn = null; setPrompt(''); enterLevel5('elevator'); log('Level 5 へ'); },
    level6() { quickStart(); animFn = null; setPrompt(''); enterLevel6('door'); log('Level 6 へ'); },
    level61() { quickStart(); animFn = null; setPrompt(''); enterLevel61('fall'); log('Level 6.1 へ'); },
    level7() { quickStart(); animFn = null; setPrompt(''); enterLevel7('door'); log('Level 7 へ'); },
    level8() { quickStart(); animFn = null; setPrompt(''); enterLevel8('dev'); log('Level 8 へ'); },
    l8to(k = 'exitEnd') {
      if (scene !== 'level8' || !level8[k]) return log('Level 8 にいるときだけ使えます');
      const o = level8[k], d0 = o.dx !== undefined ? 4 : o.r * .8;
      for (let n = 0; n < 80; n++) {
        const a = o.dx !== undefined ? Math.atan2(-o.dy, -o.dx) : n * .4, x = o.x + Math.cos(a) * d0, y = o.y + Math.sin(a) * d0;
        if (blockedAt(x, y) && n < 79) continue;
        placePlayer({ x, y, a: Math.atan2(o.y - y, o.x - x) }); l8.px = x; l8.py = y; return log('移動した');
      }
    },
    rock() { if (scene === 'level8') { l8DropRock(); log('岩が軋んだ'); } },
    level9() { quickStart(); animFn = null; setPrompt(''); enterLevel9('dev'); log('Level 9 へ'); },
    l9to(k = 'house') {
      if (scene !== 'level9') return log('Level 9 にいるときだけ使えます');
      const near = l9Near(level9, cam.x, cam.y), go = (x, y, a) => { placePlayer({ x, y, a }); l9.px = x; l9.py = y; l9.cx = Math.floor(x / L9.S); l9.cy = Math.floor(y / L9.S); return log('移動した'); };
      const hs = near.flatMap(c => c.houses || []).sort((a, b) => Math.hypot(a.x - cam.x, a.y - cam.y) - Math.hypot(b.x - cam.x, b.y - cam.y)), h = hs[0];
      const at = (lx, ly) => [h.x + lx * h.c - ly * h.s, h.y + lx * h.s + ly * h.c], fa = Math.atan2(h.c, -h.s);
      if (k === 'house') return go(...at(h.doorX, -h.hd - .75), fa);
      if (k === 'room') return go(...at(h.doorX, -h.hd + .5), fa);
      const c = near.find(q => q[k]);
      if (k === 'alley' && c) return go(c.alley.x - c.alley.nx * .6, c.alley.y - c.alley.ny * .6, Math.atan2(c.alley.ny, c.alley.nx));
      if (k === 'sign' && c) return go(c.sign.x - c.sign.tx * 3 + c.sign.ty * .9, c.sign.y - c.sign.ty * 3 - c.sign.tx * .9, Math.atan2(c.sign.ty, c.sign.tx));
      if (k === 'field') for (let r = 1; r < 26; r += .5) for (let a = 0; a < 6.3; a += .2) { const x = cam.x + Math.cos(a) * r, y = cam.y + Math.sin(a) * r; if (l9Field(level9, 'rd', x, y) > 9.2 && !blockedAt(x, y)) return go(x, y, a); }
      log('近くに見つかりません');
    },
    sky(s = 'storm') { if (scene === 'level9' && L9_SKY[s]) { l9Weather(s); log('天気：' + s); } },
    softWall() { if (scene === 'level6') { l6.forceSoft = true; log('次に触れた壁に、手が沈む'); } },
    level10() { quickStart(); animFn = null; setPrompt(''); enterLevel10('dev'); log('Level 10 へ'); },
    l10to(k = 'hut') {
      if (scene !== 'level10') return log('Level 10 にいるときだけ使えます');
      const cs = [...level10.chunks.values()], pick1 = a => a.sort((p, q) => Math.hypot(p.x - cam.x, p.y - cam.y) - Math.hypot(q.x - cam.x, q.y - cam.y))[0];
      const face = (o, r) => { for (let a = 0; a < 6.3; a += .3) { const x = o.x + Math.cos(a) * r, y = o.y + Math.sin(a) * r; if (!blockedAt(x, y)) { placePlayer({ x, y, a: a + Math.PI }); l10.px = x; l10.py = y; return log('移動した'); } } };
      if (k === 'hut') { const h = pick1(cs.flatMap(c => c.huts)); if (h) { const x = h.x + (h.hd + .7) * h.s, y = h.y - (h.hd + .7) * h.c; placePlayer({ x, y, a: Math.atan2(h.c, -h.s) }); l10.px = x; l10.py = y; return log('移動した'); } }
      const o = k === 'lump' ? pick1(cs.flatMap(c => c.lumps)) : k === 'car' ? pick1(cs.flatMap(c => c.uses.filter(u => u.use === 'l10car' || u.use === 'l10tractor'))) : k === 'fence' ? pick1(cs.flatMap(c => c.items.filter(t => t.r === 2.1))) : null;
      if (o) return face(o, 2);
      if (k === 'road') for (let r = 0; r < 60; r += .5) for (let a = 0; a < 6.3; a += .3) { const x = cam.x + Math.cos(a) * r, y = cam.y + Math.sin(a) * r; if (l10RoadD(level10, x, y) < .2 && !blockedAt(x, y)) return face({ x, y }, .01); }
      log('近くに見つかりません');
    },
    l10ev(k = 'tornado') { if (scene !== 'level10') return; if (k === 'tornado') l10TorStart(); if (k === 'angel') l10.angT = 0; if (k === 'gust') { l10.gust = 1; l10.gustT = 8; } if (k === 'city') l10Km = 100; log(k); },
    thevoid() { quickStart(); setPrompt(''); enterVoid('dev'); log('The Void へ'); },
    breakfloor() { ensureLevel0(); const s = level0.weak[0]; placePlayer({ x: s.x - .1, y: s.y + .5, a: 0 }); cam.pitch = -PH * .35; for (let k = L0_WEAK; k < L0_STOMPS; k++) FLOOR_USE.find(f => f.label()).use(); log('床を割った'); },
    level11() { quickStart(); animFn = null; setPrompt(''); enterLevel11('dev'); log('Level 11 へ'); },
    l11to(k = 'store', inside = false) {
      if (scene !== 'level11') return log('Level 11 にいるときだけ使えます');
      const w = level11, go = (x, y, a) => { w.under = false; w.inB = null; placePlayer({ x, y, a }); l11.px = x; l11.py = y; l11.h = 0; w.ccx = null; l11Stream(w, 121, 4); l11Gather(w); return log('移動した'); };
      if (k === 'stairs' || k === 'car') { const cs = [...w.lays.values()].filter(c => c.ready), o = k === 'car' ? cs.flatMap(c => c.cars)[0] : cs.flatMap(c => c.ramps)[0]; if (!o) return log('近くに見つかりません'); return k === 'car' ? go(o.x + 1.6, o.y + 1.2, Math.atan2(-1.2, -1.6)) : go(o.o.x - o.o.c * .7, o.o.y - o.o.s * .7, Math.atan2(o.o.s, o.o.c)); }
      for (const [q, v] of w.ring) if (v === k) {
        const [i, j] = q.split(',').map(Number), c = l11Lay(w, L11.C0 + i + (k === 'void' ? L11.OUT : 0), L11.C0 + j);
        if (c.room) { const o = c.room, d = inside ? -(o.F + 1) : o.hd + 2.4; return go(o.x + o.n[0] * d, o.y + o.n[1] * d, Math.atan2(-o.n[1], -o.n[0])); }
        if (c.kyoto) return go(c.kyoto.x, c.kyoto.y - 5, Math.PI / 2); if (c.homes) return go(c.homes[0].x, c.homes[0].y - 5, Math.PI / 2); if (c.bush) return go(c.bush.x, c.bush.y - 1.2, Math.PI / 2);
        return go(c.x1 - 4, (c.y0 + c.y1) / 2 - 1.4, Math.PI / 2);
      }
      log('見つかりません');
    },
    l11ev(k = 'song') { if (scene !== 'level11') return; if (k === 'song') l11.song = 0; if (k === 'under') l11Down(); if (k === 'outer') { l11.side = 1; const p = l11SpotAt(level11, 'metro', 1); placePlayer(p); level11.ccx = null; l11Stream(level11, 121, 6); } log(k); },
    shadow() { if (scene !== 'level7') return log('Level 7 にいるときだけ使えます'); l7.openT = 999; log('影を呼んだ（海の上にいるときだけ現れる）'); },
    level1005() { quickStart(); animFn = null; setPrompt(''); enterLevel1005('eyes'); log('Level 1005η へ'); },
    foxOn() { if (scene !== 'level1005') return log('Level 1005η にいるときだけ使えます'); fxActivate(); log('活性化した'); },
    tunnel0() { if (scene !== 'level0') dev.start(); const t = level0.tun8n; if (!t) return log('この Level 0 には、通路がありません'); placePlayer(t.front); log('Level 8η への通路の前へ'); },
    blueRoom() { if (scene !== 'level0' || !level0.blueRoom) return log('Level 0 にいるときだけ使えます'); const b = level0.blueRoom; for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) if (!level0.map[y * level0.MW + x] && level0.reach[y * level0.MW + x] >= 0) { placePlayer({ x: x + .5, y: y + .5, a: 0 }); return log('青い部屋へ'); } },
    level12() { quickStart(); setPrompt(''); enterLevel12('dev'); log('Level 12 へ'); },
    l12t(t = 165, pain) { if (scene !== 'level12') return log('Level 12 にいるときだけ使えます'); l12.t = t; if (pain !== undefined) l12.pain = pain; log(t + ' 秒'); },
    level37(how = 'dev') { quickStart(); animFn = null; setPrompt(''); enterLevel37(how); log('Level 37 へ'); },
    level28(how = 'dev') { quickStart(); animFn = null; setPrompt(''); enterLevel28(how); log('Level 28 へ'); },
    keep(n = 0) {
      const life = n === 'life', s = n === 0 ? {} : { act: life ? 4 : Math.min(4, n), ...(life || n >= 4 ? { name: k28Load().name || 'ナギ' } : {}), ...(n === 5 ? { end: true, told: true } : {}) };
      localStorage.setItem('brrec-keep', JSON.stringify(s)); quickStart(); animFn = null; setPrompt(''); enterLevel28('rewind');
      if (life) { l28.back = false; l28Talk(async (k, L) => { await l28Life(k, L); }); }
    },
    level338(how = 'mall') { quickStart(); animFn = null; setPrompt(''); if (how !== 'mall') enterLevel338('mall'); enterLevel338(how); log('Level ZH 338 へ'); },
    zhf(f = 0) { if (scene !== 'level338') return log('Level ZH 338 にいるときだけ使えます'); l338.fl = f; enterLevel338('out'); },
    level14old(how = 'dev') { quickStart(); animFn = null; setPrompt(''); enterLevel14old(how); log('以前の Level 14 へ'); },
    hsto(k = 'gate') {
      if (scene !== 'level14old') return log('以前の Level 14 にいるときだけ使えます');
      const w = level14old, go = (x, y, tx, ty) => { placePlayer({ x, y, a: Math.atan2(ty - y, tx - x) }); l14o.px = x; l14o.py = y; }, room = r => go(r.dx + .5, r.dy + .5 - r.ny * .8, r.cx, r.cy);
      if (k === 'gate') { const [x, y, dx, dy] = w.gate; go(x + .5 + dx * 1.6, y + .5 + dy * 1.6, x + .5, y + .5); }
      else if (k === 'win') { const i = w.wins[(Math.random() * w.wins.length) | 0], x = i % w.MW, y = (i / w.MW) | 0; go(Math.max(1, Math.min(w.MW - 2, x)) + .5, Math.max(1, Math.min(w.MH - 2, y)) + .5, x + .5, y + .5); }
      else if (k === '409' || k === 409) { const r = w.r409; go(r.dx + .5, r.dy + .5 + r.ny * .85, r.dx + .5, r.dy + .5); }
      else if (k === '312' || k === 312) { const r = w.staff; go(r.bx + .5, r.by + .5 + r.ny * 1.1, r.bx + .5, r.by + .5); }
      else if (k === 'kit') { const s = w.sprites.find(s => s.use === 'hskit'); for (let n = 0; n < 64; n++) { const a = n * .1, x = s.x + Math.cos(a) * .8, y = s.y + Math.sin(a) * .8; if (!blockedAt(x, y)) return go(x, y, s.x, s.y); } }
      else if (k === 'ghost') { const g = w.ghosts[(Math.random() * w.ghosts.length) | 0]; g.show = true; g.al = 1; go(g.x + Math.cos(g.a) * 2, g.y + Math.sin(g.a) * 2, g.x, g.y); }
      else if (k === 'heap') room(w.fallen); else if (k === 'staff') room(w.staff); else if (k === 'op') room(w.start);
      else if (k === 'ward') room(w.rooms.filter(r => r.kind === 'ward')[(Math.random() * 3) | 0]);
      else { const r = w.start; go(r.dx + .5, r.dy + .5 + r.ny, r.dx + 5, r.dy + .5 + r.ny); }
      log(k);
    },
    level14(how = 'dev') { quickStart(); animFn = null; setPrompt(''); enterLevel14(how); log('Level 14 へ'); },
    l14to(k = 'fall', d = 6) {
      if (scene !== 'level14') return log('Level 14 にいるときだけ使えます');
      const w = level14, C = L14.C0; let b = null, bd = 1e9; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (l14Kind(w, C + i, C + j) === k && Math.hypot(i, j) < bd) { bd = Math.hypot(i, j); b = [C + i, C + j]; }
      if (!b) return log('見つかりません'); cam.x = (b[0] + .5) * L14.S; cam.y = (b[1] + .5) * L14.S; l14Stream(w); const c = w.chunks.get(b.join()), t = k === 'arrow' ? c.arrows[0] : k === 'fall' ? c.pools[0] : k === 'mall' ? c.pools[0] : { x: c.fx, y: c.fy };
      let a = k === 'arrow' ? t.arrow.a : k === 'mall' || k === 'fall' ? Math.atan2(t.y - c.fy, t.x - c.fx) : k === 'howl' ? L14.MOON + Math.PI : k === 'note' ? c.trees[0].note.a : 0, n = 0; for (; n < 40; n++) { const q = a + (n >> 1) * (n & 1 ? .16 : -.16); if (!blockedAt(t.x + Math.cos(q) * d, t.y + Math.sin(q) * d)) { a = q; break; } }
      placePlayer({ x: t.x + Math.cos(a) * d, y: t.y + Math.sin(a) * d, a: a + Math.PI }); l14.px = cam.x; l14.py = cam.y; log(k);
    },
    l14m(v = .3) { if (scene === 'level14') l14.mind = v; },
    level13(f = 1) { quickStart(); animFn = null; setPrompt(''); forcedSeed = (1 + (Math.random() * 2e6 | 0)) * 1000 + f; enterLevel13('dev'); log('Level 13 へ（' + f + ' 階）'); },
    l13to(k = 'door') {
      if (scene !== 'level13') return log('Level 13 にいるときだけ使えます');
      const w = level13, L = L13, near = f => Math.hypot(L.OX + f.x - cam.x, L.OY + f.y - cam.y), fs = w.feats.filter(f => f && f.q && f.k === (k === 'open' || k === 'home' ? 'door' : k) && !(f.k === 'door' && (f.q.locked || (k === 'home' && !f.q.on)))).sort((a, b) => near(a) - near(b)), f = fs[0]; if (!f) return log('見つかりません');
      if (k === 'open' || k === 'home') w.map[f.i] = f.o = 1; const d = k === 'home' ? f.s * .5 : -f.s * .5; placePlayer({ x: L.OX + f.x + d, y: L.OY + f.y, a: f.s > 0 ? 0 : Math.PI }); l13.px = cam.x; l13.py = cam.y; log('移動した');
    },
    l13t(t = 170) { l13C.t = t; log(t + ' 秒'); },
    level72() { quickStart(); animFn = null; setPrompt(''); enterLevel72('dev'); log('Level 72 へ'); },
    levelm10000() { quickStart(); animFn = null; setPrompt(''); enterLevelm10000('dev'); log('Level -10000η へ'); },
    leveltag() { quickStart(); animFn = null; setPrompt(''); enterLeveltag('dev'); log('The T4g G 4M3η へ'); },
    level17n() { quickStart(); animFn = null; setPrompt(''); enterLevel17n('dev'); log('Level 17η へ'); },
    level178n() { quickStart(); animFn = null; setPrompt(''); enterLevel178n('dev'); log('Level 178η へ'); },
    levelfinal() { quickStart(); animFn = null; setPrompt(''); enterLevelfinal('dev'); log('Level 9223372036854775807 へ'); },
    level399() { quickStart(); animFn = null; setPrompt(''); enterLevel399('dev'); log('Level 399 へ'); },
    level162n() { quickStart(); animFn = null; setPrompt(''); enterLevel162n('dev'); log('Level 162η へ'); },
    levelm753n() { quickStart(); animFn = null; setPrompt(''); enterLevelm753n('dev'); log('Level -753η へ'); },
    level6n() { quickStart(); animFn = null; setPrompt(''); enterLevel6n('dev'); log('Level 6η へ'); },
    level966n() { quickStart(); animFn = null; setPrompt(''); enterLevel966n('dev'); log('Level 966η へ'); },
    level519n() { quickStart(); animFn = null; setPrompt(''); enterLevel519n('dev'); log('Level 519η へ'); },
    level9n() { quickStart(); animFn = null; setPrompt(''); enterLevel9n('dev'); log('Level 9η へ'); },
    level13n() { quickStart(); animFn = null; setPrompt(''); enterLevel13n('dev'); log('Level 13η へ'); },
    level200n() { quickStart(); animFn = null; setPrompt(''); enterLevel200n('dev'); log('Level 200η へ'); },
    level23n() { quickStart(); animFn = null; setPrompt(''); enterLevel23n('dev'); log('Level 23η へ'); },
    level69n() { quickStart(); animFn = null; setPrompt(''); enterLevel69n('dev'); log('Level 69η へ'); },
    level569n() { quickStart(); animFn = null; setPrompt(''); enterLevel569n('dev'); log('Level 569η へ'); },
    level66n() { quickStart(); animFn = null; setPrompt(''); enterLevel66n('dev'); log('Level 66η へ'); },
    level3n() { quickStart(); animFn = null; setPrompt(''); enterLevel3n('dev'); log('Level 3η へ'); },
    level723n() { quickStart(); animFn = null; setPrompt(''); enterLevel723n('dev'); log('Level 723η へ'); },
    level16n() { quickStart(); animFn = null; setPrompt(''); enterLevel16n('dev'); log('Level 16η へ'); },
    level231n() { quickStart(); animFn = null; setPrompt(''); enterLevel231n('dev'); log('Level 23.1η へ'); },
    level4049n() { quickStart(); animFn = null; setPrompt(''); enterLevel4049n('dev'); log('Level 4049η へ'); },
    level1216n() { quickStart(); animFn = null; setPrompt(''); enterLevel1216n('dev'); log('Level 1216η へ'); },
    levelm3n() { quickStart(); animFn = null; setPrompt(''); enterLevelm3n('dev'); log('Level -3η へ'); },
    level4201n() { quickStart(); animFn = null; setPrompt(''); enterLevel4201n('dev'); log('Level 420.1η へ'); },
    level335n() { quickStart(); animFn = null; setPrompt(''); enterLevel335n('dev'); log('Level 335η へ'); },
    level93n() { quickStart(); animFn = null; setPrompt(''); enterLevel93n('dev'); log('Level 93η へ'); },
    level330() { quickStart(); animFn = null; setPrompt(''); enterLevel330('dev'); log('Level 330 へ'); },
    level56n() { quickStart(); animFn = null; setPrompt(''); enterLevel56n('dev'); log('Level 56η へ'); },
    level77n() { quickStart(); animFn = null; setPrompt(''); enterLevel77n('dev'); log('Level 77η へ'); },
    level118() { quickStart(); animFn = null; setPrompt(''); enterLevel118('dev'); log('Level 118 へ'); },
    level30n() { quickStart(); animFn = null; setPrompt(''); enterLevel30n('dev'); log('Level 30η へ'); },
    level61x() { quickStart(); animFn = null; setPrompt(''); enterLevel61x('dev'); log('Level 61η へ'); },
    level42n() { quickStart(); animFn = null; setPrompt(''); enterLevel42n('dev'); log('Level 42η へ'); },
    level353n() { quickStart(); animFn = null; setPrompt(''); enterLevel353n('dev'); log('Level 353η へ'); },
    level4848() { quickStart(); animFn = null; setPrompt(''); enterLevel4848('dev'); log('Level 4848 へ'); },
    level15n() { quickStart(); animFn = null; setPrompt(''); enterLevel15n('dev'); log('Level 15η へ'); },
    level1781n() { quickStart(); animFn = null; setPrompt(''); enterLevel1781n('dev'); log('Level 178.1η へ'); },
    level1n() { quickStart(); animFn = null; setPrompt(''); enterLevel1n('dev'); log('Level 1η へ'); },
    levelm2n() { quickStart(); animFn = null; setPrompt(''); enterLevelm2n('dev'); log('Level -2η へ'); },
    level100n() { quickStart(); animFn = null; setPrompt(''); enterLevel100n('dev'); log('Level 100η へ'); },
    level339n() { quickStart(); animFn = null; setPrompt(''); enterLevel339n('dev'); log('Level 339η へ'); },
    level771n() { quickStart(); animFn = null; setPrompt(''); enterLevel771n('dev'); log('Level 77.1η へ'); },
    level2n() { quickStart(); animFn = null; setPrompt(''); enterLevel2n('dev'); log('Level 2η へ'); },
    level41n() { quickStart(); animFn = null; setPrompt(''); enterLevel41n('dev'); log('Level 41η へ'); },
    level48n() { quickStart(); animFn = null; setPrompt(''); enterLevel48n('dev'); log('Level 48η へ'); },
    level35n() { quickStart(); animFn = null; setPrompt(''); enterLevel35n('dev'); log('Level 35η へ'); },
    level1x5n() { quickStart(); animFn = null; setPrompt(''); enterLevel1x5n('dev'); log('Level 1.5η へ'); },
    level1x1n() { quickStart(); animFn = null; setPrompt(''); enterLevel1x1n('dev'); log('Level 1.1η へ'); },
    level20x2n() { quickStart(); animFn = null; setPrompt(''); enterLevel20x2n('dev'); log('Level 20.2η へ'); },
    levelm25n() { quickStart(); animFn = null; setPrompt(''); enterLevelm25n('dev'); log('Level -25η へ'); },
    level7701n() { quickStart(); animFn = null; setPrompt(''); enterLevel7701n('dev'); log('Level 77.01η へ'); },
    level421x1n() { quickStart(); animFn = null; setPrompt(''); enterLevel421x1n('dev'); log('Level 42.1η へ'); },
    level666n() { quickStart(); animFn = null; setPrompt(''); enterLevel666n('dev'); log('Level 666η へ'); },
    level36n() { quickStart(); animFn = null; setPrompt(''); enterLevel36n('dev'); log('Level 36η へ'); },
    levelm999n() { quickStart(); animFn = null; setPrompt(''); enterLevelm999n('dev'); log('Level -999η へ'); },
    level196n() { quickStart(); animFn = null; setPrompt(''); enterLevel196n('dev'); log('Level 196η へ'); },
    level77x2n() { quickStart(); animFn = null; setPrompt(''); enterLevel77x2n('dev'); log('Level 77.2η へ'); },
    levelm178n() { quickStart(); animFn = null; setPrompt(''); enterLevelm178n('dev'); log('Level -178η へ'); },
    level11n() { quickStart(); animFn = null; setPrompt(''); enterLevel11n('dev'); log('Level 11η へ'); },
    level18n() { quickStart(); animFn = null; setPrompt(''); enterLevel18n('dev'); log('Level 18η へ'); },
    level24n() { quickStart(); animFn = null; setPrompt(''); enterLevel24n('dev'); log('Level 24η へ'); },
    level111n() { quickStart(); animFn = null; setPrompt(''); enterLevel111n('dev'); log('Level 111η へ'); },
    level57n() { quickStart(); animFn = null; setPrompt(''); enterLevel57n('dev'); log('Level 57η へ'); },
    level73n() { quickStart(); animFn = null; setPrompt(''); enterLevel73n('dev'); log('Level 73η へ'); },
    level28n() { quickStart(); animFn = null; setPrompt(''); enterLevel28n('dev'); log('Level 28η へ'); },
    level113n() { quickStart(); animFn = null; setPrompt(''); enterLevel113n('dev'); log('Level 113η へ'); },
    level44n() { quickStart(); animFn = null; setPrompt(''); enterLevel44n('dev'); log('Level 44η へ'); },
    level26n() { quickStart(); animFn = null; setPrompt(''); enterLevel26n('dev'); log('Level 26η へ'); },
    level45n() { quickStart(); animFn = null; setPrompt(''); enterLevel45n('dev'); log('Level 45η へ'); },
    level50n() { quickStart(); animFn = null; setPrompt(''); enterLevel50n('dev'); log('Level 50η へ'); },
    level101n() { quickStart(); animFn = null; setPrompt(''); enterLevel101n('dev'); log('Level 101η へ'); },
    level47n() { quickStart(); animFn = null; setPrompt(''); enterLevel47n('dev'); log('Level 47η へ'); },
    level99n() { quickStart(); animFn = null; setPrompt(''); enterLevel99n('dev'); log('Level 99η へ'); },
    level7n() { quickStart(); animFn = null; setPrompt(''); enterLevel7n('dev'); log('Level 7η へ'); },
    level10n() { quickStart(); animFn = null; setPrompt(''); enterLevel10n('dev'); log('Level 10η へ'); },
    level21n() { quickStart(); animFn = null; setPrompt(''); enterLevel21n('dev'); log('Level 21η へ'); },
    level340n() { quickStart(); animFn = null; setPrompt(''); enterLevel340n('dev'); log('Level 340η へ'); },
    level995n() { quickStart(); animFn = null; setPrompt(''); enterLevel995n('dev'); log('Level 995η へ'); },
    level478n() { quickStart(); animFn = null; setPrompt(''); enterLevel478n('dev'); log('Level 478η へ'); },
    level203n() { quickStart(); animFn = null; setPrompt(''); enterLevel203n('dev'); log('Level 203η へ'); },
    level424n() { quickStart(); animFn = null; setPrompt(''); enterLevel424n('dev'); log('Level 424η へ'); },
    level1x2n() { quickStart(); animFn = null; setPrompt(''); enterLevel1x2n('dev'); log('Level 1.2η へ'); },
    level693n() { quickStart(); animFn = null; setPrompt(''); enterLevel693n('dev'); log('Level 693η へ'); },
    level23x3n() { quickStart(); animFn = null; setPrompt(''); enterLevel23x3n('dev'); log('Level 23.3η へ'); },
    level696n() { quickStart(); animFn = null; setPrompt(''); enterLevel696n('dev'); log('Level 696η へ'); },
    level49n() { quickStart(); animFn = null; setPrompt(''); enterLevel49n('dev'); log('Level 49η へ'); },
    level676n() { quickStart(); animFn = null; setPrompt(''); enterLevel676n('dev'); log('Level 676η へ'); },
    level258n() { quickStart(); animFn = null; setPrompt(''); enterLevel258n('dev'); log('Level 258η へ'); },
    level665n() { quickStart(); animFn = null; setPrompt(''); enterLevel665n('dev'); log('Level 665η へ'); },
    level2x07n() { quickStart(); animFn = null; setPrompt(''); enterLevel2x07n('dev'); log('Level 2.07η へ'); },
    level31n() { quickStart(); animFn = null; setPrompt(''); enterLevel31n('dev'); log('Level 31η へ'); },
    level338n() { quickStart(); animFn = null; setPrompt(''); enterLevel338n('dev'); log('Level 338η へ'); },
    level500n() { quickStart(); animFn = null; setPrompt(''); enterLevel500n('dev'); log('Level 500η へ'); },
    level888n() { quickStart(); animFn = null; setPrompt(''); enterLevel888n('dev'); log('Level 888η へ'); },
    levelelightn() { quickStart(); animFn = null; setPrompt(''); enterLevelelightn('dev'); log('Level Electric Lightη へ'); },
    level27n() { quickStart(); animFn = null; setPrompt(''); enterLevel27n('dev'); log('Level 27η へ'); },
    level543n() { quickStart(); animFn = null; setPrompt(''); enterLevel543n('dev'); log('Level 543η へ'); },
    level19n() { quickStart(); animFn = null; setPrompt(''); enterLevel19n('dev'); log('Level 19η へ'); },
    level97n() { quickStart(); animFn = null; setPrompt(''); enterLevel97n('dev'); log('Level 97η へ'); },
    level117n() { quickStart(); animFn = null; setPrompt(''); enterLevel117n('dev'); log('Level 117η へ'); },
    level364n() { quickStart(); animFn = null; setPrompt(''); enterLevel364n('dev'); log('Level 364η へ'); },
    level629n() { quickStart(); animFn = null; setPrompt(''); enterLevel629n('dev'); log('Level 629η へ'); },
    level999n() { quickStart(); animFn = null; setPrompt(''); enterLevel999n('dev'); log('Level 999η へ'); },
    level109n() { quickStart(); animFn = null; setPrompt(''); enterLevel109n('dev'); log('Level 109η へ'); },
    level750n() { quickStart(); animFn = null; setPrompt(''); enterLevel750n('dev'); log('Level 750η へ'); },
    level80n() { quickStart(); animFn = null; setPrompt(''); enterLevel80n('dev'); log('Level 80η へ'); },
    level22cn() { quickStart(); animFn = null; setPrompt(''); enterLevel22cn('dev'); log('Level 22η へ'); },
    level774n() { quickStart(); animFn = null; setPrompt(''); enterLevel774n('dev'); log('Level 774η へ'); },
    level137n() { quickStart(); animFn = null; setPrompt(''); enterLevel137n('dev'); log('Level 137η へ'); },
    levelm111n() { quickStart(); animFn = null; setPrompt(''); enterLevelm111n('dev'); log('Level -111η へ'); },
    level194n() { quickStart(); animFn = null; setPrompt(''); enterLevel194n('dev'); log('Level 194η へ'); },
    level52() { quickStart(); animFn = null; setPrompt(''); enterLevel52('dev'); log('Level 52 へ'); },
    level46n() { quickStart(); animFn = null; setPrompt(''); enterLevel46n('dev'); log('Level 46η へ'); },
    level494n() { quickStart(); animFn = null; setPrompt(''); enterLevel494n('dev'); log('Level 494η へ'); },
    level450() { quickStart(); animFn = null; setPrompt(''); enterLevel450('dev'); log('Level 450 へ'); },
    level140n() { quickStart(); animFn = null; setPrompt(''); enterLevel140n('dev'); log('Level 140η へ'); },
    level252n() { quickStart(); animFn = null; setPrompt(''); enterLevel252n('dev'); log('Level 252η へ'); },
    level294n() { quickStart(); animFn = null; setPrompt(''); enterLevel294n('dev'); log('Level 294η へ'); },
    level1165n() { quickStart(); animFn = null; setPrompt(''); enterLevel1165n('dev'); log('Level 1165η へ'); },
    level560n() { quickStart(); animFn = null; setPrompt(''); enterLevel560n('dev'); log('Level 560η へ'); },
    level810n() { quickStart(); animFn = null; setPrompt(''); enterLevel810n('dev'); log('Level 810η へ'); },
    level375n() { quickStart(); animFn = null; setPrompt(''); enterLevel375n('dev'); log('Level 375η へ'); },
    level142() { quickStart(); animFn = null; setPrompt(''); enterLevel142('dev'); log('Level 142 へ'); },
    levelm14n() { quickStart(); animFn = null; setPrompt(''); enterLevelm14n('dev'); log('Level -14η へ'); },
    level670n() { quickStart(); animFn = null; setPrompt(''); enterLevel670n('dev'); log('Level 670η へ'); },
    level75n() { quickStart(); animFn = null; setPrompt(''); enterLevel75n('dev'); log('Level 75η へ'); },
    level264n() { quickStart(); animFn = null; setPrompt(''); enterLevel264n('dev'); log('Level 264η へ'); },
    levelm1a() { quickStart(); animFn = null; setPrompt(''); enterLevelm1a('dev'); log('Level -1 へ'); },
    level90n() { quickStart(); animFn = null; setPrompt(''); enterLevel90n('dev'); log('Level 90η へ'); },
    level226n() { quickStart(); animFn = null; setPrompt(''); enterLevel226n('dev'); log('Level 226η へ'); },
    level128n() { quickStart(); animFn = null; setPrompt(''); enterLevel128n('dev'); log('Level 128η へ'); },
    level600n() { quickStart(); animFn = null; setPrompt(''); enterLevel600n('dev'); log('Level 600η へ'); },
    level232n() { quickStart(); animFn = null; setPrompt(''); enterLevel232n('dev'); log('Level 232η へ'); },
    level399n() { quickStart(); animFn = null; setPrompt(''); enterLevel399n('dev'); log('Level 399η へ'); },
    level204n() { quickStart(); animFn = null; setPrompt(''); enterLevel204n('dev'); log('Level 204η へ'); },
    level612n() { quickStart(); animFn = null; setPrompt(''); enterLevel612n('dev'); log('Level 612η へ'); },
    level68n() { quickStart(); animFn = null; setPrompt(''); enterLevel68n('dev'); log('Level 68η へ'); },
    level001n() { quickStart(); animFn = null; setPrompt(''); enterLevel001n('dev'); log('Level 0.01η へ'); },
    level00n() { quickStart(); animFn = null; setPrompt(''); enterLevel00n('dev'); log('Level 0.0η へ'); },
    level012n() { quickStart(); animFn = null; setPrompt(''); enterLevel012n('dev'); log('Level 0.12η へ'); },
    level04n() { quickStart(); animFn = null; setPrompt(''); enterLevel04n('dev'); log('Level 0.4η へ'); },
    level043n() { quickStart(); animFn = null; setPrompt(''); enterLevel043n('dev'); log('Level 0.43η へ'); },
    level066n() { quickStart(); animFn = null; setPrompt(''); enterLevel066n('dev'); log('Level 0.66η へ'); },
    level07n() { quickStart(); animFn = null; setPrompt(''); enterLevel07n('dev'); log('Level 0.7η へ'); },
    level089n() { quickStart(); animFn = null; setPrompt(''); enterLevel089n('dev'); log('Level 0.89η へ'); },
    level091n() { quickStart(); animFn = null; setPrompt(''); enterLevel091n('dev'); log('Level 0.91η へ'); },
    levelm0n() { quickStart(); animFn = null; setPrompt(''); enterLevelm0n('dev'); log('Level -0η へ'); },
    levelm01n() { quickStart(); animFn = null; setPrompt(''); enterLevelm01n('dev'); log('Level -0.1η へ'); },
    level011() { quickStart(); animFn = null; setPrompt(''); enterLevel011('dev'); log('Level 0.11 へ'); },
    level041() { quickStart(); animFn = null; setPrompt(''); enterLevel041('dev'); log('Level 0.41 へ'); },
    level08() { quickStart(); animFn = null; setPrompt(''); enterLevel08('dev'); log('Level 0.8 へ'); },
    level098() { quickStart(); animFn = null; setPrompt(''); enterLevel098('dev'); log('Level 0.98 へ'); },
    level01w() { quickStart(); animFn = null; setPrompt(''); enterLevel01w('dev'); log('Level 0.1 Zenith Station へ'); },
    level02w() { quickStart(); animFn = null; setPrompt(''); enterLevel02w('dev'); log('Level 0.2 Remodeled Mess へ'); },
    level05w() { quickStart(); animFn = null; setPrompt(''); enterLevel05w('dev'); log('Level 0.5 へ'); },
    level27() { quickStart(); animFn = null; setPrompt(''); enterLevel27('dev'); log('Level 27 へ'); },
    level00f() { quickStart(); animFn = null; setPrompt(''); enterLevel00f('dev'); log('Level 0.0 へ'); },
    level0m1f() { quickStart(); animFn = null; setPrompt(''); enterLevel0m1f('dev'); log('Level 0.-1 へ'); },
    level0002f() { quickStart(); animFn = null; setPrompt(''); enterLevel0002f('dev'); log('Level 0.002 へ'); },
    level46() { quickStart(); animFn = null; setPrompt(''); enterLevel46('dev'); log('Level 46 へ'); },
    level160n() { quickStart(); animFn = null; setPrompt(''); enterLevel160n('dev'); log('Level 160η へ'); },
    level860n() { quickStart(); animFn = null; setPrompt(''); enterLevel860n('dev'); log('Level 860η へ'); },
    level825n() { quickStart(); animFn = null; setPrompt(''); enterLevel825n('dev'); log('Level 825η へ'); },
    level320n() { quickStart(); animFn = null; setPrompt(''); enterLevel320n('dev'); log('Level 320η へ'); },
    level25n() { quickStart(); animFn = null; setPrompt(''); enterLevel25n('dev'); log('Level 25η へ'); },
    level001() { quickStart(); animFn = null; setPrompt(''); enterLevel001('dev'); log('Level 0.01 へ'); },
    level066() { quickStart(); animFn = null; setPrompt(''); enterLevel066('dev'); log('Level 0.66 へ'); },
    level07() { quickStart(); animFn = null; setPrompt(''); enterLevel07('dev'); log('Level 0.7 へ'); },
    level149n() { quickStart(); animFn = null; setPrompt(''); enterLevel149n('dev'); log('Level 149η へ'); },
    level221n() { quickStart(); animFn = null; setPrompt(''); enterLevel221n('dev'); log('Level 221η へ'); },
    level429n() { quickStart(); animFn = null; setPrompt(''); enterLevel429n('dev'); log('Level 429η へ'); },
    level135p1n() { quickStart(); animFn = null; setPrompt(''); enterLevel135p1n('dev'); log('Level 135.1η へ'); },
    level33n() { quickStart(); animFn = null; setPrompt(''); enterLevel33n('dev'); log('Level 33η へ'); },
    level40n() { quickStart(); animFn = null; setPrompt(''); enterLevel40n('dev'); log('Level 40η へ'); },
    level55n() { quickStart(); animFn = null; setPrompt(''); enterLevel55n('dev'); log('Level 55η へ'); },
    level158n() { quickStart(); animFn = null; setPrompt(''); enterLevel158n('dev'); log('Level 158η へ'); },
    level167n() { quickStart(); animFn = null; setPrompt(''); enterLevel167n('dev'); log('Level 167η へ'); },
    level195n() { quickStart(); animFn = null; setPrompt(''); enterLevel195n('dev'); log('Level 195η へ'); },
    level295n() { quickStart(); animFn = null; setPrompt(''); enterLevel295n('dev'); log('Level 295η へ'); },
    level386n() { quickStart(); animFn = null; setPrompt(''); enterLevel386n('dev'); log('Level 386η へ'); },
    level522n() { quickStart(); animFn = null; setPrompt(''); enterLevel522n('dev'); log('Level 522η へ'); },
    level545n() { quickStart(); animFn = null; setPrompt(''); enterLevel545n('dev'); log('Level 545η へ'); },
    level555n() { quickStart(); animFn = null; setPrompt(''); enterLevel555n('dev'); log('Level 555η へ'); },
    level568n() { quickStart(); animFn = null; setPrompt(''); enterLevel568n('dev'); log('Level 568η へ'); },
    level570n() { quickStart(); animFn = null; setPrompt(''); enterLevel570n('dev'); log('Level 570η へ'); },
    level616n() { quickStart(); animFn = null; setPrompt(''); enterLevel616n('dev'); log('Level 616η へ'); },
    level685n() { quickStart(); animFn = null; setPrompt(''); enterLevel685n('dev'); log('Level 685η へ'); },
    level695n() { quickStart(); animFn = null; setPrompt(''); enterLevel695n('dev'); log('Level 695η へ'); },
    level775n() { quickStart(); animFn = null; setPrompt(''); enterLevel775n('dev'); log('Level 775η へ'); },
    level906n() { quickStart(); animFn = null; setPrompt(''); enterLevel906n('dev'); log('Level 906η へ'); },
    level980n() { quickStart(); animFn = null; setPrompt(''); enterLevel980n('dev'); log('Level 980η へ'); },
    levelpancake() { quickStart(); animFn = null; setPrompt(''); enterLevelpancake('dev'); log('Level 🥞η へ'); },
    levelfog() { quickStart(); animFn = null; setPrompt(''); enterLevelfog('dev'); log('Level Fogη へ'); },
    levelerooms() { quickStart(); animFn = null; setPrompt(''); enterLevelerooms('dev'); log('The ηrooms へ'); },
    level1250n() { quickStart(); animFn = null; setPrompt(''); enterLevel1250n('dev'); log('Level 1250η へ'); },
    level4635n() { quickStart(); animFn = null; setPrompt(''); enterLevel4635n('dev'); log('Level 4635η へ'); },
    level966p11n() { quickStart(); animFn = null; setPrompt(''); enterLevel966p11n('dev'); log('Level 966.11η へ'); },
    levelm100n() { quickStart(); animFn = null; setPrompt(''); enterLevelm100n('dev'); log('Level -100η へ'); },
    levelm27n() { quickStart(); animFn = null; setPrompt(''); enterLevelm27n('dev'); log('Level -27η へ'); },
    level111() { quickStart(); animFn = null; setPrompt(''); enterLevel111('dev'); log('Level 11.111η へ'); },
    level382(how = 'dev') { quickStart(); animFn = null; setPrompt(''); enterLevel382(how); log('Level -382η へ'); },
    level18(z) {
      quickStart(); animFn = null; setPrompt(''); enterLevel18('dev'); const w = level18, o = w.by[z]; if (z === 'amber') { l18.t = L18.AMBER; l18.amber = .95; } if (o) { const p = l18Spot(o); cam.x = p.x; cam.y = p.y; cam.a = p.a; w.feet = l18.z = o.z; cam.h = o.z + w.eye; l18.o = o; } log('Level 18 へ');
    },
    level17(z) {
      quickStart(); animFn = null; setPrompt(''); enterLevel17('dev'); const w = level17, r = w.rooms[0]; if (z === 'cabin') l17Open(r); const p = z === 'cabin' ? r.wake : w.spots[z]; if (p) { placePlayer(p); l17.px = cam.x; l17.py = cam.y; l17Zone(true); } log('Level 17 へ');
    },
    level245(z) {
      quickStart(); animFn = null; setPrompt(''); enterLevel245('dev'); const w = level245, put = (x, y, a) => { const M = L420.M; cam.x = l420B(x - M) + M; cam.y = l420B(y - M) + M; cam.a = cam.ta = a; l245.px = cam.x; l245.py = cam.y; l420Near(w); };
      if (z === 'flat' || z === 'shop') { const b = w.zones[z][0], [x, y] = b.w(b.open.X, -b.D / 2 - 1.1); put(x, y, Math.atan2(b.c, -b.s)); }
      if (z === 'pit') put(w.zones.hole.x - 4.6, w.zones.hole.y + 1, -.2); if (z === 'village') put(w.zones.village.x - 6, w.zones.village.y, 0); if (z === 'lone') put(w.zones.lone.x - 7, w.zones.lone.y - 4, .5); if (z === 'bench') put(w.sleeper.x - .6, w.sleeper.y + 1.7, -1.2);
      log('Level 245 へ');
    },
    snow245() { if (scene !== 'level245') return log('Level 245 にいるときだけ使えます'); l245.snowT = 0; },
    sleep245() { if (scene !== 'level245') return log('Level 245 にいるときだけ使えます'); l245.somn = 0; l245.sick = 0; },
    level254(z) {
      quickStart(); animFn = null; setPrompt(''); enterLevel254('dev'); const w = level254, put = (x, y, dx, dy) => { cam.x = x; cam.y = y; cam.a = cam.ta = Math.atan2(dy, dx); l254.px = x; l254.py = y; l254.z = l254Z(w, x, y); cam.h = l254.z + w.eye; };
      if (z === 'sky') { const d = w.doors.find(d => d.t === F254.sky), [a, b] = D254[d.d]; put(d.x + w.M - a * .7, d.y + w.M - b * .7, a, b); for (let k = 1.2; k < 5 && !blockedAt(d.x + w.M - a * k, d.y + w.M - b * k); k += .2) put(d.x + w.M - a * k, d.y + w.M - b * k, a, b); }
      if (z === 'room') { const r = w.rooms[0]; put(r.dx + w.M, (r.s > 0 ? r.y0 + .3 : r.y1 - .3) + w.M, 0, r.s); }
      if (z === 'window' || z === 'stair') for (let i = 0; i < w.map.length; i++) { const X = i % w.MW, Y = i / w.MW | 0; if (w.map[i] || X < w.M || Y < w.M || X >= w.M + w.N || Y >= w.M + w.N) continue; if (z === 'stair') { if (w.AX[i] > 2) { const v = w.AX[i] === 3, k = w.DZ[i] > 0 ? 1 : -1; put(X + .5, Y + .5, v ? k : 0, v ? 0 : k); break; } continue; } const d = [0, 1, 2, 3].find(d => w.feat[i * 4 + d] === F254.window); if (d !== undefined) { put(X + .5 - D254[d][0] * .2, Y + .5 - D254[d][1] * .2, ...D254[d]); break; } }
      log('Level 254η へ');
    },
    hal254(k = 'hotel') { if (scene !== 'level254') return log('Level 254η にいるときだけ使えます'); l254Hal(k); },
    level256(how = 'dev') { quickStart(); animFn = null; setPrompt(''); enterLevel256(how); log('Level 256η へ'); },
    night256() { if (scene !== 'level256') return log('Level 256η にいるときだけ使えます'); if (l256.ph === 'day') l256.pt = 1e9; log('鐘が鳴りはじめる'); },
    level20n(how = 'dev') { quickStart(); animFn = null; setPrompt(''); enterLevel20n(how); log('Level 20η へ'); },
    level901n(ph = 1) { quickStart(); animFn = null; setPrompt(''); enterLevel901n('dev', ph); log('Level 901η へ'); },
    level3008n(how) { quickStart(); animFn = null; setPrompt(''); enterLevel3008n(how === 'night' ? 'night' : 'dev'); log('Level 3008η へ'); },
    level4n() { quickStart(); animFn = null; setPrompt(''); enterLevel4n('dev'); log('Level 4η へ'); },
    level5n(z) { quickStart(); animFn = null; setPrompt(''); enterLevel5n(z === 'night' ? 'devnight' : 'dev'); log('Level 5η へ'); },
    level14n(z) { quickStart(); animFn = null; setPrompt(''); enterLevel14n(z === 'night' ? 'devnight' : 'dev'); log('Level 14η へ'); },
    level394(how) { quickStart(); animFn = null; setPrompt(''); enterLevel394(how || 'dev'); log('Level 394η へ'); },
    level3999(k) { quickStart(); animFn = null; setPrompt(''); enterLevel3999('dev'); const w = level3999, b = k && w.blocks.find(b => b.kind === k && b.i); if (b) { placePlayer({ x: b.x + GC.M + 5.5, y: b.y + GC.M + (k === 'pool' ? 1.5 : k === 'split' ? 2.6 : 1.4), a: 1.2 }); gcNear(w); gcBuild(w, 80); } log('Level 3999 へ'); },
    level107n(k) { quickStart(); animFn = null; setPrompt(''); if (k === 'tel') { enterLevel3008n('dev'); const s = level3008n.sprites.find(s => s.id === 'l3tel'); if (s) { cam.x = s.x + .75; cam.y = s.y; cam.a = Math.PI; } } else enterLevel107n('dev'); log('Level 107η へ'); },
    level421(k) { quickStart(); animFn = null; setPrompt(''); enterLevel421('dev'); if (k === 'hand') l421.th = P421_TH[4] - 3; if (k === 'mass') { const m = level421.first, a = Math.atan2(m.y - cam.y, m.x - cam.x); placePlayer({ x: m.x - Math.cos(a) * 1.5, y: m.y - Math.sin(a) * 1.5, a }); p421Near(level421, cam.x, cam.y); } log('Level 421 へ'); },
    gray(k) { quickStart(); animFn = null; setPrompt(''); enterGray('dev:' + (k || 'zero')); log('TH3 SH4DY GR3Y（' + (GR_TITLE[k || 'zero'] || k) + '）へ'); },
    level71(k) {
      quickStart(); animFn = null; setPrompt(''); if (k === 'l4') { enterLevel4('dev'); const s = level4.sprites.find(s => s.use === 'base71'); if (s) placePlayer({ x: s.x + s.o.n[0] * .9, y: s.y + s.o.n[1] * .9, a: Math.atan2(-s.o.n[1], -s.o.n[0]) }); return log('Level 4 の、板でふさがれた扉へ'); }
      enterLevel71('dev'); const w = level71, L = l71, go = (x, y, a) => { placePlayer({ x, y, a }); L.h = w.eye; L.px = x; L.py = y; v71Height(L, w, 1); }; if (k) { go(w.entry.c, V71.WY + 1.2, 1.57); L.t = 30; }
      if (k === 'skin') go(L.skin.x, L.skin.y + 5, -1.57); if (k === 'dog') go(L.dog.x, L.dog.y + 5, -1.57); if (k === 'exit') go(w.exit.c, V71.WY + 1.6, -1.57); if (k === 'boom') L.boom = 2;
      if (k === 'camp') { const g = w.sprites.find(s => s.use === 'v71camp' && s.x > V71.M && s.x < V71.M + V71.P); go(g.x, g.y + 1.6, -1.57); } v71Build(w, 99); log('Level 71 へ');
    },
    levelfun(k) {
      quickStart(); animFn = null; setPrompt(''); const go = (x, y, tx, ty) => { placePlayer({ x, y, a: Math.atan2(ty - y, tx - x) }); };
      if (k === 'l1') { enterLevel1('hub'); const f = level1.funF; if (f) go(f.x - 1.2, f.y, f.x, f.y); return log('Level 1 の、明かりのもれる床へ'); }
      if (k === 'l7') { enterLevel7('dev'); const f = level7.duckF; if (f) go(f.x - .9, f.y, f.x, f.y); return log('Level 7 のアヒルへ'); }
      enterLevelfun('dev'); const w = levelfun, near = (x, y, r) => { for (let q = 0; q < 200; q++) { const a = Math.random() * 6.28, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; if (pfOpen(w, Math.floor(X), Math.floor(Y)) && !blockedAt(X, Y) && pfClear(X, Y, x, y)) return go(X, Y, x, y); } };
      if (k === 'goer') { const g = lfun.goers[0]; near(g.x, g.y, 3); } if (k === 'table') { const t = w.tables[0]; near(t.x, t.y, 1.4); } if (k === 'thin') { const e = w.thin[0]; near(e.x, e.y, .5); } if (k === 'cake') { const s = w.sprites.find(s => s.bad); near(s.x, s.y, 1.25); }
      lfun.px = cam.x; lfun.py = cam.y; log('Level Fun へ');
    },
    level01(k) { quickStart(); animFn = null; setPrompt(''); enterLevel01(k === 'duct' ? 'l0' : 'dev'); if (k === 'dark') l01.c = Z01C.lit - 2; if (k === 'skin') { const S = l01.skin; for (let i = 0; i < 80; i++) { const a = i * .7, x = S.x + Math.cos(a) * 4, y = S.y + Math.sin(a) * 4; if (!solid(x, y) && z01Clear(S.x, S.y, x, y)) { placePlayer({ x, y, a: a + Math.PI }); break; } } } log('Level 0.1 へ'); },
    level06n(k) { quickStart(); animFn = null; setPrompt(''); enterLevel06n('dev'); if (k === 'em') l06n.emT = 2; if (k === 'slip') l06n.slipT = 2; log('Level 0.6η へ'); },
    level188(at) { quickStart(); animFn = null; setPrompt(''); enterLevel188(at === 'l0' || at === 'hub' ? at : 'dev'); if (at === 'in') { const g = level188.floors[0].gate; placePlayer(g); l188.z = 'i'; } log('Level 188 へ'); },
    downrooms(k) { quickStart(); animFn = null; setPrompt(''); enterDownrooms('dev:' + (k || 0)); log('Level [REDACTED]（The Downrooms）亜階層 ' + (k || 0) + ' へ移動した'); },
    level61n(f) { quickStart(); animFn = null; setPrompt(''); enterLevel61n(BF_F[f] ? 'f' + f : 'dev'); log('Level 6.1η の ' + bfNm(l61n.f) + ' へ'); },
    level43n(k) {
      quickStart(); animFn = null; setPrompt(''); enterLevel43n('dev'); const w = level43n, L = l43n, go = (x, y, a) => { placePlayer({ x: ydB(x) + YD.M, y: ydB(y) + YD.M, a }); L.px = cam.x; L.py = cam.y; L.zone = w.zoneAt(x, y); alBake(w, w.props.map(p => [n43D(p), p]).filter(e => e[0] < 10).sort((a, b) => a[0] - b[0]), 900); }, front = (o, d = .55) => go(o.x + o.n[0] * d, o.y + o.n[1] * d, Math.atan2(-o.n[1], -o.n[0]));
      const near = o => { let b = null, bd = 99; for (const c of w.cells) { const p = { x: (c & 63) + .5, y: (c >> 6) + .5 }, d = Math.hypot(ydW(p.x - o.x), ydW(p.y - o.y)); let ok = d > 1.6 && d < bd; for (let t = .25; ok && t < d - .2; t += .15) if (w.hAt(p.x + ydW(o.x - p.x) * t / d, p.y + ydW(o.y - p.y) * t / d) > .4) ok = false; if (ok) { bd = d; b = p; } } if (b) go(b.x, b.y, Math.atan2(ydW(o.y - b.y), ydW(o.x - b.x))); }, u = i => w.uses.find(e => e.id === i), P = i => w.puds.find(e => e.kd === i);
      if (k === 'gap' || k === 'box') { const e = u(k), n = e.o.n; go(e.x + n[0] * .5, e.y + n[1] * .5, Math.atan2(-n[1], -n[0])); } if (k === 'big') front(w.bigs[0].o); if (k === 'park') go(w.park.x + 1.6, w.park.y + 1.6, 1.57); if (k === 'ac') { const o = w.acs.find(o => o.on); near(o); } if (k === 'graf') front(w.graf.find(g => g.kd === 'pull'), .8); if (k === 'mind') front(w.graf.find(g => g.kd === 'mind'), .8);
      if (k === 'deep' || k === 'acid' || k === 'merc') near(P(k)); if (k === 'man') near(L.men[0]); if (k === 'woman') near(L.wm); if (k === 'crow') near(L.sc[0]); if (k === 'gang') near(L.gang[0]); if (k === 'bird') go(w.squares[0].x + .5, w.squares[0].y + .5, 0); if (k === 'cat') n43CatPut(w, true); if (k === 'plane') { const c = w.cells.find(c => w.zone[c] === 1); go((c & 63) + .5, (c >> 6) + .5, 0); L.planeT = 1; } if (k === 'blood') { const o = w.props.find(p => p.kind === 'n43gd' && p.tx.blood); near(o); }
      log('Level 43η へ');
    },
    level176() { quickStart(); animFn = null; setPrompt(''); enterLevel176('dev'); log('Level 176η へ'); },
    level263() { quickStart(); animFn = null; setPrompt(''); enterLevel263('dev'); log('Level 263η へ'); },
    levelrun() { quickStart(); animFn = null; setPrompt(''); enterLevelrun('dev'); log('Level ! へ'); },
    fantasy(how) { quickStart(); animFn = null; setPrompt(''); enterFantasy(how || 'dev'); log('Level Fantasy へ'); },
    frontrooms(how) { quickStart(); animFn = null; setPrompt(''); enterFrontrooms(how || 'dev'); log('The Frontrooms へ'); },
    level63(at) { quickStart(); animFn = null; setPrompt(''); enterLevel63('dev'); if (at && level63.spots[at]) pg63Put(pg63, level63, level63.spots[at]); log('Level 63η へ'); },
    level333() { quickStart(); animFn = null; setPrompt(''); enterLevel333('dev'); log('Level 333η へ'); },
    levelm15(how = 'dev') { quickStart(); animFn = null; setPrompt(''); enterLevelm15(how); log('Level -1.5η へ'); },
    levelm1(at) { quickStart(); animFn = null; setPrompt(''); enterLevelm1(at ? 'at_' + at : 'dev'); log('Level -1η へ'); },
    level64() { quickStart(); animFn = null; setPrompt(''); enterLevel64('dev'); log('Level 64η へ'); },
    levelbox() { quickStart(); animFn = null; setPrompt(''); enterLevelbox('dev'); log('Level 📦η へ'); },
    level521() { quickStart(); animFn = null; setPrompt(''); enterLevel521('dev'); log('Level 521 へ'); },
    level334() { quickStart(); animFn = null; setPrompt(''); enterLevel334('dev'); log('Level 334η へ'); },
    level393(z) { quickStart(); animFn = null; setPrompt(''); enterLevel393(z === 'river' ? 'l3645' : 'dev'); log('Level 393η へ'); },
    level3645(z) { quickStart(); animFn = null; setPrompt(''); enterLevel3645(z === 'night' ? 'devnight' : z === 'dusk' ? 'devdusk' : 'dev'); log('Level 3645η へ'); },
    expcity(z) { quickStart(); animFn = null; setPrompt(''); enterExpcity('dev:' + (z || 'deck')); log('拡張都市 η へ'); },
    level958(z) { quickStart(); animFn = null; setPrompt(''); const i = S9.forms.indexOf(z); if (i >= 0) { let s = Math.random() * 1e9 | 0; while (s9Form(s) !== i) s++; forcedSeed = s; } enterLevel958('dev'); log('Level 958 へ'); },
    level420(z) { quickStart(); animFn = null; setPrompt(''); enterLevel420(z === 'town' ? 'town' : 'dev'); log('Level 420η へ'); },
    // OBJ のモデルを、目の前の床に置く。files を渡すと、選んだファイルから読む
    async obj(src, opt = {}, files) {
      const w = world, g = cam.h - (w.eye || .5), z = Math.abs(g) < .12 ? 0 : g;
      const o = objPut(w, src, { x: cam.x, y: cam.y, z, ground: z, a: 90 - cam.a * 180 / Math.PI, files, ...opt, solid: false }); await o.ready;
      if (o.err) { log('読み込めません：' + o.err.message); return o; }
      const d = Math.min(8, o.r + .7); if (opt.x === undefined) Object.assign(o, { x: cam.x + Math.cos(cam.a) * d, y: cam.y + Math.sin(cam.a) * d }); objSet(o, { solid: opt.solid !== false });
      log(`${src.name || src}：${o.m.nt} 面、幅 ${(o.r * 2).toFixed(2)} × 高さ ${(o.z1 - o.z0).toFixed(2)} マス`, ...o.m.warn); return o;
    },
    poster14() { ensureLevel0(); state = 'game'; n14PostW = null; n14Poster.force = true; n14Poster(); n14Poster.force = false; const p = world.n14Post; if (!p) return log('ここには貼れなかった'); cam.x = p.x; cam.y = p.y; cam.a = cam.ta = p.a; log('ポスターの前へ'); },
    level8n() { quickStart(); animFn = null; setPrompt(''); enterLevel8n('dev'); log('Level 8η へ'); },
    level206(how = 'dev') { quickStart(); animFn = null; setPrompt(''); enterLevel206(how); log('Level -206 へ'); },
    level336(how = 'park') { quickStart(); animFn = null; setPrompt(''); enterLevel336(how); log('Level ZH 336 へ'); },
    level201n(how = 'dev') { quickStart(); animFn = null; setPrompt(''); enterLevel201n(how); log('Level 20.1η へ'); },
    train20(k) { if (scene !== 'level20n') return log('Level 20η にいるときだけ使えます'); if (!L20N_KINDS[k] || !l20Live(k).length) return log('その種別は、行き先が無いので来ません：来るのは ' + Object.keys(L20N_KINDS).filter(q => l20Live(q).length).join(' / ')); if (l20n.ph !== 'none') return log('いまの電車が行ってから呼んでください'); l20n.q = [l20Entry(k, l20n.min + 4)]; l20Fill(); log(L20N_KINDS[k].name + ' を呼んだ'); },
    level22n(how = 'dev') { quickStart(); animFn = null; setPrompt(''); enterLevel22n(how); log('Level ??? η へ'); },
    ride22n(k = 'plain') { if (scene !== 'level22n') return log('Level ??? η にいるときだけ使えます'); if (level22n.ride) l22nLeaveRide(); if (k === 'coaster') { level22n.train.go = false; level22n.train.s = level22n.trk.st; SPRITE_USE.pkcoaster(); } else SPRITE_USE.pkwheel({ wheel: level22n.wheels.find(o => o.kind === k) }); log(k + ' に乗った'); },
    level53() { quickStart(); animFn = null; setPrompt(''); enterLevel53('dev'); log('Level 53η へ'); },
    train(special = false) { if (scene !== 'level53') return log('Level 53η にいるときだけ使えます'); l53.train = null; l53CallTrain(!!special); log('電車を呼んだ'); },
    stairs53() { if (scene !== 'level53') return log('Level 53η にいるときだけ使えます'); l53SetStairs(true); log('地下への階段を出した'); },
    sins(n = 0) { clearSins(); for (let k = 0; k < n; k++) addSin('bag'); log('過ち：' + sins.length); },
    level110() { quickStart(); animFn = null; setPrompt(''); enterLevel110('dev'); log('Level 110η へ'); },
    elev110() { if (scene !== 'level4') dev.level4(); const s = l4Elev110Spot(level4); s.a += Math.PI; const p = level4.elev110.at(-.06, -1.4); placePlayer({ ...s, x: p[0], y: p[1] }); log('エレベーターの前へ'); },
    bag(water = 5, food = 5) { l110s.bagW = water; l110s.bagF = food; l110Save(); log(`鞄：水 ${water}・食べ物 ${food}`); },
    elevreset() { l110Reset(); log('Level 110η を元に戻した'); },
    trip() { if (scene !== 'level6') return log('Level 6 にいるときだけ使えます'); l6ForceFall = true; l6Trip(); l6ForceFall = false; log('転んだ'); },
    fear(k = .8) { if (scene !== 'level6') return log('Level 6 にいるときだけ使えます'); l6.fear = k; log(`不安 ${k}`); },
    lightsOn() { if (scene !== 'level6') return log('Level 6 にいるときだけ使えます'); l6Flash(); log('明かりを点けた'); },
    l5ev(ev) { if (scene !== 'level5') return log('Level 5 にいるときだけ使えます'); l5Event(0, ev); log('現象：' + (ev || 'ランダム')); },
    power() {
      if (!needWorld('level3')) return;
      for (const r of level3.rooms) r.brk.forEach((i, k) => { level3.map[i] = (r.pattern >> k) & 1 ? T_L3BRK1 : T_L3BRK0; });
      log('ブレーカーを印字どおりにした');
    },
    heat(m = 300) { if (!needWorld('level2')) return; l2.walked = m; log(`歩いた距離 ${m}m（上限 ${L2_DEATH}m）`); },
    restructure() { if (!needWorld('level2')) return; restructureLevel2(0); log('組み変えた'); },
    blackout() {
      if (!needWorld('level1')) return;
      blackout.phase = 'none'; blackout.t = 0;
      log('停電を起こします');
    },

    route(n = 0) {
      if (!needWorld('level1')) return;
      const r = world.route;
      if (n >= 1 && !route.doorOpen) { world.map[r.door[1] * world.MW + r.door[0]] = 0; world.nmask = null; route.doorOpen = true; }
      if (n >= 2 && !route.revealed) { route.revealed = true; for (const [x, y] of r.seals) world.map[y * world.MW + x] = 0; world.nmask = null; }
      if (n === 3) route.visitedB = true;
      const spots = [
        { x: r.sx + .5, y: r.door[1] + 1.6, a: -Math.PI / 2 },
        { x: r.sx + .5, y: r.deadEnd[1] + 1.5, a: -Math.PI / 2 },
        { x: r.room.x0 + 2.5, y: r.room.y0 + 1.5, a: Math.PI / 2 },
        { x: r.room.x0 + 2.5 + r.dup.dx, y: r.room.y0 + 1.5 + r.dup.dy, a: Math.PI / 2 },
      ];
      placePlayer(spots[n]); log(['鉄の扉の前', '行き止まりの手前', 'A・B の部屋', '同じ内装の部屋（A で The Hub へ）'][n]);
    },
    hub() { quickStart(); animFn = null; setPrompt(''); enterHub('rewind'); log('The Hub へ'); },
    battery(n = 1) { vlight.battery = Math.max(0, Math.min(1, n)); log(`電池 ${Math.round(vlight.battery * 100)}%`); },

    // ---- 移動・確認 ----
    exits() {
      const list = (world.exits || []).map((e, i) => ({ n: i, type: e.type, x: e.x, y: e.y,
        dist: Math.hypot(e.x + .5 - cam.x, e.y + .5 - cam.y).toFixed(1) }));
      if (world.name === 'level0' && manilaDoor) list.push({ n: '-', type: 'manila', x: manilaDoor.cx, y: manilaDoor.cy,
        dist: Math.hypot(manilaDoor.cx + .5 - cam.x, manilaDoor.cy + .5 - cam.y).toFixed(1) });
      if (world.name === 'manila') list.push({ n: '-', type: 'exit W', x: 0, y: 3 }, { n: '-', type: 'exit E', x: 6, y: 3 });
      console.table(list);
      return list;
    },
    exit(n = 0) {
      const e = (world.exits || [])[n];
      if (!e) { log('その番号の出口はありません。dev.exits() で確認してください'); return; }
      if (e.type === 'pit') {
        // 穴は床なので、2 マス手前に立つ
        for (const [ox, oy] of N4) {
          for (const b of [2.5, 2, 1.5]) {
            const x = e.x + .5 + ox * b, y = e.y + .5 + oy * b;
            if (!solid(x, y) && !solid(e.x + .5 + ox * .6, e.y + .5 + oy * .6)) {
              placePlayer({ x, y, a: Math.atan2(-oy, -ox) }); cam.pitch = -50;
              log(`穴の手前に移動しました (${e.x}, ${e.y})`); return;
            }
          }
        }
      } else if (standInFront(e.x, e.y, 2)) { log(`${e.type} の手前に移動しました (${e.x}, ${e.y})`); return; }
      log('手前に立てる場所が見つかりませんでした');
    },
    tp(x, y) {
      if (solid(x, y)) log('そこは壁の中です（noclip 中ならそのまま入れます）');
      cam.x = x; cam.y = y;
      log(`(${x}, ${y}) に移動しました`);
    },
    where() {
      const info = { world: world.name, scene, state, x: +cam.x.toFixed(2), y: +cam.y.toFixed(2),
        angleDeg: Math.round(((cam.a * 180 / Math.PI) % 360 + 360) % 360), light: +lightLevel.toFixed(2), noclip, speedMul };
      console.table(info);
      return info;
    },
    map() {
      const w = world, ch = { 0: ' ', [T_WALL]: '#', [T_STAIRS]: 'S', [T_MANILA]: 'M', [T_EXIT]: 'E', [T_SHELF]: '=', [T_L2DOOR]: 'D',
        [T_STEELDOOR]: '|', [T_DOOR_A]: 'A', [T_DOOR_B]: 'B', [T_ELEVATOR]: 'L', [T_STAIRWELL]: '^', [T_HUBDOOR]: 'H', [T_BLACKDOOR]: 'K',
        [T_L2STAIRS]: 'v', [T_L3BRK0]: 'b', [T_L3BRK1]: 'B', [T_L3PC]: 'C', [T_L3MON]: 'm', [T_L3SIGN]: '!', [T_L3EXIT0]: 'X', [T_L3EXIT1]: 'O', [T_L3VALVE]: 'v',
        [T_L4DOOR]: 'D', [T_L4WIN]: 'w', [T_L4VEND]: 'V', [T_L4LOCKER]: 'L', [T_L4WC]: 'T', [T_L4WIFI]: '~', [T_L4OUTLET]: 'o', [T_L4BACK]: 'X', [T_L4ELEV]: 'E',
        [T_L5RDOOR]: 'D', [T_L5PAINT]: 'P', [T_L5ELEV]: 'E', [T_L5PHONE]: 'T', [T_L5LOBBY]: 'L', [T_L5SIGN]: 's', [T_L5STAIRS]: 'S', [T_L5GAP]: 'g', [T_L5PILLAR]: 'I', [T_L5BDOOR]: 'b', [T_L5PIPE]: '=', [T_L02DOOR]: 'W', [T_L02BACK]: 'W', [T_L02FAKE]: 'f', [T_L03VENT]: 'v', [T_L03EXIT]: 'X', [T_L6STAIRS]: 'S', [T_L6SEA]: 'D', [T_L61SHELF]: '=', [T_L61BACK]: 'X', [T_L61SEWER]: 'v', [T_L7EXIT]: 'X', [T_L7HOLE]: 'O', [T_FXBLACK]: '@', [T_L111A]: 'A', [T_L111B]: 'B', [T_L111C]: 'C', [T_L111DOOR]: 'D', [T_L111WALL]: 'W' };
      const px = Math.floor(cam.x), py = Math.floor(cam.y);
      const rows = [];
      for (let y = 0; y < w.MH; y++) {
        let s = '';
        for (let x = 0; x < w.MW; x++) {
          const i = y * w.MW + x;
          s += x === px && y === py ? '@' : w.floor[i] === F_HOLE ? 'O' : (ch[w.map[i]] ?? '?');
        }
        rows.push(s);
      }
      console.log(rows.join('\n'));
      log('# 壁  = 棚  S 階段  O 穴  M Manila 入口  E 出入口  D Level 2 の扉  @ 自分');
    },
    noclip() { noclip = !noclip; log(`壁抜け：${noclip ? 'ON' : 'OFF'}`); },
    speed(n = 1) { speedMul = n; log(`速度 ×${n}`); },

    // ---- 演出 ----
    sound(name = 'growl') {
      const s = { growl, scream, machine, drip, shuffle: shuffleSteps, heartbeat: () => heartbeat(.3),
        thump: () => thump(0), fall: fallSound, gulp }[name];
      if (!s) { log('その音はありません'); return; }
      initAudio(); s(); log(`${name} を鳴らしました`);
    },
    tear() { freeze = .15; glitch = .3; if (actx) staticBurst(.15, .08); },
    async fps() {
      let f = 0; const t0 = performance.now();
      await new Promise(r => { const c = () => { f++; performance.now() - t0 < 1000 ? requestAnimationFrame(c) : r(); }; requestAnimationFrame(c); });
      const hh = handheld(0); const t1 = performance.now();
      for (let i = 0; i < 10; i++) render(hh);
      const ms = (performance.now() - t1) / 10;
      log(`${f} fps / 描画 ${ms.toFixed(1)} ms`);
      return { fps: f, renderMs: +ms.toFixed(1) };
    },
  };

  window.dev = window.br = dev;
  log('開発用コマンドが使えます。dev.help() で一覧');
})();
