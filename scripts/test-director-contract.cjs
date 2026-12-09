"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const contract = fs.readFileSync("AGENTS.md", "utf8");
const brief = fs.readFileSync("docs/VIDEO_BRIEF_TEMPLATE.md", "utf8");
const required = [
  "three genuinely different creative directions",
  "first 1.5 seconds",
  "540×960",
  "anticipation",
  "follow-through",
  "overshoot",
  "letterSpacing",
  "60%",
  "40 px",
  "-14 LUFS",
  "four axes",
  "creative-directions",
  "human full-video/audio review",
];
for (const term of required) assert.ok(contract.includes(term), "production contract missing: " + term);
for (const term of ["Three creative directions", "Hero-scene review", "Four-axis variety audit", "Measured final integrated loudness"]) {
  assert.ok(brief.includes(term), "brief template missing: " + term);
}
assert.ok(contract.includes("never claim it was tested"), "truthful verification rule is required");
console.log("PASS director contract: concept, storyboard, hero review, motion, Arabic, composition, audio, variety, and truthful QA requirements");
