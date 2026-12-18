// المصادر المشتركة لازم تشاور على نفس المستندات. لو واحد منهم جاب مصفوفة تانية،
// نفس المرتجع أو المصروف بيتحسب مرتين أو ما بيتحسبش خالص.
import { readFileSync } from 'node:fs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const fnBody = (name) => {
  const i = app.indexOf(`function ${name}(`);
  if (i < 0) return '';
  const j = app.indexOf('\n}', i);
  return app.slice(i, j);
};

const stock = fnBody('stockDocs');
const treasury = fnBody('treasuryDocs');
const billing = fnBody('billingDocs');
const payroll = fnBody('payrollDocs');

ok(!!stock && !!treasury && !!billing && !!payroll, 'الأربع دوال موجودين');
// نفس المستند بنفس الاسم في كل دالة بتجمعه
const pairs = [
  ['returns', [stock, treasury, billing]],
  ['payments', [treasury, billing]],
  ['expenses', [treasury, payroll]],
];
for (const [key, fns] of pairs) {
  ok(fns.every((f) => new RegExp(key + ': state\\.' + key).test(f)), `«${key}» بيتجمع من state.${key} في كل دالة`);
}
// الخزنة والمخزون ما بيجمعوش المرتجعات بشكل مختلف
ok(/returns: state\.returns \|\| \[\]/.test(stock) && /returns: state\.returns \|\| \[\]/.test(treasury) && /returns: state\.returns \|\| \[\]/.test(billing),
  'المرتجعات بنفس الشكل في المخزون والخزنة والفلوس');
// الفواتير بتتجمع مرة واحدة
ok((app.match(/invoices: state\.invoices \|\| \[\]/g) || []).length === 1, 'الفواتير بتتجمع في مكان واحد بس');
ok(/function reportDocs\(\)/.test(app), 'فيه reportDocs() لمدخلات التقارير');
ok((app.match(/reportDocs\(\)/g) || []).length >= 2, 'reportDocs مستخدمة في شاشة التقارير والمساعد');
// بند ١٦: ربح واحد للشاشات التلاتة — اللوحة والمصاريف والمساعد من نفس الدالة
ok(/salesReport: \(\) => \{[\s\S]{0,220}workshopMonthProfit\(month\)/.test(app), 'ربح اللوحة من workshopMonthProfit (نفس المصدر)');
ok(/request\.kind==='profit'[\s\S]{0,1200}workshopMonthProfit/.test(app), 'ربح المساعد من workshopMonthProfit');
ok(!/salesReport: \(\) => \{[\s\S]{0,220}rangeReport\(/.test(app), 'ربح اللوحة مش من تقرير الفترة (كان بيطلع رقم مختلف)');
ok(/const docs = reportDocs\(\);/.test(app), 'شاشة التقارير بتاخد مدخلاتها من reportDocs');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (المصادر المشتركة متطابقة)`);
