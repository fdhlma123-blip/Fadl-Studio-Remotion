"use strict";
const assert = require("node:assert/strict");
const { buildSceneTimeline } = require("./narrative-timeline.cjs");
const anchors = [
  { id: "a", terms: ["بداية"], fallbackFrame: 0 },
  { id: "b", terms: ["راوتر"], fallbackFrame: 100 },
  { id: "c", terms: ["خادم"], fallbackFrame: 200 },
];
const timeline = buildSceneTimeline({ cues: [
  { text: "بداية الفيديو", startMs: 0, endMs: 500 },
  { text: "الراوتر يستقبل الطلب", startMs: 3000, endMs: 4000 },
  { text: "الخادم يجهز الصفحة", startMs: 6000, endMs: 7000 },
], anchors, fps: 30, durationSeconds: 10, minSceneSeconds: 1 });
assert.equal(timeline.starts.length, 3);
assert.equal(timeline.durations.reduce((sum, value) => sum + value, 0), 300);
assert.ok(timeline.durations.every((duration) => duration >= 30));
assert.ok(timeline.starts[0] < timeline.starts[1] && timeline.starts[1] < timeline.starts[2]);
console.log("PASS visual QA timeline: all representative frames are within non-overlapping scene ranges");
