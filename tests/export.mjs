import assert from 'node:assert/strict';
import { csvCell, toCSV, csvBlobText, csvFileName, datasets } from '../export.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

t('الخلية العادية زي ما هي', () => {
  assert.equal(csvCell('شباك'), 'شباك');
  assert.equal(csvCell(500), '500');
  assert.equal(csvCell(null), '');
});

t('الفاصلة والتنصيص بيتحموا', () => {
  assert.equal(csvCell('أحمد, سامي'), '"أحمد, سامي"');
  assert.equal(csvCell('قال "تم"'), '"قال ""تم"""');
  assert.equal(csvCell('سطر\nتاني'), '"سطر\nتاني"');
});

t('CSV بأعمدة وصفوف', () => {
  const csv = toCSV([{ key: 'a', name: 'الاسم' }, { key: 'b', name: 'المبلغ' }], [{ a: 'أحمد', b: 100 }, { a: 'سامي', b: 200 }]);
  assert.equal(csv.split('\r\n').length, 3);
  assert.match(csv, /^الاسم,المبلغ/);
});

t('BOM بيتضاف عشان Excel يقرا العربي', () => {
  assert.equal(csvBlobText('a,b')[0], '\uFEFF');
});

t('اسم الملف', () => {
  assert.equal(csvFileName('أعمار الديون', '2026-12-12'), 'أعمار-الديون-2026-12-12.csv');
  assert.match(csvFileName('a/b:c', '2026-12-12'), /\.csv$/);
});

const state = {
  settings: {},
  customers: [{ id: 'c1', name: 'أحمد', phone: '0100' }],
  orders: [{ id: 'o1', date: '2026-12-01', customer: { name: 'أحمد' }, areaM2: 12.5, sale: 9000, status: 'new' }],
  invoices: [{ id: 'i1', date: '2026-12-02', customer: { name: 'أحمد' }, total: 5000, paid: 2000 }],
  payments: [{ id: 'p1', date: '2026-12-03', amount: 2000, method: 'cash', invoiceId: 'i1' }],
  suppliers: [{ id: 's1', name: 'الأمل', category: 'زجاج' }],
  deliveries: [{ date: '2026-12-01', profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 10, totalKg: 90 }],
  returns: [], expenses: [{ date: '2026-12-01', type: 'كهربا', amount: 300 }],
  workers: [{ id: 'w1', name: 'علي', wageType: 'daily', rate: 300 }],
  wages: [{ date: '2026-12-05', workerName: 'علي', kind: 'advance', amount: 500 }],
  attendance: [{ date: '2026-12-01', workerId: 'w1', status: 'present', hours: 8 }]
};

t('كل تقرير ليه مجموعة بيانات', () => {
  const ds = datasets(state, {
    stockBalances: [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', barsLeft: 7, offcutMmLeft: 0 }],
    aging: { customers: [{ customerName: 'أحمد', d0: 3000, d31: 0, d61: 0, d90: 0, total: 3000 }] },
    payroll: { rows: [{ name: 'علي', dueTotal: 750, advances: 500, paid: 0, net: 250 }] },
    reservations: { rows: [{ label: 'أمر ١', need: 2, reserved: 2, short: 0 }] },
    glass: { lines: [{ glassName: 'دوبل', wCm: 100, hCm: 150, qty: 2, areaM2: 3 }] },
    painting: { rows: [{ batch: { date: '2026-12-01' }, sent: 14, accepted: 10, rejected: 1, pending: 3, cost: 600 }] },
    reports: { salesRows: [{ label: 'الإيراد', value: 1000 }], taxRows: [{ label: 'مخرجات', value: 140 }], stockRows: [{ label: 'حلق أبيض', opening: 5, in: 10, out: 3, closing: 12 }] }
  });
  assert.equal(ds.length, 20);
  assert.equal(ds.find((d) => d.key === 'customers').rows.length, 1);
  assert.equal(ds.find((d) => d.key === 'invoices').rows[0].remaining, 3000);
});

t('مجموعة البيانات بتطلع CSV سليم', () => {
  const ds = datasets(state, {});
  const inv = ds.find((d) => d.key === 'invoices');
  const csv = toCSV(inv.columns, inv.rows);
  assert.equal(csv.split('\r\n').length, 2);
  assert.match(csv, /أحمد/);
});

t('حالة فاضية = مجموعات فاضية مش خطأ', () => {
  const ds = datasets({}, {});
  assert.ok(ds.length > 0);
  assert.equal(ds.find((d) => d.key === 'customers').rows.length, 0);
});

console.log(`\n✓ ${pass} اختبار ناجح (تصدير)`);
