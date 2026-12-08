"use strict";
const assert = require("node:assert/strict");
const { buildSceneTimeline, resolveCueFrame, validateCues } = require("./narrative-timeline.cjs");

const cues = [
  { text: "عندما تكتب عنوان الموقع", startMs: 0, endMs: 1800 },
  { text: "يصل الطلب إلى الراوتر", startMs: 2400, endMs: 3900 },
  { text: "يأتي دور نظام DNS", startMs: 7000, endMs: 8500 },
  { text: "تُقسّم البيانات إلى حزم صغيرة", startMs: 12000, endMs: 15000 },
  { text: "تصل إلى الخادم الذي يستضيف الموقع", startMs: 24000, endMs: 27000 },
  { text: "تعود إلى جهازك", startMs: 42000, endMs: 44000 },
  { text: "كل ذلك يحدث في أجزاء من الثانية", startMs: 61000, endMs: 64000 },
];
assert.equal(validateCues(cues).count, 7);
assert.equal(resolveCueFrame(cues, ["الراوتر"], 99, 30), 72);
const anchors = [
  { id: "device", terms: ["عندما تكتب عنوان"], fallbackFrame: 0 },
  { id: "router", terms: ["الراوتر"], fallbackFrame: 180 },
  { id: "dns", terms: ["نظام dns", "dns"], fallbackFrame: 450 },
  { id: "network", terms: ["حزم صغيرة", "حزم"], fallbackFrame: 720 },
  { id: "server", terms: ["الخادم"], fallbackFrame: 1110 },
  { id: "return", terms: ["تعود إلى جهازك"], fallbackFrame: 1440 },
  { id: "summary", terms: ["كل ذلك يحدث"], fallbackFrame: 1860 },
];
const timeline = buildSceneTimeline({ cues, anchors, fps: 30, durationSeconds: 72 });
assert.deepEqual(timeline.missingAnchors, []);
assert.equal(timeline.starts[0], 0);
assert.equal(timeline.starts.length, 7);
assert.equal(timeline.durations.length, 7);
assert.equal(timeline.durations.reduce((sum, value) => sum + value, 0), 2160);
assert.ok(timeline.durations.every((duration) => duration >= 30));
assert.throws(() => validateCues([{ text: "bad", startMs: 100, endMs: 50 }]), /invalid timestamps/i);
assert.throws(() => buildSceneTimeline({ cues, anchors, fps: 30, durationSeconds: 2 }), /too short/i);
console.log("Narrative timeline tests passed (7 scene anchors, monotonic ranges, duration bounds, invalid cue rejection).");
