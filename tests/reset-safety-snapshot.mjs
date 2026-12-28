// v1128: «تصفير الدفتر» كان **دايمًا** بيتوقف برسالة «مفيش نسخة أمان على الجهاز»
// وهو فيه نسخة محفوظة. الفحص كان بيدوّر على `back.records` و`back.payload`
// والحملة شكلها {stores, settings, counters} → المجموع صفر → مسح مش بيحصل أبدًا.
// التست بيمسك الحالتين: شكل الحملة اللي بيتقرأ منه عدد السجلات، وإن التصفير
// بينادي الدالة المصلَّحة بدل ما يكرّر الفحص القديم.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { saveSnapshot, getSnapshot, payloadRecordCount } from '../snapshots.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const payload = { stores: { invoices: [{ id: 'a' }, { id: 'b' }], customers: [{ id: 'c' }] }, settings: { workshop: { name: 'ورشة' } }, counters: { invoice: 2 } };

ok('عدد سجلات الحملة بيتقرأ من stores (مش من records/payload)', () => {
  assert.equal(payloadRecordCount(payload), 3);
  assert.equal(payload.records, undefined);
  assert.equal(payload.payload, undefined);
});

await (async () => {
  const rec = await saveSnapshot(payload, { kind: 'before-reset' });
  const back = await getSnapshot(rec.id);
  assert.ok(back, 'النسخة مش موجودة');
  assert.ok(payloadRecordCount(back) > 0, 'النسخة بتتحسب فاضية');
  assert.equal(Number(back.records) || 0, 0, 'لو الشكل القديم رجع، الفحص القديم هيفضل يمنع التصفير');
  pass += 1; console.log('  ✓ النسخة المحفوظة بترجع بنفس الحملة — والفحص القديم كان هيعتبرها فاضية');
})();

ok('زرار التصفير بينادي safetySnapshot ومش بيكرّر الفحص القديم', () => {
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const start = app.indexOf("root.querySelector('#resetBtn').onclick");
  assert.ok(start > 0, 'زرار التصفير مش موجود');
  const body = app.slice(start, start + 1400);
  assert.match(body, /safetySnapshot\('before-reset'\)/);
  // الفحص القديم كان شرطًا على الحملة نفسها؛ الكومنت اللي فوق بيشرحه فبنشوف الكود مش النص
  const code = body.split('\n').filter((ln) => !/^\s*\/\//.test(ln)).join('\n');
  assert.doesNotMatch(code, /back\.payload|back\.records/);
});

console.log(`\n${pass} اختبار ناجح (نسخة الأمان قبل التصفير)`);
