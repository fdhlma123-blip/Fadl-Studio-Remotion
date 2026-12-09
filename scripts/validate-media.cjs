"use strict";

const { spawnSync } = require("node:child_process");
const fs = require("node:fs");

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error("Usage: node scripts/validate-media.cjs <video.mp4> [video.mp4 ...]");
  process.exit(2);
}

let failed = false;
for (const file of files) {
  if (!fs.existsSync(file)) {
    console.error(`FAIL ${file}: file does not exist`);
    failed = true;
    continue;
  }
  const probe = spawnSync("ffprobe", [
    "-v", "error", "-show_entries",
    "format=duration:stream=codec_type,codec_name,width,height,sample_rate,channels",
    "-of", "json", file,
  ], { encoding: "utf8" });
  if (probe.status !== 0) {
    console.error(`FAIL ${file}: ffprobe could not parse the media`);
    failed = true;
    continue;
  }

  let metadata;
  try {
    metadata = JSON.parse(probe.stdout);
  } catch {
    console.error(`FAIL ${file}: ffprobe returned invalid JSON`);
    failed = true;
    continue;
  }
  const video = metadata.streams?.find((stream) => stream.codec_type === "video");
  const audio = metadata.streams?.find((stream) => stream.codec_type === "audio");
  const duration = Number(metadata.format?.duration);
  const errors = [];
  if (!video || video.codec_name !== "h264") errors.push("missing H.264 video stream");
  if (video && (video.width !== 1080 || video.height !== 1920)) errors.push("unexpected video dimensions");
  if (!audio || audio.codec_name !== "aac") errors.push("missing AAC audio stream");
  if (audio && (audio.sample_rate !== "48000" || audio.channels !== 2)) errors.push("audio must be 48 kHz stereo");
  if (!Number.isFinite(duration) || duration <= 0) errors.push("invalid media duration");

  const loudness = spawnSync("ffmpeg", [
    "-hide_banner", "-i", file, "-vn", "-af", "volumedetect", "-f", "null", "-",
  ], { encoding: "utf8" });
  const diagnostic = `${loudness.stdout || ""}\n${loudness.stderr || ""}`;
  const peakMatch = diagnostic.match(/max_volume:\s*(-?\\d+(?:\\.\\d+)?) dB/);
  if (loudness.status !== 0 || !peakMatch) errors.push("audio peak could not be measured");
  else if (Number(peakMatch[1]) > 0) errors.push("audio peak clips above 0 dBFS");

  if (errors.length) {
    console.error(`FAIL ${file}: ${errors.join("; ")}`);
    failed = true;
  } else {
    console.log(`PASS ${file}: H.264 1080x1920 + AAC 48 kHz stereo, ${duration.toFixed(2)}s, peak ${peakMatch[1]} dBFS`);
  }
}
if (failed) process.exit(1);
