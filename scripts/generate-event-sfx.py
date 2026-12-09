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

def normalize(value):
    import re
    text = str(value or "").lower()
    text = re.sub(r"[\u064B-\u065F\u0670\u06D6-\u06ED]", "", text)
    return text.replace("\u0640", "").strip("،؛,.!?؟:()[]{}")

def build_events(captions):
    events = []
    last_by_kind = {}
    for cue in captions:
        text = normalize(cue.get("text", ""))
        for kind, terms in EVENTS:
            matched_term = next((term for term in terms if normalize(term) in text), None)
            if not matched_term:
                continue
            words = cue.get("words", [])
            trigger_tokens = normalize(matched_term).split()
            word_match = next((
                word for word in words
                if any(token == normalize(word.get("word", "")) for token in trigger_tokens)
            ), None)
            start_ms = int(word_match.get("startMs", cue.get("startMs", 0))) if word_match else int(cue.get("startMs", 0))
            if kind in last_by_kind and start_ms - last_by_kind[kind] < 1400:
                continue
            events.append({"kind": kind, "startMs": max(0, start_ms), "timingSource": "word-boundary" if word_match else "caption-cue"})
            last_by_kind[kind] = start_ms
    return sorted(events, key=lambda event: event["startMs"])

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
