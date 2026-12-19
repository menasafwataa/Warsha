// عيب أمني: بين صاحب الورشة بيتحفظ والقفل مش بيتفعّل
import assert from 'node:assert/strict';
import { lockEnabled, setOwnerPin, clearAllPins, ownerPin } from '../access.js';

// مفيش أي بين: مفيش قفل
assert.equal(lockEnabled({}), false, 'من غير بين مفيش قفل');

// بين صاحب الورشة لوحده لازم يفعّل القفل (ده اللي كان بيضيع)
const s = { access: {} };
await setOwnerPin(s, '1234');
assert.ok(ownerPin(s), 'البين اتحفظ في access.owner');
assert.equal(lockEnabled(s), true, 'بين صاحب الورشة لوحده لازم يفعّل القفل');

// البين غلط مش بيتقبل، والصحيح بيتقبل
const { verifyPin } = await import('../access.js');
assert.equal(await verifyPin(ownerPin(s), '9999'), false);
assert.equal(await verifyPin(ownerPin(s), '1234'), true);

// «نسيت البين» بيمسح صاحب الورشة كمان والقفل يرجع مفتوح
clearAllPins(s);
assert.equal(ownerPin(s), null);
assert.equal(lockEnabled(s), false, 'بعد مسح الأبين البرنامج يرجع مفتوح');

// مستخدم عادي ببين لسه بيفعّل القفل
assert.equal(lockEnabled({ access: { users: [{ id: 'u1', pinHash: 'x' }] } }), true);

console.log('\n✓ 7 اختبار ناجح (قفل بين صاحب الورشة)\n');
