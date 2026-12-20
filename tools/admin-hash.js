// ============================================================
//  管理者の合言葉を決める（CheatMenu 用）
//  使い方: node tools/admin-hash.js            … ランダムな合言葉を作る
//          node tools/admin-hash.js 好きな合言葉 … その合言葉にする
//  js/dev/cheat.js の ADMIN_HASH を書き換え、合言葉は ADMIN_PASS.txt（git に上げない）に保存する
// ============================================================
const crypto = require('crypto'), fs = require('fs'), path = require('path');
const SALT = 'backrooms-rec/admin/v1', ITER = 200000;
const pass = process.argv[2] || crypto.randomBytes(9).toString('base64url');
// 端末に保存する鍵 K と、コードに書く K のハッシュ（コードからは K を作れない）
const K = crypto.pbkdf2Sync(pass.normalize('NFKC'), SALT, ITER, 32, 'sha256');
const H = crypto.createHash('sha256').update(K).digest('hex');
const root = path.join(__dirname, '..');
const file = path.join(root, 'js/dev/cheat.js');
const src = fs.readFileSync(file, 'utf8').replace(/const ADMIN_HASH = '[0-9a-f]*';/, `const ADMIN_HASH = '${H}';`);
fs.writeFileSync(file, src);
fs.writeFileSync(path.join(root, 'ADMIN_PASS.txt'), pass + '\n');
console.log('合言葉を ADMIN_PASS.txt に保存し、cheat.js のハッシュを更新しました');
