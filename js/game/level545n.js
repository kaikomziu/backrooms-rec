// ---------- Level 545 η（雨の夜光街） ----------
// ・夜と雨の地方都市。古いビルと、ライトの点いた車。
let level545n = null;

function enterLevel545n(how) {
  const w = level545n = buildLevel545n(levelSeed()); w.seed = lastSeed;
  bkEnter('level545n', w, 'LEVEL 545 η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '窓の灯りと、雨の匂い。誰の姿もない。' });
  Object.assign(bkL, {  });
}
function updateLevel545n(dt) {
  const s = bkTick('level545n', dt); if (!s) return;
  setPrompt(useLabel());
}
bkUses('level545n', {
  city: bkAny('明るい大通りへ出る', ['The Backrooms Expansion City η'], '雨がやんで、見覚えのない夜景が広がった。'),
  office: bkAny('オフィスビルに入る', ['Level 139 η'], '自動ドアが、背中で閉まった。'),
  car: bkAny('車の中で眠る', ['Level 94.00007 N'], '雨音を聞きながら、目を閉じた。'),
  alley: bkAny('ゴミの散る路地を進む', ['Level 490 η'], '路地は、どこまでも続いて……。'),
  kit: bkNote('車の物資を調べる', 'アーモンドウォーターと救急箱が積んである。'),
});
