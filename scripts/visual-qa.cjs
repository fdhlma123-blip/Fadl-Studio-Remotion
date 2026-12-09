"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawnSync } = require("node:child_process");
const { buildSceneTimeline } = require("./narrative-timeline.cjs");

const [video, captionsPath, outputDir = "out/visual-qa"] = process.argv.slice(2);
if (!video || !captionsPath) {
  console.error("Usage: node scripts/visual-qa.cjs <video.mp4> <captions.json> [output-dir]");
  process.exit(2);
}
const captions = JSON.parse(fs.readFileSync(captionsPath, "utf8"));
const anchors = [
  { id: "device", terms: ["عندما تكتب عنوان"], fallbackFrame: 0 },
  { id: "router", terms: ["الراوتر"], fallbackFrame: 180 },
  { id: "dns", terms: ["نظام dns", "dns"], fallbackFrame: 450 },
  { id: "network", terms: ["حزم صغيرة", "حزمًا صغيرة", "حزم"], fallbackFrame: 720 },
  { id: "server", terms: ["يستضيف الموقع", "تصل إلى الخادم", "الخادم"], fallbackFrame: 1110 },
  { id: "return", terms: ["تعود إلى جهازك", "يرسل النتيجة"], fallbackFrame: 1440 },
  { id: "summary", terms: ["يعيد المتصفح ترتيب الأجزاء", "يجمعها", "يرسم الصفحة", "كل ذلك يحدث", "هكذا يعمل الإنترنت"], fallbackFrame: 1860 },
];
const timeline = buildSceneTimeline({ cues: captions, anchors, fps: 30, durationSeconds: 72, minSceneSeconds: 1 });
if (timeline.durations[6] < 75) throw new Error("Summary scene is too short to reveal all five recap steps (minimum 2.5 seconds).");
fs.mkdirSync(outputDir, { recursive: true });
const shots = [];
const hashes = new Set();
let failed = false;

for (let index = 0; index < anchors.length; index += 1) {
  const frame = timeline.starts[index] + Math.floor(timeline.durations[index] / 2);
  const timestamp = frame / 30;
  const output = path.join(outputDir, `${String(index + 1).padStart(2, "0")}-${anchors[index].id}.png`);
  const extraction = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-ss", timestamp.toFixed(3), "-i", video, "-frames:v", "1", "-vf", "scale=360:-1", output], { encoding: "utf8" });
  const errors = [];
  if (extraction.status !== 0 || !fs.existsSync(output)) errors.push("frame extraction failed");
  let yAverage = null;
  let sha256 = null;
  if (!errors.length) {
    const image = fs.readFileSync(output);
    if (image.length < 1500 || image.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") errors.push("invalid or undersized PNG");
    sha256 = crypto.createHash("sha256").update(image).digest("hex");
    if (hashes.has(sha256)) errors.push("duplicate representative frame");
    hashes.add(sha256);
    const analysis = spawnSync("ffmpeg", ["-hide_banner", "-i", output, "-vf", "signalstats,metadata=print", "-frames:v", "1", "-f", "null", "-"], { encoding: "utf8" });
    const diagnostic = `${analysis.stdout || ""}\n${analysis.stderr || ""}`;
    const match = diagnostic.match(/lavfi\.signalstats\.YAVG=([0-9.]+)/);
    if (analysis.status !== 0 || !match) errors.push("frame luminance could not be measured");
    else {
      yAverage = Number(match[1]);
      if (yAverage < 5 || yAverage > 250) errors.push("frame is nearly black or fully washed out");
    }
  }
  shots.push({ scene: anchors[index].id, frame, timestampSeconds: Number(timestamp.toFixed(3)), image: output, yAverage, sha256, status: errors.length ? "fail" : "pass", errors });
  if (errors.length) failed = true;
}
const finalSummaryFrame = timeline.starts[6] + timeline.durations[6] - 3;
const finalSummaryPath = path.join(outputDir, "08-summary-complete.png");
const finalSummaryTimestamp = finalSummaryFrame / 30;
const finalExtraction = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-ss", finalSummaryTimestamp.toFixed(3), "-i", video, "-frames:v", "1", "-vf", "scale=360:-1", finalSummaryPath], { encoding: "utf8" });
const finalSummaryValid = finalExtraction.status === 0 && fs.existsSync(finalSummaryPath) && fs.statSync(finalSummaryPath).size > 1500;
if (!finalSummaryValid) failed = true;
shots.push({ scene: "summary-complete", frame: finalSummaryFrame, timestampSeconds: Number(finalSummaryTimestamp.toFixed(3)), image: finalSummaryPath, status: finalSummaryValid ? "pass" : "fail", errors: finalSummaryValid ? [] : ["final summary frame extraction failed"] });
const report = { video, fps: 30, resolution: "360px preview frames", checkedScenes: shots.length, passed: shots.filter((shot) => shot.status === "pass").length, failed: shots.filter((shot) => shot.status === "fail").length, summaryDurationFrames: timeline.durations[6], shots };
fs.writeFileSync(path.join(outputDir, "qa-report.json"), JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report, null, 2));
if (failed) process.exit(1);
