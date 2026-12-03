# درب — تعلّم القيادة واستعد لاختبار الرخصة

تطبيق Capacitor (HTML/CSS/JS بدون أداة تجميع) لأندرويد.

## البنية
```
www/
  index.html            نقطة الدخول
  css/app.css           التصميم (فاتح/داكن، RTL)
  js/app.js             الشاشات والتنقل
  js/store.js           الحفظ المحلي، نقاط الضعف، الجاهزية، التكرار المتباعد
  js/billing.js         Google Play Billing (@capgo/native-purchases)
  js/notify.js          التذكير اليومي (@capacitor/local-notifications)
  js/bank.js            يجمع بنك الأسئلة ويولّد أسئلة الإشارات
  js/sign-render.js     رسم الإشارات SVG
  data/                 كل المحتوى — منفصل عن الواجهة
    topics.js           المواضيع وعدد الأسئلة المجانية
    questions/*.js      ملف أسئلة لكل موضوع
    signs.js            الإشارات وشرحها
    exams.js            قوالب الاختبار (عدد/وقت/نسبة نجاح)
    products.js         معرّفات منتجات Google Play
resources/              مصادر الأيقونة وشاشة البداية
store/                  صور ونصوص صفحة المتجر
docs/                   سياسة الخصوصية ودليل Play Console
scripts/                التحقق من البيانات وتوليد الصور
```

## إضافة أسئلة
أضف كائناً إلى `www/data/questions/<topic>.js`:
```js
{ id: 'sp99', q: 'نص السؤال', o: ['خيار 1', 'خيار 2', 'خيار 3', 'خيار 4'], c: 1, x: 'الشرح', sign: 'r-stop' /* اختياري */ }
```
ثم شغّل `npm test` للتحقق.

## التشغيل محلياً
```
npm install
npm run serve      # http://localhost:8080  (أضف ?demo=1 لبيانات تجريبية و ?premium=1 لفتح الكامل)
npm test
```

## البناء
GitHub Actions (`.github/workflows/build.yml`) يولّد مشروع أندرويد ويبني:
- APK تجريبي لأي فرع.
- AAB موقّع من `main` أو التشغيل اليدوي، بأسرار التوقيع من GitHub Secrets.

راجع `docs/PLAY_CONSOLE.md` لخطوات النشر.
