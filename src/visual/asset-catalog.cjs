"use strict";

const VISUAL_ASSETS = Object.freeze([
  { id: "device-browser", terms: ["تكتب العنوان", "هاتفك", "جهازك", "زر الدخول"], icon: "device", motion: "type-and-click", assetType: "original-svg-and-ui" },
  { id: "router-signal", terms: ["الراوتر", "مزود الخدمة", "بوابة الشبكة"], icon: "router", motion: "signal-pulse-and-packet-path", assetType: "original-svg" },
  { id: "dns-resolver", terms: ["نظام dns", "dns", "عنوان ip", "عنوان رقمي"], icon: "dns", motion: "lookup-scan-and-resolve", assetType: "original-svg" },
  { id: "packet-routing", terms: ["حزم", "موجّهات", "موجهات", "مسارات"], icon: "network", motion: "multi-packet-route", assetType: "original-svg-and-shapes" },
  { id: "server-rack", terms: ["الخادم", "السيرفر", "يستضيف الموقع"], icon: "server", motion: "rack-processing-and-resource-reveal", assetType: "original-svg-and-shapes" },
  { id: "browser-assembly", terms: ["المتصفح", "يرسم الصفحة", "يعيد المتصفح", "يجمعها"], icon: "browser", motion: "progressive-page-assembly", assetType: "original-svg-and-ui" },
  { id: "process-recap", terms: ["كل ذلك", "هكذا يعمل الإنترنت", "رحلة كاملة"], icon: "browser", motion: "staggered-process-recap", assetType: "original-svg-and-shapes" },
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
