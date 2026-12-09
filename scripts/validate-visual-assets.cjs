"use strict";
const fs = require("node:fs");
const { validateVisualAssetPlan } = require("../src/visual/asset-catalog.cjs");

const [scenesPath = "scenes.json", sourcePath = "src/InternetExplainer.tsx"] = process.argv.slice(2);
const data = JSON.parse(fs.readFileSync(scenesPath, "utf8"));
const source = fs.readFileSync(sourcePath, "utf8");
const explainers = data.scenes.filter((scene) => scene.type === "explainer");
if (!explainers.length) throw new Error("No explainer scene found.");

let failed = false;
for (const scene of explainers) {
  const plan = validateVisualAssetPlan(scene.narrationScript || scene.script || scene.subtitle, scene.visualAssets || []);
  const sourceAssets = [...source.matchAll(/visualAsset="([^"]+)"/g)].map((match) => match[1]);
  const missingComponents = (scene.visualAssets || []).filter((id) => !sourceAssets.includes(id));
  const errors = [];
  if (!plan.valid) errors.push(`invalid manifest: missing=${plan.missing.join(",")}; unknown=${plan.unknown.join(",")}; duplicates=${plan.duplicates.join(",")}`);
  if (missingComponents.length) errors.push(`no rendered scene component declares: ${missingComponents.join(",")}`);
  if (errors.length) {
    failed = true;
    console.error(`FAIL ${scene.id}: ${errors.join("; ")}`);
  } else {
    console.log(`PASS ${scene.id}: ${plan.suggested.length} semantic visual assets mapped to rendered scene components`);
  }
}
if (failed) process.exit(1);
