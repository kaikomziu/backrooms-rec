// ---------- Level 569η（塩の街） ----------
// ・塩でできた街。曇りの昼と、雨の夜が一瞬で切り替わる。雨の間は建物が溶けて崩れ、昼に戻る
// ・入口：Level 3008η・8η・拡張都市 η ／ 出口：地下通路（2・34η）・塩のドームに長居（570η）
let level569n = null;

function enterLevel569n(how) {
  const w = level569n = buildLevel569n(levelSeed()); w.seed = lastSeed;
  const L = bkEnter('level569n', w, 'LEVEL 569η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '白い街。道も、木も、ビルも、指でなめると塩の味がする。' });
  Object.assign(L, { clock: 0, night: false, dome: 0, rain: bkRain(w, l569Tex().salt) });
}
function updateLevel569n(dt) {
  const s = bkTick('level569n', dt); if (!s) return; const { L, x, y } = s;
  L.clock = (L.clock + dt) % 150;
  const night = L.clock > 110;
  if (night !== L.night) { L.night = night; L.rain.off = !night; lightLevel = night ? .32 : 1; doGlitch(.2); toast(night ? '明かりを消したように夜になり、激しい雨が降りはじめた。' : '急に昼になった。崩れた壁が、元の形に戻っていく。', 5); }
  if (night && (L.drip -= dt) < 0) { L.drip = .3; noiseHit(.35, 'highpass', 2600, 1, .03, .08); if (Math.random() < .03) { noiseHit(1.2, 'lowpass', 160, 1, .18, .02); toast('どこかで、建物が崩れた。', 2.5); } }
  if (Math.hypot(x - 9, y - 16) < 1.9) { bkSay('dome', 'ドームの中は静かだ。壁がひとりでに厚くなっていく。'); L.dome += dt; if (L.dome > 60 && !L.busy) { L.dome = 0; if (l20Has('Level 570 η')) return bkGo('Level 570 η', '白い壁に囲まれたまま、眠くなった。'); } } else L.dome = 0;
  setPrompt(useLabel());
}
bkUses('level569n', {
  dome: bkNote('ドームの壁に触れる', '塩の結晶が、指の形に少し欠けて、すぐ埋まった。'),
  salt: bkNote('塩のかたまりをなめる', '……しょっぱい。喉が渇く。'),
  stairs: bkNote('崩れた階段を見上げる', '上の段は、雨で溶けてしまっている。'),
  high: bkDoor('高い所から飛び降りる', 'Level 90 η', '落ちていく。白い街が、遠ざかる。'),
  under: ['地下通路へ下りる', () => { const to = ['Level 2', 'Level 34 η'].filter(n => l20Has(n)); bkGo(to[Math.random() * to.length | 0], '塩の通路を、長いこと歩いた。壁がだんだん、コンクリートになる。'); }],
});
