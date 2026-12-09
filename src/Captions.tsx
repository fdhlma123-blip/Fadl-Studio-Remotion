import { useEffect, useState } from "react";
import {
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { getWordTiming } from "../scripts/caption-word-timing.cjs";

type WordCue = { word: string; startMs: number; endMs: number };\ntype Caption = { text: string; startMs: number; endMs: number; words?: WordCue[] };

export const Captions: React.FC = () => {
  const { id, fps } = useVideoConfig();
  const [captions, setCaptions] = useState<Caption[]>([]);
  const [handle] = useState(() => delayRender(`captions-${id}`));
  const frame = useCurrentFrame();
  const currentMs = (frame / fps) * 1000;

  useEffect(() => {
    fetch(staticFile(`captions/${id}.json`))
      .then((r) => r.json())
      .then((data) => {
        setCaptions(data);
        continueRender(handle);
      })
      .catch(() => {
        setCaptions([]);
        continueRender(handle);
      });
  }, [handle, id]);

  const current = captions.find((c) => currentMs >= c.startMs && currentMs < c.endMs);
  if (!current) return null;

  // SRT provides phrase-level timestamps. Word emphasis uses proportional estimated
  // pacing until true forced-alignment word timestamps are available.
  const wordTimings = getWordTiming(current.text, current.startMs, current.endMs, current.words);
  const activeWord = wordTimings.findIndex((word) => currentMs >= word.startMs && currentMs < word.endMs);

  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: "absolute",
        bottom: 64,
        left: 40,
        right: 40,
        textAlign: "center",
        fontSize: 42,
        fontWeight: 700,
        color: "#ffffff",
        fontFamily: "Noto Sans Arabic, Tahoma, Arial, sans-serif",
        textShadow: "0 4px 24px rgba(0,0,0,0.95), 0 2px 8px rgba(0,0,0,0.8)",
        direction: "rtl",
        padding: "10px 24px",
        background: "rgba(3,10,18,0.76)",
        borderRadius: 16,
        backdropFilter: "blur(5px)",
        WebkitBackdropFilter: "blur(5px)",
      }}
    >
      {wordTimings.map(({ word }, index) => (
        <span
          key={`${current.startMs}-${index}`}
          style={{
            color: index === activeWord ? "#63E6BE" : "#FFFFFF",
            opacity: index === activeWord ? 1 : 0.82,
            textShadow: index === activeWord
              ? "0 0 18px rgba(99,230,190,0.55), 0 3px 12px rgba(0,0,0,0.9)"
              : "none",
          }}
        >
          {word}{index < wordTimings.length - 1 ? " " : ""}
        </span>
      ))}
    </div>
  );
};
