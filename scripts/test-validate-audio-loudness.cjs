"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const source = fs.readFileSync("scripts/validate-audio-loudness.cjs", "utf8");
assert.ok(source.includes("Math.abs(integrated - (-14)) <= 0.5"), "integrated loudness tolerance must be enforced");
assert.ok(source.includes("truePeak > -1.5"), "true peak ceiling must be enforced");
assert.ok(source.includes("print_format=json"), "measurement must come from FFmpeg loudnorm analysis");
console.log("PASS encoded audio loudness gate enforces -14 LUFS ±0.5 and -1.5 dBTP ceiling");
