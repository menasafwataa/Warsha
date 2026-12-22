// قاموس الواجهة ممنوع يحتوي اسم عميل أو أي بيانات مينا.
// «وليد عادل ← Walid Adel» كانت في القاموس، وده معناه إن فاتورته تطلع باسم تاني في الإنجليزي.
import assert from 'node:assert/strict';
import { AR_EN } from '../en-extra.js';

const DATA_NAMES = ['وليد عادل', 'عميل تجريبي', 'عميل إلغاء تجريبي', 'شركة النور للأثاث', 'عميل مستورد', 'عميل أول تشغيل'];
for (const n of DATA_NAMES) {
  assert.equal(AR_EN[n], undefined, `اسم بيانات في القاموس: ${n}`);
}
console.log('\n✓ ' + DATA_NAMES.length + ' اختبار ناجح (مفيش أسماء عملاء في القاموس)\n');
