// الترجمة: كل نص في الواجهة بيقرأ من هنا، والملف ده هو المكان الوحيد اللي فيه النصوص.
//
// اللغة بتتحدد من إعدادات الورشة (`settings.lang`) وبتحفظ معاها. الاتجاه بيتحسب من اللغة
// (عربي = RTL، إنجليزي = LTR)، والأرقام في العربي بتفضل عربية بفواصل عربية زي ما مينا متعوّد.
//
// لغة تالتة بعدين = قاموس جديد في DICT بس، من غير أي تغيير في الشاشات.

export const LANGS = [
  { code: 'ar', name: 'العربي', dir: 'rtl', locale: 'ar-EG', digits: 'ar' },
  { code: 'en', name: 'English', dir: 'ltr', locale: 'en-GB', digits: 'latin' }
];

const DICT = {
  ar: {
    'app.name': 'صنائع',
    'nav.home': 'الرئيسية',
    'nav.orders': 'الأوامر',
    'nav.customers': 'العملاء',
    'nav.shop': 'الورشة',
    'nav.settings': 'الإعدادات',
    'common.save': 'حفظ',
    'common.cancel': 'إلغاء',
    'common.back': 'رجوع',
    'common.delete': 'حذف',
    'common.add': 'إضافة',
    'common.print': 'اطبع',
    'common.today': 'النهاردة',
    'common.total': 'الإجمالي',
    'common.notRecorded': 'مش متسجل',
    // أسماء أنواع الشغل — القاموس هو المصدر، والاسم القابل للتعديل في الإعدادات بيغلب
    'sys.sliding': 'شباك سحّاب',
    'sys.casement': 'شباك مفصلي',
    'sys.door': 'باب',
    'sys.kitchen': 'وحدة مطبخ',
    'sys.screen': 'شبك',
    'sys.fixed': 'شباك ثابت',
    'sys.leaf_part': 'درفة',
    'sys.frame_part': 'حلق',
    'common.none': 'مفيش',
    'common.count': 'العدد',
    'common.date': 'التاريخ',
    'common.customer': 'العميل',
    'common.phone': 'التليفون',
    'common.price': 'السعر',
    'common.meter': 'المتر',
    'common.quantity': 'الكمية',
    'home.newOrder': 'أمر شغل جديد',
    'home.orders': 'أوامر الشغل',
    'home.customers': 'العملاء',
    'home.invoices': 'الفواتير',
    'home.noOrders': 'مفيش أمر شغل لسه',
    'home.noCustomers': 'مفيش عميل لسه — ابدأ بعميل',
    'dashboard.title': 'لوحة القيادة',
    'dashboard.today': 'النهاردة',
    'dashboard.openOrders': 'أوامر مفتوحة',
    'dashboard.lateOrders': 'أوامر متأخرة',
    'dashboard.atRisk': 'في الخطر',
    'dashboard.collected': 'محصّل',
    'dashboard.due': 'مستحق عند العملاء',
    'dashboard.expenses': 'مصاريف',
    'dashboard.profit': 'ربح',
    'dashboard.lowStock': 'أصناف تحت الحد',
    'dashboard.scans': 'مسحات النهاردة',
    'dashboard.remakeCost': 'تكلفة ريميك',
    'dashboard.offcuts': 'بواكي متاحة',
    'bench.title': 'البنش',
    'bench.today': 'النهاردة',
    'bench.noScans': 'مفيش مسحات النهاردة — أول مسحة بتبدأ العد.',
    'colors.title': 'الألوان والتشطيبات',
    'colors.startPrices': 'ابدأ بأسعارك',
    'colors.pricePerM': 'سعر المتر (ج)',
    'doc.quote': 'عرض سعر',
    'doc.invoice': 'فاتورة',
    'doc.statement': 'كشف حساب',
    'doc.workOrder': 'أمر تشغيل',
    'doc.label': 'ملصق',
    'doc.item': 'البند',
    'doc.size': 'المقاس سم',
    'doc.pricePerM2': 'سعر المتر',
    'doc.due': 'المستحق',
    'doc.discount': 'خصم',
    'doc.paid': 'مدفوع',
    'doc.remaining': 'الباقي',
    'settings.language': 'اللغة',
    'settings.languageHint': 'اختيار اللغة بيتحفظ مع إعدادات الورشة، والمستندات المطبوعة بتطلع بلغة المستند نفسه.',
    'backup.title': 'نسخة احتياطية',
    'backup.last': 'آخر نسخة',
    'backup.now': 'نسخة دلوقتي',
    'backup.share': 'مشاركة الملف',
    'backup.download': 'تنزيل نسخة احتياطية',
    'backup.never': 'مفيش نسخة لسه',
    'backup.stale': 'آخر نسخة كانت من {n} يوم — اعمل نسخة النهاردة.',
    'backup.noneYet': 'مفيش نسخة محفوظة لسه — اعمل نسخة دلوقتي.',
    // المعاينة الميدانية
    'field.title': 'المعاينة الميدانية',
    'field.sub': 'قياس الفتحة على الطبيعة. القياس بيتسجل جانب الأمر، والأمر مش بيتغيّر غير لما تدوس «طبّق».',
    'field.progress': 'الفتحات اللي اتقاست {n} من {total}',
    'field.design': 'التصميم',
    'field.width': 'العرض (سم)',
    'field.height': 'الارتفاع (سم)',
    'field.note': 'ملاحظة الميدان',
    'field.checked': 'اتأكدت من الفتحة',
    'field.diff': 'فرق {mm} مم عن التصميم — راجعه قبل التصنيع',
    'field.match': 'مطابق للتصميم',
    'field.notMeasured': 'لسه ما اتقاست',
    'field.apply': 'طبّق المقاسات على الأمر',
    'field.applyAsk': 'هيتغيّر مقاس {n} فتحة في الأمر، والقص والسعر بيتأثروا. نكمّل؟',
    'field.applied': 'اتطبّقت {n} فتحة على الأمر',
    'field.noChanges': 'مفيش فرق يتطبّق — المقاسات زي التصميم',
    'field.empty': 'الأمر ده مش فيه وحدات',
    'field.saved': 'اتحفظ القياس',
    'field.unit': 'فتحة {n}',
    'field.typeHint': 'اضغط واكتب المقاس',
    // التقسيمات الحرة
    'profit.alu': 'ألومنيوم',
    'profit.waste': 'منهم هالك',
    'profit.glass': 'زجاج',
    'profit.acc': 'إكسسوار',
    'profit.labour': 'مصنعية',
    'profit.wages': 'أجور صنايعية',
    'profit.sheets': 'ألواح',
    'profit.profit': 'الربح',
    'profit.loss': 'خسارة',
    'profit.below': 'السعر أقل من التكلفة — راجع سعر المتر أو الهامش قبل ما تسلّم.',
    'profit.estimate': 'فيه {n} قطاع سعر الكيلو بتاعهم تقديري ({p} ج/كجم) — لو ده مش سعر السوق عندك، صحّحه في إعدادات القطاعات ورقم التكلفة هيتظبط.',
    'profit.extras': 'مصاريف',
    'profit.drift': 'التكلفة المحفوظة على الأمر {a}، والمحسوبة دلوقتي {b} — الأسعار أو المقاسات اتغيّرت بعد آخر حفظ. افتح الأمر واحفظه تاني عشان الرقم يتوحّد.',
    'profit.note': 'الشاشة دي للورشة. ورقة العميل والفاتورة مافيهمش تكلفة ولا ربح.',
    'res.title': 'حجز المخزون للأمر',
    'res.need': 'مطلوب',
    'res.reserved': 'محجوز لك',
    'res.short': 'ناقص',
    'res.ready': 'كله متاح',
    'res.open': 'المتاح والمحجوز لكل الأوامر',
    'cost.title': 'تقييم المخزون',
    'cost.sub': 'كل عود بسعر العود اللي دخل بيه. القديم الأول بيصرف من أقدم توريد، والأحدث الأول من آخر توريد. مرتجع المورد بياخد من آخر توريد دايمًا.',
    'cost.remainingValue': 'قيمة اللي في المخزن',
    'cost.consumedCost': 'تكلفة اللي اتصرف',
    'cost.unknown': '{n} عود من غير سعر مسجل — مش محسوبين بصفر',
    'cost.row': '{n} عود · {v}',
    'cost.short': 'في صرف أكبر من التوريد المسجل — راجع الجرد',
    'cost.saved': 'طريقة التقييم اتحفظت',
    'div.title': 'التقسيمات',
    'div.sub': 'أي تقسيم للفتحة: صفوف فوق بعض (الصف الثابت اللي بيقسم الفتحة بالعرض = عرقاية)، وكل صف ليه درف متحركة أو جزء ثابت. عدد الدرف الكلي بيتحسب من الصفوف، والسعر والقص بياخدوا نفس الرقم.',
    'div.share': 'النسبة ٪',
    'div.leaves': 'درف',
    'div.fixed': 'ثابت (عرقاية)',
    'div.addRow': '+ صف',
    'div.row': 'صف {n}',
    'div.cm': 'سم',
    'div.leavesTotal': 'الدرف الكلي {n}',
    'div.apply': 'طبّق التقسيم على الأمر',
    'div.applyAsk': 'التقسيم بيتغيّر، وعدد الدرف بيمس السعر. نكمّل؟',
    'div.applied': 'التقسيم اتطبق',
    'div.p.rowsCount': 'عدد الصفوف من ١ لـ ٦',
    'div.p.shareSum': 'مجموع النسب لازم ١٠٠٪',
    'div.p.leavesPerRow': 'أقصى ٤ درف في الصف',
    'div.p.leavesTotal': 'لازم درفة واحدة على الأقل',
    'div.p.fixedHasLeaves': 'الصف الثابت مالوش درف',
    // مرتجع البيع: كاش ولا خصم من الحساب
    'ret.cashAsk': 'رجّعت الكاش للعميل؟',
    'ret.cashYes': 'آه — رجّعت الكاش',
    'ret.cashNo': 'لأ — خصم من حسابه',
    'ret.cashNote': 'الكاش بيطلع من الخزنة والعميل بيتسجل عليه المبلغ. لو خصم من حسابه، الخزنة مابتتحركش.',
    'ret.method': 'طريقة رد الكاش',
    'ret.tagCash': 'كاش اترد',
    'ret.tagAccount': 'على الحساب',
    'st.refundsCash': 'كاش اترد للعميل'
  },
  en: {
    'app.name': 'Sanaie',
    'nav.home': 'Home',
    'nav.orders': 'Orders',
    'nav.customers': 'Customers',
    'nav.shop': 'Workshop',
    'nav.settings': 'Settings',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.back': 'Back',
    'common.delete': 'Delete',
    'common.add': 'Add',
    'common.print': 'Print',
    'common.today': 'Today',
    'common.total': 'Total',
    'common.notRecorded': 'Not recorded',
    'sys.sliding': 'Sliding window',
    'sys.casement': 'Casement window',
    'sys.door': 'Door',
    'sys.kitchen': 'Kitchen unit',
    'sys.screen': 'Insect screen',
    'sys.fixed': 'Fixed window',
    'sys.leaf_part': 'Sash',
    'sys.frame_part': 'Frame',
    'common.none': 'None',
    'common.count': 'Qty',
    'common.date': 'Date',
    'common.customer': 'Customer',
    'common.phone': 'Phone',
    'common.price': 'Price',
    'common.meter': 'Metre',
    'common.quantity': 'Quantity',
    'home.newOrder': 'New work order',
    'home.orders': 'Work orders',
    'home.customers': 'Customers',
    'home.invoices': 'Invoices',
    'home.noOrders': 'No work orders yet',
    'home.noCustomers': 'No customers yet — start with a customer',
    'dashboard.title': 'Dashboard',
    'dashboard.today': 'Today',
    'dashboard.openOrders': 'Open orders',
    'dashboard.lateOrders': 'Late orders',
    'dashboard.atRisk': 'At risk',
    'dashboard.collected': 'Collected',
    'dashboard.due': 'Due from customers',
    'dashboard.expenses': 'Expenses',
    'dashboard.profit': 'Profit',
    'dashboard.lowStock': 'Below minimum',
    'dashboard.scans': 'Scans today',
    'dashboard.remakeCost': 'Remake cost',
    'dashboard.offcuts': 'Available offcuts',
    'bench.title': 'Bench',
    'bench.today': 'Today',
    'bench.noScans': 'No scans today — the first scan starts the count.',
    'colors.title': 'Colours and finishes',
    'colors.startPrices': 'Start with your prices',
    'colors.pricePerM': 'Price per metre (EGP)',
    'doc.quote': 'Quotation',
    'doc.invoice': 'Invoice',
    'doc.statement': 'Statement',
    'doc.workOrder': 'Work order',
    'doc.label': 'Label',
    'doc.item': 'Item',
    'doc.size': 'Size cm',
    'doc.pricePerM2': 'Price / m²',
    'doc.due': 'Due',
    'doc.discount': 'Discount',
    'doc.paid': 'Paid',
    'doc.remaining': 'Remaining',
    'settings.language': 'Language',
    'settings.languageHint': 'The language is saved with the workshop settings. Printed documents use the language you pick for each document.',
    'backup.title': 'Backup',
    'backup.last': 'Last backup',
    'backup.now': 'Backup now',
    'backup.share': 'Share file',
    'backup.download': 'Download backup',
    'backup.never': 'No backup yet',
    'backup.stale': 'Last backup was {n} days ago — take one today.',
    'backup.noneYet': 'No backup saved yet — take one now.',
    'field.title': 'Field check',
    'field.sub': 'Measure the opening on site. Measurements sit beside the order; the order changes only when you press Apply.',
    'field.progress': 'Openings measured {n} of {total}',
    'field.design': 'Design',
    'field.width': 'Width (cm)',
    'field.height': 'Height (cm)',
    'field.note': 'Field note',
    'field.checked': 'Opening checked',
    'field.diff': '{mm} mm off the design — check before production',
    'field.match': 'Matches the design',
    'field.notMeasured': 'Not measured yet',
    'field.apply': 'Apply measurements to the order',
    'field.applyAsk': 'This changes {n} openings on the order; cutting and price are affected. Continue?',
    'field.applied': '{n} openings applied to the order',
    'field.noChanges': 'Nothing to apply — measurements match the design',
    'field.empty': 'This order has no units',
    'field.saved': 'Measurement saved',
    'field.unit': 'Opening {n}',
    'field.typeHint': 'Tap and type the size',
    'profit.alu': 'Aluminium',
    'profit.waste': 'of it waste',
    'profit.glass': 'Glass',
    'profit.acc': 'Accessories',
    'profit.labour': 'Fabrication',
    'profit.wages': 'Crew wages',
    'profit.sheets': 'Sheets',
    'profit.profit': 'Profit',
    'profit.loss': 'Loss',
    'profit.below': 'Price is below cost — check the per-m² price or the margin before delivery.',
    'profit.estimate': '{n} profiles still use an estimated price per kg ({p} EGP/kg). Correct it in profile settings and the cost follows.',
    'profit.extras': 'Extras',
    'profit.drift': 'Saved cost {a}, recalculated now {b} — prices or sizes changed after the last save. Open the order and save it again to line them up.',
    'profit.note': 'This screen is for the workshop. The customer sheet and invoice never show cost or profit.',
    'res.title': 'Stock reserved for this order',
    'res.need': 'Needed',
    'res.reserved': 'Reserved for you',
    'res.short': 'Short',
    'res.ready': 'All available',
    'res.open': 'Available and reserved across orders',
    'cost.title': 'Stock valuation',
    'cost.sub': 'Every bar costs what it cost when it came in. FIFO spends the oldest delivery, LIFO the newest. Supplier returns always take from the newest delivery.',
    'cost.remainingValue': 'Value in stock',
    'cost.consumedCost': 'Cost of what was spent',
    'cost.unknown': '{n} bars with no recorded price — not counted as zero',
    'cost.row': '{n} bars · {v}',
    'cost.short': 'More spent than delivered — check the count',
    'cost.saved': 'Valuation method saved',
    'div.title': 'Divisions',
    'div.sub': 'Any opening layout: stacked rows, each with moving sashes or a fixed panel. The total sash count comes from the rows, and price and cutting read the same number.',
    'div.share': 'Share %',
    'div.leaves': 'Sashes',
    'div.fixed': 'Fixed (transom)',
    'div.addRow': '+ Row',
    'div.row': 'Row {n}',
    'div.cm': 'cm',
    'div.leavesTotal': 'Total sashes {n}',
    'div.apply': 'Apply layout to the order',
    'div.applyAsk': 'The layout changes and the sash count affects price. Continue?',
    'div.applied': 'Layout applied',
    'div.p.rowsCount': 'Rows must be 1 to 6',
    'div.p.shareSum': 'Shares must add up to 100%',
    'div.p.leavesPerRow': 'At most 4 sashes per row',
    'div.p.leavesTotal': 'At least one sash',
    'div.p.fixedHasLeaves': 'A fixed row has no sashes',
    'ret.cashAsk': 'Did you hand the cash back to the customer?',
    'ret.cashYes': 'Yes — cash refunded',
    'ret.cashNo': 'No — deducted from their account',
    'ret.cashNote': 'Cash leaves the drawer and is charged back to the customer. A deduction from their account does not move the drawer.',
    'ret.method': 'Cash refund method',
    'ret.tagCash': 'cash refunded',
    'ret.tagAccount': 'on account',
    'st.refundsCash': 'Cash refunded to customer'
  }
};

let current = 'ar';

export function langInfo(code = current) {
  return LANGS.find((l) => l.code === code) || LANGS[0];
}
export function setLang(code) {
  current = DICT[code] ? code : 'ar';
  return current;
}
export function getLang() { return current; }
export function langDir(code = current) { return langInfo(code).dir; }
export function isRTL(code = current) { return langDir(code) === 'rtl'; }

/** نص من القاموس. `{n}` و`{name}` بيتعوّضوا من params. */
export function t(key, params = null, code = current) {
  const table = DICT[code] || DICT.ar;
  let s = table[key];
  if (s == null) s = (DICT.ar[key] != null ? DICT.ar[key] : key);
  if (params && typeof s === 'string') {
    s = s.replace(/\{(\w+)\}/g, (m, k) => (params[k] != null ? String(params[k]) : m));
  }
  return s;
}

export function hasKey(key, code = current) {
  return !!((DICT[code] || {})[key]);
}

/** أرقام: عربي بفواصل عربية، وإنجليزي لاتيني. */
export function fmtNum(n, code = current) {
  if (n == null || n === '' || Number.isNaN(Number(n))) return '';
  const v = Number(n);
  const loc = langInfo(code).locale;
  return v.toLocaleString(loc, { maximumFractionDigits: 2 });
}

export function fmtMoney(n, code = current, currency = 'ج') {
  if (n == null || n === '' || Number.isNaN(Number(n))) return t('common.notRecorded', null, code);
  return code === 'ar' ? `${fmtNum(n, code)} ${currency}` : `EGP ${fmtNum(n, code)}`;
}

/** تاريخ مقروء بلغة المستند. */
export function fmtDate(iso, code = current) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  try {
    return d.toLocaleDateString(langInfo(code).locale, { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch { return d.toISOString().slice(0, 10); }
}

/** اتجاه الصفحة حسب اللغة. */
export function applyDocumentLang(code = current) {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = code;
  document.documentElement.dir = langDir(code);
}

/** القاموس كامل — للاختبارات ولأي شاشة عايزة تعرض المفاتيح. */
export function dictionary(code = current) { return { ...(DICT[code] || {}) }; }
export function langCodes() { return LANGS.map((l) => l.code); }
