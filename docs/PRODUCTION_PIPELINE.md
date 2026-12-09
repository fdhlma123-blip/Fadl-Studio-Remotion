# Production Pipeline and Verification

## Stage gates

| Stage | Implementation | Automated gate |
|---|---|---|
| Project brief and manifest | Audience, objective, platform, duration, ratio, narration, and visual asset requirements | Project manifest validator and brief template |
| Narration timeline | Caption-cue anchored scene timeline | Timeline unit tests and caption validation |
| Word timing | Edge TTS WordBoundary metadata | Exact timing tests; explicit cue fallback |
| Captions | Arabic diacritic stripping and active-word highlight | SRT parser and caption tests |
| Audio | Narration, ducked ambient bed, semantic SFX | SFX manifest, final peak and media checks |
| Visuals | Original SVG/UI concepts, semantic asset manifest | Asset coverage validator |
| Identity | Topic-selected theme presets | Theme-selection tests |
| Transitions | Animated wipes between scene sequences | Full render and representative frames |
| Visual QA | Scene samples and final recap frame | PNG integrity, luminance, uniqueness, minimum recap duration |
| Platform output | Portrait master, landscape/square canvas adaptations | FFprobe dimensions, codecs, duration, audio |
| Final report | One report covering all scene/ratio outputs | Every output inspected, QA and SFX provenance included |

## Aspect-ratio adaptation policy

The portrait composition is the authoritative master. Current landscape and square outputs preserve the full portrait content as a centered foreground layer and fill the remaining canvas with a blurred, darkened enlargement of the same video. This avoids cropping Arabic text or key diagrams. It is a conservative compatibility export, not a responsive redesign.

A future native landscape/square layout should reposition the same scene elements, typography, and diagrams for each aspect ratio and must have its own visual QA snapshots before replacing this adaptation.

## Human review

Automated QA does not judge story quality, factual accuracy, voice pronunciation, music taste, subtitle reading speed, or every transition by sight and sound. Before publishing a high-stakes or commercial video, review the full rendered video and listen to the complete audio.


## Final production report

The workflow writes `out/production-report.json` only after the portrait masters, platform adaptations, visual QA, and SFX manifest are present. The report includes each output's codec, dimensions, frame rate, duration, audio peak, file size, and pass/fail state. It fails the workflow if any expected file or QA evidence is missing.
