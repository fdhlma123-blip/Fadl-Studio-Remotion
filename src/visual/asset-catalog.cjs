"use strict";

const VISUAL_ASSETS = Object.freeze([
  { id: "device-browser", terms: ["تكتب العنوان", "هاتفك", "جهازك", "زر الدخول"], icon: "device", motion: "type-and-click", assetType: "original-svg-and-ui" },
  { id: "router-signal", terms: ["الراوتر", "مزود الخدمة", "بوابة الشبكة"], icon: "router", motion: "signal-pulse-and-packet-path", assetType: "original-svg" },
  { id: "dns-resolver", terms: ["نظام dns", "dns", "عنوان ip", "عنوان رقمي"], icon: "dns", motion: "lookup-scan-and-resolve", assetType: "original-svg" },
  { id: "packet-routing", terms: ["حزم", "موجّهات", "موجهات", "مسارات"], icon: "network", motion: "multi-packet-route", assetType: "original-svg-and-shapes" },
  { id: "server-rack", terms: ["الخادم", "السيرفر", "يستضيف الموقع"], icon: "server", motion: "rack-processing-and-resource-reveal", assetType: "original-svg-and-shapes" },
  { id: "browser-assembly", terms: ["المتصفح", "يرسم الصفحة", "يعيد المتصفح", "يجمعها"], icon: "browser", motion: "progressive-page-assembly", assetType: "original-svg-and-ui" },
  { id: "process-recap", terms: ["كل ذلك", "هكذا يعمل الإنترنت", "رحلة كاملة"], icon: "browser", motion: "staggered-process-recap", assetType: "original-svg-and-shapes" },
  { id: "satellite-orbit", terms: ["قمر صناعي", "الأقمار الصناعية", "مدار", "satellite", "orbit"], icon: "satellite", motion: "orbital-path-and-signal-beam", assetType: "original-svg-and-shapes" },
  { id: "brain-sleep", terms: ["الدماغ", "المخ", "النوم", "brain", "sleep"], icon: "brain", motion: "neural-pulse-and-sleep-cycle", assetType: "original-svg-and-shapes" },
  { id: "memory-chip", terms: ["ذاكرة ram", "ذاكرة الوصول العشوائي", "رام", "ram", "memory"], icon: "cpu", motion: "memory-cell-fill-and-data-flow", assetType: "original-svg-and-shapes" },
  { id: "android-interface", terms: ["أندرويد", "اندرويد", "android", "تطبيق أندرويد"], icon: "smartphone", motion: "screen-tap-and-ui-transition", assetType: "original-svg-and-ui" },
  { id: "ai-neural-network", terms: ["ذكاء اصطناعي", "الذكاء الاصطناعي", "تعلم آلي", "التعلم الآلي", "شبكة عصبية", "الشبكات العصبية", "artificial intelligence", "machine learning"], icon: "brain-circuit", motion: "node-propagation-and-network-pulse", assetType: "original-svg-and-shapes" },
  { id: "database-storage", terms: ["قاعدة بيانات", "تخزين", "ssd", "قرص صلب", "database", "storage"], icon: "database", motion: "stacked-records-and-storage-fill", assetType: "original-svg-and-shapes" },
  { id: "cloud-computing", terms: ["الحوسبة السحابية", "السحابة", "cloud computing", "cloud"], icon: "cloud", motion: "cloud-nodes-and-synchronized-data", assetType: "original-svg-and-shapes" },
  { id: "security-shield", terms: ["تشفير", "حماية", "كلمة مرور", "قفل", "encryption", "security"], icon: "shield", motion: "shield-draw-and-lock-pulse", assetType: "original-svg-and-shapes" },
  { id: "battery-energy", terms: ["بطارية", "شحن", "طاقة البطارية", "battery", "charging"], icon: "battery", motion: "charge-fill-and-energy-flow", assetType: "original-svg-and-shapes" },
  { id: "map-navigation", terms: ["خريطة", "ملاحة", "gps", "إحداثيات", "navigation", "map"], icon: "map", motion: "map-draw-and-route-trace", assetType: "original-svg-and-shapes" },
  { id: "finance-ledger", terms: ["مخزون", "ديون", "رصيد", "مبيعات", "محاسبة", "inventory", "debt", "finance"], icon: "wallet", motion: "counter-roll-and-ledger-reveal", assetType: "original-svg-and-ui" },
  { id: "heart-health", terms: ["قلب", "نبض", "صحة", "طب", "medical", "health"], icon: "heart-pulse", motion: "pulse-trace-and-vital-readout", assetType: "original-svg-and-shapes" },
  { id: "atom-science", terms: ["ذرة", "جزيء", "كيمياء", "atom", "molecule", "chemistry"], icon: "atom", motion: "orbiting-particles-and-bond-build", assetType: "original-svg-and-shapes" },
  { id: "clock-time", terms: ["ساعة", "وقت", "توقيت", "clock", "time"], icon: "clock", motion: "clock-hand-sweep-and-time-lapse", assetType: "original-svg-and-shapes" },
  { id: "vehicle-transport", terms: ["سيارة", "مركبة", "طريق", "مواصلات", "vehicle", "transport"], icon: "car", motion: "vehicle-path-and-route-lines", assetType: "original-svg-and-shapes" },
  { id: "weather-climate", terms: ["طقس", "مناخ", "درجة الحرارة", "weather", "climate"], icon: "cloud-sun", motion: "weather-state-transition", assetType: "original-svg-and-shapes" },
  { id: "book-learning", terms: ["كتاب", "تعليم", "درس", "مدرسة", "education", "learning"], icon: "book-open", motion: "page-turn-and-knowledge-build", assetType: "original-svg-and-shapes" },
]);

const normalize = (value) => String(value || "")
  .toLocaleLowerCase("ar")
  .normalize("NFKC")
  .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
  .replace(/\u0640/g, "");

const selectVisualAssets = (text) => {
  const normalized = normalize(text);
  return VISUAL_ASSETS
    .map((asset) => ({
      ...asset,
      firstMatch: Math.min(...asset.terms.map((term) => normalized.indexOf(normalize(term))).filter((index) => index >= 0)),
    }))
    .filter((asset) => Number.isFinite(asset.firstMatch))
    .sort((a, b) => a.firstMatch - b.firstMatch)
    .map(({ firstMatch, ...asset }) => asset);
};

const validateVisualAssetPlan = (text, declaredIds) => {
  if (!Array.isArray(declaredIds)) throw new Error("visualAssets must be an array");
  const known = new Set(VISUAL_ASSETS.map((asset) => asset.id));
  const duplicates = declaredIds.filter((id, index) => declaredIds.indexOf(id) !== index);
  const unknown = declaredIds.filter((id) => !known.has(id));
  const suggested = selectVisualAssets(text).map((asset) => asset.id);
  const missing = suggested.filter((id) => !declaredIds.includes(id));
  return { valid: !duplicates.length && !unknown.length && !missing.length, suggested, duplicates, unknown, missing };
};

module.exports = { VISUAL_ASSETS, selectVisualAssets, validateVisualAssetPlan };
