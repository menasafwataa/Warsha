// حساب الحركة من طريقة الدفع: نقدي للخزنة، والباقي للبنك.
import { accountForMethod, accountsOf, defaultAccountId } from '../treasury.js';

let pass = 0, fail = 0;
const eq = (got, want, name) => { if (JSON.stringify(got) === JSON.stringify(want)) { pass++; console.log('✓', name, got); } else { fail++; console.log('✗', name, 'متوقع', want, 'طلع', got); } };

const S = { treasury: { accounts: [
  { id: 'acc-cash', name: 'خزنة الورشة', kind: 'cash', opening: 0 },
  { id: 'acc-bank', name: 'البنك', kind: 'bank', opening: 50000 }
] } };
eq(accountForMethod(S, 'نقدي'), 'acc-cash', 'نقدي → الخزنة');
eq(accountForMethod(S, 'cash'), 'acc-cash', 'cash → الخزنة');
eq(accountForMethod(S, 'انستا باي'), 'acc-bank', 'انستا باي → البنك');
eq(accountForMethod(S, 'تحويل بنكي'), 'acc-bank', 'تحويل → البنك');
eq(accountForMethod(S, 'شيك'), 'acc-bank', 'شيك → البنك');
eq(accountForMethod(S, ''), 'acc-cash', 'من غير طريقة → الخزنة');
// ورشة من غير حسابات: الافتراضي
const dflt = accountsOf({});
const firstBank = (dflt.find((a) => a.kind === 'bank') || dflt[0]).id;
eq(accountForMethod({}, 'انستا باي'), firstBank, 'من غير إعدادات → أول حساب بنكي');
eq(accountForMethod({}, 'نقدي'), defaultAccountId({}), 'من غير إعدادات والنقدي → الافتراضي');
eq(accountsOf({}).length > 0, true, 'في حسابات افتراضية');

console.log(fail ? `✗ ${fail} فشل` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
