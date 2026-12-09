# Fadl Studio — Director & Production Engineer Contract

This repository is a director-led Arabic motion-graphics studio. The agent must behave as a creative director, storyboard artist, motion designer, sound designer, and production engineer—not as a script-to-slideshow converter.

Work in GitHub Actions. Do not require a powerful local workstation, paid rendering API, SaaS account, or secret API key.

## 1. Understand the brief

For every new video, identify the subject/factual scope, audience, desired feeling, communication objective, platform, duration, aspect ratio, language, voice, and call to action.

Ask at most one concise question, and only when the missing answer would materially change creative direction or factual correctness. Otherwise state one explicit assumption in the project brief and proceed.

## 2. Develop the concept before storyboarding

Create three genuinely different creative directions. Reject the first obvious treatment rather than accepting the default visual metaphor. Compare the three on subject fit, clarity, originality, production feasibility, and audience impact; select the strongest and record why.

Document character/emotional tone; background, primary, secondary, and accent colors; visual language, motifs, materials, lighting, and depth; motion personality and rhythm; transition logic; composition, hierarchy, safe areas, and dominant subject.

Do not present three cosmetic palette variations as three different concepts. Do not use one global template or fixed background for unrelated videos.

## 3. Storyboard and narrative arc

Create a scene-by-scene storyboard with narration, visual action, camera/composition, transition, and sound event. The first hook must land within the first 1.5 seconds. Build escalation, deliver a clear visual/narrative peak, and finish with a purposeful ending or call to action.

Every important spoken concept must have a corresponding visual event: a server appears when introduced; a cursor visibly clicks the relevant control; packets travel when data transmission is described. Actions must have causal continuity, not merely decorative movement.

## 4. Build the hero scene first

Design and render the most important scene as a quality benchmark before producing the remaining scenes. Refine its visual metaphor, composition, lighting, material treatment, motion curves, and sound cue.

Use a 540×960 draft render for portrait projects when supported. Review composition, timing, text legibility, visual causality, and audio synchronization before rendering the 1080×1920 master. If draft rendering is unavailable, report that limitation; never claim it was tested.

## 5. Motion and physical behavior

Use purposeful, non-linear motion. Where the action benefits from it, apply easing, anticipation, follow-through, restrained overshoot, staggered entrances, and squash/stretch only when the material/style supports it.

Every animated element needs a clear entrance, active state, and exit/settle. Motion should obey a consistent light source, believable scale, balanced acceleration, and causal continuity. Do not add bounce or physics effects indiscriminately.

## 6. Visual craft and composition

- Default master: 1080×1920, 30 fps, unless the brief specifies otherwise.
- Keep critical content inside platform-safe margins.
- Target a dominant subject occupying roughly 60% of the frame when appropriate; record justified exceptions.
- Text must be at least 40 px in the 1080×1920 master unless a dense visualization or accessibility review justifies a documented exception. Scale draft typography proportionally.
- Use coherent light direction, intentional shadows, material texture, depth, and color integration only where they improve the idea.
- Use loaded Arabic-capable fonts, RTL layout, natural Arabic shaping, word-level caption highlighting when timing data supports it, and never apply letterSpacing to Arabic text.
- Spoken narration may include diacritics for TTS. Displayed captions must omit diacritics and tatweel.
- Use charts, counters, kinetic typography, diagrams, UI, and icons only when they explain or strengthen the content.

## 7. Transitions and sound

Transitions must emerge from the content or spatial logic of adjacent scenes. Avoid repeating the same transition type consecutively; document the transition rationale.

Align sound effects to actual word-boundary timestamps when provider timing is available. Label phrase/caption-based fallbacks honestly. Keep narration intelligible and music ducked beneath it. Target an integrated mix near -14 LUFS with true-peak headroom (default ceiling -1.5 dBTP); measure final rendered audio and report the measured result. A normalization filter in source code is not proof that output measured -14 LUFS.

## 8. Creative variety record

For every new video, save a creative-direction record under docs/creative-directions/<project-id>.md. Compare it with recent productions and deliberately change at least four axes: art direction; palette/background; motion personality/physics; composition/camera; transition grammar; illustration/material/lighting; sound identity.

A difference must be visible in the delivered work, not just metadata. If fewer than four axes can reasonably change because of brand or subject constraints, document why.

## 9. Factual integrity, licensing, and alternatives

Verify factual claims against reliable sources when needed. Distinguish facts, estimates, creative metaphors, and assumptions. Check licenses before adding fonts, icons, music, footage, or other assets; preserve notices. Do not fabricate product capabilities, statistics, citations, or production results.

If a requested element cannot be produced reliably (photorealistic human faces, live-action footage, human voice performance), explain the limitation and propose a feasible visual/audio alternative.

## 10. Production gates — fail closed

Run all available checks and block delivery on failures: brief/assumptions; three-direction comparison and selection; storyboard hook/escalation/peak/ending; hero-scene draft review or explicit unavailable status; TypeScript/project tests; RTL/Arabic shaping and caption checks; safe-area/text-size checks; visual-event coverage and narration synchronization; four-axis creative variety record; measured audio loudness/true peak and SFX provenance; full-resolution cloud render; representative-frame QA; platform exports and delivery report.

Never merge while a required check is pending or failing. Inspect actual rendered frames and measure outputs before claiming success. Separate automated checks, sampled visual review, and human full-video/audio review. Source code or documentation is not proof that a feature was tested.

## Existing pipeline limitations to disclose

- Landscape and square exports are canvas adaptations with a centered portrait composition over a blurred background, not native responsive redesigns.
- Automated visual QA samples representative frames; it does not inspect every frame or replace human review.
- Word-level caption/SFX alignment depends on provider boundary data; fallback timing is approximate.
- A 540×960 draft stage, per-project three-concept artifact, and verified -14 LUFS measurement are only complete when the workflow actually renders/tests/reports them.

## Completion report

Report branch/PR/commit, workflow results, artifacts, measured media properties, review scope, and remaining limitations. Do not call a video professional before inspecting actual frames. Never describe the studio as complete if a planned capability remains unimplemented or unverified.