// الشيكات في الخزنة كانت بتتعرض بعملة الورشة مش بعملة الشيك
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { treasuryLedger } from '../treasury.js';

const S = { currency: 'USD', accounts: [{ id: 'a1', name: 'خزنة', kind: 'cash', opening: 0 }] };
const led = treasuryLedger(S, {
  payments: [{ id: 'p1', amount: 5000, currency: 'EGP', method: 'cheque', chequeStatus: 'pending', accountId: 'a1' }]
});
const p = led.cheques.list[0];
assert.equal(p.currency, 'EGP', 'الشيك مسجل جنيه — المستند هو المصدر');

// الواجهة بتقرا عملة الشيك نفسها، ومجموع الشيكات بيتقسم بعملاته
const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const start = app.indexOf('function viewTreasury(');
const end = app.indexOf('\nfunction ', start + 10);
const view = app.slice(start, end > start ? end : start + 60000);
assert.ok(view.includes('egpIn(p, p.amount)'), 'الشيك بيتعرض بعملته');
assert.ok(!/chq\.pendingTotal[\s\S]{0,80}egp\(/.test(view), 'مجموع الشيكات مش بعملة الورشة');
assert.ok(view.includes('chqTotalsHtml('), 'فيه دالة جمع بعملات الشيكات');
assert.ok(/function chqTotalsHtml/.test(app), 'الدالة موجودة');

console.log('\n✓ 5 اختبار ناجح (شيكات بعملتها)\n');
