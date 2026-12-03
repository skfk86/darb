# دليل نشر «درب» على Google Play خطوة بخطوة

## 0) قيم ستحتاجها (انسخها كما هي)

| الحقل | القيمة |
|---|---|
| اسم الحزمة | `com.darb.app` |
| منتج الشراء لمرة واحدة | `darb_lifetime` |
| منتج الاشتراك | `darb_premium` |
| الخطة الأساسية للاشتراك | `monthly` |

> هذه المعرّفات موجودة في `www/data/products.js`؛ إن غيّرتها في Play Console فغيّرها هناك أيضاً.

---

## 1) إنشاء مفتاح التوقيع (مرة واحدة فقط)

على جهازك (يحتاج Java):
```
keytool -genkeypair -v -keystore darb-upload.jks -alias darb -keyalg RSA -keysize 2048 -validity 10000
```
احتفظ بالملف وكلمتي المرور في مكان آمن (مدير كلمات مرور + نسخة احتياطية). لا ترفعه إلى المستودع.

حوّله إلى نص Base64:
- لينكس:
```
base64 -w0 darb-upload.jks > darb-upload.b64
```
- ماك:
```
base64 -i darb-upload.jks -o darb-upload.b64
```
- ويندوز (PowerShell):
```
[Convert]::ToBase64String([IO.File]::ReadAllBytes("darb-upload.jks")) | Out-File darb-upload.b64
```

## 2) أسرار GitHub

في المستودع: Settings ← Secrets and variables ← Actions ← New repository secret. أنشئ أربعة أسرار بهذه الأسماء:

```
ANDROID_KEYSTORE_BASE64
```
القيمة: محتوى ملف `darb-upload.b64` كاملاً.

```
ANDROID_KEYSTORE_PASSWORD
```
```
ANDROID_KEY_ALIAS
```
القيمة: `darb` (أو الاسم الذي اخترته في keytool).

```
ANDROID_KEY_PASSWORD
```

## 3) بناء ملف AAB

Actions ← «Build — درب» ← Run workflow (على الفرع main بعد الدمج، أو أي فرع للتشغيل اليدوي). عند الانتهاء حمّل `darb-release-…` من Artifacts وفكّ الضغط لتحصل على `app-release.aab`.

---

## 4) Play Console: إنشاء التطبيق

1. https://play.google.com/console ← Create app.
2. اسم التطبيق: `درب: اختبار رخصة القيادة` — اللغة الافتراضية: العربية — النوع: App — مجاني (Free) ← مع مشتريات داخلية.
3. وافق على السياسات ← Create.

## 5) ملف التاجر (ضروري لتلقّي الأرباح)

Setup ← Payments profile: أنشئ ملف دفع وأضف حسابك البنكي.
**مهم:** يجب أن يكون بلد ملف التاجر ضمن الدول المدعومة لبيع المنتجات على Google Play. راجع القائمة الرسمية قبل البدء؛ السودان قد لا يكون مدعوماً كبلد للتاجر، وفي هذه الحالة تحتاج حساب مطوّر وملف تاجر مسجّلين في بلد مدعوم. كذلك تأكد من توفر الشراء داخل التطبيق للمستخدمين في البلدان التي تستهدفها.

## 6) رفع أول نسخة إلى الاختبار الداخلي

لا يمكن إنشاء المنتجات قبل رفع نسخة تحتوي مكتبة الفوترة:
1. Test and release ← Testing ← Internal testing ← Create new release.
2. وافق على Play App Signing (توصية Google).
3. ارفع `app-release.aab`، واكتب ملاحظات الإصدار، ثم Save ← Review ← Start rollout.
4. تبويب Testers: أنشئ قائمة وأضف بريدك (حساب Google على هاتفك)، وانسخ رابط الانضمام وافتحه من الهاتف.

## 7) إنشاء منتج الشراء لمرة واحدة

Monetize with Play ← Products ← In-app products (أو One-time products) ← Create product:
- Product ID:
```
darb_lifetime
```
- Name: `درب الكامل — مدى الحياة`
- Description: `فتح كل الأسئلة والإشارات والاختبارات وتحليل نقاط الضعف إلى الأبد`
- السعر: حدده بالدولار ثم اضغط «تحويل الأسعار» لتعديل الأسعار المحلية. ثم Activate.

## 8) إنشاء الاشتراك

Monetize with Play ← Products ← Subscriptions ← Create subscription:
- Product ID:
```
darb_premium
```
- Name: `درب الكامل — شهري`
- ثم Add base plan:
  - Base plan ID:
```
monthly
```
  - النوع: Auto-renewing — مدة الفوترة: 1 month — السعر — Activate.
- (اختياري) عرض تجربة مجانية: Add offer ← Free trial 3 أيام لمستخدمين جدد.

## التسعير المقترح

**المنطق:** الاستعداد لاختبار الرخصة حاجة قصيرة المدى (أسابيع إلى شهرين)، لذلك الشراء لمرة واحدة هو العرض الرئيسي، والاشتراك الشهري خيار منخفض لمن يريد أقل دفعة الآن. سعر مدى الحياة يساوي تقريباً شهرين ونصفاً من الاشتراك، فيبدو «الأفضل قيمة» (وهو مميّز بشارة في شاشة الدفع).

| المنتج | السعر الأساسي | ملاحظة |
|---|---|---|
| `darb_lifetime` | 4.99 دولار | العرض الرئيسي |
| `darb_premium` / `monthly` | 1.99 دولار | مع تجربة مجانية 3 أيام للمستخدمين الجدد |

**تعديل الأسعار المحلية** (بعد إدخال السعر بالدولار اضغط تحويل الأسعار ثم عدّل يدوياً):
- الخليج (السعودية، الإمارات، الكويت، قطر، البحرين، عُمان): اترك التحويل كما هو أو قرّبه لرقم جذاب، مثل 19.99 ريال سعودي و18.99 درهم للشراء الدائم.
- الدول الأقل قدرة شرائية (مصر، المغرب، الجزائر، تونس، الأردن، العراق، السودان، اليمن، ليبيا): خفّض إلى ما يعادل 1.99–2.99 دولار للشراء الدائم و0.99 دولار للشهري تقريباً.
- راقب معدل التحويل (Conversion) بعد شهر، وجرّب أسعاراً مختلفة عبر Price experiments في Play Console قبل أي تغيير كبير.

## 9) حسابات الاختبار (شراء دون دفع حقيقي)

Settings (إعدادات Play Console العامة) ← License testing: أضف بريدك ← License response: `RESPOND_NORMALLY`. ستظهر لك بطاقات اختبار عند الشراء من نسخة الاختبار الداخلي. ثبّت التطبيق من رابط الاختبار (وليس APK يدوياً) حتى تعمل الفوترة.

## 10) إكمال صفحة المتجر ومحتوى التطبيق

**Grow ← Store presence ← Main store listing:**
- النصوص في `store/listing-ar.md`.
- أيقونة 512×512: `store/icon-512.png`
- الصورة المميزة 1024×500: `store/feature-graphic.png`
- لقطات الهاتف: `store/screenshot-1.png` … `screenshot-4.png`

**Policy ← App content:**
- Privacy policy: رابط الصفحة المنشورة لـ `docs/privacy-policy.html` (انظر الخطوة 11).
- Ads: لا يحتوي إعلانات.
- App access: كل الميزات متاحة دون تسجيل دخول.
- Content rating: املأ الاستبيان (تعليمي، لا عنف) — الفئة: Education.
- Target audience: 16-17 و18+ (تجنّب أقل من 13 حتى لا تنطبق سياسة العائلات).
- Data safety: «لا يجمع التطبيق أي بيانات» و«لا يشارك أي بيانات». عمليات الدفع تتم عبر Google Play.
- Government apps: لا. Financial features: لا. Health: لا.

## 11) نشر سياسة الخصوصية

أسهل خيار: GitHub Pages (مجاني للمستودعات العامة؛ للمستودع الخاص يحتاج خطة مدفوعة):
Settings ← Pages ← Source: Deploy from a branch ← Branch: `main` / المجلد `/docs` ← Save.
الرابط سيكون:
```
https://skfk86.github.io/darb/privacy-policy.html
```
قبل النشر استبدل `EMAIL_PLACEHOLDER` في `docs/privacy-policy.html` ببريد الدعم.
بديل للمستودع الخاص: Google Sites أو أي استضافة ثابتة (Netlify/Cloudflare Pages) لملف HTML واحد.

## 12) الإنتاج

بعد التجربة الداخلية: Production ← Create new release ← اختر نفس الـ AAB (أو أحدث) ← Countries/regions: اختر الدول العربية المستهدفة ← Review ← Send for review.
**تنبيه للحسابات الشخصية الجديدة:** تشترط Google اختباراً مغلقاً (Closed testing) بعدد من المختبِرين لمدة 14 يوماً قبل السماح بالإنتاج. اتبع ما تعرضه لك لوحة Dashboard.

## 13) كل تحديث لاحق

1. ارفع رقم `version` في `package.json` (مثلاً 2.0.1).
2. ادمج في main أو شغّل الـ workflow يدوياً — رقم `versionCode` يزيد تلقائياً مع كل تشغيل.
3. ارفع ملف AAB الجديد إلى المسار المطلوب.
