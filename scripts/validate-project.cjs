"use strict";

const fs = require("node:fs");

const validateProject = (project) => {
  const errors = [];
  if (!project || !Array.isArray(project.scenes) || project.scenes.length === 0) {
    return { valid: false, sceneCount: 0, errors: ["scenes must be a non-empty array"] };
  }
  const ids = new Set();
  for (const [index, scene] of project.scenes.entries()) {
    const label = scene?.id || `scene[${index}]`;
    if (!scene || typeof scene !== "object") {
      errors.push(`${label}: scene must be an object`);
      continue;
    }
    if (typeof scene.id !== "string" || !/^[a-z0-9][a-z0-9-]*$/.test(scene.id)) {
      errors.push(`${label}: id must use lowercase letters, numbers, and hyphens`);
    } else if (ids.has(scene.id)) {
      errors.push(`${label}: duplicate scene id`);
    } else {
      ids.add(scene.id);
    }
    for (const field of ["title", "subtitle", "voice"]) {
      if (typeof scene[field] !== "string" || !scene[field].trim()) errors.push(`${label}: ${field} is required`);
    }
    if (typeof scene.voice === "string" && !scene.voice.startsWith("ar-")) {
      errors.push(`${label}: voice must be an Arabic Edge TTS voice`);
    }
    if (!Number.isFinite(scene.durationInSeconds) || scene.durationInSeconds < 3 || scene.durationInSeconds > 180) {
      errors.push(`${label}: durationInSeconds must be between 3 and 180`);
    }
    const narration = scene.narrationScript || scene.script || scene.subtitle;
    if (typeof narration !== "string" || !narration.trim()) {
      errors.push(`${label}: narrationScript, script, or subtitle is required`);
    } else if (!/[\u0600-\u06FF]/.test(narration)) {
      errors.push(`${label}: narration must contain Arabic text`);
    }
    if (scene.type && !["ad", "explainer", "channel-ad", "studio-ad", "idea-to-film-ad"].includes(scene.type)) {
      errors.push(`${label}: unsupported scene type ${scene.type}`);
    }
    if (scene.type === "explainer") {
      if (typeof scene.narrationScript !== "string" || !scene.narrationScript.trim()) {
        errors.push(`${label}: explainer requires a dedicated narrationScript`);
      }
      if (!Array.isArray(scene.visualAssets) || scene.visualAssets.length === 0) {
        errors.push(`${label}: explainer requires a non-empty visualAssets manifest`);
      } else if (new Set(scene.visualAssets).size !== scene.visualAssets.length) {
        errors.push(`${label}: visualAssets must not contain duplicates`);
      }
    }
  }
  return { valid: errors.length === 0, sceneCount: project.scenes.length, errors };
};

if (require.main === module) {
  const file = process.argv[2] || "scenes.json";
  const result = validateProject(JSON.parse(fs.readFileSync(file, "utf8")));
  console.log(JSON.stringify(result, null, 2));
  if (!result.valid) process.exit(1);
  console.log(`PASS project manifest: ${result.sceneCount} scenes are structurally valid`);
}

module.exports = { validateProject };
