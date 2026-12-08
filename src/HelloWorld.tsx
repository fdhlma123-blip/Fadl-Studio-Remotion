import { Captions } from "./Captions";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type HelloWorldProps = {
  readonly titleText?: string;
  readonly titleColor?: string;
  readonly bgFrom?: string;
  readonly bgTo?: string;
};

export const HelloWorld: React.FC<HelloWorldProps> = ({
  titleText = "Fadl Studio",
  titleColor = "#00d4ff",
  bgFrom = "#0a0e27",
  bgTo = "#1a1f3a",
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const gradientAngle = interpolate(frame, [0, durationInFrames], [120, 220]);
  const titleProgress = spring({ frame, fps, config: { damping: 200 } });
  const titleOpacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleScale = interpolate(titleProgress, [0, 1], [0.7, 1]);
  const glowPulse = Math.sin(frame / 15) * 0.3 + 0.7;
  const fadeOut = interpolate(
    frame,
    [durationInFrames - 30, durationInFrames - 10],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const particles = Array.from({ length: 30 }, (_, i) => {
    const seed = i * 137;
    const x = ((seed * 7) % 1000) + 40;
    const y = ((seed * 13) % 1800) + 60;
    const size = 2 + (seed % 6);
    const drift = Math.sin((frame + seed) / 40) * 20;
    const driftY = Math.cos((frame + seed) / 30) * 15;
    const opacity = 0.15 + Math.abs(Math.sin((frame + seed) / 60)) * 0.4;
    return { x, y: y + driftY, size, drift, opacity, key: i };
  });

  return (
    <AbsoluteFill style={{ background: `linear-gradient(${gradientAngle}deg, ${bgFrom} 0%, ${bgTo} 100%)`, opacity: fadeOut, overflow: "hidden" }}>
      {particles.map((p) => (
        <div key={p.key} style={{
          position: "absolute", left: p.x + p.drift, top: p.y,
          width: p.size, height: p.size, borderRadius: "50%",
          background: titleColor, opacity: p.opacity,
          filter: `blur(${p.size / 2}px)`,
          boxShadow: `0 0 ${p.size * 4}px ${titleColor}`,
        }} />
      ))}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 60px" }}>
        <div style={{
          opacity: titleOpacity, transform: `scale(${titleScale})`,
          fontSize: 110, fontWeight: 800, color: titleColor,
          fontFamily: "Helvetica, Arial, sans-serif", letterSpacing: -2,
          textAlign: "center", lineHeight: 1.05,
          textShadow: `0 0 ${60 * glowPulse}px ${titleColor}, 0 0 ${120 * glowPulse}px ${titleColor}80`,
        }}>{titleText}</div>
      </AbsoluteFill>
      <Captions />
    </AbsoluteFill>
  );
};
