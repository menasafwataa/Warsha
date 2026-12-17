// اختبارات أنظمة القطاعات الجديدة
import assert from 'node:assert/strict';
import { NEW_PROFILES, pendingProfiles, toProfileSystem, addProfile, profileNeedsNumbers, profileAddWarning, KATRA_DOC } from '../newprofiles.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

t('أنظمة السوق + قطاعات الملف المرجعي', () => {
  // الخمسة الأصلية زي ما هي، والزيادة من ملف التخصيمات (١٧ ديسمبر ٢٠٢٦)
  assert.equal(NEW_PROFILES.length, 15);
  assert.deepEqual(NEW_PROFILES.slice(0, 5).map((p) => p.key), ['katra_s120', 'katra_c70', 'uae_aluminium', 'yemeni_aluminium', 'z_no_pocket']);
  assert.deepEqual(NEW_PROFILES.slice(5).map((p) => p.key), ['ps4800_door', 'ps4800_window', 'saad_casement', 'saad_door', 'valve_large', 'valve_mini', 'volcano70', 'volcano120', 'teknal', 'shutter']);
});

t('القطاعات الناقصة تتضاف فاضية من غير أرقام', () => {
  for (const key of ['volcano70', 'volcano120', 'teknal', 'shutter']) {
    const p = NEW_PROFILES.find((x) => x.key === key);
    assert.equal(p.needsNumbers, true);
    assert.deepEqual(p.rules, {});
  }
  const v = NEW_PROFILES.find((x) => x.key === 'valve_large');
  assert.equal(v.deductionId, 'valve');
  assert.equal(v.rules.sliding[2].sashW.offset, 2.2); // ٢٢ مم
  assert.equal(v.strict, true);
});

t('كاترا بأرقام منشورة ومصدرها مكتوب', () => {
  const k = NEW_PROFILES.find((p) => p.key === 'katra_s120');
  assert.equal(k.source, 'published');
  assert.equal(k.sourceUrl, KATRA_DOC);
  const r = k.rules.sliding[2];
  assert.equal(r.sashW.offset, 1.4); // ١٤ مم
  assert.equal(r.sashW.div, 2);
  assert.equal(r.sashH.offset, -7.2); // ٧٢ مم
  assert.match(r.sourceLabel, /كاترا/);
});

t('مفصلي كاترا بأرقامه', () => {
  const k = NEW_PROFILES.find((p) => p.key === 'katra_c70');
  const r = k.rules.casement[2];
  assert.equal(r.sashW.offset, -6); // ٦٠ مم
  assert.equal(r.sashH.offset, -5.2); // ٥٢ مم
});

t('الأنظمة اللي مفيش لها جدول مفيش فيها أرقام', () => {
  for (const key of ['uae_aluminium', 'yemeni_aluminium', 'z_no_pocket']) {
    const p = NEW_PROFILES.find((x) => x.key === key);
    assert.equal(p.source, 'workshop');
    assert.equal(p.needsNumbers, true);
    assert.deepEqual(p.rules, {});
    assert.equal(p.sourceUrl, null);
  }
});

t('كاترا محتاج تأكيد الأساس', () => {
  const k = NEW_PROFILES.find((p) => p.key === 'katra_s120');
  assert.equal(k.basis, 'opening');
  assert.equal(k.basisConfirm, true);
  assert.match(profileAddWarning(k), /الفتحة \+ ١١٦/);
});

t('التحويل لشكل الإعدادات', () => {
  const ps = toProfileSystem(NEW_PROFILES[0]);
  assert.equal(ps.source, 'published');
  assert.equal(ps.sourceUrl, KATRA_DOC);
  assert.equal(ps.basis, 'opening');
  assert.ok(ps.rules.sliding[2]);
  assert.equal(ps.pricePerKg, null); // السعر بيتسجل من الورشة
});

t('الإضافة مابتحولش الأصل', () => {
  const base = { profileSystems: { mac_jumbo100: { name: 'MAC' } } };
  const next = addProfile(base, NEW_PROFILES[2]);
  assert.ok(next.profileSystems.uae_aluminium);
  assert.equal(base.profileSystems.uae_aluminium, undefined);
  assert.ok(next.profileSystems.mac_jumbo100);
});

t('اللي اتضاف مايتعرضش تاني', () => {
  const next = addProfile({ profileSystems: {} }, NEW_PROFILES[1]);
  const pend = pendingProfiles(next);
  assert.equal(pend.length, NEW_PROFILES.length - 1);
  assert.equal(pend.some((p) => p.key === 'katra_c70'), false);
});

t('نظام من غير أرقام بيتقال إنه محتاج أرقام', () => {
  assert.equal(profileNeedsNumbers(toProfileSystem(NEW_PROFILES[2])), true);
  assert.equal(profileNeedsNumbers(toProfileSystem(NEW_PROFILES[0])), false);
});

t('تحذير النظام اللي بدون أرقام', () => {
  assert.match(profileAddWarning(NEW_PROFILES[3]), /مفيش أرقام منشورة/);
});

console.log(`\n✓ ${pass} اختبار ناجح (أنظمة جديدة)`);
