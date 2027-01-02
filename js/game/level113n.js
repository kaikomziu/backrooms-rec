// ---------- Level 113 η（夕刻の住宅街） ----------
// ・どこまでも続く日本の住宅街。晴れと雷雨を繰り返す。／ 出口：食堂（6.1η）・排水溝（晴れ：8η）・駄菓子屋（56η）・東欧風の家（966η）
let level113n = null;

function enterLevel113n(how) {
  const w = level113n = buildLevel113n(levelSeed()); w.seed = lastSeed;
  bkEnter('level113n', w, 'LEVEL 113η', { msg: how === 'rewind' ? '……テープは、ここから続いている。' : '夕方の住宅街。ひどく蒸し暑い。遠くで、雲がふくらんでいる。' });
  Object.assign(bkL, { storm: false });
}
function updateLevel113n(dt) {
  const s = bkTick('level113n', dt); if (!s) return;
  const { L } = s;
  if (!L.rain) L.rain = bkRain(level113n, level113n.tex.light); const storm = (L.t % 150) > 100; L.rain.off = !storm;
  if (storm !== L.storm) { L.storm = storm; toast(storm ? '空が急に暗くなった。雷雨だ。外に長く居ないほうがいい。' : '雨が上がった。蝉の声が戻ってくる。', 4); }
  lightLevel = storm ? .7 : 1;
  if (storm && Math.random() < dt * 14) noiseHit(.12, 'highpass', 1600, .6, .07, .02);
  if (storm && Math.random() < dt * .12) { noiseHit(1.6, 'lowpass', 160, .6, .35, .3); doGlitch(.12); }
  setPrompt(useLabel());
}
bkUses('level113n', {
  drain: ['排水溝に入る', () => { if (bkL.storm) return toast('水があふれている。今は入れない。', 3); bkGo('Level 8 η', '格子を外して下りると、乾いた地下通路だった。'); }],
  meal: bkDoor('食堂に入る', 'Level 6.1 η', '扉を開けると、料理がずらりと並んでいた。'), candy: bkAny('駄菓子屋に入る', ['Level 56 η'], '奥の暖簾をくぐると、知らない場所だった。'),
  east: bkDoor('東欧風の家に入る', 'Level 966 η', '家の中は、外から見たより広かった。'), park: bkNote('公園のベンチを見る', '風鈴の音がする。風はないのに。'),
});
