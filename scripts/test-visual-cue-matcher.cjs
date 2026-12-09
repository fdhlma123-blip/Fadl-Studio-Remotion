"use strict";
const assert=require("node:assert/strict");
const {matchCaptionToVisual}=require("../src/visual/visual-cue-matcher.cjs");
assert.equal(matchCaptionToVisual("يستقبل الخادم الطلب").id,"server-rack");
assert.equal(matchCaptionToVisual("يبدأ الراوتر بإرسال البيانات").id,"router-signal");
assert.equal(matchCaptionToVisual("الأقمار الصناعية تدور في المدار").id,"satellite-orbit");
assert.equal(matchCaptionToVisual("يعمل الدماغ أثناء النوم").id,"brain-sleep");
assert.equal(matchCaptionToVisual("لا توجد كلمة مفتاحية هنا"),null);
console.log("PASS caption-to-visual cue matching: semantic assets are selected from spoken caption text");
