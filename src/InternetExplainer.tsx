import type React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Captions } from "./Captions";

const BG = "#07121F";
const PANEL = "#102235";
const PANEL_ALT = "#132B40";
const INK = "#F4F7FA";
const MUTED = "#A8BAC8";
const ACCENT = "#63E6BE";
const BLUE = "#72B7FF";
const LINE = "#31516A";

type TextProps = {
  readonly children: React.ReactNode;
  readonly size?: number;
  readonly color?: string;
  readonly weight?: number;
  readonly align?: "right" | "center" | "left";
  readonly style?: React.CSSProperties;
};

const ArabicText: React.FC<TextProps> = ({
  children,
  size = 38,
  color = INK,
  weight = 600,
  align = "center",
  style,
}) => (
  <div
    dir="rtl"
    lang="ar"
    style={{
      fontFamily: "Noto Sans Arabic, Tahoma, Arial, sans-serif",
      fontSize: size,
      fontWeight: weight,
      color,
      textAlign: align,
      lineHeight: 1.55,
      ...style,
    }}
  >
    {children}
  </div>
);

const GridBackdrop: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: BG,
      backgroundImage:
        "linear-gradient(rgba(75,112,140,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(75,112,140,0.08) 1px, transparent 1px)",
      backgroundSize: "72px 72px",
    }}
  />
);

const SceneFrame: React.FC<{
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}> = ({ eyebrow, title, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrance = spring({ frame, fps, config: { damping: 18, stiffness: 90 } });
  const opacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden", opacity }}>
      <GridBackdrop />
      <div
        style={{
          position: "absolute",
          top: 112,
          left: 72,
          right: 72,
          bottom: 110,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <ArabicText size={27} color={ACCENT} weight={700}>
          {eyebrow}
        </ArabicText>
        <div
          style={{
            marginTop: 20,
            opacity: entrance,
            translate: `0px ${(1 - entrance) * 28}px`,
            width: "100%",
          }}
        >
          <ArabicText size={72} weight={800} style={{ lineHeight: 1.35 }}>
            {title}
          </ArabicText>
        </div>
        <div
          style={{
            width: "100%",
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginTop: 30,
          }}
        >
          {children}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const DeviceScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tap = interpolate(frame, [42, 52, 62, 72], [1, 0.92, 1, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const packetY = interpolate(frame, [70, 155], [690, 260], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pulse = 0.5 + Math.sin(frame / 8) * 0.12;

  return (
    <SceneFrame eyebrow="01 / البداية" title="كلّ شيء يبدأ بطلبٍ صغير">
      <div style={{ position: "relative", width: 820, height: 980, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            width: 480,
            height: 820,
            border: "9px solid #7890A5",
            borderRadius: 66,
            background: "#0B1928",
            padding: 28,
            boxShadow: "0 0 0 2px #203B50",
            scale: tap,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={{ width: 100, height: 9, borderRadius: 9, background: "#7890A5", alignSelf: "center", marginBottom: 42 }} />
          <div style={{ border: "1px solid #31516A", borderRadius: 20, padding: "18px 22px", background: PANEL }}>
            <ArabicText size={25} color={MUTED} align="right" weight={500}>عنوان الموقع</ArabicText>
            <div style={{ marginTop: 8, fontSize: 34, color: INK, textAlign: "left", fontFamily: "Arial, sans-serif" }}>example.com</div>
          </div>
          <div style={{ marginTop: 36, borderRadius: 22, padding: 28, background: PANEL_ALT, flex: 1, justifyContent: "center", display: "flex", flexDirection: "column" }}>
            <ArabicText size={38} weight={700}>أريد فتح صفحة الويب</ArabicText>
            <div style={{ marginTop: 34, alignSelf: "center", borderRadius: 18, background: ACCENT, padding: "16px 52px", transform: `scale(${tap})` }}>
              <ArabicText size={30} color={BG} weight={800}>انتقال</ArabicText>
            </div>
          </div>
          <div style={{ width: 110, height: 8, borderRadius: 8, background: "#7890A5", alignSelf: "center", marginTop: 22 }} />
        </div>
        <div style={{ position: "absolute", left: 120, top: packetY, width: 34, height: 34, borderRadius: 10, background: ACCENT, opacity: pulse, boxShadow: "0 0 0 12px rgba(99,230,190,0.12)" }} />
        <div style={{ position: "absolute", right: 35, bottom: 35, border: "1px solid #31516A", borderRadius: 18, padding: "14px 22px", background: PANEL }}>
          <ArabicText size={25} color={MUTED}>طلب بيانات</ArabicText>
        </div>
      </div>
    </SceneFrame>
  );
};

const RouterScene: React.FC = () => {
  const frame = useCurrentFrame();
  const spin = interpolate(frame, [0, 150], [0, 360]);
  const signal = interpolate(frame % 48, [0, 24, 48], [0.35, 1, 0.35]);
  return (
    <SceneFrame eyebrow="02 / الشبكة المنزلية" title="الراوتر يفتح الطريق إلى الشبكة">
      <div style={{ width: 850, height: 850, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: "absolute", width: 410 + i * 150, height: 410 + i * 150, border: `2px solid rgba(99,230,190,${0.28 - i * 0.06})`, borderRadius: "50%", rotate: `${spin * (i % 2 ? -1 : 1)}deg` }} />
        ))}
        <div style={{ width: 420, height: 245, borderRadius: 38, background: PANEL_ALT, border: "2px solid #42617A", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative" }}>
          <div style={{ display: "flex", gap: 24, marginBottom: 26 }}>
            {[0, 1, 2, 3].map((i) => <div key={i} style={{ width: 18, height: 18, borderRadius: "50%", background: ACCENT, opacity: signal }} />)}
          </div>
          <ArabicText size={55} weight={800}>الراوتر</ArabicText>
          <ArabicText size={24} color={MUTED}>بوابة منزلك إلى الإنترنت</ArabicText>
          <div style={{ position: "absolute", bottom: -22, width: 280, height: 18, borderRadius: 18, background: "#42617A" }} />
        </div>
        <div style={{ position: "absolute", top: 28, left: 35, padding: 18, borderRadius: 20, background: PANEL, border: "1px solid #31516A" }}>
          <ArabicText size={26} color={BLUE}>هاتفك</ArabicText>
        </div>
        <div style={{ position: "absolute", bottom: 25, right: 25, padding: 18, borderRadius: 20, background: PANEL, border: "1px solid #31516A" }}>
          <ArabicText size={26} color={ACCENT}>مزود الخدمة</ArabicText>
        </div>
        <div style={{ position: "absolute", top: 110, right: 115, fontSize: 58, color: ACCENT, opacity: signal }}>⌁</div>
      </div>
    </SceneFrame>
  );
};

const DnsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const reveal = interpolate(frame, [30, 75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scan = interpolate(frame % 100, [0, 100], [0, 1]);
  return (
    <SceneFrame eyebrow="03 / دليل العناوين" title="DNS يحوّل الاسم إلى عنوان">
      <div style={{ width: 850, display: "flex", flexDirection: "column", alignItems: "center", gap: 38 }}>
        <div style={{ width: 690, padding: 34, borderRadius: 28, background: PANEL, border: "1px solid #31516A" }}>
          <ArabicText size={27} color={MUTED}>اسم يسهل علينا تذكّره</ArabicText>
          <div style={{ fontSize: 52, color: INK, textAlign: "center", fontFamily: "Arial, sans-serif", marginTop: 12 }}>example.com</div>
        </div>
        <div style={{ height: 110, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
          <div style={{ width: 4, height: 100, background: LINE }} />
          <div style={{ position: "absolute", top: 18, width: 24, height: 24, borderRadius: "50%", background: ACCENT, top: 18 + scan * 56 }} />
          <ArabicText size={28} color={ACCENT} style={{ position: "absolute", right: 110, width: 240 }}>بحث عن العنوان</ArabicText>
        </div>
        <div style={{ width: 690, padding: 34, borderRadius: 28, background: PANEL_ALT, border: `2px solid rgba(99,230,190,${0.4 + reveal * 0.6})`, opacity: 0.35 + reveal * 0.65, transform: `translateY(${(1 - reveal) * 24}px)` }}>
          <ArabicText size={27} color={MUTED}>عنوان رقمي للخادم</ArabicText>
          <div style={{ fontSize: 48, color: ACCENT, textAlign: "center", fontFamily: "Arial, sans-serif", marginTop: 12 }}>203.0.113.24</div>
        </div>
        <ArabicText size={29} color={MUTED}>مثل دليل الهاتف: اسمٌ مفهوم، يقابله عنوانٌ رقمي</ArabicText>
      </div>
    </SceneFrame>
  );
};

const RouteScene: React.FC = () => {
  const frame = useCurrentFrame();
  const nodes = [
    [110, 390], [270, 220], [420, 390], [580, 170], [740, 360], [590, 590], [330, 650], [130, 590],
  ];
  const links = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,0],[1,3],[2,5],[0,6]];
  const progress = (frame % 150) / 150;
  const routePoints = [[110,390],[270,220],[420,390],[580,170],[740,360]];
  const segment = Math.min(3, Math.floor(progress * 4));
  const local = progress * 4 - segment;
  const x = routePoints[segment][0] + (routePoints[segment + 1][0] - routePoints[segment][0]) * local;
  const y = routePoints[segment][1] + (routePoints[segment + 1][1] - routePoints[segment][1]) * local;

  return (
    <SceneFrame eyebrow="04 / عبور البيانات" title="البيانات تقفز بين موجّهات كثيرة">
      <div style={{ width: 900, height: 850, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <svg viewBox="0 0 850 780" width="850" height="780">
          {links.map(([a, b], i) => (
            <line key={i} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke={LINE} strokeWidth="5" />
          ))}
          {nodes.map(([nx, ny], i) => (
            <g key={i}>
              <circle cx={nx} cy={ny} r="31" fill={PANEL_ALT} stroke={i === 4 ? ACCENT : "#55748B"} strokeWidth="4" />
              <circle cx={nx} cy={ny} r="8" fill={i === 4 ? ACCENT : BLUE} />
            </g>
          ))}
          <circle cx={x} cy={y} r="18" fill={ACCENT} stroke="#E7FFF7" strokeWidth="4" />
          <circle cx={x} cy={y} r="34" fill="none" stroke={ACCENT} strokeOpacity="0.28" strokeWidth="4" />
        </svg>
        <div style={{ display: "flex", gap: 18, marginTop: -5 }}>
          <div style={{ padding: "14px 22px", borderRadius: 16, background: PANEL }}>
            <ArabicText size={24} color={MUTED}>كل نقطة موجّه</ArabicText>
          </div>
          <div style={{ padding: "14px 22px", borderRadius: 16, background: PANEL }}>
            <ArabicText size={24} color={ACCENT}>كل قفزة جزء من الرحلة</ArabicText>
          </div>
        </div>
      </div>
    </SceneFrame>
  );
};

const ServerScene: React.FC = () => {
  const frame = useCurrentFrame();
  const blink = 0.4 + Math.abs(Math.sin(frame / 7)) * 0.6;
  return (
    <SceneFrame eyebrow="05 / الوصول إلى الخادم" title="الخادم يستقبل الطلب ويجهّز الصفحة">
      <div style={{ width: 850, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
        <div style={{ display: "flex", gap: 22 }}>
          {[0, 1, 2].map((rack) => (
            <div key={rack} style={{ width: 225, padding: 18, borderRadius: 24, background: PANEL_ALT, border: "2px solid #3A5C74" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {[0, 1, 2, 3].map((unit) => (
                  <div key={unit} style={{ height: 88, borderRadius: 12, background: "#0A1928", border: "1px solid #35546B", display: "flex", alignItems: "center", justifyContent: "space-around" }}>
                    <div style={{ width: 78, height: 8, borderRadius: 8, background: "#55748B" }} />
                    <div style={{ width: 13, height: 13, borderRadius: "50%", background: rack === 1 ? ACCENT : BLUE, opacity: blink }} />
                    <div style={{ width: 13, height: 13, borderRadius: "50%", background: ACCENT, opacity: 0.25 + blink * 0.5 }} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div style={{ width: 650, borderRadius: 22, padding: 24, background: PANEL, border: "1px solid #31516A" }}>
          <ArabicText size={29} color={MUTED}>الخادم يعالج الطلب</ArabicText>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", marginTop: 18 }}>
            {["HTML", "CSS", "JS", "صور"].map((item, i) => (
              <div key={item} style={{ padding: "12px 20px", borderRadius: 12, background: i === 0 ? ACCENT : PANEL_ALT, color: i === 0 ? BG : INK, fontSize: 24, fontWeight: 800, fontFamily: "Arial, sans-serif" }}>{item}</div>
            ))}
          </div>
        </div>
      </div>
    </SceneFrame>
  );
};

const ReturnScene: React.FC = () => {
  const frame = useCurrentFrame();
  const assembled = interpolate(frame, [30, 180], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const blocks = [
    { left: 0, top: 0, width: 1, height: 0.22, color: ACCENT },
    { left: 0, top: 0.27, width: 0.28, height: 0.62, color: BLUE },
    { left: 0.33, top: 0.27, width: 0.67, height: 0.18, color: "#E5EDF4" },
    { left: 0.33, top: 0.52, width: 0.67, height: 0.12, color: "#55748B" },
    { left: 0.33, top: 0.71, width: 0.67, height: 0.18, color: "#31516A" },
  ];
  return (
    <SceneFrame eyebrow="06 / العودة إلى جهازك" title="تعود الأجزاء وتُركّب الصفحة أمامك">
      <div style={{ width: 760, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
        <div style={{ width: 700, height: 600, border: "8px solid #55748B", borderRadius: 30, background: "#0B1928", padding: 20, overflow: "hidden" }}>
          <div style={{ height: 42, borderRadius: 10, background: PANEL, marginBottom: 18 }} />
          <div style={{ position: "relative", height: 500 }}>
            {blocks.map((b, i) => (
              <div key={i} style={{ position: "absolute", left: b.left * 100 + "%", top: b.top * 100 + "%", width: b.width * 100 + "%", height: b.height * 100 + "%", borderRadius: 12, background: b.color, opacity: assembled, scale: assembled, transformOrigin: "center" }} />
            ))}
          </div>
        </div>
        <ArabicText size={31} color={ACCENT}>المتصفح يجمع البيانات ويعرض النتيجة</ArabicText>
      </div>
    </SceneFrame>
  );
};

const SummaryScene: React.FC = () => {
  const frame = useCurrentFrame();
  const steps = [
    ["١", "تكتب العنوان", "جهازك"],
    ["٢", "يُترجم الاسم", "DNS"],
    ["٣", "تعبر الحزم الشبكة", "الموجّهات"],
    ["٤", "يُنشئ الخادم الرد", "الخادم"],
    ["٥", "تظهر الصفحة", "المتصفح"],
  ];
  return (
    <SceneFrame eyebrow="الخلاصة" title="رحلة كاملة… في أجزاء من الثانية">
      <div style={{ width: 820, display: "flex", flexDirection: "column", gap: 17 }}>
        {steps.map(([number, label, tag], i) => {
          const reveal = interpolate(frame, [i * 15, i * 15 + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div key={number} style={{ opacity: reveal, translate: `0px ${(1 - reveal) * 25}px`, display: "flex", alignItems: "center", gap: 20, padding: "20px 24px", borderRadius: 20, background: PANEL, border: "1px solid #31516A" }}>
              <div style={{ width: 62, height: 62, borderRadius: 18, background: ACCENT, display: "flex", alignItems: "center", justifyContent: "center", color: BG, fontSize: 32, fontWeight: 900 }}>{number}</div>
              <div style={{ flex: 1 }}>
                <ArabicText size={31} align="right" weight={700}>{label}</ArabicText>
              </div>
              <div style={{ padding: "9px 14px", borderRadius: 12, background: PANEL_ALT }}>
                <ArabicText size={21} color={MUTED}>{tag}</ArabicText>
              </div>
            </div>
          );
        })}
        <div style={{ marginTop: 24 }}>
          <ArabicText size={30} color={ACCENT} weight={800}>طلب ← عنوان ← توجيه ← خادم ← صفحة</ArabicText>
        </div>
      </div>
    </SceneFrame>
  );
};

export const InternetExplainer: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Sequence from={0} durationInFrames={180} name="01 - الطلب من الهاتف">
        <DeviceScene />
      </Sequence>
      <Sequence from={180} durationInFrames={270} name="02 - الراوتر">
        <RouterScene />
      </Sequence>
      <Sequence from={450} durationInFrames={270} name="03 - DNS">
        <DnsScene />
      </Sequence>
      <Sequence from={720} durationInFrames={390} name="04 - مسار البيانات">
        <RouteScene />
      </Sequence>
      <Sequence from={1110} durationInFrames={330} name="05 - الخادم">
        <ServerScene />
      </Sequence>
      <Sequence from={1440} durationInFrames={420} name="06 - عودة البيانات">
        <ReturnScene />
      </Sequence>
      <Sequence from={1860} durationInFrames={300} name="07 - الخلاصة">
        <SummaryScene />
      </Sequence>
      <Captions />
    </AbsoluteFill>
  );
};
