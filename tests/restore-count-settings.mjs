// كارت الاسترجاع كان بيقول «إعداد: عندك 2 → الملف فيه 1» — فرق يخلي الواحد يفتكر
// إن الاسترجاع هينقص حاجة، والصف التاني (ترخيص الجهاز) مش داخل النسخة من الأساس.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { allowedBackupSetting } from '../backup.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

// ١) صفوف الإعدادات اللي بتدخل النسخة واللي لأ
assert.equal(allowedBackupSetting('main'), true, 'main لازم يدخل النسخة');
assert.equal(allowedBackupSetting('current'), true, 'current لازم يدخل النسخة');
assert.equal(allowedBackupSetting('counters'), true, 'counters لازم يدخل النسخة');
assert.equal(allowedBackupSetting('device-license'), false, 'ترخيص الجهاز مش داخل النسخة');
assert.equal(allowedBackupSetting('workshop'), false, 'مستند الورشة مش صف إعدادات (بييجي من مستند الورشة)');
ok('صفوف الإعدادات الحساسة مستبعدة من النسخة');

// ٢) العدّ المحلي بيمشي على نفس القاعدة
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/allowedBackupSetting \} from '\.\/backup\.js'/.test(app), 'الدالة مش مستوردة');
assert.ok(/name === 'settings' \? rows\.filter\(\(r\) => allowedBackupSetting\(r && r\.key\)\)\.length : rows\.length/.test(app),
  'العدّ المحلي لسه بيعدّ كل صفوف الإعدادات');
ok('العدّ المحلي بيمشي على نفس قاعدة النسخة');

console.log(`${n} اختبار ناجح (عدّ الإعدادات في كارت الاسترجاع)`);
