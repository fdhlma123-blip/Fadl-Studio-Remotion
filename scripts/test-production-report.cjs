"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const directory = fs.mkdtempSync(path.join(os.tmpdir(), "production-report-"));
const out = path.join(directory, "out");
const scene = { id: "sample", durationInSeconds: 3 };
const scenesPath = path.join(directory, "scenes.json");
fs.mkdirSync(path.join(out, "platform", "sample"), { recursive: true });
fs.mkdirSync(path.join(out, "visual-qa"), { recursive: true });
fs.writeFileSync(scenesPath, JSON.stringify({ scenes: [scene] }));

const makeVideo = (file, width, height) => {
  const result = spawnSync("ffmpeg", [
    "-hide_banner", "-loglevel", "error", "-y",
    "-f", "lavfi", "-i", `testsrc2=size=${width}x${height}:rate=30:duration=3`,
    "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=48000:duration=3",
    "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-ar", "48000", "-ac", "2", "-shortest", file,
  ], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
};
try {
  makeVideo(path.join(out, "sample.mp4"), 1080, 1920);
  makeVideo(path.join(out, "platform", "sample", "sample-16x9.mp4"), 1920, 1080);
  makeVideo(path.join(out, "platform", "sample", "sample-1x1.mp4"), 1080, 1080);
  fs.writeFileSync(path.join(out, "visual-qa", "qa-report.json"), JSON.stringify({ passed: 8, failed: 0, checkedScenes: 8, summaryDurationFrames: 120 }));
  const kinds = ["click", "router", "dns", "packet", "server", "page"];
  fs.writeFileSync(path.join(out, "visual-qa", "sfx-events.json"), JSON.stringify({
    events: kinds.map((kind, index) => ({ kind, startMs: index * 350, timingSource: index < 4 ? "word-boundary" : "caption-cue" })),
  }));
  const result = spawnSync(process.execPath, ["scripts/production-report.cjs", scenesPath, out], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const report = JSON.parse(fs.readFileSync(path.join(out, "production-report.json"), "utf8"));
  assert.equal(report.status, "pass");
  assert.equal(report.inspectedOutputCount, 3);
  assert.equal(report.soundEffects.wordBoundaryAligned, 4);
  assert.ok(report.outputs.every((item) => item.status === "pass" && item.peakDbfs <= 0));
  console.log("PASS production report: all ratios, codecs, durations, audio peaks, visual QA, and SFX metadata");
} finally {
  fs.rmSync(directory, { recursive: true, force: true });
}
