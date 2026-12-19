// مرتجع أكبر من المدفوع: الكاش ما يزيدش عن المدفوع، والباقي رصيد للعميل
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cashRefundCap, saleCashRefunds, netCustomerOutstanding } from '../returns.js';

const inv = { id: 'i1', total: 3000, paid: 1000 };
assert.equal(cashRefundCap(inv, []), 1000, 'سقف الكاش = المدفوع');

// مرتجع كامل ٣٠٠٠ على فاتورة مدفوع عليها ١٠٠٠: كاش ١٠٠٠ + رصيد ٢٠٠٠
const ret = [{ id: 'r1', kind: 'sale', invoiceId: 'i1', customerId: 'c1', amount: 3000, refund: 'cash', cashAmount: 1000, creditAmount: 2000 }];
assert.equal(saleCashRefunds(ret), 1000, 'الخزنة بتطلع ١٠٠٠ بس');
assert.equal(cashRefundCap(inv, ret), 0, 'مفيش كاش تاني');

// رصيد العميل: عليه 2000 (3000 − 1000 مدفوع) − 3000 مرتجع + 1000 كاش رجع له = صفر
const net = netCustomerOutstanding({ outstanding: 2000 }, ret, 'c1');
assert.equal(net.outstanding, 0, 'الرصيد بعد مرتجع كامل مع كاش مساوي للمدفوع لازم يبقى صفر');
// نفس المرتجع من غير كاش (رصيد على حسابه): 2000 − 3000 = −1000 ليه عندنا
const noCash = [{ ...ret[0], refund: 'account', cashAmount: 0, creditAmount: 3000 }];
assert.equal(netCustomerOutstanding({ outstanding: 2000 }, noCash, 'c1').outstanding, -1000, 'الرصيد الدائن مش متحسب صح');
assert.equal(saleCashRefunds(noCash), 0, 'الخزنة اتحركت من غير كاش');

// مرتجع قديم من غير cashAmount بيفضل زي ما هو (توافق)
assert.equal(saleCashRefunds([{ kind: 'sale', amount: 500, refund: 'cash' }]), 500);

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/cashRefundCap\(/.test(app), 'الشاشة مش بتستخدم سقف الكاش');
assert.ok(/row\.cashAmount=cashNow/.test(app), 'الحفظ مش بيسجل الكاش الفعلي');
assert.ok(/ret\.cashCapLine/.test(app), 'مفيش سطر بيشرح الكاش والرصيد');
console.log('\n✓ 8 اختبار ناجح (سقف الكاش في المرتجع)\n');
