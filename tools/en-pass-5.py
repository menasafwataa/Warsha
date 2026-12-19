import io
base = '/workspace/Warsha/'

# ---------- ui-map: translate placeholder / title / aria-label through the same map ----------
p = base + 'ui-map.js'
s = io.open(p, encoding='utf-8').read()
a = """  for (const [nd, raw, key] of hits) {
    const lead = raw.match(/^\\s*/)[0];
    const tail = raw.match(/\\s*$/)[0];
    nd.nodeValue = lead + UI_MAP[key] + tail;
    n++;
  }
  return n;"""
assert a in s
b = """  for (const [nd, raw, key] of hits) {
    const lead = raw.match(/^\\s*/)[0];
    const tail = raw.match(/\\s*$/)[0];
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
  return n;"""
s = s.replace(a, b, 1)
s = s.rstrip() + """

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
"""
io.open(p, 'w', encoding='utf-8').write(s)
print('ok')
