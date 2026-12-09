# Creative direction — Idea to Film advertisement

## Brief and assumption
A 30-second Arabic vertical advertisement for Fadl Studio. Objective: demonstrate the transformation of an idea into a crafted film and invite the viewer to submit an idea. Audience: Arabic-speaking creators and small businesses. Assumption: social-first 9:16, 30 fps, Arabic narration with clean Arabic captions.

## Three distinct directions considered
1. **Idea as a spark becoming a world** — an abstract spark expands into a tangible miniature cinematic universe. Strong emotional arc and a clear visual transformation.
2. **A director's editing room** — a physical desk, paper boards, lenses and editing strips. Clear process but risks resembling a software/product walkthrough.
3. **A film reel escaping its frame** — a ribbon of film unspools and turns into scenes. Strong graphic device but less directly communicates bespoke art direction.

Selected: direction 1, with tactile paper/set-design elements from direction 2. Rejected the obvious UI dashboard and floating app cards.

## Visual identity
- Palette: ink-black/wine background, vermilion, warm amber, parchment, muted teal.
- Materials: paper stock, painted miniature sets, matte surfaces, glowing ember.
- Lighting: warm key light from upper left, deep controlled shadows, amber practical glow.
- Composition: large central hero objects, macro scale, shallow layered depth; Arabic titles remain in safe zones.
- Motion: ember-like ignition, paper-card choreography, miniature set construction, restrained camera push and kinetic assembly.
- Transitions: spark flare, paper wipe, set-piece match cut, frame/reel reveal; no repeated generic slide transitions.
- Sound identity: warm cinematic pulse, tactile paper/impact ticks, rising orchestral texture; narration remains dominant.

## Storyboard — 6 beats / 30 seconds
1. 0–5s: a tiny ember ignites in darkness; hook: «ماذا لو…؟».
2. 5–10s: three physical story cards assemble: idea, script, scenes.
3. 10–15s: a miniature world rises from a paper stage; bespoke visual identity.
4. 15–20s: a framed visual comes alive; image, voice and rhythm lock together.
5. 20–25s: reveal a finished hero frame as a crafted film poster.
6. 25–30s: final invitation: «أرسل فكرتك… ولنبدأ».

## Difference from previous studio-product-ad
Changed at least six visible axes: palette (wine/amber vs navy/cyan), art direction (tactile miniature world vs interface cards), material language (paper/paint/ember vs glass panels), motion (physical assembly vs dashboard reveals), composition (macro theatrical stage vs centered UI), transition grammar (spark/paper/set match cuts vs linear scene panels), sound identity (cinematic/tactile vs technology pulse).

## Production gates
- New composition ID: idea-to-film-ad; existing studio-product-ad remains untouched.
- Master target: 1080x1920, 30 fps, 900 frames.
- Narration: ar-SA-HamedNeural; captions expected without diacritics via the shared caption pipeline.
- Must pass typecheck, manifest validation, full cloud render, representative-frame QA, and measured final audio loudness/true peak before delivery.
- Current artifact status: source implementation only until CI renders and publishes the new composition. Do not call it delivered before the workflow succeeds.
