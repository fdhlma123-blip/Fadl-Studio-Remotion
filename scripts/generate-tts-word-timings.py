#!/usr/bin/env python3
"""Generate Edge TTS audio, phrase SRT, and actual WordBoundary timestamps."""
import argparse
import asyncio
import json
import re
from pathlib import Path

import edge_tts

ARABIC_MARKS = re.compile(r"[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]")
SENTENCE_END = re.compile(r"[.!?؟؛。]$")

def clean_word(value: str) -> str:
    return ARABIC_MARKS.sub("", value).strip()

def to_srt_time(ms: float) -> str:
    value = max(0, round(ms))
    hours, value = divmod(value, 3_600_000)
    minutes, value = divmod(value, 60_000)
    seconds, millis = divmod(value, 1000)
    return f"{hours:02}:{minutes:02}:{seconds:02},{millis:03}"

def make_phrases(words):
    phrases, current = [], []
    for word in words:
        if current and (word["startMs"] - current[-1]["endMs"] > 650 or len(current) >= 7):
            phrases.append(current)
            current = []
        current.append(word)
        if SENTENCE_END.search(word["word"]):
            phrases.append(current)
            current = []
    if current:
        phrases.append(current)
    return phrases

async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--voice", required=True)
    parser.add_argument("--text", required=True)
    parser.add_argument("--audio", required=True)
    parser.add_argument("--srt", required=True)
    parser.add_argument("--words", required=True)
    args = parser.parse_args()

    audio_path, srt_path, words_path = map(Path, (args.audio, args.srt, args.words))
    for path in (audio_path, srt_path, words_path):
        path.parent.mkdir(parents=True, exist_ok=True)

    audio_chunks, word_cues = [], []
    communicate = edge_tts.Communicate(\n        args.text, args.voice, boundary="WordBoundary"\n    )
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            audio_chunks.append(chunk["data"])
        elif chunk["type"] == "WordBoundary":
            start = float(chunk["offset"]) / 10_000
            duration = float(chunk["duration"]) / 10_000
            word = clean_word(str(chunk["text"]))
            if word and duration > 0:
                word_cues.append({
                    "word": word,
                    "startMs": round(start, 2),
                    "endMs": round(start + duration, 2),
                })

    if not audio_chunks:
        raise RuntimeError("Edge TTS returned no audio data")
    if not word_cues:
        raise RuntimeError("Edge TTS returned no WordBoundary metadata; refusing to label estimated timings as exact")

    audio_path.write_bytes(b"".join(audio_chunks))
    phrases = make_phrases(word_cues)
    blocks = []
    for index, phrase in enumerate(phrases, 1):
        blocks.append(
            f"{index}\n{to_srt_time(phrase[0]['startMs'])} --> {to_srt_time(phrase[-1]['endMs'])}\n"
            + " ".join(item["word"] for item in phrase)
        )
    srt_path.write_text("\n\n".join(blocks) + "\n", encoding="utf-8")
    words_path.write_text(json.dumps(word_cues, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Generated {audio_path}, {len(phrases)} phrase captions, {len(word_cues)} real word boundaries")

if __name__ == "__main__":
    asyncio.run(main())
