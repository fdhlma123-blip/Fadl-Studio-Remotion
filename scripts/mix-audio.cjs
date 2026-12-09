"use strict";

const { spawnSync } = require("node:child_process");
const fs = require("node:fs");

const [video, voice, music, output, sfx] = process.argv.slice(2);
if (!video || !voice || !music || !output) {
  console.error("Usage: node scripts/mix-audio.cjs <video.mp4> <voice.mp3> <music.mp3> <output.mp4> [sfx.wav]");
  process.exit(2);
}
for (const file of [video, voice, music, ...(sfx ? [sfx] : [])]) {
  if (!fs.existsSync(file)) {
    console.error("Required audio-mix input is missing: " + file);
    process.exit(2);
  }
}

const probe = spawnSync("ffprobe", [
  "-v", "error", "-show_entries", "format=duration",
  "-of", "default=noprint_wrappers=1:nokey=1", video,
], { encoding: "utf8" });
if (probe.status !== 0 || !Number.isFinite(Number(probe.stdout.trim()))) {
  console.error("Unable to read source video duration with ffprobe.");
  process.exit(1);
}
const videoDuration = Number(probe.stdout.trim());
const fadeOutStart = Math.max(0, videoDuration - 1.5);
const inputs = ["-i", video, "-i", voice, "-i", music, ...(sfx ? ["-i", sfx] : [])];

const mixGraph = [
  "[1:a]highpass=f=75,lowpass=f=10000,acompressor=threshold=0.125:ratio=2.5:attack=15:release=180,atrim=duration=" + videoDuration.toFixed(3) + ",apad=whole_dur=" + videoDuration.toFixed(3) + "[voice]",
  "[2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.18,afade=t=in:st=0:d=1.2,afade=t=out:st=" + fadeOutStart.toFixed(3) + ":d=1.5[bed]",
  "[bed][1:a]sidechaincompress=threshold=0.025:ratio=8:attack=20:release=450[ducked]",
  sfx ? "[3:a]volume=0.16[sfx];[voice][ducked][sfx]amix=inputs=3:duration=first:dropout_transition=2[mixed]" : "[voice][ducked]amix=inputs=2:duration=first:dropout_transition=2[mixed]",
].join(";");

const analysis = spawnSync("ffmpeg", [
  "-hide_banner", "-nostats", ...inputs,
  "-filter_complex", mixGraph + ";[mixed]loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json[measured]",
  "-map", "[measured]", "-f", "null", "-",
], { encoding: "utf8" });

if (analysis.status !== 0) {
  process.stderr.write(analysis.stderr || "");
  console.error("Unable to measure the pre-encoded audio mix.");
  process.exit(analysis.status || 1);
}
const diagnostic = analysis.stderr || "";
const jsonMatch = diagnostic.match(/\{\s*"input_i"[\s\S]*?\n\}/);
if (!jsonMatch) {
  console.error("FFmpeg loudnorm did not return measurement JSON.");
  process.stderr.write(diagnostic);
  process.exit(1);
}
let measured;
try {
  measured = JSON.parse(jsonMatch[0]);
} catch {
  console.error("FFmpeg returned invalid loudness measurement JSON.");
  process.exit(1);
}
const measurementKeys = ["input_i", "input_tp", "input_lra", "input_thresh", "target_offset"];
for (const key of measurementKeys) {
  if (!Number.isFinite(Number(measured[key]))) {
    console.error("Missing valid loudness measurement: " + key);
    process.exit(1);
  }
}

const loudnorm = "loudnorm=I=-14:TP=-1.5:LRA=11"
  + ":measured_I=" + measured.input_i
  + ":measured_TP=" + measured.input_tp
  + ":measured_LRA=" + measured.input_lra
  + ":measured_thresh=" + measured.input_thresh
  + ":offset=" + measured.target_offset
  + ":linear=true:print_format=summary";

const result = spawnSync("ffmpeg", [
  "-y", ...inputs,
  "-filter_complex", mixGraph + ";[mixed]" + loudnorm + "[a]",
  "-map", "0:v:0", "-map", "[a]",
  "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
  "-ar", "48000", "-ac", "2", "-shortest", output,
], { encoding: "utf8", stdio: "inherit" });

if (result.status !== 0) {
  console.error("FFmpeg two-pass audio mix failed with exit code " + result.status);
  process.exit(result.status || 1);
}
console.log("Two-pass audio mix complete: " + output);
console.log("Pre-encode loudness analysis: " + JSON.stringify(measured));
