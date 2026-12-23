# الخطوط

- `cairo-arabic.woff2` / `cairo-latin.woff2` — خط Cairo (Google Fonts)، رخصة SIL Open Font License 1.1.
  مستضاف هنا عشان التطبيق يشتغل أوف لاين ويترسم بنفس الشكل على كل الأجهزة.
  المصدر: https://fonts.google.com/specimen/Cairo
- السبب: الخط الافتراضي للنظام بيخلي نقط الحروف العربية (زي الزاي) تندمج في المقاسات الصغيرة.
- `DejaVuSans.ttf` — خط DejaVu Sans (رخصة Bitstream Vera/DejaVu، بتسمح بالتضمين وإعادة التوزيع).
  **مش بيُعرض على الشاشة.** بيتضمّن جوّه ملفات الـPDF كطبقة نص غير مرئية، عشان رقم الفاتورة
  والبند يبقوا نص حقيقي يتحدد ويتنسخ ويتدوّر عليه. المصدر: https://dejavu-fonts.github.io/
  ليه مش Cairo: Cairo عندنا بصيغة woff2 مضغوطة، والـPDF محتاج خط TTF خام.
