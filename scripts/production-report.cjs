"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const [scenesPath = "scenes.json", outputDir = "out"] = process.argv.slice(2);
const scenes = JSON.parse(fs.readFileSync(scenesPath, "utf8")).scenes;
const errors = [];
const outputs = [];

const probe = (file) => {
  const result = spawnSync("ffprobe", [
    "-v", "error", "-show_entries",
    "format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels",
    "-of", "json", file,
  ], { encoding: "utf8" });
  if (result.status !== 0) throw new Error(`ffprobe failed: ${file}`);
  return JSON.parse(result.stdout);
};

const inspect = (file, ratio, width, height, expectedDuration) => {
  if (!fs.existsSync(file)) {
    errors.push(`missing output: ${file}`);
    return;
  }
  const metadata = probe(file);
  const video = metadata.streams?.find((stream) => stream.codec_type === "video");
  const audio = metadata.streams?.find((stream) => stream.codec_type === "audio");
  const duration = Number(metadata.format?.duration);
  const localErrors = [];
  if (!video || video.codec_name !== "h264") localErrors.push("video codec must be H.264");
  if (video && (video.width !== width || video.height !== height)) localErrors.push(`expected ${width}x${height}`);
  if (video && video.r_frame_rate !== "30/1") localErrors.push("expected 30 fps");
  if (!audio || audio.codec_name !== "aac" || audio.sample_rate !== "48000" || audio.channels !== 2) {
    localErrors.push("audio must be AAC 48 kHz stereo");
  }
  if (!Number.isFinite(duration) || Math.abs(duration - expectedDuration) > 0.08) {
    localErrors.push(`duration mismatch (expected ${expectedDuration}s, got ${duration}s)`);
  }
  const volume = spawnSync("ffmpeg", ["-hide_banner", "-i", file, "-vn", "-af", "volumedetect", "-f", "null", "-"], { encoding: "utf8" });
  const volumeText = `${volume.stdout || ""}\n${volume.stderr || ""}`;
  const peakMatch = volumeText.match(/max_volume:\s*(-?[0-9.]+) dB/);
  const peakDb = peakMatch ? Number(peakMatch[1]) : null;
  if (volume.status !== 0 || peakDb === null) localErrors.push("audio peak could not be measured");
  else if (peakDb > 0) localErrors.push(`audio clips at ${peakDb} dBFS`);
  const item = {
    file: path.relative(outputDir, file).split(path.sep).join("/"),
    ratio,
    width: video?.width,
    height: video?.height,
    fps: video?.r_frame_rate,
    videoCodec: video?.codec_name,
    audioCodec: audio?.codec_name,
    sampleRate: audio?.sample_rate,
    channels: audio?.channels,
    durationSeconds: Number.isFinite(duration) ? Number(duration.toFixed(3)) : null,
    peakDbfs: peakDb,
    sizeBytes: Number(metadata.format?.size || 0),
    status: localErrors.length ? "fail" : "pass",
    errors: localErrors,
  };
  outputs.push(item);
  if (localErrors.length) errors.push(`${item.file}: ${localErrors.join("; ")}`);
};

for (const scene of scenes) {
  inspect(path.join(outputDir, `${scene.id}.mp4`), "9:16", 1080, 1920, scene.durationInSeconds);
  inspect(path.join(outputDir, "platform", scene.id, `${scene.id}-16x9.mp4`), "16:9", 1920, 1080, scene.durationInSeconds);
  inspect(path.join(outputDir, "platform", scene.id, `${scene.id}-1x1.mp4`), "1:1", 1080, 1080, scene.durationInSeconds);
}

const qaPath = path.join(outputDir, "visual-qa", "qa-report.json");
let visualQA = null;
if (!fs.existsSync(qaPath)) errors.push("missing visual QA report");
else {
  visualQA = JSON.parse(fs.readFileSync(qaPath, "utf8"));
  if (visualQA.failed !== 0 || visualQA.passed !== visualQA.checkedScenes || visualQA.checkedScenes < 8) {
    errors.push("visual QA report did not pass every representative frame and final recap frame");
  }
}
const sfxPath = path.join(outputDir, "visual-qa", "sfx-events.json");
let soundEffects = null;
if (!fs.existsSync(sfxPath)) errors.push("missing SFX event manifest");
else {
  const manifest = JSON.parse(fs.readFileSync(sfxPath, "utf8"));
  const events = manifest.events || [];
  soundEffects = {
    eventCount: events.length,
    wordBoundaryAligned: events.filter((event) => event.timingSource === "word-boundary").length,
    captionCueFallback: events.filter((event) => event.timingSource === "caption-cue").length,
  };
  if (events.length < 6 || soundEffects.wordBoundaryAligned < 4) {
    errors.push("SFX manifest lacks the expected semantic events or word-boundary alignment");
  }
}
const expectedOutputCount = scenes.length * 3;
if (outputs.length !== expectedOutputCount) errors.push(`expected ${expectedOutputCount} outputs, inspected ${outputs.length}`);
const report = {
  status: errors.length ? "fail" : "pass",
  sceneCount: scenes.length,
  expectedOutputCount,
  inspectedOutputCount: outputs.length,
  formatMatrix: { portrait: "1080x1920", landscape: "1920x1080", square: "1080x1080" },
  visualQA: visualQA ? { passed: visualQA.passed, failed: visualQA.failed, checkedScenes: visualQA.checkedScenes, summaryDurationFrames: visualQA.summaryDurationFrames } : null,
  soundEffects,
  outputs,
  errors,
};
fs.writeFileSync(path.join(outputDir, "production-report.json"), JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report, null, 2));
if (errors.length) process.exit(1);
console.log(`PASS production report: ${outputs.length} files across ${scenes.length} scenes and 3 aspect ratios`);
