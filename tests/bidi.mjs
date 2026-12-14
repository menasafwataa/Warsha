import assert from 'node:assert/strict';
// نصوص الاتجاه (bidi): الأرقام في سياق عربي ما تتقلبش، وكل بند ناقص ليه فعل مفهوم.
import { readFileSync } from 'node:fs';
import { hasKey, t } from '../i18n.js';

let pass = 0; const fails = [];
const ok = (n, c, x = '') => { c ? pass++ : fails.push(n + (x ? ' — ' + x : '')); };
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

// ١) مفيش نسبة «رقم/رقم» ملزوقة: بتتقلب في العربي («٠/٦» بتطلع «٦ ./»)
{
  const bad = [...app.matchAll(/\$\{arDigits\([^}]*\)\}\s*\/\s*\$\{arDigits\([^}]*\)\}/g)].map((m) => m[0]);
  ok('مفيش arDigits/arDigits ملزوقين', bad.length === 0, bad.slice(0, 3).join(' , '));
  // أي عدّاد «x/4» أو «x/6» ملزوق في العربي بيتقلب — لازم يبقى «من»
  const ratio = [...app.matchAll(/\$\{[^}]{0,60}\}\s*\/\s*[0-9٠-٩]/g)]
    .filter((m) => !/href=|#\/|src=/.test(app.slice(Math.max(0, m.index - 60), m.index + m[0].length + 20)))
    .map((m) => m[0]);
  ok('مفيش عدّاد ملزوق برقم ثابت', ratio.length === 0, ratio.slice(0, 3).join(' , '));
  ok('عدّاد مراحل الإنتاج بكلام', /t\('prod\.steps'/.test(app));
  ok('عدّاد الجاهزية بكلام مش بشرطة', /t\('ready\.count'/.test(app));
}

// ٢) كل بند في الجاهزية ليه فعل مفهوم باسمه (مش «كمّل» مكررة)
{
  const labels = [...app.matchAll(/ready\.\$\{it\.key\}\.label/g)];
  ok('كارت الجاهزية بيبني الاسم من المفتاح', labels.length >= 1);
  for (const key of ['design', 'price', 'materials', 'glass', 'accessories', 'delivery']) {
    ok(`فعل مفهوم للبند ${key} (عربي)`, hasKey('ready.fix.' + key, 'ar'), t('ready.fix.' + key, {}, 'ar'));
    ok(`فعل مفهوم للبند ${key} (إنجليزي)`, hasKey('ready.fix.' + key, 'en'), t('ready.fix.' + key, {}, 'en'));
  }
  const arFix = t('ready.fix.price', {}, 'ar');
  ok('الفعل مش «كمّل» العامة', arFix !== t('ready.fix', {}, 'ar'), arFix);
}

// ٣) عدّاد الجاهزية نصّه فيه «من» ومفيهوش شرطة
{
  const ar = t('ready.count', { done: '٤', total: '٦' }, 'ar');
  ok('العدّاد فيه «من»', /من/.test(ar), ar);
  ok('العدّاد مفيهوش /', !ar.includes('/'), ar);
}

console.log(`pass ${pass}` + (fails.length ? `\nfail ${fails.length}\n- ${fails.join('\n- ')}` : ''));
process.exit(fails.length ? 1 : 0);
