"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { validateCues } = require("./narrative-timeline.cjs");

const file = process.argv[2] || "public/captions/internet-explainer.json";
if (!fs.existsSync(file)) {
  console.error(`Caption JSON not found: ${file}`);
  process.exit(1);
}
const cues = JSON.parse(fs.readFileSync(file, "utf8"));
const result = validateCues(cues);
if (result.count === 0) {
  console.error("Caption JSON contains no cues.");
  process.exit(1);
}
console.log(`Validated ${result.count} caption cues; last cue ends at ${(result.durationMs / 1000).toFixed(2)}s.`);
