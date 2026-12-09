# Fadl Studio — Production Agent Contract

This repository is a cloud-rendered Arabic motion-graphics studio. Work in GitHub Actions; do not require a powerful local workstation, paid rendering API, SaaS account, or secret API key.

## Before producing a video

1. Read `AGENTS.md`, `docs/VIDEO_BRIEF_TEMPLATE.md`, `scenes.json`, `src/Root.tsx`, the relevant composition, the theme catalogue, and the visual asset catalogue.
2. Interpret the brief: subject, audience, learning or sales objective, platform, target duration, and output ratio. If a detail is not supplied, choose a sensible default and record it in the project brief instead of blocking on unnecessary questions.
3. Create a coherent Arabic narration and storyboard. Keep the spoken narration naturally diacritized where needed for TTS. Generate subtitle text from the SRT pipeline; the subtitle parser removes Arabic diacritics and tatweel from captions only.
4. Give each scene a clear purpose, one dominant visual metaphor, a matching icon/shape/UI illustration, and a motion recipe tied to the narration. Avoid repeating the same composition in every scene.
5. Choose a visual theme with `selectTheme()` from `src/themes/presets.cjs`, or provide a deliberate project-specific override when adding that capability. Do not hardcode one palette across unrelated subjects.
6. Declare semantic visual assets in the explainer scene's `visualAssets` list. Use `src/visual/asset-catalog.cjs` to select relevant motifs. Each declared asset must be represented by a rendered scene component using the matching `visualAsset` identifier. Do not add stock images, third-party artwork, trademarks, or fonts without checking their source and license.

## Motion and synchronization

- Use the narration timeline engine for scene starts and durations. Do not hand-time scenes independently of narration cues.
- Prefer Edge TTS WordBoundary timestamps for word highlighting and event sound effects. Preserve the source provenance; phrase-cue timing is an explicit fallback, not exact word alignment.
- Match visual events to the word or phrase that introduces them: cursor actions, icons, packet travel, processing, page assembly, and transitions.
- Use transitions intentionally. Do not add effects that obscure Arabic captions or reduce readability.
- Captions remain small enough to avoid dominating the frame and stay near the bottom. Maintain RTL Arabic typography.

## Audio

- Keep narration intelligible and in front of the music bed.
- Generate subtle semantic SFX from the event catalogue and align them to actual word boundaries whenever available.
- Duck background music under speech, normalize the final mix, and fail validation if the audio clips above 0 dBFS.
- Do not claim word-level timing when only cue-level fallback metadata exists.

## Delivery and quality gates

Run the full CI pipeline. A production change is not complete until all of these pass:

1. Project manifest validation (unique scene IDs, Arabic narration, supported Edge TTS voice, valid duration, and scene visual manifest).\n2. TypeScript and script tests.
3. Arabic subtitle parsing and diacritic-removal tests.
4. Narration timeline and word-boundary tests.
5. Semantic visual-asset coverage validation.
6. Full cloud render and audio/SFX mix.
7. H.264/AAC, dimensions, duration, sample-rate, and audio-peak validation.
8. Representative-frame visual QA and final recap-frame check.
9. Platform export validation for 9:16, 16:9, and 1:1 deliverables.\n10. A comprehensive production report covering every scene and output ratio, plus visual QA and SFX provenance.

Do not merge a pull request while any required check is pending or failing. Inspect generated artifacts with FFprobe and representative frames before claiming success. Distinguish automated technical QA from a human review of every frame and the full audio.

## Platform aspect ratios

The 9:16 file is the portrait master. The current 16:9 and 1:1 variants preserve the full portrait composition centered over a blurred, darkened background. They are safe canvas adaptations, not fully re-laid-out native landscape/square compositions. State this accurately until native responsive scene layouts are implemented.

## Completion report

Report merged pull requests, commit identifiers, workflow run results, artifact contents, and any remaining limitations. Never describe the entire studio as complete if a planned capability remains unimplemented or unverified.
