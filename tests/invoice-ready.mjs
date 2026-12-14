import assert from 'node:assert/strict';
// «تحويل لفاتورة»: يا بيشتغل، يا بيقول السبب وفين الحل — مفيش زرار صامت.
import { readFileSync } from 'node:fs';
import { invoiceReadiness, invoiceFromOrder } from '../invoice.js';

let pass = 0; const fails = [];
const ok = (n, c, x = '') => { c ? pass++ : fails.push(n + (x ? ' — ' + x : '')); };

// ١) أمر من غير إجمالي: مش جاهز، والسبب واضح، والحل في الإعدادات
{
  const r = invoiceReadiness({ id: 'o1', total: null });
  ok('أمر من غير إجمالي = مش جاهز', r.ok === false, JSON.stringify(r));
  ok('السبب no-total', r.why === 'no-total', String(r.why));
  ok('الحل بيوصل لسعر المتر', r.fix === '#/settings', String(r.fix));
}

// ٢) أمر بإجمالي: جاهز
{
  const r = invoiceReadiness({ id: 'o2', total: 1500 });
  ok('أمر بإجمالي = جاهز', r.ok === true, JSON.stringify(r));
}

// ٣) أمر اتحوّل قبل كده: مش جاهز، والحل يفتح الفاتورة
{
  const r = invoiceReadiness({ id: 'o3', total: 900, invoiceId: 'inv-9' });
  ok('أمر متحوّل = مش جاهز', r.ok === false && r.why === 'has-invoice', JSON.stringify(r));
  ok('الحل بيفتح الفاتورة', r.fix === '#/invoice/inv-9', String(r.fix));
}

// ٤) نفس الحارس جوه المحرك: invoiceFromOrder بيرفض من غير إجمالي (مش بيعمل فاتورة صفر)
{
  let threw = '';
  try { invoiceFromOrder({ id: 'o4', total: null, units: [] }, 1, {}); } catch (e) { threw = e.message; }
  ok('المحرك بيرفض الأمر من غير إجمالي', /من غير إجمالي/.test(threw), threw);
}

// ٥) الشاشة بتستخدم الحارس: الزرار بيتعطّل وبيوري السبب والحل
{
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  ok('الشاشة بتقرأ invoiceReadiness', /invoiceReadiness\(o\)/.test(app));
  ok('الزرار بيتعطّل لما مش جاهز', /id="toInvoice" disabled aria-disabled="true"/.test(app));
  ok('السبب مكتوب جنب الزرار', /inv\.noTotal/.test(app) && /inv\.fixPrice/.test(app));
}

console.log(`pass ${pass}` + (fails.length ? `\nfail ${fails.length}\n- ${fails.join('\n- ')}` : ''));
process.exit(fails.length ? 1 : 0);
