# Fadl Studio — Director-Led Arabic Motion Graphics

A cloud-rendered Remotion studio for Arabic explainers, product ads, and short-form promotional videos. GitHub Actions performs TTS, rendering, audio mixing, QA, and platform exports so the user's phone or computer does not need to render locally.

The production agent acts as a creative director and production engineer: it interprets the brief, develops distinct concepts, selects an art direction, storyboards the narrative, builds the hero scene, and validates the finished media. Read AGENTS.md before every production.

## Director-led production stages

1. **Brief** — identify topic, audience, emotional tone, purpose, platform, duration, and ratio. Ask no more than one essential question; otherwise record a clear assumption.
2. **Concept** — propose three materially different creative directions, reject the obvious first idea, compare them, and record the selected direction.
3. **Storyboard** — hook within 1.5 seconds, escalation, visual/narrative peak, and purposeful ending. Tie every important narrated concept to a matching visual action.
4. **Hero scene** — design and review the key scene before extending the art direction to remaining scenes.
5. **Draft and final** — target a 540×960 portrait draft review before the 1080×1920, 30 fps master when supported. Never claim an unavailable stage was run.
6. **Motion and sound** — non-linear easing, anticipation, follow-through, restrained overshoot, stagger, causal actions, content-derived transitions, and narration-synchronized SFX.
7. **QA and delivery** — inspect actual frames, check Arabic RTL and safe areas, measure loudness/true peak, validate media metadata, and report exactly what was reviewed.

## Creative variety

Each project stores a creative-direction record in docs/creative-directions/. Compare it against recent work and visibly change at least four creative axes: art direction, palette/background, motion personality, composition/camera, transition grammar, illustration/material/lighting, or sound identity.

## Current automated pipeline

- Arabic Edge TTS narration and SRT captions; narration may be diacritized while displayed captions are stripped of diacritics.
- Narration timeline, semantic visual assets, topic-aware themes, and visual cue matching.
- Event SFX with word-boundary timing where available and explicit caption-cue fallback.
- Typecheck, unit/regression tests, media metadata/audio peak checks, representative-frame QA, and platform exports.
- Portrait 9:16 master plus 16:9 and 1:1 canvas adaptations.

## Important verified limitations

- Landscape and square variants preserve the portrait composition centered over a blurred, darkened background. They are not native responsive redesigns.
- Visual QA samples representative frames; it does not inspect every frame or replace a full human review.
- Word-level timing depends on provider timestamps; fallback timing is approximate.
- The 540×960 draft stage, three-concept comparison artifact, and measured -14 LUFS gate are not complete until the workflow actually performs and reports them.

## Output specifications

| Format | Dimensions | Video | Audio |
|---|---:|---|---|
| Portrait master | 1080×1920 | H.264, 30 fps | AAC, 48 kHz stereo |
| Landscape adaptation | 1920×1080 | H.264, 30 fps | AAC, 48 kHz stereo |
| Square adaptation | 1080×1080 | H.264, 30 fps | AAC, 48 kHz stereo |

## Run

Open a pull request or use **Actions → Render Videos → Run workflow**. The workflow builds in GitHub Actions and uploads an artifact named all-videos.

## Key files

- scenes.json — composition metadata and narration.
- src/Root.tsx — composition registration and topic-based direction.
- src/InternetExplainer.tsx — animated explainer scenes and captions.
- src/themes/presets.cjs — visual themes.
- src/visual/asset-catalog.cjs — narration-to-visual motif catalogue.
- scripts/narrative-timeline.cjs — narration-synchronized scene timing.
- scripts/generate-tts-word-timings.py — Arabic TTS and word-boundary extraction.
- scripts/generate-event-sfx.py — semantic SFX generation.
- .github/workflows/render.yml — cloud production and validation pipeline.
- AGENTS.md — mandatory director and production-engineering contract.
- docs/VIDEO_BRIEF_TEMPLATE.md — project intake and storyboard template.

Review Remotion's license terms before commercial use: https://www.remotion.dev/docs/license