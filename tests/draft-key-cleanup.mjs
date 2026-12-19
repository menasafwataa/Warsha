// مسودة الأمر الجديد لازم تتمسح بعد الحفظ — كانت بتفضل تحت ...:new وترجع تاني
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

ok('شاشة الأمر بتسجّل المفتاح اللي بتكتب تحته فعلاً', () => {
  assert.ok(/const orderDraftKey=`unfinished-order:\$\{wid\(\)\}:\$\{orderId\|\|'new'\}`;/.test(app), 'مفتاح الشاشة مش موجود');
  assert.ok(/editorDraftKey = orderDraftKey;/.test(app), 'المفتاح مش متسجل');
});

ok('الحفظ بيمسح مفتاح المسودة الجديدة كمان، مش بس مفتاح الأمر', () => {
  const block = app.slice(app.indexOf('async function saveDraftInner'), app.indexOf('async function saveDraftInner') + 9000);
  assert.ok(/new Set\(\[draftKey, editorDraftKey, `unfinished-order:\$\{wid\(\)\}:new`\]\)/.test(block), 'مفتاح :new مش بيتمسح');
  assert.ok(/db\.del\('settings', k\)/.test(block), 'المفتاح مش بيتشال من التخزين');
  assert.ok(/delete state\.unfinishedOrders\?\.\[k\]/.test(block), 'المفتاح مش بيتشال من الذاكرة');
});

ok('الشاشة بتقرا نفس المفتاح اللي بتكتبه', () => {
  assert.ok(/state\.unfinishedOrders\?\.\[orderDraftKey\]/.test(app), 'القراءة من مفتاح تاني');
});

console.log(`\n✓ ${pass} اختبار ناجح (تنضيف مسودة الأمر)`);
