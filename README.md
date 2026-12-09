# Fadl Studio — Arabic Motion Graphics

A cloud-rendered Remotion studio for Arabic explainers, product ads, and short-form promotional videos. GitHub Actions performs TTS, rendering, audio mixing, QA, and platform exports so the user's phone or computer does not need to render the video locally.

## Production pipeline

1. **Brief and storyboard** — turn the idea into an audience-aware narration and scene plan.
2. **Arabic voice and captions** — Edge TTS generates narration, SRT captions, and provider word-boundary timestamps. Spoken narration may be diacritized; captions are stripped of diacritics.
3. **Narration timeline** — scene boundaries are resolved against caption cues and checked for ordering and minimum durations.
4. **Visual system** — topic-aware palettes are selected from three presets; a semantic visual-asset catalogue maps narration concepts to original SVG/UI motifs and motion recipes.
5. **Motion and sound design** — scene-specific animated diagrams, inter-scene wipes, word-synced highlights, semantic event SFX, and ducked ambient music.
6. **Quality assurance** — typecheck, unit tests, media metadata/audio peak validation, representative frame checks, and a final recap-state frame.
7. **Platform exports** — portrait 9:16 master plus 16:9 and 1:1 canvas adaptations.

## Run

Open a pull request or use **Actions → Render Videos → Run workflow**. The workflow builds in GitHub Actions and uploads an artifact named `all-videos`.

The artifact contains:
- Portrait master MP4s in `out/*.mp4`.
- Landscape variants in `out/platform/*/*-16x9.mp4`.
- Square variants in `out/platform/*/*-1x1.mp4`.
- Explainer frame captures, QA report, and SFX event manifest in `out/visual-qa/`.\n- Comprehensive `out/production-report.json` with every rendered file's dimensions, codecs, duration, audio peak, visual QA status, and SFX timing provenance.

## Output specifications

| Format | Dimensions | Video | Audio |
|---|---:|---|---|
| Portrait master | 1080×1920 | H.264, 30 fps | AAC, 48 kHz stereo |
| Landscape adaptation | 1920×1080 | H.264, 30 fps | AAC, 48 kHz stereo |
| Square adaptation | 1080×1080 | H.264, 30 fps | AAC, 48 kHz stereo |

**Important:** the current landscape and square exports retain the complete portrait image in the center and use a blurred, darkened background to fill the canvas. They are not yet native responsive redesigns of each scene.

## Key files

- `scenes.json` — composition metadata, narration, and declared visual assets.
- `src/Root.tsx` — Remotion composition registration and topic-based theme choice.
- `src/InternetExplainer.tsx` — animated explainer scenes, icons, transitions, and captions.
- `src/themes/presets.cjs` — semantic visual themes.
- `src/visual/asset-catalog.cjs` — narration-to-visual motif catalogue.
- `scripts/narrative-timeline.cjs` — narration-synchronized scene timing.
- `scripts/generate-tts-word-timings.py` — Arabic TTS and word-boundary extraction.
- `scripts/generate-event-sfx.py` — semantic SFX generation from word timings.
- `.github/workflows/render.yml` — cloud production and validation pipeline.
- `AGENTS.md` — required production rules for Codex and coding agents.\n- `docs/VIDEO_BRIEF_TEMPLATE.md` — reusable intake and storyboard template.\n- `scripts/validate-project.cjs` — project manifest quality gate.\n- `scripts/production-report.cjs` — final multi-format delivery report.

## Quality and licensing

No paid rendering service or secret API key is required by the render workflow. Review third-party package, font, and media licenses before adding assets. The automated visual QA checks representative frames for extraction, luminance, uniqueness, and the final recap state; it is not a substitute for a human review of every frame and the full audio.

See [Remotion's license terms](https://www.remotion.dev/docs/license) before using this repository in a commercial production environment.
