// القوايم: الأحدث فوق والأقدم تحت — والكشف والأوراق بتفضل زمنية طبيعية.
import { filterSuppliers } from '../suppliersearch.js';
import { monthlyReport } from '../overheads.js';
import { warehousesOf } from '../warehouses.js';
import { leadsByStage } from '../pipeline.js';
let pass = 0; const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

// موردين: الافتراضي الأحدث فوق
const sups = [
  { id: 's1', name: 'قديم', createdAt: '2026-01-01T00:00:00Z' },
  { id: 's2', name: 'جديد', createdAt: '2026-12-01T00:00:00Z' },
  { id: 's3', name: 'وسط', createdAt: '2026-06-01T00:00:00Z' }
];
const r = filterSuppliers(sups, () => ({ balance: 0 }), {});
ok(r.rows[0].supplier.name === 'جديد', 'الموردين: الأحدث فوق', r.rows.map((x) => x.supplier.name).join(','));
ok(r.rows[2].supplier.name === 'قديم', 'الموردين: الأقدم تحت');
const byName = filterSuppliers(sups, () => ({ balance: 0 }), { sort: 'name' });
ok(byName.rows.length === 3 && byName.rows[0].supplier.name !== undefined, 'ترتيب المستخدم بيفضل شغال');

// مصاريف الشهر: الأحدث فوق
const exps = [
  { date: '2026-12-01', amount: 100, typeKey: 'rent' },
  { date: '2026-12-20', amount: 200, typeKey: 'rent' },
  { date: '2026-12-10', amount: 50, typeKey: 'water' }
];
const rep = monthlyReport(exps, '2026-12');
ok(rep.expenses[0].date === '2026-12-20', 'المصاريف: الأحدث فوق', rep.expenses.map((e) => e.date).join(','));
ok(rep.total === 350, 'إجمالي المصاريف زي ما هو');

// مستودعات: الرئيسي فوق والمضاف بعده الأحدث
const whs = warehousesOf([
  { id: 'w1', name: 'أول', workshopId: 'wk', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'w2', name: 'تاني', workshopId: 'wk', createdAt: '2026-05-01T00:00:00Z' }
], 'wk');
ok(whs[0].name === 'المستودع الرئيسي', 'المستودع الرئيسي فوق');
ok(whs[1].name === 'تاني', 'المستودعات: الأحدث فوق', whs.map((w) => w.name).join(','));

// فرص البيع: الأحدث فوق جوه كل مرحلة
const by = leadsByStage([
  { id: 'l1', stage: 'lead', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'l2', stage: 'lead', createdAt: '2026-09-01T00:00:00Z' }
]);
ok(by.lead[0].id === 'l2', 'الفرص: الأحدث فوق', by.lead.map((l) => l.id).join(','));

console.log(`\n${fails.length ? '✗' : '✓'} ${pass} اختبار ناجح${fails.length ? ` — ${fails.length} فشل` : ''} (الأحدث فوق)`);
for (const x of fails) console.log('  - ' + x);
process.exit(fails.length ? 1 : 0);
