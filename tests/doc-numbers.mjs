// أرقام المستندات: «رقم الدفعة» في الإكسل كان بيطلع المعرّف الداخلي (abc123)
// لأن الدفعات والمرتجعات مكانش ليها رقم مستند أصلاً. التست بيمنع الرجوع لده.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assignDocNumbers, nextDocNumber } from '../payments.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

ok('بيرقّم اللي مالوش رقم بالترتيب الزمني', () => {
  const list = [
    { id: 'p-c', date: '2026-03-01', amount: 300 },
    { id: 'p-a', date: '2026-01-05', amount: 100 },
    { id: 'p-b', date: '2026-02-10', amount: 200 }
  ];
  const changed = assignDocNumbers(list);
  assert.equal(changed.length, 3);
  const byId = Object.fromEntries(list.map((r) => [r.id, r.number]));
  assert.deepEqual(byId, { 'p-a': 1, 'p-b': 2, 'p-c': 3 });
});

ok('الرقم الموجود ما بيتغيّرش، والجديد بيكمّل بعده', () => {
  const list = [
    { id: 'a', date: '2026-01-01', number: 7 },
    { id: 'b', date: '2026-01-02' }
  ];
  assignDocNumbers(list);
  assert.equal(list[0].number, 7);
  assert.equal(list[1].number, 8);
  assert.equal(nextDocNumber(list), 9);
});

ok('المرة التانية مفيش تغيير (مش بيعيد الترقيم كل مرة)', () => {
  const list = [{ id: 'x', date: '2026-01-01', number: 3 }];
  assert.equal(assignDocNumbers(list).length, 0);
});

ok('أرقام المستندات مربوطة بتحميل البيانات (القديم والجديد)', () => {
  assert.ok(/async function ensureDocNumbers\(store\)/.test(src), 'مفيش ترقيم للمستندات');
  const i = src.indexOf('async function loadAll()');
  const body = src.slice(i, i + 900);
  assert.ok(/ensureDocNumbers\('payments'\)/.test(body), 'الدفعات مش بترقّم عند التحميل');
  assert.ok(/ensureDocNumbers\('returns'\)/.test(body), 'المرتجعات مش بترقّم عند التحميل');
  assert.ok(/void ensureDocNumbers\('payments'\)/.test(src), 'الدفعة الجديدة مش بتاخد رقم على طول');
});

ok('الإكسل بيقرا الرقم اللي على الورق', () => {
  const exp = readFileSync(new URL('../export.js', import.meta.url), 'utf8');
  const i = exp.indexOf("push('payments'");
  assert.ok(i > 0, 'مجموعة الدفعات مش موجودة');
  const body = exp.slice(i, i + 700);
  assert.ok(/id: docNo\(p\)/.test(body), 'العمود لسه بيطلع المعرّف الداخلي');
});

console.log(`\n✓ ${pass} اختبار ناجح (أرقام المستندات)`);
