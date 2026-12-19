// شاشة القفل: صاحب الورشة مش بيتقفل برّه بياناته
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ownerPin, setOwnerPin, clearAllPins, usersOf, lockEnabled, userRecord, verifyPin } from '../access.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = async (n, f) => { await f(); pass++; console.log('  ✓ ' + n); };

await ok('بين صاحب الورشة بيتحفظ ويتشال', async () => {
  const s = {};
  assert.equal(ownerPin(s), null, 'مفيش بين في الأول');
  await setOwnerPin(s, '1234');
  assert.ok(ownerPin(s), 'البين اتحفظ');
  assert.ok(await verifyPin(ownerPin(s), '1234'), 'البين الصح بيعدّي');
  assert.equal(await verifyPin(ownerPin(s), '9999'), false, 'البين الغلط مبيعدّيش');
  await setOwnerPin(s, '');
  assert.equal(ownerPin(s), null, 'فاضي = شال البين');
});

await ok('قفل البرنامج بيفتح لما فيه مستخدم عنده بين، وصاحب الورشة ليه بين لوحده', async () => {
  const s = {};
  assert.equal(lockEnabled(s), false);
  const tech = await userRecord({ name: 'فني', role: 'tech', pin: '5555' });
  s.access = { users: [tech] };
  assert.equal(lockEnabled(s), true, 'القفل اتفعّل');
  assert.equal(ownerPin(s), null, 'صاحب الورشة لسه من غير بين — بيدخل من غيره');
  await setOwnerPin(s, '1111');
  assert.ok(ownerPin(s), 'صاحب الورشة بقى له بين من غير ما يتحسب مستخدم');
  assert.equal(usersOf(s).length, 1, 'مش اتضاف في قايمة المستخدمين');
});

await ok('«نسيت البين» بيمسح الأبين ومش بيمسح المستخدمين ولا البيانات', async () => {
  const s = { orders: [{ id: 'o-1' }] };
  const tech = await userRecord({ name: 'فني', role: 'tech', pin: '5555' });
  s.access = { users: [tech] };
  await setOwnerPin(s, '1111');
  clearAllPins(s);
  assert.equal(lockEnabled(s), false, 'القفل اتفك');
  assert.equal(ownerPin(s), null, 'بين صاحب الورشة اتشال');
  assert.equal(usersOf(s).length, 1, 'المستخدم لسه موجود');
  assert.equal(usersOf(s)[0].name, 'فني', 'الاسم محفوظ');
  assert.deepEqual(s.orders, [{ id: 'o-1' }], 'مفيش بيانات اتمسحت');
});

await ok('شاشة القفل فيها صاحب الورشة وزرار دخول من غير بين وزرار نسيت البين', () => {
  assert.ok(/const OWNER_ID = 'owner'/.test(app), 'مفيش معرّف ثابت لصاحب الورشة');
  assert.ok(/<option value="\$\{OWNER_ID\}">/.test(app), 'صاحب الورشة مش في قايمة شاشة القفل');
  assert.ok(/id="lkForgot"/.test(app), 'مفيش «نسيت البين»');
  assert.ok(/t\('acc\.enterNoPin'\)/.test(app), 'مفيش زرار دخول من غير بين');
  assert.ok(/clearAllPins\(state\.settings\)/.test(app), 'نسيت البين مش بيمسح الأبين');
});

await ok('صاحب الورشة بيدخل بمعرّفه من غير ما يتضاف كمستخدم', () => {
  assert.ok(/if \(session\.userId === OWNER_ID\) return \{ id: OWNER_ID, name: ownerLabel\(\), role: 'owner'/.test(app), 'currentUser مش فاهم صاحب الورشة');
  assert.ok(/id="ownSave"/.test(app), 'مفيش خانة بين صاحب الورشة في شاشة المستخدمين');
});

console.log(`\n✓ ${pass} اختبار ناجح (قفل صاحب الورشة)`);
