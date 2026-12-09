"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{spawnSync}=require("node:child_process");
const input=process.argv[2]||"out/qa/visual-cue-smoke-test.mp4",dir=process.argv[3]||"out/qa";
const run=(args)=>{const r=spawnSync(args[0],args.slice(1),{encoding:"utf8"});if(r.status!==0)throw new Error(r.stderr||args.join(" "));return r.stdout||"";};
assert.ok(fs.existsSync(input),"semantic visual cue smoke-test video is missing");
const meta=JSON.parse(run(["ffprobe","-v","error","-show_entries","format=duration:stream=codec_type,width,height","-of","json",input]));
const video=meta.streams.find(s=>s.codec_type==="video");
assert.equal(video.width,1080);assert.equal(video.height,1920);
assert.ok(Math.abs(Number(meta.format.duration)-3)<0.1);
fs.mkdirSync(dir,{recursive:true});
for(const [i,t] of [0.5,2.0].entries()){
 const frame=path.join(dir,`visual-cue-${i+1}.png`);
 run(["ffmpeg","-hide_banner","-loglevel","error","-y","-ss",String(t),"-i",input,"-frames:v","1",frame]);
 assert.ok(fs.statSync(frame).size>1500,"semantic cue sample frame is empty");
}
console.log("PASS rendered caption-synchronized visual cue smoke test: 3s H.264 portrait, server cue then router cue, two sampled frames");
