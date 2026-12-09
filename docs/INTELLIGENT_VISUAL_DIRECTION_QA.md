# Intelligent visual direction and delivery QA

## Topic-to-art-direction selection

`src/visual/output-director.cjs` classifies the topic and narration into a visual direction:
- technical diagrams: node networks, packet paths, trace-and-build motion;
- scientific/editorial: annotated reveals and explanatory callouts;
- cinematic stories: layered scenes, parallax, and match-cut motion;
- product showcases: device/UI layouts and cursor-led interaction;
- business/data stories: ledgers, charts, and counter builds.

The selected direction also includes a palette from `src/themes/presets.cjs` and semantic visual assets from `src/visual/asset-catalog.cjs`. Unknown subjects use a deterministic fallback; the selector records whether its decision was semantic or fallback. This is a deterministic rules-based art director, not a generative model.

## Visual and audio delivery gate

`scripts/production-qa.cjs` runs after all scene masters and platform exports exist. It checks every scene in portrait, landscape, and square:
- file presence and duration against `scenes.json`;
- audio and video streams;
- measurable audio peak and no digital clipping;
- no effectively silent full-length audio track;
- three representative frames per output, PNG integrity, and luminance sanity.

The report is written to `out/production-qa/report.json`. Any missing file or failed check returns a non-zero exit code and blocks artifact delivery. This is technical QA and sampling, not human judgment of story quality, factual correctness, pronunciation, or every frame. A human should still review the final full video and listen to the full mix before publication.

## Current visual-render scope

The art director supplies a subject-aware palette, composition archetype, motion profile, graphic language, and asset manifest to explainer compositions. The existing internet explainer has custom-drawn device, router, DNS, packet-routing, server, browser-assembly, and recap scenes. The selector is extensible, but not every direction is yet a complete standalone scene renderer for every subject; new topic-specific scenes still need to be composed from the selected plan.
