// «ليّا عند العملاء» في شاشة الفلوس كان مجموع باقي الفواتير قبل المرتجعات:
// فاتورة 14,300 مدفوع 3,000 ومرتجع 5,000 → كشف العميل 9,300 والشاشة تقول 11,300.
// القاعدة: الشاشة تقول اللي هيتحصّل فعلًا، والرصيد اللي للعميل يبان في سطر لوحده.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dictionary } from '../i18n.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  \u2713 ' + n); };
const ar = dictionary('ar');
const en = dictionary('en');

ok('الرقم بيتحسب من كشف كل عميل (customerStatement.closing)', () => {
  const at = app.indexOf('function moneyPicture()');
  const body = app.slice(at, at + 4000);
  assert.ok(body.includes('customerStatement({'), 'شاشة الفلوس مش بتستخدم كشف العميل');
  assert.ok(body.includes('st.closing'), 'مفيش قراءة من closing');
});

ok('الرصيد السالب بيتجمع ومش بيتصفّر', () => {
  const at = app.indexOf('function moneyPicture()');
  const body = app.slice(at, at + 4000);
  assert.ok(body.includes('closings.filter((v) => v < 0)'), 'مفيش تجميع للسالب');
  assert.ok(body.includes('owedToCustomers'), 'مفيش سطر للرصيد اللي للعملاء');
});

ok('سطر «رصيد لصالح عملاء» بيظهر لما يكون فيه رصيد', () => {
  assert.ok(app.includes("t('money.owedToCustomers')"), 'السطر مش مربوط');
  assert.ok(ar['money.owedToCustomers'] && en['money.owedToCustomers'], 'مفاتيح ناقصة');
});

ok('السطر اللي تحت الرقم بيقول إنه صافي بعد المرتجعات', () => {
  assert.ok(ar['money.owedToMeHint'].includes('بعد المرتجعات'), ar['money.owedToMeHint']);
  assert.ok(!ar['money.owedToMeHint'].includes('ما اتدفعش'), 'لسه بيقول باقي الفواتير');
});

console.log(`\n${pass} tests passed`);