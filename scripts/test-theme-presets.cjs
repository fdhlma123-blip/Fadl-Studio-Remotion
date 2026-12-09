"use strict";
const assert = require("node:assert/strict");
const { THEME_PRESETS, selectTheme, getTheme } = require("../src/themes/presets.cjs");
assert.deepEqual(Object.keys(THEME_PRESETS).sort(), ["daylight-lab", "ember-story", "midnight-circuit"]);
assert.equal(selectTheme("كيف يعمل الإنترنت؟ رحلة البيانات إلى الخادم"), "midnight-circuit");
assert.equal(selectTheme("شرح مبسط عن الفضاء والفيزياء"), "daylight-lab");
assert.equal(selectTheme("رحلة في تاريخ اليمن والثقافة"), "ember-story");
assert.equal(selectTheme("موضوع غير مصنف"), selectTheme("موضوع غير مصنف"));
assert.notEqual(selectTheme("موضوع مختلف تماما"), selectTheme("موضوع غير مصنف"));
assert.equal(getTheme("unknown").background, THEME_PRESETS["midnight-circuit"].background);
for (const theme of Object.values(THEME_PRESETS)) {
  for (const key of ["background", "panel", "panelAlt", "ink", "muted", "accent", "blue", "line", "grid"]) {
    assert.equal(typeof theme[key], "string");
    assert.ok(theme[key].length > 0);
  }
}
console.log("PASS adaptive themes: three complete palettes, semantic selection, deterministic fallback");
