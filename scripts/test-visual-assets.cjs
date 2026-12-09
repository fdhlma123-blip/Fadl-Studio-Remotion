"use strict";
const assert = require("node:assert/strict");
const { VISUAL_ASSETS, selectVisualAssets, validateVisualAssetPlan } = require("../src/visual/asset-catalog.cjs");
const narration = "عندما تكتب العنوان في هاتفك تضغط زر الدخول ثم يمر الطلب عبر الراوتر. يبحث نظام DNS عن عنوان IP، وبعد ذلك تنتقل حزم البيانات بين الموجهات حتى تصل إلى الخادم. يعيد المتصفح ترتيب الأجزاء ويجمعها ويرسم الصفحة. هكذا يعمل الإنترنت.";
const selected = selectVisualAssets(narration).map((asset) => asset.id);
for (const id of ["device-browser", "router-signal", "dns-resolver", "packet-routing", "server-rack", "browser-assembly", "process-recap"]) {
  assert.ok(selected.includes(id), `expected asset selection for ${id}`);
}
assert.equal(new Set(selected).size, selected.length, "asset suggestions must not duplicate ids");
const valid = validateVisualAssetPlan(narration, selected);
assert.equal(valid.valid, true);
assert.deepEqual(valid.missing, []);
const missing = validateVisualAssetPlan(narration, selected.filter((id) => id !== "server-rack"));
assert.equal(missing.valid, false);
assert.deepEqual(missing.missing, ["server-rack"]);
const duplicate = validateVisualAssetPlan(narration, [...selected, selected[0]]);
assert.equal(duplicate.valid, false);
assert.ok(duplicate.duplicates.includes(selected[0]));
const unknown = validateVisualAssetPlan(narration, [...selected, "random-stock-photo"]);
assert.equal(unknown.valid, false);
assert.ok(unknown.unknown.includes("random-stock-photo"));
assert.ok(VISUAL_ASSETS.every((asset) => asset.assetType.startsWith("original-")));
console.log("PASS visual asset selection: semantic coverage, no duplicates, unknown and missing assets rejected");
