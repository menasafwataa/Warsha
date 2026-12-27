// صفحة العميل وقايمة العملاء: مفيش جمع بين عملتين
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');

const startCust = app.indexOf('function viewCustomer(id) {');
const endCustA = app.indexOf('// نص حالة العميل الضريبية', startCust);
const endCustB = app.indexOf('function viewDashboard(', startCust);
const bodyCust = app.slice(startCust, Math.min(...[endCustA, endCustB].filter((i) => i > 0)));
assert.ok(bodyCust.includes('curBlocks'), 'كارت العميل مش مقسوم على عملات');
assert.ok(!/custMoney\(/.test(bodyCust), 'لسه بيستخدم الرقم المختلط في كارت العميل');
assert.ok(!/docsCurrency\(/.test(bodyCust), 'لسه بيجمع عملات');
assert.ok(/egpIn\(\{ currency: b\.code \}/.test(bodyCust), 'الأرقام مش بعملة صفها');

const startList = app.indexOf('function customersListHTML(');
const bodyList = app.slice(startList, app.indexOf('// ===== قايمة الأوامر', startList));
assert.ok(!/cust\.owedMixed/.test(bodyList), 'القايمة لسه بتكتب «مختلط»');
assert.ok(/owedParts/.test(bodyList), 'القايمة مش مقسومة على عملات');
assert.ok(/egpIn\(\{ currency: code \}/.test(bodyList), 'القايمة مش بعملة المستند');

for (const k of ['cust.account', 'cust.billed', 'cust.paid', 'cust.remaining']) {
  assert.ok(i18n.includes(`'${k}'`), 'مفتاح ناقص ' + k);
}
console.log('\n✓ 8 اختبار ناجح (عملات صفحة العميل)\n');
