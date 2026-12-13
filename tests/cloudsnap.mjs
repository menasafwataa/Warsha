// النسخة السحابية المشفّرة: دورة كاملة (رفع ← مسح ← استرجاع) على سيرفر وهمي محلي.
// السيرفر الحقيقي بيخزّن بايتات مشفّرة في R2 — الاختبار هنا بيتأكد إن التطبيق بيرفع صح،
// وبيقرا القايمة، وبيسترجع نفس البايتات، وإن الباسورد بيفتحها لنفس البيانات بالحرف.
// بتتشغل بـ: node tests/cloudsnap.mjs
import { createServer } from 'node:http';
import { cloudSnapshotUpload, cloudSnapshotList, cloudSnapshotGet } from '../synclocal.js';
import { makeBackup, encryptBackup, decryptBackup, isEncryptedBackup } from '../backup.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const eq = (a, b, n) => ok(String(a) === String(b), n, `متوقع ${b}، طلع ${a}`);

const TOKEN = 'dv_' + 'A'.repeat(43);
const store = new Map();
const calls = [];

const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  calls.push(`${req.method} ${url.pathname}`);
  const auth = String(req.headers.authorization || '');
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    if (url.pathname === '/api/snapshots' && req.method === 'POST') {
      if (auth !== `Bearer ${TOKEN}`) { res.writeHead(401, { 'content-type': 'application/json' }); res.end('{"error":"unauth"}'); return; }
      const body = Buffer.concat(chunks);
      if (!body.length) { res.writeHead(400); res.end('{"error":"empty"}'); return; }
      const id = 'snap' + (store.size + 1);
      store.set(id, { bytes: body, created_at: new Date().toISOString() });
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ id, bytes: body.length, at: new Date().toISOString() }));
      return;
    }
    if (url.pathname === '/api/snapshots' && req.method === 'GET') {
      if (auth !== `Bearer ${TOKEN}`) { res.writeHead(401); res.end('{}'); return; }
      const snapshots = [...store.entries()].map(([id, v]) => ({ id, bytes: v.bytes.length, created_at: v.created_at }));
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ snapshots }));
      return;
    }
    if (url.pathname.startsWith('/api/snapshots/') && req.method === 'GET') {
      if (auth !== `Bearer ${TOKEN}`) { res.writeHead(401); res.end('{}'); return; }
      const id = decodeURIComponent(url.pathname.split('/').pop());
      const rec = store.get(id);
      if (!rec) { res.writeHead(404); res.end('{}'); return; }
      res.writeHead(200, { 'content-type': 'application/octet-stream' });
      res.end(rec.bytes);
      return;
    }
    res.writeHead(404);
    res.end('{}');
  });
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const opts = { server: `http://127.0.0.1:${port}`, token: TOKEN };

try {
  // ===== ١) النسخة الأصلية → تشفير → رفع =====
  const data = {
    customers: [{ id: 'c1', name: 'ورشة النور', phone: '01000000000', workshopId: 'ws-main' }],
    orders: [{ id: 'o1', customer: { name: 'ورشة النور' }, date: '2026-12-13', total: 5000, status: 'new', lines: [] }],
    invoices: [{ id: 'i1', number: 1, total: 5000, paid: 0, remaining: 5000 }]
  };
  const backup = makeBackup(data, { workshop: 'ورشة النور' });
  const password = 'كلمة-سر-قوية-2026';
  const enc = await encryptBackup(backup, password);
  ok(enc && enc.byteLength > 100, 'الملف اتشفّر', String(enc && enc.byteLength));
  ok(isEncryptedBackup(enc instanceof Uint8Array ? enc.buffer : enc), 'الملف متعرّف عليه كمشفّر');

  const up = await cloudSnapshotUpload(enc, opts);
  ok(up && up.id, 'الرفع رجّع رقم النسخة', JSON.stringify(up));
  ok(up.bytes === (enc.byteLength || enc.length), 'عدد البايتات المرفوعة زي الملف', `${up.bytes}`);
  eq(store.size, 1, 'النسخة اتخزنت على السيرفر');

  // ===== ٢) القايمة =====
  const list = await cloudSnapshotList(opts);
  eq(list.length, 1, 'نسخة واحدة في القايمة');
  eq(list[0].id, up.id, 'نفس رقم النسخة');
  ok(list[0].created_at, 'معاها تاريخ');

  // ===== ٣) مسح كل حاجة محليًا ثم استرجاع من السحابة =====
  let local = null; // مفيش نسخة محلية خالص
  const downloaded = await cloudSnapshotGet(up.id, opts);
  ok(downloaded instanceof Uint8Array && downloaded.length > 100, 'التنزيل رجّع بايتات', String(downloaded && downloaded.length));
  eq(downloaded.length, enc.byteLength || enc.length, 'نفس عدد البايتات بعد التنزيل');

  const restoredPayload = await decryptBackup(downloaded.buffer.slice(downloaded.byteOffset, downloaded.byteOffset + downloaded.byteLength), password);
  ok(restoredPayload && restoredPayload.stores, 'الباسورد فتحت النسخة');
  const restored = restoredPayload.stores || {};
  eq(restored.customers.length, 1, 'العميل رجع');
  eq(restored.customers[0].name, 'ورشة النور', 'اسم العميل بالحرف');
  eq(restored.orders.length, 1, 'الأمر رجع');
  eq(restored.invoices.length, 1, 'الفاتورة رجعت');
  local = restored;
  ok(local.customers[0].id === data.customers[0].id, 'نفس المعرّفات');
  eq(JSON.stringify(local), JSON.stringify({ ...backup.stores }), 'البيانات رجعت زي ما هي بالحرف');

  // ===== ٤) باسورد غلط ما بيفتحش =====
  let wrong = '';
  try { await decryptBackup(downloaded.buffer.slice(downloaded.byteOffset, downloaded.byteOffset + downloaded.byteLength), 'باسورد-غلط'); } catch (e) { wrong = e.message || 'error'; }
  ok(!!wrong, 'باسورد غلط بيرمي خطأ', wrong);

  // ===== ٥) من غير ربط: رسالة واضحة مش محاولة نت =====
  let noToken = '';
  try { await cloudSnapshotList({ server: opts.server, token: '' }); } catch (e) { noToken = e.message; }
  ok(noToken.includes('مش مربوطة'), 'من غير توكن = رسالة عربي واضحة', noToken);

  // ===== ٦) نسخة مش موجودة =====
  let missing = '';
  try { await cloudSnapshotGet('nope', opts); } catch (e) { missing = e.message; }
  ok(missing.includes('مش موجودة'), 'نسخة مش موجودة = رسالة واضحة', missing);

  // ===== ٧) السيرفر مش شغال: رسالة مش تعليق =====
  let down = '';
  try { await cloudSnapshotList({ server: 'http://127.0.0.1:1', token: TOKEN }); } catch (e) { down = e.message || 'error'; }
  ok(!!down, 'سيرفر مقفول بيرمي خطأ مش تعليق', down);
} finally {
  server.close();
}

console.log(`${pass} نجح${fails.length ? `\n✗ ${fails.length} فشل\n  - ` + fails.join('\n  - ') : ''}`);
if (fails.length) process.exit(1);
