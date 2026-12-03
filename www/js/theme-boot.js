// يطبّق السمة المحفوظة قبل الرسم لتجنب الوميض
try { var s = JSON.parse(localStorage.getItem('darb.v2') || '{}'); if (s.theme && s.theme !== 'system') document.documentElement.dataset.theme = s.theme; } catch (e) {}
