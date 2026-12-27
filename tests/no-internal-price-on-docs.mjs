// عيب: «تقديري — محسوب من التكلفة + ٣٠٪» كان بيطلع على ورقة العميل
import assert from 'node:assert/strict';
import fs from 'node:fs';

const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const steps = fs.readFileSync(new URL('../steps.js', import.meta.url), 'utf8');

// النص الداخلي بيتولد في مكان واحد
assert.match(steps, /مقترح — التكلفة \+/, 'الوسم الداخلي لسه موجود للشاشات الداخلية');

// شاشة الفاتورة (ورقة العميل) ما تستخدمش الوسم الداخلي خالص
const start = app.indexOf('function viewInvoice(');
assert.ok(start > 0, 'شاشة الفاتورة موجودة');
const end = app.indexOf('\nfunction viewInvoices(', start);
const invoiceView = app.slice(start, end > start ? end : start + 60000);
assert.ok(!/priceEstimateTag\(/.test(invoiceView), 'شاشة الفاتورة ممنوع فيها الوسم الداخلي (تكلفة/هامش)');
assert.ok(!/priceEstimate(?:Short|Tag)\(/.test(invoiceView), 'شاشة الفاتورة مفيش فيها أي وسم تقديري — ورقة العميل (قرار ٢٥ ديسمبر)');

// الوسم الداخلي مستخدم في شاشة الأمر بس (مكان صاحب الورشة)
const uses = [...app.matchAll(/priceEstimateTag\(/g)].length;
assert.equal(uses, 1, 'الوسم الداخلي مكان واحد بس (شاشة الأمر)');

// ولا نص بيشرح الهامش/التكلفة جوه مستندات الطبع
// قوالب الطبع: أي ملف بيبني مستند للعميل ما فيهوش تكلفة ولا هامش
for (const f of ['printdoc.js', 'share.js', 'invoice.js']) {
  let src = '';
  try { src = fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'); } catch { continue; }
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  assert.ok(!/محسوب من التكلفة|markupPctOnCost|marginPctOfSale/.test(code), `${f}: ممنوع تكلفة أو هامش في مستند عميل`);
}

console.log('\n✓ 6 اختبار ناجح (مفيش حساب داخلي على ورقة العميل)\n');
