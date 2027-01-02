// ---------- あとから足した入口 ----------
// ・先に作ってあった階層に、新しい階層への扉や輪を置き足す。置き場所は、区画の中の空いた所を自動で選ぶ
const BK_EXTRA = {
  level2n: [['x195', 'Level 195 η', 'door', [200, 160, 80], '「坑道入口」の扉を開ける', '坑道を下りると、硬い音がした。']],
  level3n: [['x149', 'Level 149 η', 'door', [236, 232, 224], '場違いな白い木の扉を開ける', '気づくと、白い隙間に立っていた。']],
  level9n: [['xfog', 'Level Fog η', 'ring', [220, 224, 232], '霧の濃いほうへ歩く', '何も見えなくなって……道の上にいた。'], ['x616', 'Level 616 η', 'ring', [140, 190, 90], '木の茂みに分け入る', '草を抜けると、夏の道だった。']],
  level10n: [['x100', 'Level -100 η', 'hole', [170, 210, 250], '凍った穴の底へ下りる', '底を抜けると、吹雪の中だった。']],
  level11n: [['x33', 'Level 33 η', 'door', [120, 190, 230], '「夏」の張り紙があるビルに入る', 'むっとする熱気に包まれた。']],
  level18n: [['x221', 'Level 221 η', 'ring', [150, 220, 245], '潮の匂いのする思い出に触れる', '目を開けると、草の島だった。']],
  level28n: [['x980', 'Level 980 η', 'door', [180, 130, 90], '番号の無い客室の扉を開ける', '扉の向こうは、また部屋だった。']],
};
// bkWorld が区画ごとに呼ぶ
function bkExtraPut(c, o) {
  const list = BK_EXTRA[o.name]; if (!list) return;
  const B = c.w.boxes, S = c.w.sprites;
  const free = (x, y) => {
    for (let a = -1; a <= 1; a += .5) for (let b = -.7; b <= 1.2; b += .5) if (o.wall && o.wall(Math.floor(x + a), Math.floor(y + b)) >= 0) return false;
    const X = x + c.ox, Y = y + c.oy;
    return !B.some(k => k.solid && X + .8 > k.x0 && X - .8 < k.x1 && Y + 1.2 > k.y0 && Y - .7 < k.y1) && !S.some(s => Math.hypot(s.x - X, s.y - Y) < 1.6);
  };
  const p = bkProps(c, { plain: o.walls[0] });
  let i = 0;
  for (const [id, to, kind, col] of list) {
    // 区画の決まった順に探すので、どの区画でも同じ場所になる
    for (; i < 900; i++) {
      const x = 2.5 + (i * 11) % 28, y = 2.5 + (i * 7 + (i / 28 | 0)) % 28;
      if (free(x, y)) { bkGate(c, p, x, y, id, [to], kind, col); i++; break; }
    }
  }
}
// それぞれの階層の「触れる物の表」に、足した分を重ねる
for (const [key, list] of Object.entries(BK_EXTRA)) {
  const label = SPRITE_LABEL[key], use = SPRITE_USE[key], find = s => list.find(e => e[0] === s.o);
  SPRITE_LABEL[key] = s => { const e = find(s); return e ? (bkL && !bkL.busy ? '[E] ' + e[4] : '') : label ? label(s) : ''; };
  SPRITE_USE[key] = s => { const e = find(s); if (e) bkGo(e[1], e[5]); else if (use) use(s); };
}
