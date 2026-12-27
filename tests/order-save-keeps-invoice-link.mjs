// الحفظ من شاشة التعديل ما يمسحش ربط الفاتورة (ولا الحركات المرتبطة).
import { preserveUnseenFields } from '../model.js';
const eq = (l, g, e) => { if (JSON.stringify(g) !== JSON.stringify(e)) { console.log('FAIL', l, g, e); process.exit(1); } };
const known = { id: 'o1', invoiceId: 'inv-1', invoiceAdjustments: ['inv-2'], total: 1140, stage: 'making' };
const rec = { id: 'o1', total: 900, stage: 'making', lines: [] };
preserveUnseenFields(known, rec);
eq('invoiceId kept', rec.invoiceId, 'inv-1');
eq('adjustments kept', rec.invoiceAdjustments, ['inv-2']);
eq('screen field wins', rec.total, 900);
// أمر جديد: مفيش known — مفيش إضافة
const fresh = { id: 'o2', total: 1000 };
preserveUnseenFields(null, fresh);
eq('fresh untouched', Object.keys(fresh).sort(), ['id', 'total']);
console.log('ok');
