#!/usr/bin/env python3
"""Create deterministic, lightweight event sound effects from Arabic caption cues."""
import argparse
import json
import math
import struct
import wave
from pathlib import Path

SAMPLE_RATE = 48000
EVENTS = [
    ("click", ("تضغط", "اضغط", "زر الدخول", "دخول")),
    ("router", ("الراوتر", "موجه", "مزود الخدمة")),
    ("dns", ("dns", "عنوان ip", "عنوان رقمي")),
    ("packet", ("حزم", "البيانات", "موجّهات", "موجهات")),
    ("server", ("الخادم", "السيرفر", "يستضيف الموقع")),
    ("page", ("المتصفح", "الصفحة", "يرسم الصفحة")),
]

def build_events(captions):
    events = []
    last_by_kind = {}
    for cue in captions:
        text = str(cue.get("text", "")).lower()
        for kind, terms in EVENTS:
            if kind in last_by_kind and cue.get("startMs", 0) - last_by_kind[kind] < 1400:
                continue
            if any(term in text for term in terms):
                events.append({"kind": kind, "startMs": max(0, int(cue.get("startMs", 0)))})
                last_by_kind[kind] = cue.get("startMs", 0)
                break
    return events

def synthesize(events, duration_ms):
    total = max(1, int(SAMPLE_RATE * duration_ms / 1000))
    samples = [0.0] * total
    profiles = {
        "click": (1150, 0.075, 0.28),
        "router": (420, 0.20, 0.18),
        "dns": (880, 0.32, 0.16),
        "packet": (660, 0.12, 0.16),
        "server": (180, 0.38, 0.22),
        "page": (990, 0.28, 0.18),
    }
    for event_index, event in enumerate(events):
        frequency, length_s, gain = profiles[event["kind"]]
        start = int(event["startMs"] * SAMPLE_RATE / 1000)
        length = min(int(length_s * SAMPLE_RATE), total - start)
        if length <= 0:
            continue
        for i in range(length):
            t = i / SAMPLE_RATE
            progress = i / max(1, length - 1)
            envelope = (1.0 - progress) ** (2.4 if event["kind"] == "click" else 1.35)
            if event["kind"] in ("dns", "page"):
                tone = math.sin(2 * math.pi * (frequency + 300 * progress) * t)
            elif event["kind"] == "packet":
                tone = math.sin(2 * math.pi * frequency * t) * (0.65 + 0.35 * math.sin(2 * math.pi * 24 * t))
            elif event["kind"] == "click":
                tone = math.sin(2 * math.pi * frequency * t) + 0.22 * math.sin(2 * math.pi * 2100 * t)
            else:
                tone = math.sin(2 * math.pi * frequency * t)
            samples[start + i] += gain * envelope * tone
    pcm = bytearray()
    for sample in samples:
        value = max(-1.0, min(1.0, sample))
        pcm.extend(struct.pack("<h", int(value * 32767)))
    return bytes(pcm)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--captions", required=True)
    parser.add_argument("--duration-ms", type=int, required=True)
    parser.add_argument("--output", required=True)
    args = parser.parse_args()
    captions = json.loads(Path(args.captions).read_text(encoding="utf-8"))
    events = build_events(captions)
    pcm = synthesize(events, args.duration_ms)
    Path(args.output).parent.mkdir(parents=True, exist_ok=True)
    with wave.open(args.output, "wb") as output:
        output.setnchannels(1)
        output.setsampwidth(2)
        output.setframerate(SAMPLE_RATE)
        output.writeframes(pcm)
    print(json.dumps({"output": args.output, "event_count": len(events), "events": events}, ensure_ascii=False))

if __name__ == "__main__":
    main()
