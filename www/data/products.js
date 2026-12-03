// يجب أن تطابق هذه المعرّفات ما تنشئه في Google Play Console حرفياً.
// الأسعار الفعلية تأتي من Google Play؛ fallbackPrice للعرض في المتصفح فقط.
// السعر المقترح (السعر الأساسي بالدولار، وتُعدَّل الأسعار المحلية في Play Console):
//   مدى الحياة 4.99$  |  الشهري 1.99$  — انظر docs/PLAY_CONSOLE.md (قسم التسعير)
export const PRODUCTS = {
  lifetime: { id: 'darb_lifetime', type: 'inapp', label: 'مدى الحياة', note: 'دفعة واحدة — لك للأبد', badge: 'الأفضل قيمة', fallbackPrice: '$4.99' },
  monthly:  { id: 'darb_premium', plan: 'monthly', type: 'subs', label: 'اشتراك شهري', note: 'يُجدَّد تلقائياً، ألغِه متى شئت', fallbackPrice: '$1.99' },
};
