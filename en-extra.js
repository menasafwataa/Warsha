// ترجمة النصوص اللي مكتوبة جوّه الشاشات (مش في القاموس).
//
// ليه ملف تاني: القاموس (i18n.js) للعناوين والأزرار العامة، والنصوص دي جوه الشاشات نفسها.
// المفتاح = النص العربي بالحرف زي ما هو في الشاشة، والقيمة = الإنجليزي.
// الترجمة بتحصل بعد الرسم وبس لما اللغة إنجليزي — العربي ما بيتغيّرش حرف.
// مفيش ترجمة لبيانات المستخدم (أسماء عملاء، عناوين) — دي بتفضل زي ما هو كتبها.

export const AR_EN = {
  // حالات وشارات
  'مش متسجل': 'Not recorded',
  'عرف ورش': 'Workshop standard',
  'عرف ورش — مش متسجل': 'Workshop standard — not recorded',
  'مخصص للورشة': 'Workshop custom',
  'تقدير محسوب': 'Calculated estimate',
  'مفيش': 'None',
  'فيه حاجة ناقصة': 'Something is missing',
  'مقايسة': 'Measurement',
  'تقديري': 'Estimated',
  '(تقديري)': '(estimated)',
  'قراءة من الليزر': 'Laser reading',
  'مشاركة': 'Share',
  'المشاركة مش متاحة — استخدم الطباعة': 'Sharing is unavailable — use print instead',
  'نسخة احتياطية': 'Backup',
  'إخفاء': 'Hide',
  'متصل': 'Online',
  'من غير نت — كل حاجة شغالة': 'Offline — everything works',
  'فيه كلام لسه ما اتحفظش': 'There are unsaved changes',
  'تحفظ اللي كتبته، ولا تسيب الشاشة من غير حفظ؟': 'Save what you wrote, or leave without saving?',
  'احفظ وارجع': 'Save and go back',
  'ارجع للشاشة عشان تحفظ': 'Go back to the screen to save',
  'سيب من غير حفظ': 'Leave without saving',
  'كمّل هنا': 'Continue here',
  'الحفظ ماكملش. اللي كتبته لسه هنا.': 'Saving did not complete. What you wrote is still here.',
  'عميل جديد': 'New customer',
  'تم حفظ العميل': 'Customer saved',
  'الأمر اتحوّل لفاتورة — مينفعش يتعدّل': 'This order became an invoice — it cannot be edited',
  'تعديل أمر شغل': 'Edit work order',
  'أمر شغل جديد': 'New work order',
  'الورشة': 'Workshop',
  'ورشتي': 'My workshop',
  'سجل': 'Log',
  'سم': 'cm',
  'مم': 'mm',
  'أبيض': 'White',
  // أشكال وأماكن المطبخ
  'أرضية': 'Floor',
  'معلقة تحت': 'Wall, low',
  'معلقة فوق': 'Wall, high',
  'دولاب': 'Cabinet',
  'درف': 'Doors',
  'أدراج': 'Drawers',
  'حوض': 'Sink',
  'مطبقية': 'Dish rack',
  'رفوف مكشوفة': 'Open shelves',
  'ثلاجة': 'Fridge',
  'غسالة': 'Washing machine',
  'مايكروويف': 'Microwave',
  'بوتاجاز/مسطح': 'Cooker / hob',
  'شفاط': 'Extractor',
  'فرن مبني': 'Built-in oven',
  'وحدة زاوية': 'Corner unit',
  'دريسنج': 'Dressing unit',
  'نيش': 'Niche',
  'ترولي': 'Trolley',
  'درف فوق': 'Upper doors',
  'درف تحت': 'Lower doors',
  'فوق': 'Upper',
  'تحت': 'Lower',
  // أعطال ومشاكل
  'المفصلات والكالون والعجل': 'Hinges, locks and wheels',
  'كسر الزجاج وسوء الاستخدام': 'Broken glass and misuse',
  'نقل': 'Transport',
  'إيجار': 'Rent',
  'إيجار الورشة': 'Workshop rent'
};

/** النص الإنجليزي لنص عربي مكتوب بالإيد، أو نفس النص لو مش مترجَم. */
export function extraEn(text) {
  if (!text) return text;
  const key = String(text).trim();
  return AR_EN[key] || text;
}

/**
 * ترجمة ما بعد الرسم: بتمشي على نصوص الشاشة وتستبدل اللي في الجدول.
 * بتشتغل على عُقد النص وسمات placeholder/title/aria-label، وبس لما اللغة إنجليزي.
 * النص العربي اللي مش في الجدول بيفضل زي ما هو (مش بنخترع ترجمة).
 */
export function translateDom(root, lang) {
  if (!root || lang !== 'en') return 0;
  let changed = 0;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const raw = node.nodeValue || '';
    const trimmed = raw.trim();
    if (!trimmed || !/[\u0600-\u06FF]/.test(trimmed)) continue;
    const en = AR_EN[trimmed];
    if (!en || en === trimmed) continue;
    node.nodeValue = raw.replace(trimmed, en);
    changed++;
  }
  for (const el of root.querySelectorAll('[placeholder],[title],[aria-label]')) {
    for (const attr of ['placeholder', 'title', 'aria-label']) {
      const v = el.getAttribute(attr);
      if (!v) continue;
      const t = v.trim();
      if (!/[\u0600-\u06FF]/.test(t)) continue;
      const en = AR_EN[t];
      if (en && en !== t) { el.setAttribute(attr, en); changed++; }
    }
  }
  return changed;
}
