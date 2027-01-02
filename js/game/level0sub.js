// ---------- Level 0 の見慣れない扉（亜階層と、Level 0 から行ける階層への入口） ----------
// ・6 種類の扉が壁に 1 枚ずつ現れる。くぐると、その扉の組のどれかへ行く
const L0SUB = [
  { t: 220, col: [128, 92, 58], mark: [240, 232, 210], lb: '「η」と書かれた和風の扉を開ける', x: '和紙の匂いのする扉を、そっと開けた。', to: ['Level 0.01 η', 'Level 0.7 η', 'Level 0.89 η', 'Level 0.91 η', 'Level -0 η', 'Level -0.1 η'] },
  { t: 221, col: [232, 230, 224], mark: [120, 120, 124], lb: '白い両開きの戸を開ける', x: '戸の向こうから、雨の音がした。', to: ['Level 0.4 η', 'Level 0.43 η', 'Level 0.0 η', 'Level 0.12 η', 'Level 0.66 η'] },
  { t: 222, col: [96, 104, 100], mark: [70, 220, 110], lb: '非常口のような扉を開ける', x: '出口……のはずの扉を開けた。', to: ['Level 0.01', 'Level 0.11', 'Level 0.41', 'Level 0.66', 'Level 0.7', 'Level 0.8', 'Level 0.98'] },
  { t: 223, col: [150, 160, 172], mark: [90, 190, 255], lb: '金属のハッチを開ける', x: '気密の抜けるような音がした。', to: ['Level 0.1 Zenith Station', 'Level 0.2 Remodeled Mess', 'Level 0.5', 'Level 27'] },
  { t: 224, col: [206, 176, 60], mark: [200, 40, 40], lb: '落書きのある黄色い扉を開ける', x: '扉の落書きが、少し動いた気がした。', to: ['Level 0.0', 'Level 0.-1', 'Level 0.002'] },
  { t: 225, col: [184, 150, 104], mark: [90, 66, 44], lb: '砂のこぼれる扉を開ける', x: '扉の下から、乾いた砂がこぼれていた。', to: ['Level 46', 'Level 160 η', 'Level 860 η', 'Level 825 η', 'Level 320 η', 'Level 25 η'] },
];
let L0SUBTEX = null;
const l0subTex = () => L0SUBTEX || (L0SUBTEX = L0SUB.map(d => withMip(makeTex((x, y) => {
  if (x < 4 || x > 59 || y < 2) return d.col.map(v => v * .45);
  if (y > 12 && y < 24 && x > 22 && x < 42) return d.mark;
  if (x > 31 && x < 33) return d.col.map(v => v * .6);
  if (y > 32 && y < 36 && x > 47 && x < 53) return [60, 56, 50];
  return d.col;
}))));
function l0subPut(w, seed) {
  const st = w.station;
  L0SUB.forEach((d, k) => { if (d.to.some(n => l20Has(n))) l20PlaceDoor(w, d.t, l0subTex()[k], seed ^ (0x51b + k * 977), 8, 80); });
  w.station = st;
}
for (const d of L0SUB) CELL_USE[d.t] = { label: () => state === 'game' ? '[E] ' + d.lb : '', use: () => {
  if (scene !== 'level0') return; const a = d.to.filter(n => l20Has(n)); if (!a.length) return;
  const n = a[Math.random() * a.length | 0]; state = 'transition'; setPrompt(''); noiseHit(.5, 'bandpass', 700, 1.4, .1, .1); toast(d.x, 3.5); fadeTo(1, 1.5, '#000');
  setTimeout(() => { if (scene !== 'level0') return; window[l20EnterName(l20Key(n))]('l0'); }, 1900);
} };
