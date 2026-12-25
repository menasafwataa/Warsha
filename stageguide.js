import { orderDocLabel } from './model.js';
// ورقة تعليمات لكل مرحلة: كل صنايعي بياخد ورقة مطبوعة للمرحلة اللي شغال عليها،
// فيها الخطوات، وقايمة اللي يتأكد منه، ومكان توقيعه، ورقم الوحدة.
//
// الخطوات هنا **إجراءات شغل** مش أرقام هندسية — الأرقام كلها بتيجي من حساب الأمر نفسه
// (المقاسات وعدد الأعواد). والورشة تقدر تعدّل نص أي خطوة من الإعدادات، والافتراضي
// بيتكتب في الورقة لو مفيش تعديل.

export const STAGE_KEYS = ['cut', 'assembly', 'glazing', 'qc'];

export const STAGE_NAMES = {
  cut: 'القص',
  assembly: 'التجميع',
  glazing: 'الزجاج',
  qc: 'الفحص'
};

/** الخطوات الافتراضية لكل مرحلة + اللي يتأكد منه الصنايعي. */
export const DEFAULT_GUIDES = {
  cut: {
    steps: [
      'اقرا أمر التشغيل وقايمة القص المرقّمة قبل ما تلمس أي عود.',
      'طابق رقم العود والقطاع واللون مع اللي في القايمة — أي اختلاف وقّف وكلّم المسؤول.',
      'قص بالترتيب المرقّم، وابدأ بالقطع الأطول في العود الواحد.',
      'شيل البواكي الصالحة جانبًا ومتكسرهاش — بترجع مخزون.',
      'علّم كل قطعة برقمها بقلم قبل ما تنقلها للمرحلة اللي بعدها.'
    ],
    checks: [
      'كل قطعة عليها رقمها',
      'عدد القطع مطابق للقايمة',
      'الزوايا مطابقة للعمود المكتوب',
      'مفيش عود اتقص في الاتجاه الغلط',
      'البواكي الصالحة اتفصلت'
    ]
  },
  assembly: {
    steps: [
      'رتّب قطع المرحلة على البنش حسب رقم الوحدة.',
      'ابدأ بالحلق (الإطار) وبعده الدرف.',
      'راجع تربيع الحلق قبل تثبيت أي وصلة.',
      'ثبّت الإكسسوار حسب أمر التشغيل، ومتزودش قطع.',
      'قبل ما تسلّم، اتأكد إن كل درفة بتفتح وتقفل حر.',
      'علّم الوحدة على الملصق إنها خلصت تجميع.'
    ],
    checks: [
      'الحلق مربّع ومستوي',
      'الدرف بتفتح وتقفل حر',
      'الإكسسوار كامل حسب الأمر',
      'مفيش خرم زيادة أو خربشة ظاهرة',
      'الوحدة معلّمة على الملصق'
    ]
  },
  glazing: {
    steps: [
      'راجع نوع الزجاج وسُمكه من أمر التشغيل قبل الفك.',
      'قيس الفتحة قبل ما تقص الزجاج — مش المقاس النظري.',
      'نضّف مجرى الزجاج قبل التركيب.',
      'ركّب الكاوتش والجوان كامل ومتسيبهوش فاضي في أي ركنة.',
      'شيل الملصقات والأتربة من الزجاج وسلّمه للمرحلة اللي بعدها.'
    ],
    checks: [
      'نوع وسُمك الزجاج مطابق للأمر',
      'الكاوتش كامل ومفيش ركنة فاضية',
      'الزجاج نضيف من غير بصمات',
      'مفيش زجاج مشطوف أو مشروخ',
      'الوحدة معلّمة إن الزجاج خلص'
    ]
  },
  qc: {
    steps: [
      'راجع المقاسات النهائية على الوحدة بمقاس الأمر.',
      'افتح واقفل كل درفة وجرّب كل قفل ومفصلة.',
      'بص على اللحامات والوصلات والزوايا في ضوء.',
      'راجع اللون والقطاع مع أمر التشغيل.',
      'لو فيه ملاحظة، اكتبها في خانة الملاحظات وحدد: يتصلح أو يتعاد.',
      'وقّع على الورقة وسلّمها للمسؤول.'
    ],
    checks: [
      'المقاس مطابق للأمر',
      'كل الدرف والأقفال شغالة',
      'الزوايا والوصلات نضيفة',
      'اللون والقطاع صح',
      'مفيش خدش أو خرم زيادة',
      'الملاحظات مكتوبة وموقّعة'
    ]
  }
};

const clone = (v) => JSON.parse(JSON.stringify(v));

/** الورقة: خطوات + قايمة تأكيد + سطر الوحدة. guides = تعديلات الورشة من الإعدادات. */
export function guideFor(stage, { guides = null, order = null, units = [] } = {}) {
  const key = STAGE_KEYS.includes(stage) ? stage : 'cut';
  const custom = (guides && guides[key]) || {};
  const base = DEFAULT_GUIDES[key];
  const steps = Array.isArray(custom.steps) && custom.steps.length ? custom.steps : base.steps;
  const checks = Array.isArray(custom.checks) && custom.checks.length ? custom.checks : base.checks;
  return {
    stage: key,
    stageName: STAGE_NAMES[key],
    title: `ورقة تعليمات — ${STAGE_NAMES[key]}`,
    // رقم الأمر المسلسل اللي الصنايعي بيتكلم بيه — مش معرّف قاعدة البيانات
    orderLabel: (order && (order.number != null && String(order.number).trim() !== ''
      ? '#' + order.number
      : orderDocLabel(order))) || '',
    customer: (order && order.customer && order.customer.name) || '',
    steps: clone(steps),
    checks: clone(checks),
    units: (units || []).map((u, i) => ({
      no: i + 1,
      code: u.code || u.unitCode || '',
      // اسم النوع للعرض (من القاموس عن طريق الشاشة)، والمفتاح الخام مبيطبعش
      systemName: u.systemName || u.system || '',
      size: u.widthCm && u.heightCm ? `${u.widthCm}×${u.heightCm}` : '',
      color: u.color || '',
      leaves: u.leaves != null ? u.leaves : ''
    })),
    edited: !!(custom.steps || custom.checks)
  };
}

/** صفوف الطباعة: الخطوات مرقّمة + قايمة التأكيد بخانة فارغة للتأشير. */
export function guideRows(guide) {
  const rows = [];
  for (const s of guide.steps) rows.push({ cells: [guide.stageName, 'خطوة', s, '', ''] });
  for (const c of guide.checks) rows.push({ cells: [guide.stageName, 'تأكيد', c, '☐', ''] });
  return rows;
}

/** كل المراحل في ورقة واحدة (للمشرف). */
export function allGuides({ guides = null, order = null, units = [] } = {}) {
  return STAGE_KEYS.map((k) => guideFor(k, { guides, order, units }));
}

/** تعديل الورشة على خطوة: بيرجّع نسخة جديدة من الإعدادات. */
export function setGuide(guides, stage, { steps, checks } = {}) {
  const next = { ...(guides || {}) };
  const cur = { ...(next[stage] || {}) };
  if (Array.isArray(steps)) cur.steps = steps.filter((s) => String(s || '').trim());
  if (Array.isArray(checks)) cur.checks = checks.filter((s) => String(s || '').trim());
  next[stage] = cur;
  return next;
}
