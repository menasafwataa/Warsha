// مرتجع على فاتورة من غير ضريبة: مفيش سطر «ضريبة مرتجعة: ٠»
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
const start = app.indexOf('function viewSaleReturn(');
const body = app.slice(start, app.indexOf('// ===== مرتجع شراء', start));
assert.ok(/if\(!\(Number\(rt\.amount\)>0\)\) return `\$\{gross\}\\n\$\{t\('ret\.noTaxNote'\)\}`/.test(body), 'المعاينة لسه بتعرض سطر ضريبة صفر');
assert.ok(i18n.includes("'ret.noTaxNote': 'الفاتورة دي من غير ضريبة"), 'المفتاح العربي ناقص');
assert.ok(i18n.includes("'ret.noTaxNote': 'This invoice carries no VAT"), 'المفتاح الإنجليزي ناقص');
console.log('\n✓ 3 اختبار ناجح (مرتجع بدون ضريبة)\n');
