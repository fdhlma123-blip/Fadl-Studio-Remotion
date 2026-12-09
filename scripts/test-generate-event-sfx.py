import importlib.util
import tempfile
import wave
from pathlib import Path

spec = importlib.util.spec_from_file_location("event_sfx", "scripts/generate-event-sfx.py")
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

captions = [
    {"text": "تضغط على زر الدخول", "startMs": 500, "endMs": 1000, "words": [{"word": "تضغط", "startMs": 620, "endMs": 810}]},
    {"text": "يصل الطلب إلى الراوتر", "startMs": 1800, "endMs": 2300, "words": [{"word": "الراوتر", "startMs": 1975, "endMs": 2200}]},
    {"text": "يبحث نظام DNS عن عنوان IP", "startMs": 3200, "endMs": 3900, "words": [{"word": "DNS", "startMs": 3450, "endMs": 3700}]},
    {"text": "تنتقل حزم البيانات", "startMs": 4800, "endMs": 5400, "words": [{"word": "حزم", "startMs": 4910, "endMs": 5120}]},
    {"text": "يستقبل الخادم الطلب", "startMs": 6500, "endMs": 7200, "words": [{"word": "الخادم", "startMs": 6710, "endMs": 6990}]},
    {"text": "يعرض المتصفح الصفحة", "startMs": 8200, "endMs": 9000, "words": [{"word": "المتصفح", "startMs": 8420, "endMs": 8700}]},
]
events = module.build_events(captions)
assert [event["kind"] for event in events] == ["click", "router", "dns", "packet", "server", "page"]
assert [event["startMs"] for event in events] == [620, 1975, 3450, 4910, 6710, 8420]
assert all(event["timingSource"] == "word-boundary" for event in events)
pcm = module.synthesize(events, 10000)
assert len(pcm) == 48000 * 10 * 2
assert any(pcm), "SFX track must contain non-silent samples"
with tempfile.TemporaryDirectory() as directory:
    output_path = Path(directory) / "test.wav"
    with wave.open(str(output_path), "wb") as output:
        output.setnchannels(1)
        output.setsampwidth(2)
        output.setframerate(48000)
        output.writeframes(pcm)
    with wave.open(str(output_path), "rb") as audio:
        assert audio.getnframes() == 480000
        assert audio.getframerate() == 48000
print("PASS event SFX: six semantic triggers use exact word boundaries, valid 48 kHz PCM, non-silent output")
