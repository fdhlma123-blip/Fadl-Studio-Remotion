"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const [input, outputDir] = process.argv.slice(2);
if (!input || !outputDir) {
  console.error("Usage: node scripts/make-platform-variants.cjs <portrait-master.mp4> <output-directory>");
  process.exit(2);
}
if (!fs.existsSync(input)) {
  console.error(`Portrait master not found: ${input}`);
  process.exit(2);
}

const profiles = [
  { suffix: "16x9", width: 1920, height: 1080, foregroundWidth: 608, foregroundHeight: 1080, blur: 30 },
  { suffix: "1x1", width: 1080, height: 1080, foregroundWidth: 608, foregroundHeight: 1080, blur: 26 },
];

const probe = (file) => {
  const result = spawnSync("ffprobe", [
    "-v", "error", "-show_entries",
    "format=duration:stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels",
    "-of", "json", file,
  ], { encoding: "utf8" });
  if (result.status !== 0) throw new Error(`ffprobe failed for ${file}`);
  return JSON.parse(result.stdout);
};

const source = probe(input);
const sourceVideo = source.streams?.find((stream) => stream.codec_type === "video");
const sourceAudio = source.streams?.find((stream) => stream.codec_type === "audio");
if (!sourceVideo || sourceVideo.width !== 1080 || sourceVideo.height !== 1920) {
  throw new Error("Platform variants require a 1080x1920 portrait master.");
}
if (!sourceAudio || sourceAudio.codec_name !== "aac") {
  throw new Error("Platform variants require an AAC audio track.");
}

fs.mkdirSync(outputDir, { recursive: true });
const base = path.basename(input, path.extname(input));
const outputs = [];

for (const profile of profiles) {
  const output = path.join(outputDir, `${base}-${profile.suffix}.mp4`);
  const filter = [
    "[0:v]split=2[background][foreground]",
    `[background]scale=${profile.width}:${profile.height}:force_original_aspect_ratio=increase,crop=${profile.width}:${profile.height},boxblur=${profile.blur}:2,eq=brightness=-0.22:saturation=0.72[backgroundblur]`,
    `[foreground]scale=${profile.foregroundWidth}:${profile.foregroundHeight}:force_original_aspect_ratio=decrease[foregroundfit]`,
    "[backgroundblur][foregroundfit]overlay=(W-w)/2:(H-h)/2,format=yuv420p[video]",
  ].join(";");
  const render = spawnSync("ffmpeg", [
    "-hide_banner", "-loglevel", "error", "-y", "-i", input,
    "-filter_complex", filter, "-map", "[video]", "-map", "0:a:0",
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "21",
    "-c:a", "copy", "-movflags", "+faststart", "-shortest", output,
  ], { encoding: "utf8" });
  if (render.status !== 0) {
    throw new Error(`FFmpeg failed creating ${profile.suffix}: ${render.stderr || render.stdout}`);
  }
  const metadata = probe(output);
  const video = metadata.streams?.find((stream) => stream.codec_type === "video");
  const audio = metadata.streams?.find((stream) => stream.codec_type === "audio");
  if (!video || video.codec_name !== "h264" || video.width !== profile.width || video.height !== profile.height || video.r_frame_rate !== "30/1") {
    throw new Error(`Unexpected dimensions for ${output}`);
  }
  if (!audio || audio.codec_name !== "aac" || audio.sample_rate !== "48000" || audio.channels !== 2) {
    throw new Error(`Audio stream was not preserved for ${output}`);
  }
  const duration = Number(metadata.format?.duration);
  const sourceDuration = Number(source.format?.duration);
  if (!Number.isFinite(duration) || Math.abs(duration - sourceDuration) > 0.08) {
    throw new Error(`Duration drift detected for ${output}: ${duration} vs ${sourceDuration}`);
  }
  outputs.push({ file: output, width: video.width, height: video.height, duration });
  console.log(`PASS ${output}: ${video.width}x${video.height}, ${duration.toFixed(2)}s, AAC audio preserved`);
}
console.log(JSON.stringify({ source: input, outputs }, null, 2));
