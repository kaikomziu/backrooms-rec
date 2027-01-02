// ============================================================
//  Wiki の写真の書き出し（tools/wiki-maps.mjs の /__maps で読み込まれる）
//  await WMPHOTO.all()            … 地図のある全階層
//  await WMPHOTO.all(['level0'])  … 指定した階層だけ撮り直す
//  着いた地点から 8 方向を見比べて、いちばん様子が分かる向きを撮る
// ============================================================
const WMPHOTO = {
  shot(a, w = 640, h = 400) {
    cam.a = a; cam.pitch = 0; glitch = 0; freeze = 0;   // 入場のときの画面の乱れは写さない
    const hh = Object.assign(handheld(0), { jx: 0, jy: 0, roll: 0, yaw: 0 }); render(hh); present(hh);
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(view, 0, 0, w, h); return c;
  },
  // 明るさの平均と、ばらつき（ものが写っているほど大きい）
  score(c) {
    const s = document.createElement('canvas'); s.width = 64; s.height = 40; const g = s.getContext('2d'); g.drawImage(c, 0, 0, 64, 40); const d = g.getImageData(0, 0, 64, 40).data;
    let sum = 0, sq = 0; for (let i = 0; i < d.length; i += 4) { const v = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; sum += v; sq += v * v; }
    const n = d.length / 4, avg = sum / n; return { avg, sd: Math.sqrt(Math.max(0, sq / n - avg * avg)) };
  },
  async one(M) {
    await WMRUN.one(M);
    state = 'game'; settings.vhs = 'OFF'; fadeTo(0, 99); if (TALK.on) talkClose(); fxFilter = '';
    await WMRUN.wait(120);
    const x = cam.x, y = cam.y, a0 = cam.a; let best = null;
    const dark = this.score(this.shot(a0)).avg < 22; if (dark) { vlight.on = true; videoLight = 1; lightLevel = 1; world.ambient = Math.max(world.ambient, .6); world.lightRadius = Math.max(world.lightRadius, 5); }   // 暗い階層は、ライトを点けた状態で撮る
    for (let k = 0; k < 8; k++) {
      const a = a0 + k * Math.PI / 4; let open = 0; while (open < 5 && !blockedAt(x + Math.cos(a) * (open + .25), y + Math.sin(a) * (open + .25))) open += .25;
      cam.x = x; cam.y = y;
      const c = this.shot(a), s = this.score(c), v = s.sd * (.35 + Math.min(open, 3) / 3) * (k ? 1 : 1.15);
      if (!best || v > best.v) best = { v, c, s };
    }
    if (dark) { vlight.on = false; videoLight = 0; }
    return best;
  },
  async all(ids) {
    const log = [], done = new Set(); let list = [];
    try { list = JSON.parse((await (await fetch('/wiki/photos/photos.js')).text()).replace(/^[^\[]*/, '').replace(/;\s*$/, '')); } catch (e) { /* はじめて */ }
    for (const M of MAPS) {
      if (done.has(M.lv) || (ids && !ids.includes(M.lv))) continue; done.add(M.lv);
      try {
        const b = await this.one(M), blob = await new Promise(r => b.c.toBlob(r, 'image/jpeg', .8));
        await fetch('/__save/' + M.lv + '.jpg', { method: 'POST', body: blob }); if (!list.includes(M.lv)) list.push(M.lv);
        log.push(`${M.lv} ${(blob.size / 1024).toFixed(0)}KB 明るさ${b.s.avg.toFixed(0)} ばらつき${b.s.sd.toFixed(0)}`);
      } catch (e) { log.push(`${M.lv} 失敗：${e.message}`); }
    }
    await fetch('/__save/photos.js', { method: 'POST', body: '// 写真のある階層。tools/wiki-photos-client.js が書き出したもの（手で直さない）\nwindow.WIKI_PHOTOS = ' + JSON.stringify(list) + ';\n' });
    return log;
  },
};
