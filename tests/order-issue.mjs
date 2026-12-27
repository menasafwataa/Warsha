// صرف الخامات من شاشة الأمر: قايمة القص جاهزة، ضغطة واحدة، بينزل من المخزون
// ويتحسب على الأمر — عشان التكلفة تبقى استهلاك حقيقي مش تقدير.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const fnStart = app.indexOf('async function issueMaterialsForOrder(');
const fn = app.slice(fnStart, app.indexOf('\nfunction ', fnStart + 40));

ok('الزرار جوه شاشة الأمر نفسها', () => {
  assert.ok(/id="orderIssue"/.test(app), 'مفيش زرار في شاشة الأمر');
  const viewOrder = app.slice(app.indexOf('function viewOrder('), app.indexOf('function viewOrder(', app.indexOf('function viewOrder(') + 40000));
  assert.ok(/id="orderIssue"/.test(viewOrder), 'الزرار مش في شاشة الأمر');
});

ok('البنود بتيجي من قايمة القص (نفس حساب شاشة الشراء)', () => {
  assert.ok(/issueLinesFromPlan\(plan, already\)/.test(app), 'مفيش استخدام لقايمة القص');
  assert.ok(/orderIssuePlan\(/.test(fn) || /orderIssuePlan\(/.test(app), 'مفيش حساب مشترك');
});

ok('اللي اتصرف قبل كده مش بيتصرف تاني', () => {
  assert.ok(/issuedForOrder\(state\.issues \|\| \[\], orderId\)/.test(app), 'مفيش خصم لللي اتصرف');
});

ok('بينزل من المخزون ويتحسب على الأمر', () => {
  assert.ok(/db\.put\('issues'/.test(fn), 'مفيش مستند صرف');
  assert.ok(/orderId/.test(fn), 'الصرف مش مربوط بالأمر');
});

ok('بيقول الكميات قبل ما يصرف، والتعديل من شاشة الشراء والقص', () => {
  assert.ok(/confirmSheet\(body/.test(fn), 'مفيش تأكيد بالبنود');
  assert.ok(/قايمة القص/.test(fn), 'مش بيقول الكميات جاية منين');
});

ok('لو مفيش حاجة تتصرف بيقول، مش بيسكت', () => {
  assert.ok(/اتصرف له كل اللي محتاجه/.test(fn), 'مفيش رسالة للحالة الفاضية');
});

ok('النصوص في اللغتين', () => {
  for (const k of ['ord.issueBtn', 'ord.issuePending', 'ord.issueDone']) {
    assert.equal(i18n.split("'" + k + "'").length - 1, 2, k + ' مش في اللغتين');
  }
});

console.log(`\n✓ ${pass} اختبار ناجح (صرف الخامات من شاشة الأمر)`);
