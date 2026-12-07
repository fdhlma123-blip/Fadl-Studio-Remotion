import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type HelloWorldProps = {
  readonly titleText?: string;
  readonly titleColor?: string;
};

export const HelloWorld: React.FC<HelloWorldProps> = ({
  titleText = "Fadl Studio",
  titleColor = "#00d4ff",
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const titleProgress = spring({ frame, fps, config: { damping: 200 } });
  const titleOpacity = interpolate(frame, [0, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleScale = interpolate(titleProgress, [0, 1], [0.7, 1]);

  const subtitleOpacity = interpolate(frame, [40, 70], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subtitleY = interpolate(frame, [40, 70], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const fadeOut = interpolate(
    frame,
    [durationInFrames - 30, durationInFrames - 10],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(160deg, #0a0e27 0%, #1a1f3a 60%, #2a1f5a 100%)",
        justifyContent: "center",
        alignItems: "center",
        padding: "0 60px",
        opacity: fadeOut,
      }}
    >
      <div
        style={{
          opacity: titleOpacity,
          transform: `scale(${titleScale})`,
          fontSize: 110,
          fontWeight: 800,
          color: titleColor,
          fontFamily: "Helvetica, Arial, sans-serif",
          letterSpacing: -2,
          textAlign: "center",
          lineHeight: 1.05,
          textShadow: "0 0 60px rgba(0, 212, 255, 0.5)",
        }}
      >
        {titleText}
      </div>
      <div
        style={{
          opacity: subtitleOpacity,
          transform: `translateY(${subtitleY}px)`,
          fontSize: 40,
          fontWeight: 400,
          color: "#a0a0a0",
          fontFamily: "Helvetica, Arial, sans-serif",
          marginTop: 40,
          textAlign: "center",
          direction: "rtl",
        }}
      >
        استوديو موشن جرافيكس آلي
      </div>
    </AbsoluteFill>
  );
};
