"use strict";
const assert = require("node:assert/strict");
const { selectOutputDirection } = require("../src/visual/output-director.cjs");
const tech = selectOutputDirection("كيف يعمل الإنترنت؟", "الراوتر والخادم وحزم البيانات");
const story = selectOutputDirection("رحلة في تاريخ اليمن", "قصة تاريخية");
const app = selectOutputDirection("شرح تطبيق أندرويد", "واجهة الهاتف والبرنامج");
const finance = selectOutputDirection("إدارة المخزون والديون", "المبيعات والرصيد");
assert.equal(tech.directionId, "technical-diagram");
assert.equal(tech.themeId, "midnight-circuit");
assert.ok(tech.visualAssets.includes("server-rack"));
assert.equal(story.directionId, "cinematic-story");
assert.equal(app.directionId, "product-showcase");
assert.equal(finance.directionId, "business-data");
assert.equal(selectOutputDirection("موضوع غير معروف").directionId, selectOutputDirection("موضوع غير معروف").directionId);
for (const result of [tech, story, app, finance]) {
  for (const key of ["directionId","themeId","layout","motion","graphic"]) assert.ok(result[key]);
}
console.log("PASS output director: semantic style, palette, layout, motion, motifs and asset selection");
