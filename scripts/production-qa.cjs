"use strict";
const fs=require("node:fs"),path=require("node:path"),{spawnSync}=require("node:child_process");
const manifest=JSON.parse(fs.readFileSync(process.argv[2]||"scenes.json","utf8")).scenes;
const root=process.argv[3]||"out",dest=path.join(root,"production-qa");
fs.mkdirSync(dest,{recursive:true});
const failures=[],media=[];
const run=(args)=>{const r=spawnSync(args[0],args.slice(1),{encoding:"utf8"});if(r.status!==0)throw new Error(r.stderr||args.join(" "));return (r.stdout||"")+"\n"+(r.stderr||"");};
const probe=(file)=>JSON.parse(run(["ffprobe","-v","error","-show_entries","format=duration:stream=codec_type,width,height","-of","json",file]));
for(const scene of manifest){
 const variants=[
  {ratio:"9:16",file:path.join(root,scene.id+".mp4")},
  {ratio:"16:9",file:path.join(root,"platform",scene.id,scene.id+"-16x9.mp4")},
  {ratio:"1:1",file:path.join(root,"platform",scene.id,scene.id+"-1x1.mp4")}
 ];
 for(const item of variants){
  const errors=[];
  if(!fs.existsSync(item.file)){failures.push(item.file+": missing");continue;}
  const meta=probe(item.file),v=meta.streams.find(s=>s.codec_type==="video"),a=meta.streams.find(s=>s.codec_type==="audio");
  const duration=Number(meta.format.duration);
  if(!v||!a)errors.push("missing audio or video stream");
  if(!Number.isFinite(duration)||Math.abs(duration-scene.durationInSeconds)>0.1)errors.push("duration mismatch");
  const vol=run(["ffmpeg","-hide_banner","-i",item.file,"-vn","-af","volumedetect","-f","null","-"]);
  const peak=vol.match(/max_volume:\s*(-?[0-9.]+) dB/);
  if(!peak)errors.push("audio peak unavailable"); else if(Number(peak[1])>0)errors.push("audio clipping");
  const silence=run(["ffmpeg","-hide_banner","-i",item.file,"-vn","-af","silencedetect=noise=-55dB:d=2.5","-f","null","-"]);
  const silent=(silence.match(/silence_start:/g)||[]).length;
  if(silent && /silence_start: 0(?:\.0+)?[\s\S]*silence_end: [\d.]+ \| silence_duration: ([\d.]+)/.test(silence)){
    const m=silence.match(/silence_start: 0(?:\.0+)?[\s\S]*silence_end: [\d.]+ \| silence_duration: ([\d.]+)/);
    if(m&&Number(m[1])>=duration*0.9)errors.push("audio is effectively silent");
  }
  for(let i=1;i<=3;i++){
   const t=Math.min(duration-0.15,Math.max(0.15,duration*i/4));
   const frame=path.join(dest,scene.id+"-"+item.ratio.replace(":","x")+"-"+i+".png");
   try{run(["ffmpeg","-hide_banner","-loglevel","error","-y","-ss",t.toFixed(3),"-i",item.file,"-frames:v","1","-vf","scale=320:-1",frame]);
    const st=fs.statSync(frame);if(st.size<1200)errors.push("sample frame is empty or corrupt");
    const lum=run(["ffmpeg","-hide_banner","-i",frame,"-vf","signalstats,metadata=print","-frames:v","1","-f","null","-"]);
    const match=lum.match(/lavfi\.signalstats\.YAVG=([0-9.]+)/);
    if(!match)errors.push("frame luminance unavailable");else if(Number(match[1])<4||Number(match[1])>251)errors.push("frame nearly black or washed out");
   }catch(e){errors.push("frame sample failed: "+e.message);}
  }
  media.push({scene:scene.id,ratio:item.ratio,durationSeconds:Number(duration.toFixed(3)),audioPeakDbfs:peak?Number(peak[1]):null,sampledFrames:3,status:errors.length?"fail":"pass",errors});
  for(const e of errors)failures.push(scene.id+" "+item.ratio+": "+e);
 }
}
const report={status:failures.length?"fail":"pass",sceneCount:manifest.length,outputsExpected:manifest.length*3,outputsChecked:media.length,framesChecked:media.reduce((n,x)=>n+x.sampledFrames,0),audioChecks:media.length,media,failures};
fs.writeFileSync(path.join(dest,"report.json"),JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify(report,null,2));
if(failures.length)process.exit(1);
