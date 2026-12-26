// الإيصال الحراري لازم يطبع عملة الفاتورة نفسها.
// العيب اللي الملف ده بيمنعه: فاتورة بالدولار (16,054.39 $) طلعت على الحراري «16,054.39 ج.م» —
// ورقة بتتسلّم للعميل بعملة غلط. السبب: receiptCanvas كانت بتنسّق بـegp() (عملة الورشة)
// بدل egpIn(inv, …) (عملة المستند).
import { readFileSync } from 'node:fs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const src = readFileSync(new URL('../thermal.js', import.meta.url), 'utf8');

function body(name) {
  const i = src.indexOf('export function ' + name);
  if (i < 0) return '';
  // أول «{» بعد قوس الإغلاق بتاع التوقيع — مش اللي جوه القيم الافتراضية (settings = {})
  const sig = src.indexOf(') {', i);
  const open = sig < 0 ? src.indexOf('{', i) : sig + 2;
  let depth = 0;
  for (let j = open; j < src.length; j++) {
    if (src[j] === '{') depth++;
    else if (src[j] === '}') { depth--; if (depth === 0) return src.slice(open, j + 1); }
  }
  return '';
}

const receipt = body('receiptCanvas');
ok(!!receipt, 'receiptCanvas موجود');
// egp( أو egpMinus( بدون In = عملة الورشة، مش عملة الفاتورة
ok(!/[^A-Za-z]egp\(/.test(receipt), 'الإيصال مش بينسّق بـegp( (عملة الورشة)');
ok(!/[^A-Za-z]egpMinus\(/.test(receipt), 'الإيصال مش بينسّق بـegpMinus(');
ok(/egpIn\(inv,/.test(receipt), 'الإيصال بينسّق بـegpIn(inv, …)');
ok(/egpMinusIn\(inv,/.test(receipt), 'خصم الإيصال بـegpMinusIn(inv, …)');

const work = body('workOrderRows');
ok(!!work, 'workOrderRows موجود');
ok(!/moneyCurrency\(\)\.ar/.test(work), 'أمر الشغل بياخد رمز العملة من الأمر مش من الورشة');
ok(/workshopCurrency\(\(order && order\.currency\)/.test(work), 'أمر الشغل بيقرا order.currency');

ok(/import \{ workshopCurrency \} from '\.\/currencies\.js';/.test(src), 'thermal.js بيستورد workshopCurrency');

if (fails.length) {
  console.log('✗ فشل ' + fails.length + ' اختبار (عملة الإيصال الحراري)');
  for (const f of fails) console.log('  - ' + f);
  process.exit(1);
}
console.log('✓ ' + pass + ' اختبار ناجح (عملة الإيصال الحراري)');
