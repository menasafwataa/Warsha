// الورقة الحرارية لازم تطبع نفس أرقام الشاشة من نفس الدالة (invoiceMoneyLines).
// العيب اللي اتصلح: كانت بتقرا inv.net المخزّنة (٦٠٠) والشاشة ٥٠٠، والمدفوع إجمالي مش صافي.
// بنقيس النص اللي بيترسم فعلًا على الكانفس، مش الكود.
import assert from 'node:assert/strict';
import { invoiceMoneyLines } from '../invoice.js';

const printed = [];
const ctx = {
  fillStyle: '', font: '', direction: '', textAlign: '',
  fillRect() {},
  fillText(t, x, y) { printed.push({ t: String(t), y }); },
  measureText() { return { width: 10 }; }
};
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
const { receiptCanvas } = await import('../thermal.js');

const settings = { workshop: { name: 'ورشة الاختبار', phone: '01000000000' } };
const inv = {
  id: 'i1', number: 1, date: '2026-12-01', customer: { name: 'عميل مرتجع' },
  total: 800, itemsTotal: 800, extrasTotal: 0, returned: 600, net: 600, paid: 300, remaining: 300,
  lines: [{ name: 'شباك سحاب 2 درفة', size: '100 × 100', count: 1, total: 800 }],
  extras: []
};
const money = invoiceMoneyLines(inv, [
  { id: 'r1', kind: 'sale', invoiceId: 'i1', amount: 200, refund: 'account' },
  { id: 'r2', kind: 'sale', invoiceId: 'i1', amount: 100, refund: 'cash' }
], [{ id: 'p1', invoiceId: 'i1', amount: 300, method: 'cash' }]);

receiptCanvas({ ...inv, money }, settings, 576);
const text = printed.map((p) => p.t).join(' | ');

// ١) مفيش رقم مخزّن: الصافي ٥٠٠ مش ٦٠٠
assert.ok(/الصافي/.test(text), 'مفيش سطر الصافي');
assert.ok(/٥٠٠/.test(text) || /500/.test(text), 'الصافي مش ٥٠٠: ' + text);
assert.ok(!/٦٠٠/.test(text) && !/\b600\b/.test(text), 'الصافي لسه ٦٠٠ المخزّنة: ' + text);

// ٢) المدفوع صافي بعد كاش المرتجع: ٣٠٠ − ١٠٠ = ٢٠٠، والباقي ٣٠٠
const paidLine = printed.find((p) => /المدفوع/.test(p.t));
assert.ok(paidLine, 'مفيش سطر المدفوع');
assert.ok(/٢٠٠|200/.test(paidLine.t), 'المدفوع مش ٢٠٠: ' + paidLine.t);
assert.ok(/٣٠٠|300/.test(paidLine.t), 'الباقي مش ٣٠٠: ' + paidLine.t);

// ٣) كاش المرتجع سطر كلام، مش سطر في عمود الجمع
const cashNote = printed.find((p) => /كاش اترد للعميل/.test(p.t));
assert.ok(cashNote, 'مفيش سطر كاش اترد للعميل');
assert.ok(!/المرتجعات/.test(cashNote.t), 'سطر الكاش اتخلط بالمرتجعات');

// ٤) الصافي − المدفوع = الباقي (الحساب اللي على الورق)
assert.equal(money.net - money.paidNet, money.remaining, 'الورق مش بيتجمع');

// ٥) الأرقام جاية من نفس دالة الشاشة
assert.equal(money.paidNet, 200);
assert.equal(money.net, 500);
assert.equal(money.remaining, 300);

console.log('✓ receipt-money: الحرارية بتطبع نفس أرقام الشاشة (صافي ٥٠٠ · مدفوع ٢٠٠ · باقي ٣٠٠)');
