// ============================================================
//  Wiki の地図の書き出し：手元だけで動く小さなサーバー
//  使い方：
//    1. node tools/wiki-maps.mjs            （リポジトリのどこからでもよい）
//    2. ブラウザで http://localhost:8831/__maps を開く
//    3. 画面の「全部書き出す」を押す → wiki/maps/ に画像と凡例（maps.js）ができる
//  ゲーム本体をそのまま読み込み、各階層を決まった種で作らせて、そのデータから地図を描く。
//  描き方は tools/wiki-maps-client.js。階層を足したら、そちらの表に 1 件足す。
//  公開されるものではない（127.0.0.1 からしかつながらない）
// ============================================================
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), PORT = +process.env.PORT || 8831, OUT = path.join(ROOT, 'wiki', 'maps'), PHOTO = path.join(ROOT, 'wiki', 'photos');
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.obj': 'text/plain', '.mtl': 'text/plain' };

http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname), send = (code, body, type = 'text/plain; charset=utf-8') => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(body); };
  // 書き出した画像・凡例を受け取る（決まった形の名前だけ）
  if (req.method === 'POST') {
    const m = /^\/__save\/([a-z0-9_-]+\.(webp|jpg|js))$/.exec(url), from = req.headers.origin;
    if (!m || (from && !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(from))) return send(400, 'NG');
    const part = []; req.on('data', d => part.push(d)); req.on('end', () => { const dir = m[2] === 'jpg' || m[1] === 'photos.js' ? PHOTO : OUT; fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, m[1]), Buffer.concat(part)); send(200, 'OK'); }); return;
  }
  if (url === '/__maps') return send(200, fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace('</body>', '<script src="tools/wiki-maps-client.js"></script><script src="tools/wiki-photos-client.js"></script></body>'), TYPE['.html']);
  let f = path.join(ROOT, url);
  if (!f.startsWith(ROOT) || /ADMIN_PASS|[\\/]\./.test(f.slice(ROOT.length))) return send(403, 'NG');
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) { if (!url.endsWith('/')) { res.writeHead(302, { Location: url + '/' }); return res.end(); } f = path.join(f, 'index.html'); }
  if (!fs.existsSync(f)) return send(404, 'なし');
  send(200, fs.readFileSync(f), TYPE[path.extname(f)] || 'application/octet-stream');
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}/__maps`));
