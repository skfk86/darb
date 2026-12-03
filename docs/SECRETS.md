# الأسرار والإعدادات المطلوبة

كل ما تضيفه في GitHub مذكور هنا. المكان:
Settings ← Secrets and variables ← Actions

- **Secrets** (أسرار مخفية): تبويب Secrets ← New repository secret
- **Variables** (قيم عادية غير سرية): تبويب Variables ← New repository variable

> المستودع **عام**: لا تضع أي مفتاح أو كلمة مرور في ملف داخل المستودع، فقط في Secrets.

---

## الخطوة ١ — مفتاح التوقيع (4 أسرار تنسخها من ملف)

1. Actions ← «① توليد مفتاح التوقيع» ← Run workflow ← اكتب `نعم` ← Run.
2. بعد انتهائه افتح التشغيل وحمّل `darb-signing-DELETE-AFTER-USE` من Artifacts وفكّ الضغط.
3. افتح `SECRETS.txt` وأضف هذه الأسرار بالقيم المكتوبة فيه:
```
ANDROID_KEY_ALIAS
```
```
ANDROID_KEYSTORE_PASSWORD
```
```
ANDROID_KEY_PASSWORD
```
```
ANDROID_KEYSTORE_BASE64
```
(قيمة الأخير هي محتوى الملف `ANDROID_KEYSTORE_BASE64.txt` كاملاً.)
4. احفظ `darb-upload.jks` وكلمة المرور في مكان آمن خارج GitHub.
5. احذف الـ Artifact من صفحة التشغيل (سلة المهملات)، واحذف الملفات من جهازك ما عدا النسخة المحفوظة بأمان.

> المستودع عام، فاحذف الـ Artifact فوراً. يُحذف تلقائياً بعد يوم واحد في كل الأحوال.

## الخطوة ٢ — حساب خدمة Google Play (سر واحد)

`PLAY_SERVICE_ACCOUNT_JSON` يسمح لسير النشر برفع التطبيق وتحديث صفحة المتجر والمنتجات.

1. https://console.cloud.google.com ← أنشئ مشروعاً.
2. APIs & Services ← Library ← `Google Play Android Developer API` ← Enable.
3. IAM & Admin ← Service Accounts ← Create service account ← الاسم `darb-publisher` ← Done.
4. افتح الحساب ← Keys ← Add key ← Create new key ← JSON.
5. Play Console ← Users and permissions ← Invite new users ← بريد حساب الخدمة ← أضف تطبيق درب مع صلاحيات: الإصدار للاختبار والإنتاج، وإدارة صفحة المتجر، وإدارة المنتجات والاشتراكات ← Invite.
6. انسخ محتوى ملف JSON كاملاً إلى سر باسم:
```
PLAY_SERVICE_ACCOUNT_JSON
```
ثم احذف ملف JSON.

## الخطوة ٣ — تفعيل GitHub Pages (مرة واحدة)

Settings ← Pages ← Build and deployment ← Source: **GitHub Actions**.

## بريد الدعم
مضبوط على `ly266657@gmail.com` — لا حاجة لأي إعداد.

## ما لا يمكن أتمتته (قيود Google)
- حساب المطوّر وملف التاجر.
- إنشاء التطبيق في Play Console ورفع أول AAB يدوياً (شغّل «② نشر» بالمسار `none` وحمّل `darb-aab`).
- تصنيف المحتوى، والفئة العمرية، ونموذج أمان البيانات، ورابط سياسة الخصوصية في App content.
- المختبرون و License testing، وفترة الاختبار المغلق 14 يوماً للحسابات الشخصية الجديدة.
