"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),os=require("node:os"),path=require("node:path"),{spawnSync}=require("node:child_process");
const dir=fs.mkdtempSync(path.join(os.tmpdir(),"production-qa-"));
const scenes=[{id:"qa-demo",durationInSeconds:4}];fs.writeFileSync(path.join(dir,"scenes.json"),JSON.stringify({scenes}));
const result=spawnSync(process.execPath,["scripts/production-qa.cjs",path.join(dir,"scenes.json"),dir],{encoding:"utf8"});
assert.notEqual(result.status,0,"QA must fail when expected renders are missing");
assert.match(result.stdout,/missing/);
console.log("PASS production QA fail-closed behavior for missing render outputs");
fs.rmSync(dir,{recursive:true,force:true});
