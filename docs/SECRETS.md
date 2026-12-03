# الأسرار والإعدادات المطلوبة

كل ما تضيفه في GitHub مذكور هنا. المكان:
Settings ← Secrets and variables ← Actions

- **Secrets** (أسرار مخفية): تبويب Secrets ← New repository secret
- **Variables** (قيم عادية غير سرية): تبويب Variables ← New repository variable

> المستودع **عام**: لا تضع أي مفتاح أو كلمة مرور في ملف داخل المستودع، فقط في Secrets.

---

## الجزء ١ — تضيفها أنت (4 أسرار + متغير واحد)

### 1) `GH_ADMIN_TOKEN` — سر
يسمح لسير العمل بحفظ مفتاح التوقيع في الأسرار وتفعيل GitHub Pages تلقائياً.

طريقة إنشائه: GitHub ← صورتك ← Settings ← Developer settings ← Personal access tokens ← Fine-grained tokens ← Generate new token
- Repository access: Only select repositories ← `skfk86/darb`
- Permissions ← Repository permissions:
  - Secrets: Read and write
  - Pages: Read and write
  - Administration: Read and write
- مدة الصلاحية: 30 يوماً تكفي (احذفه بعد الإعداد إن أردت).

اسم السر:
```
GH_ADMIN_TOKEN
```

### 2) `BACKUP_PASSPHRASE` — سر
عبارة طويلة من اختيارك (20 حرفاً أو أكثر) لتشفير النسخة الاحتياطية من مفتاح التوقيع. **احفظها عندك** — بدونها لا يمكن فك النسخة الاحتياطية.
```
BACKUP_PASSPHRASE
```

### 3) `PLAY_SERVICE_ACCOUNT_JSON` — سر
حساب خدمة يسمح لسير العمل برفع التطبيق وتحديث صفحة المتجر والمنتجات.

طريقة إنشائه:
1. https://console.cloud.google.com ← أنشئ مشروعاً (أو اختر مشروعاً).
2. APIs & Services ← Library ← ابحث عن `Google Play Android Developer API` ← Enable.
3. IAM & Admin ← Service Accounts ← Create service account ← اسم مثل `darb-publisher` ← Done (بدون أدوار).
4. افتح الحساب ← Keys ← Add key ← Create new key ← JSON ← يُنزَّل ملف.
5. Play Console ← Users and permissions ← Invite new users ← الصق بريد حساب الخدمة (ينتهي بـ `iam.gserviceaccount.com`) ← App permissions ← أضف تطبيق درب وفعّل:
   - Release to production, exclude devices, and use Play App Signing
   - Release apps to testing tracks
   - Manage store presence
   - Manage in-app products and subscriptions (قد تُسمّى Manage monetization)
   ← Invite user.
6. افتح ملف JSON في محرر نصوص، انسخ **كل** محتواه، والصقه قيمةً للسر:
```
PLAY_SERVICE_ACCOUNT_JSON
```
بعدها احذف ملف JSON من جهازك أو احفظه في مكان آمن.

### 4) `SUPPORT_EMAIL` — متغير (Variable وليس Secret)
بريد الدعم الذي يظهر في سياسة الخصوصية وصفحة المتجر.
```
SUPPORT_EMAIL
```

---

## الجزء ٢ — يضيفها سير العمل ① تلقائياً (لا تضفها يدوياً)

| السر | من يضيفه |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | سير العمل ① |
| `ANDROID_KEYSTORE_PASSWORD` | سير العمل ① |
| `ANDROID_KEY_ALIAS` | سير العمل ① |
| `ANDROID_KEY_PASSWORD` | سير العمل ① |

---

## الترتيب

1. أضف `GH_ADMIN_TOKEN` و `BACKUP_PASSPHRASE`.
2. Actions ← «① إعداد مفتاح التوقيع» ← Run workflow ← اكتب `نعم` ← Run.
   ثم حمّل النسخة الاحتياطية المشفّرة من Artifacts واحفظها خارج GitHub.
3. أنشئ التطبيق في Play Console، وارفع **أول** ملف AAB يدوياً (قيد من Google: الرفع الأول لا يتم عبر API). للحصول عليه: شغّل «② نشر على Google Play» مع اختيار المسار `none` وإلغاء بقية الخيارات، ثم حمّل `darb-aab` من Artifacts.
4. أنشئ حساب الخدمة وأضف `PLAY_SERVICE_ACCOUNT_JSON`، وأضف المتغير `SUPPORT_EMAIL`.
5. ادمج في main، ثم شغّل «② نشر على Google Play» من main بالخيارات الافتراضية.

## ما لا يمكن أتمتته (قيود Google)
- إنشاء حساب المطوّر وملف التاجر (Payments profile) والدفع.
- إنشاء التطبيق نفسه في Play Console، ورفع أول AAB.
- استبيان تصنيف المحتوى، والفئة العمرية، ونموذج أمان البيانات، وتحديد رابط سياسة الخصوصية في App content.
- إضافة المختبرين و License testing.
- فترة الاختبار المغلق 14 يوماً للحسابات الشخصية الجديدة.
