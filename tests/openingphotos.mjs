// صور الفتحات: الربط بالبند، الحد الأقصى، والحذف — من غير أي DOM.
import { openingKey, photosOf, canAddPhoto, withPhoto, withoutPhoto, photoCount, openingsWithoutPhoto, MAX_PHOTOS_PER_OPENING } from '../openingphotos.js';

let pass = 0, fail = 0;
const ok = (n, c) => { c ? pass++ : (fail++, console.log('FAIL', n)); };

ok('key from id', openingKey({ id: 'u-1' }, 0) === 'u-1');
ok('key from index', openingKey({}, 2) === 'u3');
ok('empty photos', photosOf({}, 'u-1').length === 0);
ok('photos of key', photosOf({ 'u-1': ['a', 'b'] }, 'u-1').join() === 'a,b');

// الإضافة
let p = withPhoto({}, 'u-1', 'p1');
ok('added', photosOf(p, 'u-1').join() === 'p1');
p = withPhoto(p, 'u-1', 'p1');
ok('no duplicate', photosOf(p, 'u-1').length === 1);
p = withPhoto(p, 'u-1', 'p2');
ok('second photo', photosOf(p, 'u-1').length === 2);
ok('other key untouched', photosOf(p, 'u-2').length === 0);

// الحد الأقصى
let full = {};
for (let i = 0; i < MAX_PHOTOS_PER_OPENING; i++) full = withPhoto(full, 'u-1', 'p' + i);
ok('at max', photosOf(full, 'u-1').length === MAX_PHOTOS_PER_OPENING);
ok('cannot add more', canAddPhoto(full, 'u-1') === false);
const over = withPhoto(full, 'u-1', 'extra');
ok('ignored over max', photosOf(over, 'u-1').length === MAX_PHOTOS_PER_OPENING);

// الحذف
const one = withoutPhoto({ 'u-1': ['a', 'b'] }, 'u-1', 'a');
ok('removed one', photosOf(one, 'u-1').join() === 'b');
const none = withoutPhoto({ 'u-1': ['a'] }, 'u-1', 'a');
ok('key removed when empty', !('u-1' in none));

// العدّ والنواقص
ok('photo count', photoCount({ 'u-1': ['a', 'b'], 'u-2': ['c'] }) === 3);
const units = [{ id: 'u-1' }, { id: 'u-2' }];
ok('openings without photo', openingsWithoutPhoto(units, { 'u-1': ['a'] }).map((u) => u.id).join() === 'u-2');
ok('all covered', openingsWithoutPhoto(units, { 'u-1': ['a'], 'u-2': ['b'] }).length === 0);

// عدم التعديل على الأصل
const orig = { 'u-1': ['a'] };
withPhoto(orig, 'u-1', 'b');
ok('original untouched', orig['u-1'].length === 1);

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
