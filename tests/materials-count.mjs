// شاشة الخامات: العدد اللي في القايمة هو نفسه اللي في التفاصيل — مصدر واحد.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { materialList, settingsForMaterial } from '../materials.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };
const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

const settings = {
  materials: {
    aluminium: { name: 'ألوميتال', salePerM2: 0 },
    pvc: { name: 'PVC', profileSystems: { pv1: { name: 'PV1' } } }
  },
  profileSystems: { p1: { name: 'A' }, p2: { name: 'B' }, p3: { name: 'C' } },
  pricing: { salePerM2: 0 }
};

const list = materialList(settings);
const alu = list.find((m) => m.key === 'aluminium');
const pvc = list.find((m) => m.key === 'pvc');
assert.equal(alu.profiles, 3, 'عدد قطاعات الألوميتال في القايمة غلط: ' + alu.profiles);
assert.equal(pvc.profiles, 1, 'عدد قطاعات PVC في القايمة غلط: ' + pvc.profiles);
ok('القايمة بتعدّ القطاعات اللي الحساب بيمشي عليها فعلًا (ألوميتال ٣ · PVC ١)');

// نفس الرقم اللي شاشة التفاصيل بتعرضه
for (const key of ['aluminium', 'pvc']) {
  const effective = Object.keys(settingsForMaterial(settings, key).profileSystems || {}).length;
  const shown = list.find((m) => m.key === key).profiles;
  assert.equal(shown, effective, `العدد في القايمة (${shown}) مش زي التفاصيل (${effective}) للخامة ${key}`);
}
ok('العدد في القايمة = العدد في التفاصيل');

const app = read('app.js');
// التفاصيل بتقرا القطاعات الفعلية، وبتكتب فيها — مش في مالك فاضي
assert.ok(/const psRef = ownPs \? m\.profileSystems : \(state\.settings\.profileSystems \|\| \{\}\)/.test(app), 'التفاصيل لسه بتقرا مالك الخامة الفاضي');
assert.ok(!/const p = m\.profileSystems\[k\];/.test(app), 'الحفظ لسه بيكتب في مالك الخامة الفاضي');
assert.ok(app.includes("mat.psCatalogue"), 'مفيش سطر بيقول إن القطاعات من الكتالوج');
assert.ok(!app.includes('مفيش قطاعات مسجلة للخامة دي'), 'النص القديم المضلّل لسه موجود');
ok('التفاصيل بتعرض القطاعات الفعلية وتقول مصدرها');

const i18n = read('i18n.js');
for (const k of ['mat.psOwn', 'mat.psCatalogue', 'mat.psNone']) {
  const hits = [...i18n.matchAll(new RegExp(`'${k}':`, 'g'))].length;
  assert.equal(hits, 2, 'المفتاح ' + k + ' مش في اللغتين');
}
ok('النصوص بالعربي والإنجليزي');

console.log(`\n${n} اختبار ناجح (عدد قطاعات الخامات)`);
