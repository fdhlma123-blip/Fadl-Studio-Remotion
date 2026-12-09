"use strict";
const assert = require("node:assert/strict");
const { validateProject } = require("./validate-project.cjs");

const validScene = {
  id: "internet-explainer",
  type: "explainer",
  title: "كيف يعمل الإنترنت؟",
  subtitle: "رحلة البيانات",
  durationInSeconds: 72,
  voice: "ar-SA-HamedNeural",
  narrationScript: "عندما تكتب عنوان الموقع يبدأ الطلب.",
  visualAssets: ["device-browser", "server-rack"],
};
assert.equal(validateProject({ scenes: [validScene] }).valid, true);
assert.equal(validateProject({ scenes: [validScene, { ...validScene, id: "second" }] }).valid, true);

const duplicate = validateProject({ scenes: [validScene, { ...validScene }] });
assert.ok(duplicate.errors.some((error) => error.includes("duplicate scene id")));
const noNarration = validateProject({ scenes: [{ ...validScene, narrationScript: "", script: "", subtitle: "" }] });
assert.ok(noNarration.errors.some((error) => error.includes("narrationScript, script, or subtitle")));
const badVoice = validateProject({ scenes: [{ ...validScene, voice: "en-US-Voice" }] });
assert.ok(badVoice.errors.some((error) => error.includes("Arabic Edge TTS voice")));
const badDuration = validateProject({ scenes: [{ ...validScene, durationInSeconds: 0 }] });
assert.ok(badDuration.errors.some((error) => error.includes("durationInSeconds")));
const missingVisuals = validateProject({ scenes: [{ ...validScene, visualAssets: [] }] });
assert.ok(missingVisuals.errors.some((error) => error.includes("visualAssets manifest")));
const noArabic = validateProject({ scenes: [{ ...validScene, narrationScript: "This is English only" }] });
assert.ok(noArabic.errors.some((error) => error.includes("Arabic text")));
assert.equal(validateProject({ scenes: [] }).valid, false);
assert.equal(validateProject({ scenes: [{ ...validScene, id: "channel-power-ad", type: "channel-ad", narrationScript: undefined, script: "هذه قناتنا وهذا إعلاننا." }] }).valid, true);
assert.equal(validateProject({ scenes: [{ id: "studio-product-ad", type: "studio-ad", title: "من فكرة إلى فيديو", subtitle: "إعلان فضل ستوديو", durationInSeconds: 30, voice: "ar-SA-HamedNeural", script: "حوّل فكرتك إلى فيديو احترافي." }] }).valid, true);
assert.equal(validateProject({ scenes: [{ id: "idea-to-film-ad", type: "idea-to-film-ad", title: "من فكرة إلى فيلم", subtitle: "فكرة واحدة تصنع عالماً", durationInSeconds: 30, voice: "ar-SA-HamedNeural", script: "كل فيلم يبدأ بفكرة واحدة." }] }).valid, true);
console.log("PASS project validation: IDs, Arabic narration, voice, duration, scene type, and visual manifest");
