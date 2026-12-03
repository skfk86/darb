// وصول مباشر لإضافات Capacitor الأصلية عبر الجسر (بدون أداة تجميع).
const cap = () => window.Capacitor;
export const isNative = () => !!(cap() && cap().isNativePlatform && cap().isNativePlatform());
export const hasPlugin = (name) => isNative() && cap().PluginHeaders?.some((h) => h.name === name);
export const call = (plugin, method, options = {}) => {
  if (!hasPlugin(plugin)) return Promise.reject(new Error(plugin + ' unavailable'));
  return cap().nativePromise(plugin, method, options);
};
