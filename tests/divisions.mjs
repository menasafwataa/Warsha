// التقسيمات الحرة: صفوف فوق بعض، كل صف ليه درف أو ثابت، والدرف الكلي بيتحسب منها.
import { divisionRows, divisionLeaves, divisionHeights, divisionProblems, setDivisionRows, divisionSummary, DIVISION_LIMITS } from '../divisions.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

// ١) وحدة عادية: صف واحد بالنسبة الكاملة
{
  const u = { id: 'u1', widthCm: 200, heightCm: 120, leaves: 2 };
  const rows = divisionRows(u);
  ok(rows.length === 1 && rows[0].share === 100 && rows[0].leaves === 2, 'الوحدة العادية = صف واحد', JSON.stringify(rows));
  ok(divisionLeaves(u) === 2, 'الدرف = ٢', String(divisionLeaves(u)));
  ok(divisionSummary(u) === null, 'مفيش وصف تقسيم لو مفيش تقسيم');
  ok(divisionHeights(u)[0] === 120, 'ارتفاع الصف = ارتفاع الفتحة', String(divisionHeights(u)[0]));
}

// ٢) شباك عليه عرقاية: صف ثابت ٣٠ سم + صف بدرفتين
{
  const u = { id: 'u2', widthCm: 200, heightCm: 120, leaves: 2 };
  const { unit, problems } = setDivisionRows(u, [{ share: 25, leaves: 0, fixed: true }, { share: 75, leaves: 2 }]);
  ok(problems.length === 0, 'تقسيم سليم', problems.join(','));
  ok(Array.isArray(unit.div) && unit.div.length === 2, 'التقسيم اتسجل');
  ok(unit.leaves === 2, 'الدرف الكلي = ٢', String(unit.leaves));
  ok(u.div === undefined, 'الأصل ما اتعدلش');
  ok(divisionHeights(unit).join(',') === '30,90', 'الارتفاعات ٣٠ و٩٠ سم', divisionHeights(unit).join(','));
  const sum = divisionSummary(unit);
  ok(sum && sum.rows === 2 && sum.leaves === 2 && sum.fixed === 1, 'الوصف', JSON.stringify(sum));
}

// ٣) صفين بدرف: ٢ + ١ = ٣ درف، والدرف على الوحدة بيتظبط لوحده
{
  const u = { id: 'u3', widthCm: 180, heightCm: 200, leaves: 2 };
  const { unit } = setDivisionRows(u, [{ share: 50, leaves: 2 }, { share: 50, leaves: 1 }]);
  ok(unit.leaves === 3, 'الدرف اتظبط على ٣', String(unit.leaves));
  ok(divisionHeights(unit).join(',') === '100,100', 'نص ونص', divisionHeights(unit).join(','));
}

// ٤) الرجوع لتقسيم واحد بالنسبة الكاملة بيشيل التقسيم من الوحدة
{
  const u = { id: 'u4', widthCm: 100, heightCm: 100, leaves: 1 };
  const withDiv = setDivisionRows(u, [{ share: 40, leaves: 1 }, { share: 60, leaves: 1 }]).unit;
  ok(!!withDiv.div, 'فيه تقسيم');
  const back = setDivisionRows(withDiv, [{ share: 100, leaves: 2 }]).unit;
  ok(back.div === undefined, 'التقسيم اتشال لما رجع صف واحد', JSON.stringify(back.div));
  ok(back.leaves === 2, 'الدرف اتحدّث', String(back.leaves));
}

// ٥) الأخطاء: مجموع النسب، صف ثابت بدرف، عدد درف زيادة، عدد صفوف زيادة
{
  ok(divisionProblems([{ share: 50, leaves: 1 }, { share: 40, leaves: 1 }]).includes('shareSum'), 'المجموع لازم ١٠٠');
  ok(divisionProblems([{ share: 50, leaves: 1, fixed: true }, { share: 50, leaves: 1 }]).includes('fixedHasLeaves'), 'الصف الثابت مالوش درف');
  ok(divisionProblems([{ share: 50, leaves: 0, fixed: true }, { share: 50, leaves: 1 }]).length === 0, 'الصف الثابت من غير درف سليم');
  ok(divisionProblems([{ share: 100, leaves: 5 }]).includes('leavesPerRow'), 'أقصى ٤ درف في الصف');
  ok(divisionProblems([{ share: 100, leaves: 0 }]).includes('leavesTotal'), 'لازم درفة واحدة على الأقل');
  const many = Array.from({ length: 7 }, () => ({ share: 100 / 7, leaves: 1 }));
  ok(divisionProblems(many).includes('rowsCount'), 'أقصى ٦ صفوف');
  ok(DIVISION_LIMITS.rows.max === 6, 'الحدود قابلة للقراءة من مكان واحد');
}

// ٦) وحدة من غير ارتفاع: الارتفاعات مش متسجلة (null) مش صفر
{
  const u = { id: 'u5', widthCm: 100, heightCm: '', leaves: 2 };
  ok(divisionHeights(u)[0] === null, 'من غير ارتفاع = مش متسجل', String(divisionHeights(u)[0]));
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (تقسيمات)`);
