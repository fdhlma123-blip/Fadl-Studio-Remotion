import { Captions } from "./Captions";
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
} from "remotion";

export type AdProps = {
  readonly title?: string;
  readonly color?: string;
  readonly bgFrom?: string;
  readonly bgTo?: string;
};

const FadeScene: React.FC<{
  duration: number;
  children: React.ReactNode;
}> = ({ duration, children }) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [duration - 12, duration], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        opacity: fadeIn * fadeOut,
        justifyContent: "center",
        alignItems: "center",
        padding: "0 60px",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const Ad: React.FC<AdProps> = ({
  title = "Fadl Studio",
  color = "#00d4ff",
  bgFrom = "#0a0e27",
  bgTo = "#1a1f3a",
}) => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(160deg, ${bgFrom} 0%, ${bgTo} 100%)`,
      }}
    >
      <Captions />
      {/* Scene 1: 0-4s — Logo */}
      <Sequence from={0} durationInFrames={4 * fps}>
        <FadeScene duration={4 * fps}>
          <div
            style={{
              fontSize: 130,
              fontWeight: 800,
              color,
              fontFamily: "Helvetica, Arial, sans-serif",
              textAlign: "center",
              letterSpacing: -3,
              lineHeight: 1.05,
              textShadow: `0 0 80px ${color}90`,
            }}
          >
            {title}
          </div>
        </FadeScene>
      </Sequence>

      {/* Scene 2: 4-9s — Feature 1 */}
      <Sequence from={4 * fps} durationInFrames={5 * fps}>
        <FadeScene duration={5 * fps}>
          <div
            style={{
              fontSize: 100,
              fontWeight: 700,
              color: "#ffffff",
              fontFamily: "Helvetica, Arial, sans-serif",
              textAlign: "center",
              lineHeight: 1.2,
            }}
          >
            فيديوهات احترافية
          </div>
        </FadeScene>
      </Sequence>

      {/* Scene 3: 9-14s — Feature 2 */}
      <Sequence from={9 * fps} durationInFrames={5 * fps}>
        <FadeScene duration={5 * fps}>
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: 100,
                fontWeight: 700,
                color,
                fontFamily: "Helvetica, Arial, sans-serif",
                lineHeight: 1.2,
              }}
            >
              بدون خبرة
            </div>
            <div
              style={{
                fontSize: 65,
                fontWeight: 400,
                color: "#e0e0e0",
                fontFamily: "Helvetica, Arial, sans-serif",
                marginTop: 30,
              }}
            >
              بدون تكلفة
            </div>
          </div>
        </FadeScene>
      </Sequence>

      {/* Scene 4: 14-20s — CTA */}
      <Sequence from={14 * fps} durationInFrames={6 * fps}>
        <FadeScene duration={6 * fps}>
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: 80,
                fontWeight: 700,
                color: "#ffffff",
                fontFamily: "Helvetica, Arial, sans-serif",
                marginBottom: 70,
              }}
            >
              ابدأ الآن
            </div>
            <div
              style={{
                display: "inline-block",
                padding: "32px 90px",
                borderRadius: 100,
                background: color,
                color: "#0a0e27",
                fontSize: 55,
                fontWeight: 800,
                fontFamily: "Helvetica, Arial, sans-serif",
                boxShadow: `0 0 70px ${color}80`,
              }}
            >
              {title}
            </div>
          </div>
        </FadeScene>
      </Sequence>
    </AbsoluteFill>
  );
};
