// خريطة نصوص الواجهة: عربي → إنجليزي، مطابقة **النص الكامل** بعد trim.
// القاعدة: بنترجم نصوص الواجهة بس — مش بيانات الشغل (أسماء موردين، أصناف، أسعار، ملاحظات).
// ممنوع نلمس: الجداول، القوايم المبنية من بيانات، خانات الإدخال، أو أي عنصر عليه data-nodict.

export const UI_MAP = {
  // عام
  'حفظ': 'Save', 'إلغاء': 'Cancel', 'حذف': 'Delete', 'تعديل': 'Edit', 'إضافة': 'Add',
  'رجوع': 'Back', 'التالي': 'Next', 'تم': 'Done', 'بحث': 'Search', 'الكل': 'All',
  'إغلاق': 'Close', 'تأكيد': 'Confirm', 'اختياري': 'Optional', 'مطلوب': 'Required',
  // الإعدادات
  'الورشة': 'Workshop', 'اسم الورشة': 'Workshop name', 'التليفون': 'Phone',
  'العنوان': 'Address', 'ملاحظة': 'Note', 'الصنف': 'Item', 'النوع': 'Type',
  'السعر': 'Price', 'الوحدة': 'Unit', 'الكمية': 'Quantity', 'الإجمالي': 'Total',
  'الخامات وقطاعاتها': 'Materials and their profiles', 'الزجاج': 'Glass',
  'الإكسسوارات': 'Accessories', 'أنواع الشغل': 'Work types',
  'أنواع الشغل والخامات': 'Work types and materials',
  'الهامش وسعر العميل': 'Margin and customer price', 'الهامش ٪ من التكلفة': 'Margin % of cost',
  'أو مبلغ ثابت للأمر': 'Or a fixed amount per order',
  'بنود المصاريف الإضافية': 'Extra expense items',
  'تصفير الدفتر والبدء من جديد': 'Reset the ledger and start over',
  'استرجاع': 'Restore', 'استرجاع من ملف': 'Restore from a file',
  'تنزيل نسخة احتياطية': 'Download a backup', 'مشاركة الملف': 'Share the file',
  'حفظ الإعدادات': 'Save settings', 'آخر نسخة': 'Latest backup',
  'آخر ٧ نسخ': 'Last 7 backups', 'صنف جديد': 'New item',
  'سعر المتر': 'Price per metre', 'سعر المتر م²': 'Price per m²',
  'سعر الورشة العام للمتر': 'Workshop price per metre',
  'مفيش نسخ محفوظة لسه.': 'No backups saved yet.',
  // عام في الشاشات
  'مفيش فواتير': 'No invoices', 'مفيش أوامر': 'No orders', 'مفيش بنود': 'No items',
  'مفيش أنواع': 'No types', 'مفيش حركات': 'No movements', 'مفيش حركة لسه': 'No movement yet',
  'مفيش تحصيل لسه': 'No collections yet', 'مفيش مصاريف مسجلة': 'No expenses recorded',
  'مفيش صنايعية لسه.': 'No technicians yet.', 'مفيش تسجيل في الشهر ده': 'Nothing recorded this month',
  'أساسي': 'Primary', 'الأرخص': 'Cheapest', 'اليوم': 'Today', 'الشهر': 'Month', 'السنة': 'Year'
};

const SKIP = 'table, thead, tbody, tr, td, th, select, option, textarea, input, [data-nodict], [data-bind], [contenteditable]';

/**
 * بيترجم نصوص الواجهة بس، بعد trim، ومطابقة النص الكامل.
 * بيمشي على عُقد النص اللي مالهاش أطفال، وبيتخطى أي عنصر جوه جدول/قايمة بيانات/خانة إدخال.
 */
export function translateUi(root, lang) {
  if (!root || lang !== 'en') return 0;
  let n = 0;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  const hits = [];
  let node;
  while ((node = walker.nextNode())) {
    const raw = node.nodeValue || '';
    const key = raw.trim();
    if (!key || !UI_MAP[key]) continue;
    const el = node.parentElement;
    if (!el) continue;
    if (el.closest(SKIP)) continue;
    // عنصر فيه أطفال = مركّب، مش نص واجهة بسيط
    if (el.children && el.children.length) continue;
    hits.push([node, raw, key]);
  }
  for (const [nd, raw, key] of hits) {
    const lead = raw.match(/^\s*/)[0];
    const tail = raw.match(/\s*$/)[0];
    nd.nodeValue = lead + UI_MAP[key] + tail;
    n++;
  }
  return n;
}

/** بيراقب إعادة الرسم وبيترجم بعد كل مرة (مش مرة واحدة بس). */
export function watchUi(root, langOf) {
  if (!root || typeof MutationObserver === 'undefined') return;
  let queued = false;
  const run = () => {
    queued = false;
    try { translateUi(root, langOf()); } catch (e) { /* مش حرج */ }
  };
  const obs = new MutationObserver(() => {
    if (queued) return;
    queued = true;
    setTimeout(run, 0);
  });
  obs.observe(root, { childList: true, subtree: true, characterData: true });
  run();
  return obs;
}
