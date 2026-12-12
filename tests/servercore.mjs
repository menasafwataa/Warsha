// منطق السيرفر: قرار التعارض، التوكن، تشفير النسخة السحابية، الصلاحيات.
import { decideOp, signSession, verifySession, encryptSnapshot, decryptSnapshot, randomKeyBytes, canWrite, MONEY_KINDS } from '../server/core.js';

let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : (fail++, console.log('FAIL', name)); };

// مستند جديد
ok('new doc applied', decideOp({ hlc: '000000000000001-000000-a', kind: 'order' }, null).result === 'applied');
// مستند عادي: الأحدث يفوز
ok('lww newer wins', decideOp({ hlc: '000000000000002-000000-a', kind: 'note' }, { hlc: '000000000000001-000000-a' }).result === 'applied');
ok('lww older stale', decideOp({ hlc: '000000000000001-000000-a', kind: 'note' }, { hlc: '000000000000002-000000-a' }).result === 'stale');
// مستند فلوس: نفس نقطة البداية → يتطبق
ok('money same base', decideOp({ hlc: '000000000000002-000000-a', baseHlc: '000000000000001-000000-a', kind: 'invoice' }, { hlc: '000000000000001-000000-a' }).result === 'applied');
// مستند فلوس: السيرفر اتغير بعد البداية → تعارض
ok('money conflict', decideOp({ hlc: '000000000000003-000000-b', baseHlc: '000000000000001-000000-a', kind: 'invoice' }, { hlc: '000000000000002-000000-a' }).result === 'conflict');
// مستند فلوس من غير نقطة بداية → تعارض (مش تطبيق)
ok('money no base conflict', decideOp({ hlc: '000000000000003-000000-b', kind: 'quote' }, { hlc: '000000000000001-000000-a' }).result === 'conflict');
// كل أنواع الفلوس محمية
for (const k of MONEY_KINDS) {
  ok(`money kind ${k}`, decideOp({ hlc: '000000000000003-000000-b', kind: k }, { hlc: '000000000000001-000000-a' }).result === 'conflict');
}

// التوكن
const secret = 'test-secret-123';
const tok = await signSession({ userId: 'u1', workshopId: 'w1', role: 'owner', exp: Date.now() + 60000 }, secret);
const s = await verifySession(tok, secret);
ok('token roundtrip', s && s.userId === 'u1' && s.workshopId === 'w1' && s.role === 'owner');
ok('token wrong secret', (await verifySession(tok, 'other')) === null);
ok('token expired', (await verifySession(tok, secret, Date.now() + 120000)) === null);
const parts = tok.split('.');
const sig0 = parts[1][0] === 'A' ? 'B' : 'A';
ok('token tampered', (await verifySession(parts[0] + '.' + sig0 + parts[1].slice(1), secret)) === null);

// تشفير النسخة
const key = randomKeyBytes();
const plain = JSON.stringify({ orders: [{ id: 'o1', total: 12345 }] });
const ct = await encryptSnapshot(plain, key);
const back = await decryptSnapshot(ct, key);
ok('snapshot roundtrip', back === plain);
ok('snapshot encrypted', new TextDecoder().decode(ct).includes('12345') === false);
let threw = false;
try { await decryptSnapshot(ct, randomKeyBytes()); } catch { threw = true; }
ok('wrong key rejected', threw);

// الصلاحيات
ok('worker no money', canWrite('worker', 'invoice') === false);
ok('worker note ok', canWrite('worker', 'measure') === true);
ok('manager money ok', canWrite('manager', 'invoice') === true);
ok('owner everything', canWrite('owner', 'treasury') === true);

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
