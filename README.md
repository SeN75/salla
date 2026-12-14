# ثيم واحة — Waha Theme لمتاجر سلة

ثيم عربي لمنصة **سلة** مبني على نظام **Twilight**، مصمم من اليمين لليسار (RTL) أولاً، وينعكس تلقائياً عند التبديل إلى الإنجليزية.

## المتطلبات

- Node.js 20 أو أحدث
- [Salla CLI](https://docs.salla.dev/) لربط الثيم بمتجر تجريبي ومعاينته

## التشغيل

```bash
npm install          # تثبيت الحزم
npm run watch        # بناء مستمر أثناء التطوير
npm run production   # بناء نسخة الإنتاج داخل public/
salla theme preview  # معاينة الثيم على متجرك التجريبي (من Salla CLI)
```

## هيكل المشروع

```
twilight.json                  ← تعريف الثيم: الاسم، المزايا، الإعدادات، عناصر الصفحة الرئيسية
src/
├── assets/
│   ├── js/                    ← app.js (عام) + سكربت لكل صفحة (home, product, cart, order)
│   ├── styles/                ← app.scss + partials/ (Tailwind + SCSS)
│   └── images/
├── locales/                   ← ar.json / en.json (نصوص الثيم الإضافية)
└── views/
    ├── layouts/               ← master.twig (التخطيط العام) و customer.twig (حساب العميل)
    ├── components/
    │   ├── header/ footer/    ← الهيدر والفوتر
    │   └── home/              ← عناصر الصفحة الرئيسية التي يرتبها التاجر
    └── pages/                 ← الصفحات الأساسية
```

## الصفحات

| الصفحة | الملف |
|---|---|
| الرئيسية | `pages/index.twig` |
| قائمة المنتجات / التصنيف / البحث | `pages/product/index.twig` |
| تفاصيل المنتج | `pages/product/single.twig` |
| السلة | `pages/cart.twig` |
| شكراً (بعد الطلب) | `pages/thank-you.twig` |
| صفحة تعريفية | `pages/page-single.twig` |
| برنامج الولاء | `pages/loyalty.twig` |
| المدونة / المقالة | `pages/blog/index.twig` · `pages/blog/single.twig` |
| الماركات / ماركة | `pages/brands/index.twig` · `pages/brands/single.twig` |
| حساب العميل | `pages/customer/profile.twig` · `orders/index.twig` · `orders/single.twig` · `wishlist.twig` · `notifications.twig` |

## عناصر الصفحة الرئيسية (يتحكم بها التاجر)

بنر رئيسي متحرك · روابط التصنيفات · منتجات مختارة · بنرات ترويجية · مميزات المتجر · آراء العملاء.
كل عنصر معرّف في `twilight.json` ضمن `components`، وملفه في `src/views/components/home/`.

## إعدادات الثيم

تثبيت الهيدر · شريط الإعلانات ونصه · شكل الحواف (حادة/متوسطة/دائرية) · إظهار مسار التنقل · فوتر داكن.
اللون الأساسي والخط يأتيان من إعدادات المتجر (`features: color, fonts`).

## قواعد RTL المتبعة

- الاتجاه من `theme.is_rtl` في `layouts/master.twig`.
- **لا نستخدم left/right**؛ نستخدم كلاسات Tailwind المنطقية: `ms-` `me-` `ps-` `pe-` `start-` `end-` `text-start` `text-end` `border-s`.
- الأيقونات الاتجاهية تأخذ الكلاس `rtl-flip` لتنقلب في الإنجليزية.
- حقول البريد والجوال تبقى `ltr` داخل الواجهة العربية.

## ملاحظات

- معظم الوظائف (السلة، الخيارات، الفلاتر، تسجيل الدخول...) تأتي من مكونات Twilight الجاهزة `<salla-*>`، والثيم يتولى التخطيط والتصميم.
- لإضافة عنصر جديد للرئيسية: أضف تعريفه في `twilight.json` ← أنشئ `components/home/اسم-العنصر.twig` ← اقرأ الحقول عبر `component.اسم_الحقل`.
