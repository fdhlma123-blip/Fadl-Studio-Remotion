"use strict";

const THEME_PRESETS = Object.freeze({
  "midnight-circuit": Object.freeze({
    background: "#07121F", panel: "#102235", panelAlt: "#132B40",
    ink: "#F4F7FA", muted: "#A8BAC8", accent: "#63E6BE",
    blue: "#72B7FF", line: "#31516A", grid: "rgba(75,112,140,0.08)",
  }),
  "daylight-lab": Object.freeze({
    background: "#EDF4FA", panel: "#FFFFFF", panelAlt: "#DCE9F5",
    ink: "#142B40", muted: "#536B80", accent: "#087F8C",
    blue: "#2867C7", line: "#B5C8D8", grid: "rgba(40,80,110,0.09)",
  }),
  "ember-story": Object.freeze({
    background: "#211A24", panel: "#302530", panelAlt: "#493640",
    ink: "#FFF5E8", muted: "#D3C0BA", accent: "#F2B66D",
    blue: "#E98D73", line: "#71545D", grid: "rgba(242,182,109,0.08)",
  }),
});

const containsAny = (text, terms) => terms.some((term) => text.includes(term));

const selectTheme = (input) => {
  const text = String(input || "").toLocaleLowerCase("ar").normalize("NFKC");
  if (containsAny(text, [
    "الإنترنت", "انترنت", "شبكة", "تقنية", "ذكاء اصطناعي", "برمجة", "تطبيق",
    "خادم", "بيانات", "dns", "server", "network", "software", "technology",
    "artificial intelligence", "cyber", "internet", "programming",
  ])) return "midnight-circuit";
  if (containsAny(text, [
    "علوم", "علم", "تعليم", "مدرسة", "صحة", "طب", "فضاء", "فيزياء",
    "اقتصاد", "مال", "إدارة", "science", "education", "health", "medical",
    "space", "physics", "finance", "business",
  ])) return "daylight-lab";
  if (containsAny(text, [
    "تاريخ", "قصة", "سفر", "رحلة", "طبيعة", "طعام", "مطبخ", "ثقافة",
    "مغامرة", "history", "story", "travel", "journey", "nature", "food",
    "culture", "adventure",
  ])) return "ember-story";
  // Stable fallback: different subjects do not all inherit one visual identity.
  const keys = Object.keys(THEME_PRESETS);
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.codePointAt(0)) >>> 0;
  return keys[hash % keys.length];
};

const getTheme = (id) => THEME_PRESETS[id] || THEME_PRESETS["midnight-circuit"];

module.exports = { THEME_PRESETS, selectTheme, getTheme };
