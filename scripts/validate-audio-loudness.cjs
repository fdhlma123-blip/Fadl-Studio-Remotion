"use strict";

const { spawnSync } = require("node:child_process");
const files = process.argv.slice(2);
if (!files.length) {
  console.error("Usage: node scripts/validate-audio-loudness.cjs <video.mp4> [...]");
  process.exit(2);
}

let failed = false;
for (const file of files) {
  const result = spawnSync("ffmpeg", [
    "-hide_banner", "-nostats", "-i", file, "-vn",
    "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
    "-f", "null", "-",
  ], { encoding: "utf8" });
  const match = (result.stderr || "").match(/\{\s*"input_i"[\s\S]*?\n\}/);
  if (result.status !== 0 || !match) {
    console.error("FAIL " + file + ": unable to measure integrated loudness");
    failed = true;
    continue;
  }
  let data;
  try { data = JSON.parse(match[0]); } catch {
    console.error("FAIL " + file + ": invalid loudness JSON");
    failed = true;
    continue;
  }
  const integrated = Number(data.input_i);
  const truePeak = Number(data.input_tp);
  const errors = [];
  if (!Number.isFinite(integrated) || Math.abs(integrated - (-14)) > 0.5) {
    errors.push("integrated loudness must be -14 LUFS ±0.5 (measured " + integrated + ")");
  }
  if (!Number.isFinite(truePeak) || truePeak > -1.5) {
    errors.push("true peak must not exceed -1.5 dBTP (measured " + truePeak + ")");
  }
  if (errors.length) {
    console.error("FAIL " + file + ": " + errors.join("; "));
    failed = true;
  } else {
    console.log("PASS " + file + ": " + integrated.toFixed(2) + " LUFS integrated, " + truePeak.toFixed(2) + " dBTP true peak");
  }
}
if (failed) process.exit(1);
