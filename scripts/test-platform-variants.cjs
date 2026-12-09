"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const directory = fs.mkdtempSync(path.join(os.tmpdir(), "platform-variants-"));
const source = path.join(directory, "master.mp4");
const outputDir = path.join(directory, "variants");
try {
  const master = spawnSync("ffmpeg", [
    "-hide_banner", "-loglevel", "error", "-y",
    "-f", "lavfi", "-i", "testsrc2=size=1080x1920:rate=30:duration=1.2",
    "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=48000:duration=1.2",
    "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-ar", "48000", "-ac", "2", "-shortest", source,
  ], { encoding: "utf8" });
  assert.equal(master.status, 0, master.stderr);
  const result = spawnSync(process.execPath, ["scripts/make-platform-variants.cjs", source, outputDir], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  for (const [name, width, height] of [["master-16x9.mp4", 1920, 1080], ["master-1x1.mp4", 1080, 1080]]) {
    const file = path.join(outputDir, name);
    assert.ok(fs.existsSync(file), `missing ${name}`);
    const probe = spawnSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels", "-of", "json", file], { encoding: "utf8" });
    assert.equal(probe.status, 0, probe.stderr);
    const streams = JSON.parse(probe.stdout).streams;
    const video = streams.find((stream) => stream.codec_type === "video");
    const audio = streams.find((stream) => stream.codec_type === "audio");
    assert.equal(video.width, width);
    assert.equal(video.height, height);\n    assert.equal(video.r_frame_rate, "30/1");
    assert.equal(audio.codec_name, "aac");
    assert.equal(audio.sample_rate, "48000");
    assert.equal(audio.channels, 2);
  }
  console.log("PASS platform exports: landscape 1920x1080 and square 1080x1080 retain AAC audio");
} finally {
  fs.rmSync(directory, { recursive: true, force: true });
}
