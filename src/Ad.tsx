import { Captions } from "./Captions";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate } from "remotion";

export type AdProps = {
  readonly title?: string;
  readonly color?: string;
  readonly bgFrom?: string;
  readonly bgTo?: string;
};

const FadeScene: React.FC<{ duration: number; children: React.ReactNode }> = ({ duration, children }) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [duration - 12, duration], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = interpolate(frame, [0, 12], [0.95, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: fadeIn * fadeOut, transform: `scale(${scale})`, justifyContent: "center", alignItems: "center", padding: "0 60px" }}>
      {children}
    </AbsoluteFill>
  );
};

const Particles: React.FC<{ color: string }> = ({ color }) => {
  const frame = useCurrentFrame();
  const particles = Array.from({ length: 24 }, (_, i) => {
    const seed = i * 113;
    const x = ((seed * 7) % 1000) + 40;
    const y = ((seed * 11) % 1800) + 60;
    const size = 2 + (seed % 5);
    const drift = Math.sin((frame + seed) / 40) * 18;
    const opacity = 0.15 + Math.abs(Math.sin((frame + seed) / 50)) * 0.4;
    return { x, y, size, drift, opacity, key: i };
  });
  return (
    <>
      {particles.map((p) => (
        <div key={p.key} style={{
          position: "absolute", left: p.x + p.drift, top: p.y,
          width: p.size, height: p.size, borderRadius: "50%",
          background: color, opacity: p.opacity, filter: `blur(${p.size / 2}px)`,
          boxShadow: `0 0 ${p.size * 3}px ${color}`,
        }} />
      ))}
    </>
  );
};

export const Ad: React.FC<AdProps> = ({
  title = "Fadl Studio",
  color = "#00d4ff",
  bgFrom = "#0a0e27",
  bgTo = "#1a1f3a",
}) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const totalFrames = 20 * fps;
  const gradientAngle = interpolate(frame, [0, totalFrames], [120, 220]);

  return (
    <AbsoluteFill style={{ background: `linear-gradient(${gradientAngle}deg, ${bgFrom} 0%, ${bgTo} 100%)`, overflow: "hidden" }}>
      <Particles color={color} />
      <Sequence from={0} durationInFrames={4 * fps}>
        <FadeScene duration={4 * fps}>
          <div style={{ fontSize: 130, fontWeight: 800, color, fontFamily: "Helvetica, Arial, sans-serif", textAlign: "center", letterSpacing: -3, lineHeight: 1.05, textShadow: `0 0 80px ${color}90` }}>{title}</div>
        </FadeScene>
      </Sequence>
      <Sequence from={4 * fps} durationInFrames={5 * fps}>
        <FadeScene duration={5 * fps}>
          <div style={{ fontSize: 100, fontWeight: 700, color: "#ffffff", fontFamily: "Helvetica, Arial, sans-serif", textAlign: "center", lineHeight: 1.2 }}>فيديوهات احترافية</div>
        </FadeScene>
      </Sequence>
      <Sequence from={9 * fps} durationInFrames={5 * fps}>
        <FadeScene duration={5 * fps}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 100, fontWeight: 700, color, fontFamily: "Helvetica, Arial, sans-serif", lineHeight: 1.2 }}>بدون خبرة</div>
            <div style={{ fontSize: 65, fontWeight: 400, color: "#e0e0e0", fontFamily: "Helvetica, Arial, sans-serif", marginTop: 30 }}>بدون تكلفة</div>
          </div>
        </FadeScene>
      </Sequence>
      <Sequence from={14 * fps} durationInFrames={6 * fps}>
        <FadeScene duration={6 * fps}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 80, fontWeight: 700, color: "#ffffff", fontFamily: "Helvetica, Arial, sans-serif", marginBottom: 70 }}>ابدأ الآن</div>
            <div style={{ display: "inline-block", padding: "32px 90px", borderRadius: 100, background: color, color: "#0a0e27", fontSize: 55, fontWeight: 800, fontFamily: "Helvetica, Arial, sans-serif", boxShadow: `0 0 70px ${color}80` }}>{title}</div>
          </div>
        </FadeScene>
      </Sequence>
      <Captions />
    </AbsoluteFill>
  );
};
