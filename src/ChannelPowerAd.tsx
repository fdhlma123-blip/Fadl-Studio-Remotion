import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Captions } from "./Captions";

const INK = "#F7FAFF";
const GOLD = "#F6C76B";
const CYAN = "#65D9F2";
const FONT = '"Noto Sans Arabic", "Noto Naskh Arabic", Tahoma, Arial, sans-serif';

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const Grid: React.FC = () => (
  <AbsoluteFill style={{
    backgroundImage: "linear-gradient(rgba(101,217,242,.055) 1px, transparent 1px), linear-gradient(90deg, rgba(101,217,242,.055) 1px, transparent 1px)",
    backgroundSize: "72px 72px",
    maskImage: "radial-gradient(ellipse at center, black 12%, transparent 78%)",
  }} />
);

const OrbitMark: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const frame = useCurrentFrame();
  const rotation = frame * (compact ? 1.2 : 1.7);
  const pulse = 1 + Math.sin(frame / 9) * 0.035;
  const size = compact ? 170 : 310;
  return (
    <div style={{ width: size, height: size, position: "relative", transform: `scale(${pulse})` }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{
          position: "absolute", inset: 12 + i * 27, borderRadius: "50%",
          border: `2px solid ${i === 1 ? GOLD : CYAN}`,
          opacity: 0.85 - i * 0.18,
          transform: `rotate(${rotation * (i % 2 ? -1 : 1)}deg) scaleX(${i === 1 ? 0.58 : 1})`,
          boxShadow: `0 0 26px ${i === 1 ? GOLD : CYAN}55`,
        }} />
      ))}
      <div style={{
        position: "absolute", inset: "35%", borderRadius: 24, transform: "rotate(45deg)",
        background: `linear-gradient(135deg, ${INK}, ${GOLD})`,
        boxShadow: `0 0 55px ${GOLD}88`,
      }} />
    </div>
  );
};

const Headline: React.FC<{ kicker: string; title: string; sub?: string; accent?: string }> = ({ kicker, title, sub, accent = GOLD }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 105, mass: 0.8 } });
  const opacity = interpolate(frame, [0, 8], [0, 1], clamp);
  return (
    <div dir="rtl" style={{
      width: "100%", textAlign: "center", fontFamily: FONT, opacity,
      transform: `translateY(${interpolate(enter, [0, 1], [54, 0])}px)`,
    }}>
      <div style={{ color: accent, fontSize: 34, fontWeight: 700, letterSpacing: 5, marginBottom: 34 }}>{kicker}</div>
      <div style={{
        color: INK, fontSize: 92, fontWeight: 900, lineHeight: 1.28,
        textShadow: "0 10px 45px rgba(0,0,0,.5)",
      }}>{title}</div>
      {sub && <div style={{ color: "#B7C7D8", fontSize: 42, fontWeight: 500, marginTop: 28 }}>{sub}</div>}
    </div>
  );
};

const EnergyLines: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => {
        const progress = (frame * (8 + i * 1.7) + i * 143) % 1250;
        return <div key={i} style={{
          position: "absolute", width: 3 + (i % 3), height: 180 + i * 26,
          top: -230 + progress, left: 7 + i * 11 + "%",
          background: `linear-gradient(transparent, ${i % 2 ? CYAN : GOLD}, transparent)`,
          opacity: 0.18 + (i % 3) * 0.1, transform: "rotate(14deg)",
          filter: "blur(1px)",
        }} />;
      })}
    </>
  );
};

const WordPill: React.FC<{ text: string; delay: number; color: string }> = ({ text, delay, color }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 13, stiffness: 130 } });
  return <div style={{
    border: `1px solid ${color}99`, borderRadius: 999, padding: "22px 34px",
    color: INK, fontFamily: FONT, fontSize: 43, fontWeight: 800,
    background: "rgba(9,20,36,.82)", boxShadow: `0 0 32px ${color}22`,
    opacity: interpolate(p, [0, 1], [0, 1], clamp),
    transform: `translateY(${interpolate(p, [0, 1], [42, 0])}px) scale(${interpolate(p, [0, 1], [.82, 1])})`,
  }}>{text}</div>;
};

const Scene: React.FC<{ children: React.ReactNode; duration: number }> = ({ children, duration }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 10, duration - 10, duration], [0, 1, 1, 0], clamp);
  return <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 76px", opacity }}>{children}</AbsoluteFill>;
};

export const ChannelPowerAd: React.FC = () => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const glow = 0.25 + Math.abs(Math.sin(frame / 13)) * 0.22;
  return (
    <AbsoluteFill style={{
      overflow: "hidden",
      background: "radial-gradient(ellipse at 50% 43%, #18364C 0%, #091626 48%, #030812 100%)",
    }}>
      <Grid />
      <EnergyLines />
      <AbsoluteFill style={{
        background: `radial-gradient(circle at 50% 50%, rgba(101,217,242,${glow}) 0%, transparent 42%)`,
        mixBlendMode: "screen",
      }} />
      <Sequence from={0} durationInFrames={4 * fps}>
        <Scene duration={4 * fps}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
            <OrbitMark />
            <Headline kicker="القوة لا تُعلن عن نفسها" title="القوة تُثبت" sub="بما تقدّمه للعالم" accent={GOLD} />
          </div>
        </Scene>
      </Sequence>
      <Sequence from={4 * fps} durationInFrames={5 * fps}>
        <Scene duration={5 * fps}>
          <Headline kicker="وسط ضجيج المحتوى" title="نصنع حضورًا" sub="يُلفت الانتباه… ويستحق المتابعة" accent={CYAN} />
          <div style={{ position: "absolute", bottom: 300, display: "flex", gap: 22 }}>
            <WordPill text="فكرة" delay={5} color={CYAN} />
            <WordPill text="قيمة" delay={12} color={GOLD} />
            <WordPill text="تأثير" delay={19} color={CYAN} />
          </div>
        </Scene>
      </Sequence>
      <Sequence from={9 * fps} durationInFrames={5 * fps}>
        <Scene duration={5 * fps}>
          <Headline kicker="معاييرنا واضحة" title="جودةٌ في كل تفصيل" sub="قوة في الفكرة • إبداع في التنفيذ • أثر يبقى" accent={GOLD} />
          <div style={{ position: "absolute", bottom: 270, transform: `scale(${1 + Math.sin(frame / 8) * .04})` }}>
            <OrbitMark compact />
          </div>
        </Scene>
      </Sequence>
      <Sequence from={14 * fps} durationInFrames={6 * fps}>
        <Scene duration={6 * fps}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
            <OrbitMark compact />
            <Headline kicker="هذه قناتنا" title="والقادم أقوى" sub="تابعنا… فالبداية الآن" accent={GOLD} />
            <div style={{
              marginTop: 18, padding: "20px 70px", borderRadius: 999,
              background: `linear-gradient(100deg, ${GOLD}, #FFF0B8)`,
              color: "#101827", fontFamily: FONT, fontSize: 42, fontWeight: 900,
              boxShadow: `0 0 50px ${GOLD}66`,
              transform: `scale(${1 + Math.sin(frame / 7) * .025})`,
            }}>اشترك الآن</div>
          </div>
        </Scene>
      </Sequence>
      <Captions />
    </AbsoluteFill>
  );
};
