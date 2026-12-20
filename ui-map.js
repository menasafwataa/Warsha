// خريطة نصوص الواجهة: عربي → إنجليزي، مطابقة **النص الكامل** بعد trim.
// القاعدة: بنترجم نصوص الواجهة بس — مش بيانات الشغل (أسماء موردين، أصناف، أسعار، ملاحظات).
// ممنوع نلمس: الجداول، القوايم المبنية من بيانات، خانات الإدخال، أو أي عنصر عليه data-nodict.

export const UI_MAP = {
  // التقارير
  'المبيعات': 'Sales', 'مرتجعات': 'Returns', 'التكلفة': 'Cost', 'طباعة / PDF': 'Print / PDF',
  'مدفوع للموردين': 'Paid to suppliers', 'فواتير شراء': 'Purchase invoices',
  'تحصيل ومشتريات': 'Collections and purchases', 'مبيعات وأرباح': 'Sales and profit',
  'مفيش حركة مخزون في الفترة.': 'No stock movement in this period.',
  // الخزنة
  'خزنة': 'Cash box', 'بنك': 'Bank', 'رصيد افتتاحي': 'Opening balance',
  // المستخدمين
  'صاحب الورشة': 'Workshop owner', 'محاسب': 'Accountant', 'فني': 'Technician',
  'أمين مخزن': 'Storekeeper', '+ إضافة': '+ Add', 'الاسم *': 'Name *', 'الصلاحية': 'Role',
  'المساعدة': 'Help',
  // المخزون والتوريد
  'توريد جديد': 'New supply', 'المورد': 'Supplier', '— من غير مورد —': 'No supplier',
  'عدد الأعواد': 'Number of bars', 'طول العود مم (اختياري)': 'Bar length (mm, optional)',
  'الوزن الفعلي كجم': 'Actual weight (kg)', 'سعر الكيلو': 'Price per kg', 'أو سعر العود': 'Or price per bar',
  'الدفع': 'Payment', 'رقم فاتورة المورد (اختياري)': 'Supplier invoice no. (optional)',
  'سجّل التوريد': 'Record the supply', 'أسعار الموردين': 'Supplier prices',
  'رصيد مخزون القطاعات (من المستندات)': 'Profile stock (from documents)',
  'مفيش توريدات مسجلة لسه.': 'No supplies recorded yet.',
  'تقييم مخزون الإكسسوار': 'Accessory stock value',
  'مفيش رصيد إكسسوار مسجل لسه.': 'No accessory stock recorded yet.',
  'القديم الأول (FIFO)': 'Oldest first (FIFO)', 'الأحدث الأول (LIFO)': 'Newest first (LIFO)',
  'تحت الحد الأدنى': 'Below minimum',
  'مفيش صنف تحت الحد الأدنى (الحد بيتسجل من الجرد تحت).': 'No item below the minimum (set it in the count below).',
  'المستودع الرئيسي': 'Main warehouse',
  // الإعدادات العامة
  'نوع جديد': 'New type', 'العربي': 'Arabic', 'نسخة دلوقتي': 'Back up now',
  'استرجاع من ملف': 'Restore from file', 'تحميل': 'Loading', 'تركيب': 'Installation',
  'عمالة يومية': 'Daily labour', 'أوناش': 'Cranes', 'تصاريح/رسوم': 'Permits and fees',
  'بوصة': 'Inch', 'حفظ البراند': 'Save brand', 'البراند والطباعة': 'Brand and printing',
  'اللوجو': 'Logo', 'الخدمات': 'Services', 'خدمات': 'Services',
  // لوحة القيادة والورشة
  'أوامر مفتوحة': 'Open orders', 'أوامر متأخرة': 'Late orders', 'في الخطر': 'At risk',
  'مفيش أوامر مفتوحة.': 'No open orders.', 'النهاردة': 'Today',
  'الإنتاج والجدولة': 'Production and scheduling', 'الإنتاج والمتأخر والفلوس والمخزون في شاشة': 'Production, late orders, money and stock in one screen',
  'مسحات النهاردة': 'Measurements today', 'مبيعات وأرباح': 'Sales and profit',
  'تحصيل من العملاء': 'Collected from customers', 'تحصيل ومشتريات': 'Collections and purchases',
  'مصاريف الورشة': 'Workshop expenses', 'المخزون الدوري': 'Stock movement',
  'الربح الإجمالي': 'Gross profit', 'الربح الصافي': 'Net profit', 'صافي المبيعات': 'Net sales',
  // الصيانة والصنايعية
  '+ طلب صيانة': '+ Maintenance request', 'مفيش طلبات صيانة.': 'No maintenance requests.',
  '+ صنايعي جديد': '+ New worker', '+ مورد جديد': '+ New supplier',
  // المستخدمين
  'الحالة': 'Status', 'الداخل دلوقتي': 'Signed in now', 'مستخدم جديد': 'New user',
  'مفيش مستخدمين لسه. البرنامج بيفتح على صلاحية صاحب الورشة.': 'No users yet. The program opens with the workshop owner role.',
  'كل دور بيشوف إيه': 'What each role sees', 'كل الشاشات': 'All screens',
  // الخزنة والتقارير
  'الخزنة والبنك': 'Cash box and bank', 'خزنة الورشة': 'Workshop cash box', 'الخزنة': 'Cash box', 'البنك': 'Bank',
  'الشهر الحالي': 'This month', 'الشهر اللي فات': 'Last month', 'الفترة': 'Period',
  'النشاط': 'Activity', 'كل الأنشطة': 'All activities', 'المورد': 'Supplier',
  // المخزون
  'توريد جديد': 'New supply', 'سجّل التوريد': 'Record the supply', 'عدد الأعواد': 'Number of bars',
  'سعر الكيلو': 'Price per kg', 'الوزن الفعلي كجم': 'Actual weight (kg)',
  'مفيش أصناف في المخزون لسه.': 'No items in stock yet.', 'مفيش توريدات مسجلة لسه.': 'No supplies recorded yet.',
  'مفيش حركة مخزون في الفترة.': 'No stock movement in this period.', 'تحت الحد الأدنى': 'Below minimum',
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
  'أساسي': 'Primary', 'الأرخص': 'Cheapest', 'اليوم': 'Today', 'الشهر': 'Month', 'السنة': 'Year',
  "النسخة دي أوفلاين بالكامل: كل البيانات على الموبايل، مفيش سيرفر ولا مزامنة بين أجهزة. النسخة الاحتياطية ملف بتحفظه بنفسك من «تنزيل نسخة احتياطية» وبترجّعه من «استرجاع من ملف».": "This build works fully offline: all data stays on the phone, no server and no syncing between devices. A backup is a file you save yourself with “Download a backup” and restore with “Restore from a file”.",
  "سعر الوحدة لكل صنف. صفر معناه «مش متسجل» — البرنامج مش بيخترع سعر ولا كمية: الكمية بتتحدد في أمر الشغل، والصنف اللي من غير كمية ميدخلش في التكلفة.": "Unit price for each item. Zero means “not recorded” — the app never invents a price or a quantity: quantity is set on the work order, and an item with no quantity stays out of the cost.",
  "طول القص = الطول الصافي + بدل الزاويه + سماحية القص اللي فوق. جداول التخصيم بتدي مقاس القطعة النهائي، فالسماحية فاضية أو صفر معناها مفيش زيادة.": "Cut length = net length + angle allowance + the cutting tolerance above. Deduction tables give the final piece size, so an empty or zero tolerance means no extra.",
  "كل حاجة محفوظة على الجهاز. مفيش سيرفر ومفيش نت.": "Everything is saved on the device. No server, no internet.",
  "لوجو الورشة (PNG/JPG، أقل من ٣٠٠ كيلو)": "Workshop logo (PNG/JPG, under 300 KB)",
  "عنوان الورشة (بيظهر في الترويسة)": "Workshop address (shows in the header)",
  "نسبة الهالك ٪ (على القطاعات بس)": "Waste % (profiles only)",
  "أقل طول باقة يتسجل (سم)": "Min bundle length recorded (cm)",
  "أكبر ارتفاع درفة (مم)": "Max leaf height (mm)",
  "أقل ارتفاع درفة (مم)": "Min leaf height (mm)",
  "أكبر عرض درفة (مم)": "Max leaf width (mm)",
  "أقل عرض درفة (مم)": "Min leaf width (mm)",
  "أقل عرض حلق (مم)": "Min frame width (mm)",
  "هامش السعر المقترح ٪": "Suggested price margin %",
  "أقصى عدد درف": "Max leaves",
  "متر جامبو (توريد وتركيب)": "Jumbo metre (supply and install)",
  "قطاع مرجعي (مثال منشور)": "Reference profile (published example)",
  "السعر (فاضي = مش متسجل)": "Price (empty = not recorded)",
  "بالقطعة (خطي/فتحة)": "Per piece (linear/opening)",
  "بالقطعة (خطي/فتحة) · السعر مش متسجل": "Per piece (linear/opening) · price not recorded",
  "بالمساحة (ألواح/م²) · اكريليك · هالك 10٪": "By area (sheets/m²) · acrylic · 10% waste",
  "كتالوج منشور": "Published catalogue",
  "تقدير محسوب · 12 ديسمبر 2026": "Calculated estimate · 12 Dec 2026",
  "PS الورشة — عرف ورش": "Workshop PS — custom profile",
  "الأسعار": "Prices",
  "المخزون": "Stock",
  "العملاء": "Customers",
  "الأوامر": "Orders",
  "الإعدادات": "Settings",
  "الرئيسية": "Home",
  "التقارير": "Reports",
  "الورشة": "Workshop",
  "الأصناف": "Items",
  "المصاريف": "Expenses",
  "الصنايعية": "Technicians",
  "الحسابات": "Accounts",
  "الفواتير": "Invoices",
  "الدفعات": "Payments",
  "الضمان": "Warranty",
  "التركيب": "Installation",
  "الجدول الموثق فيه 2 · 3 · 4 · 6 — Enter the deductions if this sash count is not recorded.": "The published table covers 2 · 3 · 4 · 6 — enter the deductions if this sash count is not recorded.",
  "الخصم من الحلق — الحلق مقصوص على المقاس الكامل (مفيش فراغ تثبيت مطبوع)": "Deducted from the frame — the frame is cut to the full size (no published fixing gap)",
  "الأمر بيتحسب بخامة واحدة. تغيير الخامة بيصفّر وحدات الأمر.": "An order is costed on one material. Changing the material clears the order units.",
  "المصدر: كتالوج الجامبو ١٠٠ ص.١٢ — (L − 7) / 2 · H − 84": "Source: Jumbo catalogue 100 p.12 — (L − 7) / 2 · H − 84",
  "السلسلة تقديرية — مش متأكد منها. أكد سلاسل ورشتك.": "The series is an estimate — not confirmed. Confirm your workshop series.",
  "تقديري — السلسلة دي مش متأكدة. أكد سلاسل ورشتك.": "Estimate — this series is not confirmed. Confirm your workshop series.",
  "سعر المتر (فاضي = سعر العميل أو النوع)": "Price per metre (empty = customer price or type price)",
  "ناقص 2 حاجات — اضغط عليها تروح لمكانها": "2 things missing — tap to go to each one",
  "اللون ده مش متسعر — محسوب بسعر القطاع": "This colour has no price — calculated at the profile price",
  "• عرض الزجاج = (العرض − 295 مم) ÷ 2": "• Glass width = (width − 295 mm) ÷ 2",
  "• ارتفاع الزجاج = الارتفاع − 228 مم": "• Glass height = height − 228 mm",
  "• ارتفاع الضرفة = الارتفاع − 84 مم": "• Leaf height = height − 84 mm",
  "• عرض الضرفة = (العرض − 7 مم) ÷ 2": "• Leaf width = (width − 7 mm) ÷ 2",
  "اكتب العرض والارتفاع بالسنتيمتر": "Enter width and height in centimetres",
  "المقاسات": "Sizes",
  "الخامة": "Material",
  "اللون": "Colour",
  "الكمية": "Quantity",
  "الوحدات": "Units",
  "إضافة وحدة": "Add unit",
  "حفظ الأمر": "Save order",
  "بيانات العميل": "Customer details",
  "الشكل": "Shape",
  "الفتحة": "Opening",
  "النظام": "System",
  "القطاع": "Profile",
  "الزجاج": "Glass",
  "الإكسسوارات": "Accessories",
  "المصنعية": "Labour",
  "السعر": "Price",
  "الإجمالي": "Total",
  "المقاس": "Size",
  "العرض": "Width",
  "الارتفاع": "Height",
  "العدد": "Count",
  "ملاحظات": "Notes",
  "مساحة إعلانية": "Ad space",
};

// القوايم المنسدلة بتترجم بنفس المبدأ: النص اللي في الخريطة بس، فأسماء أنواع الشغل
// والخامات والألوان (بيانات من الإعدادات) بتفضل زي ما هي.
const SKIP = 'table, thead, tbody, tr, td, th, textarea, input, [data-nodict], [data-bind], [contenteditable]';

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
    // عنصر فيه أطفال = مركّب، مش نص واجهة بسيط — إلا اللي بيلف خانة إدخال
    // (label فيها input) أو زرار، فالنص بتاعه لسه نص واجهة.
    if (el.children && el.children.length) {
      const onlyInputs = [...el.children].every((c) => /^(INPUT|SELECT|TEXTAREA|BR|SVG)$/.test(c.tagName));
      if (!onlyInputs) continue;
    }
    hits.push([node, raw, key]);
  }
  for (const [nd, raw, key] of hits) {
    const lead = raw.match(/^\s*/)[0];
    const tail = raw.match(/\s*$/)[0];
    nd.nodeValue = lead + UI_MAP[key] + tail;
    n++;
  }
  // نفس الخريطة على التلميحات اللي بتظهر في خانة فاضية أو على الزرار
  const attrs = ['placeholder', 'title', 'aria-label'];
  for (const el of root.querySelectorAll('input[placeholder], textarea[placeholder], [title], [aria-label]')) {
    if (el.closest('[data-nodict]')) continue;
    for (const at of attrs) {
      const val = el.getAttribute && el.getAttribute(at);
      if (!val) continue;
      const k = val.trim();
      if (UI_MAP[k]) { el.setAttribute(at, UI_MAP[k]); n++; }
    }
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

// ===== نصوص الواجهة اللي كانت لسه عربي في الوضع الإنجليزي =====
// مطابقة النص الكامل بعد trim — بيانات الشغل (أنواع، خامات، ألوان، عملاء) مالهاش مدخل هنا.
Object.assign(UI_MAP, {
  // الإعدادات
  'وحدة العرض': 'Display unit', 'سم': 'cm', 'بوصة': 'inch', 'مم': 'mm',
  'العربي': 'Arabic', 'الإنجليزي': 'English',
  'استرجاع من ملف': 'Restore from a file', 'طول العود القياسي': 'Standard bar length',
  'عرف السوق': 'Market practice', 'سطر أسفل المستند': 'Line at the foot of the document',
  'قالب عرض السعر': 'Quote template', 'قالب أمر التشغيل': 'Work order template',
  'كلاسيك (ترويسة كبيرة)': 'Classic (large header)', 'مختصر (مساحة أكبر للبنود)': 'Compact (more room for items)',
  'جنيه مصري (EGP)': 'Egyptian pound (EGP)', 'دولار أمريكي (USD)': 'US dollar (USD)', 'يورو (EUR)': 'Euro (EUR)',
  'سعر الورشة العام للمتر المربع': 'Workshop price per m²',
  'اسم الورشة': 'Workshop name', 'التليفون': 'Phone', 'العنوان': 'Address',
  'أسعار الخامات': 'Material prices', 'حدود المقاسات': 'Size limits',
  'أقل عرض درفة': 'Min leaf width', 'أكبر عرض درفة': 'Max leaf width',
  'أقل ارتفاع درفة': 'Min leaf height', 'أكبر ارتفاع درفة': 'Max leaf height',
  'أقصى عدد درف': 'Max leaves', 'أقل عرض حلق': 'Min frame width',
  'أقل طول باقة': 'Shortest offcut', 'سماحية القص': 'Cut allowance',
  'نسبة الهالك': 'Waste %', 'هامش الربح': 'Profit margin',
  // أنواع الشغل
  'طريقة القياس': 'Measurement method', 'الخامة': 'Material',
  'بالقطعة (خطي/فتحة)': 'By piece (linear / opening)',
  'بالمساحة (ألواح/م²)': 'By area (sheets / m²)', 'بنود': 'Line items',
  '+ نوع شغل جديد': '+ New work type', 'الخامة (للألواح والمساحة)': 'Sheet material (for sheets and area)',
  'كل نوع شغل سجل بيانات: طريقة القياس، الخامة، الهالك، سعر المتر، بنود المستهلكات، المصنعية.':
    'Each work type keeps its own record: measurement method, material, waste, price per m², consumables and labour.',
  'الهالك ٪': 'Waste %', 'سعر المتر المربع (فاضي = مش متسجل)': 'Price per m² (empty = not recorded)',
  'المقاس الأفقي/الميل (للتندة)': 'Horizontal / slope size (for awnings)',
  'زاوية الميل (درجة)': 'Slope angle (degrees)',
  'مدة الضمان (شهر — فاضي = مش متسجل)': 'Warranty (months — empty = not recorded)',
  'اللي شامل (نص حر)': 'What it covers (free text)', 'اللي مستثنى (نص حر)': 'What it excludes (free text)',
  'المصنعية للمتر': 'Labour per m²', 'مصنعية': 'Fabrication', 'تركيب': 'Installation', 'دهان': 'Painting',
  'بنود المستهلكات': 'Consumables', '+ بند': '+ Line',
  'الكمية لكل وحدة أو لكل م² أو لكل متر محيط. أمر الشغل يقدر يعدّلها من غير ما الأصل يتغير.':
    'Quantity per unit, per m² or per running metre. A work order can change it without touching the original.',
  'لكل وحدة': 'Per unit', 'لكل م²': 'Per m²', 'لكل متر': 'Per metre', 'كمية ثابتة': 'Fixed quantity',
  // الورشة الهَب
  'مستحق الشهر · سلف · مدفوع · صافي': 'This month: due · advances · paid · net',
  'مبيعات وأرباح بفترة · ضريبة · مخزون دوري': 'Sales and profit by period · VAT · stock count',
  'أرصدة وحركة · تحويل وتسوية': 'Balances and movement · transfer and adjust',
  'فواتير الشراء': 'Purchase invoices',
  'تجميع زجاج كل الأوامر المفتوحة في طلب واحد': 'Gather the glass for every open order into one request',
  'امسح الباركود وسجّل المرحلة': 'Scan the barcode and record the stage',
  'كام راح هالك وفين · بالقطاع واللون والأمر': 'How much went to waste and where — by profile, colour and order',
  'طول القوس · زوايا القص · هدر الدرفلة · زجاج منحني': 'Arc length · cut angles · bending waste · curved glass',
  'وعد العميل · مراحل · بنشات · مين هيتأخر': 'Customer promise · stages · benches · who is late',
  'مراحل الأوامر · جدول التركيب · حمل كل فريق': 'Order stages · installation schedule · each crew’s load',
  'شرح كل شاشة · فيديوهات اختيارية': 'Every screen explained · optional videos',
  'كل تقرير في ملف CSV بيفتح في Excel': 'Every report as a CSV that opens in Excel',
  'أعمار الديون': 'Debt ageing',
  'فلوسك عند العملاء بقالها قد إيه · دفعات مش مربوطة': 'How long customers have owed you · unmatched payments',
  'سعر ومخزون لكل لون جوه كل قطاع': 'Price and stock for every colour inside every profile',
  'توزيع المخزون على الأوامر · مين جاهز ومين ناقص': 'Stock allocated to orders · who is ready and who is short',
  'الأرخص لكل قطاع والفرق بالنسبة': 'Cheapest per profile and the difference in percent',
  'سعر المتر، الهامش، بيانات الورشة': 'Price per m², margin, workshop details',
  // لوحة المعلومات
  'أوامر مفتوحة': 'Open orders', 'أوامر متأخرة': 'Late orders', 'في الخطر': 'At risk',
  'فواتير مفتوحة': 'Open invoices', 'أصناف تحت الحد': 'Items below minimum', 'بواكي متاحة': 'Available offcuts',
  'مسحات النهاردة': 'Today’s measurements',
  // أعمار الديون
  '٠–٣٠ يوم': '0–30 days', '٣١–٦٠ يوم': '31–60 days', '٦١–٩٠ يوم': '61–90 days', 'أكتر من ٩٠': 'Over 90 days',
  'طباعة أعمار الديون': 'Print the ageing report',
  // عام
  'رجوع': 'Back', 'تم': 'Done', 'ملاحظة': 'Note', 'النوع': 'Type', 'البند': 'Item',
  'مفيش صورة': 'No photo', 'تسجيل دفعة': 'Record a payment', 'ملغاة': 'Voided',
  'عليها باقي': 'Balance due', 'مدفوعة': 'Paid', 'مدفوعة جزئياً': 'Partly paid',
  'فاتورة بدون بنود': 'Invoice with no items'
});

// بنود «الناقص» وأزرارها — نفس النص بيطلع في شريط الأمر وعلى ورقة الفاتورة.
Object.assign(UI_MAP, {
  'مفيش وحدة': 'No unit yet', 'القطاع مش متسجل': 'Profile not recorded',
  'مقاس الوحدة': 'Unit size', 'مقاس الوحدة ناقص': 'Unit size missing',
  'سعر المتر مش متسجل': 'Price per m² not recorded', 'العميل': 'Customer',
  'مش هينفع تطبع أو تشارك قبل ما تخلّص الناقص ده': 'Finish the missing items before you print or share',
  'ناقص حاجة واحدة': 'One thing missing', 'مفيش صورة': 'No photo',
  'استرجاع من ملف': 'Restore from a file', 'العربي': 'Arabic'
});

// رسايل ومسمّيات ظاهرة في الوضع الإنجليزي (توستات، تلميحات، وأسماء كروت).
Object.assign(UI_MAP, {
  'العملية مكملتش — جرّب تاني': 'The action did not finish — try again',
  'مفيش وحدة كاملة — كمّل المقاسات': 'No complete unit yet — finish the sizes',
  'خطأ': 'Error', 'تم حفظ الأمر': 'Work order saved',
  'عرف ورش — مفيش جدول منشور للمطبخ': 'Workshop standard — no published table for kitchens',
  'اتحفظ رقم الحشو': 'The infill figure was saved',
  'الرقم اتاخد': 'Number taken', 'مش قادر أخذ رقم فاتورة': 'Could not take an invoice number',
  'الإصدار ده مش فيه نسخة محفوظة': 'This version has no saved snapshot',
  'رجعت للنسخة القديمة': 'Went back to the old version',
  'الأمر ليه فاتورة بالفعل': 'This order already has an invoice',
  'بيسجل…': 'Recording…', 'التسجيل مش متاح': 'Recording is not available',
  'احذف الأمر': 'Delete the work order', 'تحذف أمر الشغل ده؟': 'Delete this work order?',
  'اتحذف': 'Deleted', 'سعر الورشة للمتر المربع': 'Workshop price per m²',
  'مثال: الدفعة اتسجلت مرتين': 'e.g. the payment was recorded twice',
  'اعمل السند العكسي': 'Make the reversing entry', 'اكتب سبب العكس': 'Write the reason for reversing',
  'اتعمل سند عكسي — الأصل لسه في السجل': 'A reversing entry was made — the original stays in the record',
  'كشف الحساب': 'Statement',
  'مقاس · درفة · مساحة — في ٤ لمسات': 'Size · leaf · area — in four taps',
  'قوالب محفوظة تاستخدمها تاني': 'Saved templates you can use again',
  'تقرير الإكسسوارات لكل مقاس': 'Accessories report for every size',
  'بليسيه وتند · رسم ونتيجة فورًا': 'Pleats and awnings · draw and see the result at once',
  'دورانات · ركنة · شطرات · منشار': 'Revolves · corners · mitres · saw',
  'صورة اللون': 'Colour photo', 'وزن العود كجم': 'Bar weight (kg)',
  'التخصيم اتعاير': 'The deductions were calibrated', 'مفيش أرقام تتحفظ': 'Nothing to save',
  'عرف ورش — من أرقام الورشة': 'Workshop standard — from the workshop’s figures',
  'اتحفظت أرقام التخصيم': 'The deduction figures were saved',
  'اكتب عدد الدرف': 'Enter the number of leaves',
  'صورة اللون اتحفظت': 'The colour photo was saved', 'الصورة مش مقبولة': 'The photo was not accepted',
  'امسح الصنف': 'Delete the item', 'تمسح الصنف ده من الكتالوج؟': 'Delete this item from the catalogue?',
  'اختار الصورة': 'Choose the photo',
  'غائر': 'Flush', 'مخفي': 'Concealed', 'مقبض باب طويل': 'Long door handle',
  'مقبض سحاب': 'Sliding handle', 'مقبض شباك أو باب': 'Window or door handle',
  'مقبض غائر (Flush pull)': 'Flush pull', 'مقبض كالون': 'Latch handle',
  'مقبض مخفي في الشباك': 'Handle concealed in the window',
  'جرد شهري، تالف، فرق عد...': 'Monthly count, damaged, count difference…',
  'توريد مخزون': 'Stock supply', 'سيبها فاضية = مفيش صرف جديد': 'Leave it empty = no new issue',
  'الأمر ده اتصرف له كل اللي محتاجه': 'Everything this order needs has been issued',
  'مقاس غلط، عيب، إلغاء...': 'Wrong size, defect, cancellation…',
  'تقرير الفترة': 'Period report', 'مدعم': 'Reinforced', 'ثابت أسفل': 'Fixed at the bottom',
  'الدفعات': 'Payments', 'المدفوع': 'Paid', 'الباقي': 'Remaining', 'الإجمالي': 'Total',
  'التاريخ': 'Date', 'الاسم': 'Name', 'الكمية': 'Quantity', 'السعر': 'Price'
});

// أسماء بنود برنامجية (مش بيانات ورشة) بتتطبع جوه جملة — بندرجها هنا ونترجمها بند بند.
Object.assign(UI_MAP, {
  'إكسسوارات (بكرة/كالون/مفصلة/مقبض/شبك)': 'Accessories (roller / lock / hinge / handle / mesh)',
  'نسبة الهالك': 'Waste %', 'سماحية القص': 'Cut allowance',
  'أجرة تصنيع المتر منفصلة': 'Separate fabrication wage per m²',
  'كيلو قطاعات شبابيك': 'Window profiles per kg', 'كيلو قطاعات أبواب': 'Door profiles per kg',
  'كيلو قطاعات مطابخ': 'Kitchen profiles per kg', 'متر تانجو': 'Tango per metre',
  'متر BS كبير': 'BS large per metre', 'متر BS صغير': 'BS small per metre',
  'مثال: كليبس': 'e.g. clip', 'مثال: زجاج حليبي ٦ مم': 'e.g. frosted glass 6 mm',
  'مثال: الأسعار سارية ١٥ يوم': 'e.g. prices valid for 15 days',
  'مثال: رمادي مطفي': 'e.g. matt grey', 'مثال: ٦٠٠٠': 'e.g. 6000'
});

/** نص واجهة بالإنجليزي لو موجود في الخريطة، وإلا زي ما هو. */
export function uiText(ar, lang) {
  // الترجمة دي للإنجليزي بس. قبل كده كانت بتترجم على طول، فأرقام السوق في
  // الإعدادات كانت بتظهر بالإنجليزي والبرنامج عربي.
  const k = String(ar == null ? '' : ar).trim();
  if (String(lang || 'ar') !== 'en') return ar;
  return UI_MAP[k] || ar;
}
