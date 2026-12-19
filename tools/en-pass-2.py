import io
base = '/workspace/Warsha/'

# 1) translateUi: cover option text too (only map keys are touched, so data names stay Arabic)
p = base + 'ui-map.js'
s = io.open(p, encoding='utf-8').read()
a = "const SKIP = 'table, thead, tbody, tr, td, th, select, option, textarea, input, [data-nodict], [data-bind], [contenteditable]';"
assert a in s
b = ("// القوايم المنسدلة بتترجم بنفس المبدأ: النص اللي في الخريطة بس، فأسماء أنواع الشغل\n"
     "// والخامات والألوان (بيانات من الإعدادات) بتفضل زي ما هي.\n"
     "const SKIP = 'table, thead, tbody, tr, td, th, textarea, input, [data-nodict], [data-bind], [contenteditable]';")
s = s.replace(a, b, 1)

extra = r"""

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
"""
s = s.rstrip() + extra
io.open(p, 'w', encoding='utf-8').write(s)
print('ok')
