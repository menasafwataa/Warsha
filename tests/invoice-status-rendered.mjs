// أي شاشة بتعرض حالة فاتورة لازم تحسبها من invoiceStatus (اللي بياخد من invoiceLinesOf)،
// مش تقرا الحقل المخزّن — الحقل القديم ممكن يكون 'empty' غلط.
import { readFileSync } from 'node:fs';
import { invoiceStatus } from '../invoice.js';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
if (/STATUS_LABEL\[(i|inv)\.status\]/.test(app)) { console.log('FAIL stored-status-label'); process.exit(1); }
if (/t\('status\.' \+ (i|inv)\.status/.test(app)) { console.log('FAIL stored-status-text'); process.exit(1); }
const count = (app.match(/invoiceStatus\((i|inv)\)/g) || []).length;
if (count < 4) { console.log('FAIL few-sites', count); process.exit(1); }
// الفاتورة القديمة اللي اتخزن عليها empty وفيها بند: الحالة المعروضة لازم تكون مدفوعة
if (invoiceStatus({ total: -114, lines: [{ name: 'تصحيح' }], status: 'empty' }) !== 'paid') { console.log('FAIL stale-field'); process.exit(1); }
console.log('ok');
