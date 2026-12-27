// طريقة القياس (بالقطعة / بالمساحة) بتتحفظ على الوحدة وقت إنشائها.
// تغيير طريقة النوع في الإعدادات بعدين ما بيغيّرش حساب أمر قديم ولا خطة قصه.
import assert from 'node:assert';
import { defaultUnit, unitInput, orderRecord } from '../model.js';
import { buildAny } from '../cost.js';
import { cloneSettings, DEFAULT_SETTINGS } from '../settings.js';

const settings = cloneSettings();
// الاختبار ده محتاج قطاع بسيط للحساب. cloneSettings بقى بيشيل القطاع المرجعي
// (بيانات تعليمية)، فبنضيفه هنا صريح عشان الاختبار يفضل بيختبر الحساب مش الـseed.
settings.profileSystems = settings.profileSystems || {};
settings.profileSystems.ref = JSON.parse(JSON.stringify(DEFAULT_SETTINGS.profileSystems.ref));
settings.defaultProfileSystem = 'ref';
settings.systems = settings.systems || {};
settings.systems.sliding = { ...(settings.systems.sliding || {}), calc: 'pieces' };

const u = defaultUnit(settings, 'sliding');
assert.equal(u.calc, 'pieces', 'الوحدة الجديدة لازم تاخد طريقة النوع وقت إنشائها');

// النوع اتحوّل للمساحة بعدين: الوحدة القديمة بتحتفظ بطريقتها
settings.systems.sliding = { ...settings.systems.sliding, calc: 'sheets' };
assert.equal(unitInput(u).calc, 'pieces', 'unitInput ضيّعت طريقة الوحدة');
const realProfile = settings.defaultProfileSystem
  || Object.keys(settings.profileSystems || {})[0] || '';
const built = buildAny(unitInput({ ...u, widthCm: 200, heightCm: 120, profileSystem: realProfile }), settings);
assert.equal(built.kind, 'pieces', 'وحدة قديمة اتحسبت بالمساحة بعد تغيير الإعداد');

// أمر قديم من غير calc: بيتختم بطريقة النوع وقت الحفظ
const rec = orderRecord(
  { id: 'o1', customerId: 'c1', units: [{ id: 'u1', system: 'sliding', widthCm: 200, heightCm: 120 }] },
  { lines: [], total: 0 },
  settings
);
assert.equal(rec.units[0].calc, 'sheets', 'الحفظ مش بيختم طريقة القياس على الوحدة');

// وحدة مسجلة بطريقتها: الحفظ ما بيغيّرهاش
const rec2 = orderRecord(
  { id: 'o2', customerId: 'c1', units: [{ id: 'u2', system: 'sliding', widthCm: 200, heightCm: 120, calc: 'pieces' }] },
  { lines: [], total: 0 },
  settings
);
assert.equal(rec2.units[0].calc, 'pieces', 'الحفظ غيّر طريقة وحدة مسجلة');

// مفيش إعدادات: الافتراضي بالقطعة
const rec3 = orderRecord({ id: 'o3', units: [{ id: 'u3', system: 'sliding' }] }, { lines: [], total: 0 });
assert.equal(rec3.units[0].calc, 'pieces', 'من غير إعدادات لازم الافتراضي بالقطعة');
console.log('✓ اختبارات لقطة طريقة القياس ناجحة');
