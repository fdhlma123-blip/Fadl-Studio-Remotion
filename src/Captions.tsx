import { useEffect, useState } from "react";
import {
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

type Caption = { text: string; startMs: number; endMs: number };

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

  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: "absolute",
        bottom: 180,
        left: 40,
        right: 40,
        textAlign: "center",
        fontSize: 75,
        fontWeight: 900,
        color: "#ffffff",
        fontFamily: "Helvetica, Arial, sans-serif",
        textShadow: "0 4px 24px rgba(0,0,0,0.95), 0 2px 8px rgba(0,0,0,0.8)",
        direction: "rtl",
        padding: "20px 40px",
        background: "rgba(0,0,0,0.45)",
        borderRadius: 24,
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
      }}
    >
      {current.text}
    </div>
  );
};
