// مرتجع شراء لمورد من غير أي مشتريات = رصيد دائن من الهوا
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { supplierTotals } from '../payments.js';

// مورد من غير مشتريات: البرنامج لازم يوقف ويسأل
const empty = supplierTotals({ openingBalance: 0 }, []);
assert.equal(empty.purchases, 0);

const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const start = app.indexOf("$('#pretf', root)");
const end = app.indexOf('function viewPurchases(', start);
const seg = app.slice(start, end);
assert.ok(/totals\.purchases\) > 0/.test(seg), 'فيه فحص للمشتريات قبل الحفظ');
assert.ok(seg.includes('pur.returnNoPurchasesAsk'), 'بيسأل قبل ما يسجل');
assert.ok(seg.includes('pur.returnNoPurchasesStop'), 'وبيقول ليه ما اتسجلش لو رفض');
assert.ok(seg.indexOf('returnNoPurchasesAsk') < seg.indexOf("db.put('returns'"), 'السؤال قبل الكتابة');

console.log('\n✓ 4 اختبار ناجح (مرتجع بدون مشتريات)\n');
