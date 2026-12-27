// فاتورة فيها مرتجع كاش: الشاشة والورق لازم يطلعوا نفس الأرقام، والسطور تتجمع.
// العيب اللي اتصلح: الصافي كان بيتقرا من inv.net المخزّن، فكان ٦٠٠ والمرتجعات −٣٠٠ (٨٠٠−٣٠٠=٥٠٠)،
// وكاش المرتجع ماكانش ليه سطر خالص.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { invoiceMoneyLines } from '../invoice.js';

const inv = (total) => ({ id: 'i1', total, itemsTotal: total, extrasTotal: 0, lines: [], extras: [] });
const pay = (amount) => ({ id: 'p1', invoiceId: 'i1', amount, method: 'cash' });
const ret = (amount, refund, id) => ({ id, kind: 'sale', invoiceId: 'i1', amount, refund });

// ١) ١٠٠٠ · مرتجع ١٠٠ على الحساب + ١٠٠ كاش · دفعة ٤٠٠ → صافي ٩٠٠ · كاش +١٠٠ · باقي ٦٠٠
{
  const L = invoiceMoneyLines(inv(1000), [ret(100, 'account', 'r1'), ret(100, 'cash', 'r2')], [pay(400)]);
  assert.equal(L.total, 1000, 'الإجمالي');
  assert.equal(L.returned, 200, 'المرتجعات = ٢٠٠');
  assert.equal(L.cashBack, 100, 'كاش اترد = ١٠٠');
  assert.equal(L.net, 800, 'الصافي = ١٠٠٠ − ٢٠٠');
  assert.equal(L.paid, 400, 'المدفوع');
  assert.equal(L.remaining, 500, 'الباقي = ٨٠٠ + ١٠٠ − ٤٠٠');
  assert.equal(L.net + L.cashBack - L.paid, L.remaining, 'السطور بتتجمع');
}

// ١ب) حالة البلاغ بالحرف: ١٠٠٠ · مرتجع كاش ١٠٠ · دفعة ٤٠٠ → صافي ٩٠٠ · كاش +١٠٠ · باقي ٦٠٠
{
  const L = invoiceMoneyLines(inv(1000), [ret(100, 'cash', 'r1')], [pay(400)]);
  assert.equal(L.returned, 100);
  assert.equal(L.cashBack, 100);
  assert.equal(L.net, 900, 'الصافي = ١٠٠٠ − ١٠٠');
  assert.equal(L.remaining, 600, 'الباقي = ٩٠٠ + ١٠٠ − ٤٠٠');
  assert.equal(L.net + L.cashBack - L.paid, L.remaining, 'السطور بتتجمع');
}

// ٢) ٨٠٠ · مرتجع ٣٠٠ (٢٠٠ حساب + ١٠٠ كاش) · دفعة ٣٠٠ → صافي ٥٠٠ · باقي ٣٠٠
{
  const L = invoiceMoneyLines(inv(800), [ret(200, 'account', 'r1'), ret(100, 'cash', 'r2')], [pay(300)]);
  assert.equal(L.net, 500, 'الصافي = ٨٠٠ − ٣٠٠');
  assert.equal(L.cashBack, 100);
  assert.equal(L.remaining, 300, 'الباقي');
  assert.equal(L.net + L.cashBack - L.paid, L.remaining, 'السطور بتتجمع');
}

// ٣) من غير مرتجع كاش: مفيش سطر كاش والصافي = الإجمالي − المرتجعات
{
  const L = invoiceMoneyLines(inv(500), [ret(50, 'account', 'r1')], [pay(100)]);
  assert.equal(L.cashBack, 0, 'مفيش كاش');
  assert.equal(L.net, 450);
  assert.equal(L.remaining, 350);
}

// ٤) رقم مخزّن قديم على الفاتورة مايتقراش: net/paid/remaining المخزّنة غلط عن قصد
{
  const stale = { ...inv(1000), net: 1000, paid: 0, remaining: 1000 };
  const L = invoiceMoneyLines(stale, [ret(100, 'cash', 'r1')], [pay(400)]);
  assert.equal(L.net, 900, 'الصافي = الإجمالي − المرتجعات (١٠٠)');
  assert.equal(L.paid, 400, 'المدفوع من مستندات الدفع مش من الرقم المخزّن');
  assert.equal(L.remaining, 600, 'الباقي = ١٠٠٠ + ١٠٠ − ٤٠٠');
}

// ٥) الورق (invoicePdfDoc) بياخد نفس الأرقام من نفس الدالة — مش حساب تاني
{
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const pdf = app.slice(app.indexOf('function invoicePdfDoc('));
  const body = pdf.slice(0, pdf.indexOf('function ', 10));
  assert.match(body, /invoiceMoneyLines\(/, 'الورق بيقرا من invoiceMoneyLines');
  assert.doesNotMatch(body, /inv\.net(?!Line)/, 'الورق مش بيقرا net المخزّنة');
  assert.doesNotMatch(body, /inv\.remaining(?!\w)/, 'الورق مش بيقرا remaining المخزّنة');
  const screen = app.slice(app.indexOf('function viewInvoice('));
  const sbody = screen.slice(0, screen.indexOf('\nfunction ', 10));
  assert.match(sbody, /invoiceMoneyLines\(/, 'الشاشة بتقرا من نفس الدالة');
}

console.log('✓ inv-cash-refund: كل الأرقام بتتجمع، والشاشة والورق من دالة واحدة');
