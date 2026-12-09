"use strict";
const assert = require("node:assert/strict");
const { splitCaptionWords, getWordTiming } = require("./caption-word-timing.cjs");
assert.deepEqual(splitCaptionWords("كيف يعمل الإنترنت؟"), ["كيف", "يعمل", "الإنترنت؟"]);
const estimated = getWordTiming("كيف يعمل الإنترنت؟", 1000, 4000);
assert.equal(estimated.length, 3);
assert.equal(estimated[0].startMs, 1000);
assert.equal(estimated.at(-1).endMs, 4000);
assert.ok(estimated.every((word, index) => word.endMs > word.startMs && (index === 0 || word.startMs >= estimated[index - 1].endMs)));
assert.throws(() => getWordTiming("نص", 200, 100), /invalid timing/i);
assert.deepEqual(getWordTiming("", 0, 100), []);
const exact = getWordTiming("كيف يعمل الإنترنت؟", 1000, 3000, [
  { word: "كيف", startMs: 1050, endMs: 1200 },
  { word: "يعمل", startMs: 1250, endMs: 1510 },
  { word: "الإنترنت؟", startMs: 1600, endMs: 2200 },
]);
assert.deepEqual(exact.map((item) => [item.startMs, item.endMs]), [[1050, 1200], [1250, 1510], [1600, 2200]]);
assert.deepEqual(getWordTiming("كيف يعمل", 0, 1000, [{ word: "كيف", startMs: 10, endMs: 100 }]).map((item) => item.startMs), [0, 1000 * 3 / 7]);
console.log("Arabic word timing tests passed (estimated fallback, exact word boundaries, ordering, invalid inputs).");
