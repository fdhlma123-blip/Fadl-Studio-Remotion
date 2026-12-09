#!/usr/bin/env python3
"""Validate event-SFX manifests before the final mix."""
import json
import sys
from pathlib import Path

if len(sys.argv) != 3:
    raise SystemExit("Usage: python3 scripts/validate-sfx-manifest.py <events.json> <duration-ms>")
manifest_path = Path(sys.argv[1])
duration_ms = int(sys.argv[2])
manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
events = manifest.get("events")
if not isinstance(events, list):
    raise SystemExit("FAIL SFX manifest: events must be an array")
required = {"click", "router", "dns", "packet", "server", "page"}
kinds = {event.get("kind") for event in events}
missing = sorted(required - kinds)
if missing:
    raise SystemExit(f"FAIL SFX manifest: missing semantic events: {', '.join(missing)}")
previous = -1
for index, event in enumerate(events):
    start = event.get("startMs")
    if not isinstance(start, int) or start < 0 or start >= duration_ms:
        raise SystemExit(f"FAIL SFX manifest: event {index} has an invalid timestamp")
    if start < previous:
        raise SystemExit(f"FAIL SFX manifest: event {index} is out of chronological order")
    if event.get("timingSource") not in {"word-boundary", "caption-cue"}:
        raise SystemExit(f"FAIL SFX manifest: event {index} has no timing provenance")
    previous = start
word_aligned = sum(event["timingSource"] == "word-boundary" for event in events)
if word_aligned < 4:
    raise SystemExit(f"FAIL SFX manifest: only {word_aligned} of {len(events)} events use word boundaries")
print(f"PASS SFX manifest: {len(events)} semantic events, {word_aligned} word-boundary aligned")
