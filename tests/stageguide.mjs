// ورقة تعليمات كل مرحلة: خطوات وتأكيدات لكل مرحلة، وتعديل الورشة بيتطبق.
import { STAGE_KEYS, STAGE_NAMES, DEFAULT_GUIDES, guideFor, guideRows, allGuides, setGuide } from '../stageguide.js';

let pass = 0, fail = 0;
const ok = (n, c) => { c ? pass++ : (fail++, console.log('FAIL', n)); };

ok('four stages', STAGE_KEYS.join() === 'cut,assembly,glazing,qc');
for (const k of STAGE_KEYS) {
  ok(`${k} has name`, !!STAGE_NAMES[k]);
  ok(`${k} has steps`, DEFAULT_GUIDES[k].steps.length >= 3);
  ok(`${k} has checks`, DEFAULT_GUIDES[k].checks.length >= 3);
}

const order = { id: 'o1', label: 'أمر ١', customer: { name: 'وليد عادل' } };
const units = [{ widthCm: 120, heightCm: 200, system: 'sliding', color: 'أبيض', leaves: 2 }];
const g = guideFor('cut', { order, units });
ok('title', g.title.includes('القص'));
ok('order label', g.orderLabel === 'أمر ١');
ok('customer', g.customer === 'وليد عادل');
ok('unit row', g.units[0].size === '120×200' && g.units[0].no === 1);
ok('not edited', g.edited === false);

// مرحلة غير معروفة بترجع القص
ok('unknown stage falls back', guideFor('nope', {}).stage === 'cut');

// الصفوف: خطوات + تأكيدات بخانة ☐
const rows = guideRows(g);
ok('rows count', rows.length === g.steps.length + g.checks.length);
ok('check row has box', rows.some((r) => r.cells[1] === 'تأكيد' && r.cells[3] === '☐'));
ok('step row', rows.some((r) => r.cells[1] === 'خطوة'));

// كل المراحل
const all = allGuides({ order, units });
ok('all four', all.length === 4);

// تعديل الورشة
const guides = setGuide({}, 'glazing', { steps: ['خطوة الورشة'], checks: ['تأكيد الورشة'] });
const custom = guideFor('glazing', { guides, order, units });
ok('custom steps used', custom.steps[0] === 'خطوة الورشة' && custom.steps.length === 1);
ok('edited flag', custom.edited === true);
ok('other stages default', guideFor('qc', { guides }).steps[0] === DEFAULT_GUIDES.qc.steps[0]);
ok('empty steps ignored', setGuide({}, 'cut', { steps: ['', '  '] }).cut.steps.length === 0);
ok('falls back when empty', guideFor('cut', { guides: setGuide({}, 'cut', { steps: [''] }) }).steps.length === DEFAULT_GUIDES.cut.steps.length);

// الوحدات بتوصل زي ما هي؛ عرض اسم النوع مسؤولية الشاشة (systemName)
ok('units passed through', guideFor('cut', { order, units }).units.length === units.length);
ok('display name kept', guideFor('cut', { order, units: [{ widthCm: 120, heightCm: 200, systemName: 'شباك سحّاب' }] }).units[0].systemName === 'شباك سحّاب');

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
