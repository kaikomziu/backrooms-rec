// Backrooms:REC の公開ワールド用。LiveKit Cloud（SFU サーバー）に入るための券を渡す（Appwrite Function）
// ・鍵はブラウザに置けないので、必ずここで券を作る。券で入れるのは、今日のワールド 1 つだけ。送れるのは声とデータだけ（映像は不可）
// ・名札（id）は、使う人ごとの印を付けて作る。ほかの人の名札を名乗って、その人を追い出すことはできない
//
// 必要な環境変数（Appwrite コンソールの Functions > brrec-sfu > Settings で、本人が値を入れる）
//   LIVEKIT_URL        … wss:// で始まる、プロジェクトの住所
//   LIVEKIT_API_KEY    … API Key
//   LIVEKIT_API_SECRET … API Secret（secret にする）
import crypto from 'node:crypto';

const DB = 'mokumoku', TABLE = 'brrec_open', MAX = 24;
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');

export default async ({ req, res, error }) => {
  const url = process.env.LIVEKIT_URL, key = process.env.LIVEKIT_API_KEY, secret = process.env.LIVEKIT_API_SECRET;
  if (!url || !key || !secret) return res.json({ error: 'not_configured' }, 503);
  const user = req.headers['x-appwrite-user-id'];             // SDK から、ログイン済み（匿名を含む）で呼ばれたときだけ付く
  if (!user) return res.json({ error: 'unauthorized' }, 401);
  let b; try { b = JSON.parse(req.bodyText || '{}'); } catch { return res.json({ error: 'bad_request' }, 400); }
  // ワールドの名前は W日付-番号。日付は日本時間の 4 時に変わる（js/net/openworld.js の owDay と同じ）
  const m = /^W(\d{1,6})-[1-5]$/.exec(String(b && b.room)), day = Math.floor((Date.now() + 5 * 36e5) / 864e5);
  if (!m || Math.abs(m[1] - day) > 1 || !/^p[a-z0-9]{8,30}$/.test(String(b.peer))) return res.json({ error: 'bad_request' }, 400);
  await sweep(req).catch(e => error('sweep ' + e.message));
  const id = b.peer + '.' + crypto.createHmac('sha256', secret).update(user + '|' + b.peer).digest('hex').slice(0, 12), now = Math.floor(Date.now() / 1000);
  const body = b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({
    iss: key, sub: id, nbf: now - 30, exp: now + 300,
    video: { room: 'brrec-' + b.room, roomJoin: true, canSubscribe: true, canPublish: true, canPublishData: true, canPublishSources: ['microphone'], canUpdateOwnMetadata: false },
    roomConfig: { maxParticipants: MAX, emptyTimeout: 60, departureTimeout: 20 },
  });
  return res.json({ id, url, token: body + '.' + crypto.createHmac('sha256', secret).update(body).digest('base64url') });
};

// 閉じ方によって残ってしまった人を片付ける（10 分更新が無い行。ほかの人の行は、本人のブラウザからは消せないため）
async function sweep(req) {
  const h = { 'X-Appwrite-Project': process.env.APPWRITE_FUNCTION_PROJECT_ID, 'X-Appwrite-Key': req.headers['x-appwrite-key'], 'Content-Type': 'application/json' };
  const u = `${process.env.APPWRITE_FUNCTION_API_ENDPOINT}/tablesdb/${DB}/tables/${TABLE}/rows`;
  const q = [{ method: 'lessThan', attribute: '$updatedAt', values: [new Date(Date.now() - 6e5).toISOString()] }, { method: 'limit', values: [25] }];
  const r = await fetch(u + '?' + q.map((x, i) => `queries[${i}]=${encodeURIComponent(JSON.stringify(x))}`).join('&'), { headers: h });
  if (!r.ok) throw new Error('http_' + r.status);
  await Promise.all((await r.json()).rows.map(x => fetch(`${u}/${x.$id}`, { method: 'DELETE', headers: h })));
}
