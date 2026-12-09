import type React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  delayRender,
  continueRender,
  staticFile,
} from "remotion";
import { useEffect, useState } from "react";
import { Captions } from "./Captions";
import { buildSceneTimeline, type CaptionCue } from "../scripts/narrative-timeline.cjs";
import { getTheme, type ThemeId } from "./themes/presets.cjs";

const BG = "var(--theme-background, #07121F)";
const PANEL = "var(--theme-panel, #102235)";
const PANEL_ALT = "var(--theme-panel-alt, #132B40)";
const INK = "var(--theme-ink, #F4F7FA)";
const MUTED = "var(--theme-muted, #A8BAC8)";
const ACCENT = "var(--theme-accent, #63E6BE)";
const BLUE = "var(--theme-blue, #72B7FF)";
const LINE = "var(--theme-line, #31516A)";

type ConceptKind = "device" | "router" | "dns" | "network" | "server" | "browser";

const ConceptIcon: React.FC<{ kind: ConceptKind; label: string; frame: number }> = ({ kind, label, frame }) => {
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 13, stiffness: 130 } });
  const pulse = 0.5 + Math.sin(frame / 5) * 0.5;
  const common = { fill: "none", stroke: ACCENT, strokeWidth: 5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 20px 10px 12px", borderRadius: 22, background: PANEL, border: "1px solid var(--theme-line, #31516A)", opacity: enter, transform: `translateY(${(1 - enter) * 18}px) scale(${0.92 + enter * 0.08})`, boxShadow: `0 0 ${12 + pulse * 18}px rgba(99,230,190,0.16)` }}>
      <svg width="72" height="72" viewBox="0 0 80 80" aria-label={label}>
        {kind === "device" && <g {...common}><rect x="13" y="10" width="54" height="43" rx="7"/><path d="M27 66h26M40 53v13M24 24h32M24 34h20"/></g>}
        {kind === "router" && <g {...common}><path d="M12 49h56v15H12z"/><path d="M23 49 18 20M40 49V12M57 49l5-29"/><path d="M10 13q8-8 16 0M29 8q11-10 22 0M52 13q8-8 16 0"/></g>}
        {kind === "dns" && <g {...common}><circle cx="40" cy="40" r="28"/><path d="M12 40h56M40 12c15 14 15 42 0 56M40 12c-15 14-15 42 0 56"/><path d="m30 38 8 8 15-17"/></g>}
        {kind === "network" && <g {...common}><circle cx="40" cy="13" r="8"/><circle cx="15" cy="61" r="8"/><circle cx="65" cy="61" r="8"/><path d="m36 21-17 32M44 21l17 32M23 61h34"/></g>}
        {kind === "server" && <g {...common}><rect x="13" y="8" width="54" height="64" rx="7"/><path d="M20 25h40M20 43h40M20 61h40"/><circle cx="26" cy="17" r="2" fill={ACCENT}/><circle cx="26" cy="35" r="2" fill={ACCENT}/><circle cx="26" cy="53" r="2" fill={ACCENT}/></g>}
        {kind === "browser" && <g {...common}><rect x="9" y="12" width="62" height="55" rx="7"/><path d="M9 27h62M20 20h2M29 20h2M38 20h2M19 39h42M19 49h18M19 58h31"/></g>}
      </svg>
      <ArabicText size={25} color={ACCENT} weight={800}>{label}</ArabicText>
    </div>
  );
};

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
        "linear-gradient(var(--theme-grid, rgba(75,112,140,0.08)) 1px, transparent 1px), linear-gradient(90deg, var(--theme-grid, rgba(75,112,140,0.08)) 1px, transparent 1px)",
      backgroundSize: "72px 72px",
    }}
  />
);

const SceneFrame: React.FC<{
  eyebrow: string;
  title: string;
  children: React.ReactNode;
  icon?: ConceptKind;
  iconLabel?: string;
  visualAsset: string;
}> = ({ eyebrow, title, children, icon, iconLabel, visualAsset }) => {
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
        data-visual-asset={visualAsset}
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
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, minHeight: 82 }}>
          <ArabicText size={27} color={ACCENT} weight={700}>{eyebrow}</ArabicText>
          {icon && iconLabel && <ConceptIcon kind={icon} label={iconLabel} frame={frame} />}
        </div>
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

const SceneTransition: React.FC = () => {
  const frame = useCurrentFrame();
  const translateX = interpolate(frame, [0, 8, 15], [-115, 0, 115], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(frame, [0, 3, 12, 15], [0, 0.82, 0.82, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden", zIndex: 20 }}>
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: "17.5%",
          width: "65%",
          opacity,
          transform: `translateX(${translateX}%) skewX(-12deg)`,
          background: `linear-gradient(100deg, transparent 0%, ${ACCENT} 42%, ${BLUE} 58%, transparent 100%)`,
          filter: "blur(3px)",
        }}
      />
    </AbsoluteFill>
  );
};

const DeviceScene: React.FC = () => {
  const frame = useCurrentFrame();
  const typedAddress = "https://example.com".slice(0, Math.floor(interpolate(frame, [0, 30], [0, 19], { extrapolateRight: "clamp" })));
  const cursorX = interpolate(frame, [0, 34, 58, 70], [650, 650, 470, 470], { extrapolateRight: "clamp" });
  const cursorY = interpolate(frame, [0, 34, 58, 70], [255, 255, 565, 565], { extrapolateRight: "clamp" });
  const click = interpolate(frame, [58, 63, 68, 74], [0, 1, 0, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const buttonScale = interpolate(frame, [58, 62, 68], [1, 0.94, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const packet = interpolate(frame, [72, 115, 170], [0, 1, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulse = 0.5 + Math.sin(frame / 8) * 0.12;

  return (
    <SceneFrame eyebrow="01 / البداية" title="تكتب العنوان ثم تضغط دخول" icon="device" iconLabel="جهازك" visualAsset="device-browser">
      <div style={{ position: "relative", width: 900, height: 980, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 820, height: 700, borderRadius: 30, padding: 14, background: "#182A3A", border: "3px solid var(--theme-line, #55748B)", boxShadow: "0 30px 80px rgba(0,0,0,0.42)", display: "flex", flexDirection: "column" }}>
          <div style={{ height: 48, display: "flex", alignItems: "center", gap: 10, padding: "0 12px", background: "var(--theme-background, #07121F)", borderRadius: "18px 18px 0 0" }}>
            {["#FF6B6B", "#FFD166", "#63E6BE"].map((color) => <div key={color} style={{ width: 12, height: 12, borderRadius: "50%", background: color }} />)}
            <div style={{ flex: 1, marginLeft: 20, borderRadius: 12, background: "var(--theme-panel-alt, #132B40)", padding: "7px 18px", color: "var(--theme-ink, #F4F7FA)", fontSize: 19, fontFamily: "Arial, sans-serif", textAlign: "left" }}>{typedAddress}</div>
          </div>
          <div style={{ flex: 1, background: "#F4F7FA", borderRadius: "0 0 18px 18px", padding: "42px 48px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22 }}>
            <div style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ color: "#132B40", fontSize: 25, fontWeight: 800 }}>EXAMPLE</div>
              <div style={{ display: "flex", gap: 20, color: "var(--theme-muted, #A8BAC8)", fontSize: 17 }}><span>الرئيسية</span><span>الخدمات</span><span>اتصل بنا</span></div>
            </div>
            <div style={{ width: "100%", height: 2, background: "var(--theme-line, #31516A)" }} />
            <div style={{ marginTop: 18, color: "var(--theme-ink, #F4F7FA)", fontSize: 44, fontWeight: 800, textAlign: "center", fontFamily: "Noto Sans Arabic, Tahoma, sans-serif" }}>مرحباً بك في موقعنا</div>
            <div style={{ color: "var(--theme-muted, #A8BAC8)", fontSize: 23, textAlign: "center", fontFamily: "Noto Sans Arabic, Tahoma, sans-serif" }}>كل ما تحتاجه يبدأ من هنا</div>
            <div style={{ marginTop: 24, transform: `scale(${buttonScale})`, borderRadius: 14, padding: "17px 58px", background: "var(--theme-accent, #63E6BE)", color: "white", fontSize: 27, fontWeight: 800, boxShadow: "0 8px 0 #0D5C4E, 0 14px 28px rgba(20,125,105,0.22)" }}>دخول إلى الموقع</div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, top: 820, width: 900, height: 18, borderRadius: "0 0 50% 50%", background: "var(--theme-line, #31516A)", opacity: 0.8 }} />
        <div style={{ position: "absolute", left: 0, top: 850, width: 900, height: 22, borderRadius: 14, background: "var(--theme-line, #31516A)" }} />
        <svg viewBox="0 0 42 56" width="54" height="70" style={{ position: "absolute", left: cursorX, top: cursorY, filter: "drop-shadow(0 3px 3px rgba(0,0,0,0.55))", zIndex: 5 }}>
          <path d="M3 2 L3 43 L13 33 L21 52 L29 48 L21 29 L36 28 Z" fill="#FFFFFF" stroke="#101820" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
        <div style={{ position: "absolute", left: 470, top: 565, width: 30 + click * 45, height: 30 + click * 45, border: "4px solid var(--theme-accent, #63E6BE)", borderRadius: "50%", opacity: click * 0.8, transform: "translate(-50%, -50%)" }} />
        <div style={{ position: "absolute", right: 36, bottom: 28, borderRadius: 16, background: PANEL, border: "1px solid var(--theme-line, #31516A)", padding: "12px 20px", opacity: packet }}>
          <ArabicText size={24} color={ACCENT}>تم إرسال طلب فتح الصفحة</ArabicText>
        </div>
        <div style={{ position: "absolute", left: 120, top: 720, width: 24, height: 24, borderRadius: 8, background: ACCENT, opacity: packet * pulse, boxShadow: "0 0 0 10px rgba(99,230,190,0.14)" }} />
      </div>
    </SceneFrame>
  );
};

const RouterScene: React.FC = () => {
  const frame = useCurrentFrame();
  const spin = interpolate(frame, [0, 150], [0, 360]);
  const signal = interpolate(frame % 48, [0, 24, 48], [0.35, 1, 0.35]);
  const uplink = interpolate(frame % 120, [0, 55, 120], [0, 1, 0], { extrapolateRight: "clamp" });
  const downlink = interpolate((frame + 42) % 120, [0, 55, 120], [0, 1, 0], { extrapolateRight: "clamp" });
  const packetX = interpolate(frame % 120, [0, 120], [145, 700]);
  return (
    <SceneFrame eyebrow="02 / الشبكة المنزلية" title="الراوتر يفتح الطريق إلى الشبكة" icon="router" iconLabel="الراوتر" visualAsset="router-signal">
      <div style={{ width: 850, height: 850, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: "absolute", width: 410 + i * 150, height: 410 + i * 150, border: `2px solid rgba(99,230,190,${0.28 - i * 0.06})`, borderRadius: "50%", rotate: `${spin * (i % 2 ? -1 : 1)}deg` }} />
        ))}
        <svg viewBox="0 0 850 850" width="850" height="850" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <path d="M130 145 C280 145 270 350 425 425 S620 690 730 720" fill="none" stroke={BLUE} strokeWidth="5" strokeDasharray="13 13" opacity="0.55" />
          <circle cx={packetX} cy={interpolate(frame % 120, [0, 120], [145, 720])} r="13" fill={ACCENT} opacity={uplink} />
          <circle cx={interpolate((frame + 42) % 120, [0, 120], [145, 700])} cy={interpolate((frame + 42) % 120, [0, 120], [145, 720])} r="9" fill={BLUE} opacity={downlink} />
        </svg>
        <div style={{ width: 420, height: 245, borderRadius: 38, background: PANEL_ALT, border: "2px solid var(--theme-line, #31516A)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative" }}>
          <div style={{ display: "flex", gap: 24, marginBottom: 26 }}>
            {[0, 1, 2, 3].map((i) => <div key={i} style={{ width: 18, height: 18, borderRadius: "50%", background: ACCENT, opacity: signal }} />)}
          </div>
          <ArabicText size={55} weight={800}>الراوتر</ArabicText>
          <ArabicText size={24} color={MUTED}>بوابة منزلك إلى الإنترنت</ArabicText>
          <div style={{ position: "absolute", bottom: -22, width: 280, height: 18, borderRadius: 18, background: "var(--theme-line, #31516A)" }} />
        </div>
        <div style={{ position: "absolute", top: 28, left: 35, padding: 18, borderRadius: 20, background: PANEL, border: "1px solid var(--theme-line, #31516A)" }}>
          <ArabicText size={26} color={BLUE}>هاتفك</ArabicText>
        </div>
        <div style={{ position: "absolute", bottom: 25, right: 25, padding: 18, borderRadius: 20, background: PANEL, border: "1px solid var(--theme-line, #31516A)" }}>
          <ArabicText size={26} color={ACCENT}>مزود الخدمة</ArabicText>
        </div>
        <div style={{ position: "absolute", top: 110, right: 115, fontSize: 58, color: ACCENT, opacity: signal }}>⌁</div>
        <div style={{ position: "absolute", left: 55, bottom: 105, padding: "12px 18px", borderRadius: 14, background: PANEL, border: "1px solid var(--theme-line, #31516A)", opacity: uplink }}>
          <ArabicText size={22} color={BLUE}>طلب صاعد ↑</ArabicText>
        </div>
        <div style={{ position: "absolute", right: 55, top: 260, padding: "12px 18px", borderRadius: 14, background: PANEL, border: "1px solid var(--theme-line, #31516A)", opacity: downlink }}>
          <ArabicText size={22} color={ACCENT}>استجابة عائدة ↓</ArabicText>
        </div>
      </div>
    </SceneFrame>
  );
};

const DnsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const reveal = interpolate(frame, [30, 75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scan = interpolate(frame % 100, [0, 100], [0, 1]);
  const queryPulse = interpolate(frame % 90, [0, 45, 90], [0.25, 1, 0.25]);
  const resolved = interpolate(frame, [95, 125], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <SceneFrame eyebrow="03 / دليل العناوين" title="DNS يحوّل الاسم إلى عنوان" icon="dns" iconLabel="نظام DNS" visualAsset="dns-resolver">
      <div style={{ width: 850, display: "flex", flexDirection: "column", alignItems: "center", gap: 38 }}>
        <div style={{ width: 690, padding: 34, borderRadius: 28, background: PANEL, border: "1px solid var(--theme-line, #31516A)" }}>
          <ArabicText size={27} color={MUTED}>اسم يسهل علينا تذكّره</ArabicText>
          <div style={{ fontSize: 52, color: INK, textAlign: "center", fontFamily: "Arial, sans-serif", marginTop: 12 }}>example.com</div>
        </div>
        <div style={{ height: 110, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
          <div style={{ width: 4, height: 100, background: LINE }} />
          <div style={{ position: "absolute", width: 24, height: 24, borderRadius: "50%", background: ACCENT, top: 18 + scan * 56, boxShadow: `0 0 0 ${10 + queryPulse * 14}px rgba(99,230,190,0.12)` }} />
          <ArabicText size={28} color={ACCENT} style={{ position: "absolute", right: 110, width: 240 }}>بحث عن العنوان</ArabicText>
        </div>
        <div style={{ width: 690, padding: 34, borderRadius: 28, background: PANEL_ALT, border: `2px solid rgba(99,230,190,${0.4 + reveal * 0.6})`, opacity: 0.35 + reveal * 0.65, transform: `translateY(${(1 - reveal) * 24}px)` }}>
          <ArabicText size={27} color={MUTED}>عنوان توضيحي للخادم</ArabicText>
          <div style={{ fontSize: 48, color: ACCENT, textAlign: "center", fontFamily: "Arial, sans-serif", marginTop: 12 }}>203.0.113.24</div>
          <div style={{ marginTop: 18, height: 8, borderRadius: 8, background: "var(--theme-line, #31516A)", overflow: "hidden" }}>
            <div style={{ width: `${resolved * 100}%`, height: "100%", background: ACCENT, borderRadius: 8 }} />
          </div>
          <div style={{ marginTop: 12, opacity: resolved }}>
            <ArabicText size={22} color={ACCENT}>✓ تم العثور على عنوان الخادم</ArabicText>
          </div>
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

  return (
    <SceneFrame eyebrow="04 / عبور البيانات" title="البيانات تقفز بين موجّهات كثيرة" icon="network" iconLabel="موجّهات الشبكة" visualAsset="packet-routing">
      <div style={{ width: 900, height: 850, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <svg viewBox="0 0 850 780" width="850" height="780">
          {links.map(([a, b], i) => (
            <line key={i} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke={LINE} strokeWidth="5" />
          ))}
          {nodes.map(([nx, ny], i) => (
            <g key={i}>
              <circle cx={nx} cy={ny} r="31" fill={PANEL_ALT} stroke={i === 4 ? ACCENT : "var(--theme-line, #55748B)"} strokeWidth="4" />
              <circle cx={nx} cy={ny} r="8" fill={i === 4 ? ACCENT : BLUE} />
            </g>
          ))}
          {[0, 0.12, 0.24].map((offset, i) => {
            const p = (progress + offset) % 1;
            const seg = Math.min(3, Math.floor(p * 4));
            const t = p * 4 - seg;
            const px = routePoints[seg][0] + (routePoints[seg + 1][0] - routePoints[seg][0]) * t;
            const py = routePoints[seg][1] + (routePoints[seg + 1][1] - routePoints[seg][1]) * t;
            return <g key={i}>
              <circle cx={px} cy={py} r={i === 0 ? 17 : 11} fill={i === 0 ? ACCENT : BLUE} stroke="var(--theme-ink, #F4F7FA)" strokeWidth="3" opacity={1 - i * 0.18} />
              {i === 0 && <circle cx={px} cy={py} r="32" fill="none" stroke={ACCENT} strokeOpacity="0.3" strokeWidth="4" />}
            </g>;
          })}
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
  const processing = interpolate(frame % 150, [0, 120, 150], [0.08, 1, 0.08]);
  const incoming = interpolate(frame % 150, [0, 55, 90], [0, 1, 0], { extrapolateRight: "clamp" });
  return (
    <SceneFrame eyebrow="05 / الوصول إلى الخادم" title="الخادم يستقبل الطلب ويجهّز الصفحة" icon="server" iconLabel="الخادم" visualAsset="server-rack">
      <div style={{ width: 850, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
        <div style={{ display: "flex", gap: 22 }}>
          {[0, 1, 2].map((rack) => (
            <div key={rack} style={{ width: 225, padding: 18, borderRadius: 24, background: PANEL_ALT, border: "2px solid var(--theme-line, #31516A)" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {[0, 1, 2, 3].map((unit) => (
                  <div key={unit} style={{ height: 88, borderRadius: 12, background: "var(--theme-background, #07121F)", border: "1px solid var(--theme-line, #31516A)", display: "flex", alignItems: "center", justifyContent: "space-around" }}>
                    <div style={{ width: 78, height: 8, borderRadius: 8, background: "var(--theme-line, #55748B)" }} />
                    <div style={{ width: 13, height: 13, borderRadius: "50%", background: rack === 1 ? ACCENT : BLUE, opacity: blink }} />
                    <div style={{ width: 13, height: 13, borderRadius: "50%", background: ACCENT, opacity: 0.25 + blink * 0.5 }} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div style={{ width: 650, borderRadius: 22, padding: 24, background: PANEL, border: "1px solid var(--theme-line, #31516A)", position: "relative" }}>
          <div style={{ position: "absolute", left: 20, top: -20, width: 18, height: 18, borderRadius: "50%", background: ACCENT, opacity: incoming, boxShadow: "0 0 22px rgba(99,230,190,0.7)" }} />
          <ArabicText size={29} color={MUTED}>الخادم يعالج الطلب</ArabicText>
          <div style={{ height: 9, background: "var(--theme-line, #31516A)", borderRadius: 9, overflow: "hidden", marginTop: 18 }}>
            <div style={{ height: "100%", width: `${processing * 100}%`, background: ACCENT, borderRadius: 9 }} />
          </div>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", marginTop: 18 }}>
            {["HTML", "CSS", "JS", "صور"].map((item, i) => {
              const shown = interpolate(frame, [25 + i * 18, 48 + i * 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              return <div key={item} style={{ padding: "12px 20px", borderRadius: 12, background: i === 0 ? ACCENT : PANEL_ALT, color: i === 0 ? BG : INK, fontSize: 24, fontWeight: 800, fontFamily: "Arial, sans-serif", opacity: shown, transform: `translateY(${(1 - shown) * 18}px)` }}>{item}</div>;
            })}
          </div>
        </div>
      </div>
    </SceneFrame>
  );
};

const ReturnScene: React.FC = () => {
  const frame = useCurrentFrame();
  const returnPacket = interpolate(frame % 110, [0, 110], [0, 1]);
  const browserGlow = interpolate(frame, [130, 175, 210], [0, 1, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const blocks = [
    { left: 0, top: 0, width: 1, height: 0.22, color: ACCENT },
    { left: 0, top: 0.27, width: 0.28, height: 0.62, color: BLUE },
    { left: 0.33, top: 0.27, width: 0.67, height: 0.18, color: "var(--theme-ink, #F4F7FA)" },
    { left: 0.33, top: 0.52, width: 0.67, height: 0.12, color: "var(--theme-line, #55748B)" },
    { left: 0.33, top: 0.71, width: 0.67, height: 0.18, color: "var(--theme-line, #31516A)" },
  ];
  return (
    <SceneFrame eyebrow="06 / العودة إلى جهازك" title="تعود الأجزاء وتُركّب الصفحة أمامك" icon="browser" iconLabel="المتصفح" visualAsset="browser-assembly">
      <div style={{ width: 760, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
        <div style={{ width: 700, height: 600, border: "8px solid var(--theme-line, #55748B)", borderRadius: 30, background: "var(--theme-background, #07121F)", padding: 20, overflow: "hidden", position: "relative" }}>
          <div style={{ height: 42, borderRadius: 10, background: PANEL, marginBottom: 18, display: "flex", alignItems: "center", padding: "0 14px", gap: 8 }}>
            {[0, 1, 2].map((i) => <div key={i} style={{ width: 9, height: 9, borderRadius: "50%", background: i === 2 ? ACCENT : "var(--theme-line, #55748B)" }} />)}
          </div>
          <div style={{ position: "absolute", left: 634 - returnPacket * 610, top: 80, width: 14, height: 14, borderRadius: "50%", background: ACCENT, boxShadow: "0 0 18px rgba(99,230,190,0.8)" }} />
          <div style={{ position: "relative", height: 500 }}>
            {blocks.map((b, i) => {
              const part = interpolate(frame, [35 + i * 24, 95 + i * 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              return <div key={i} style={{ position: "absolute", left: b.left * 100 + "%", top: b.top * 100 + "%", width: b.width * 100 + "%", height: b.height * 100 + "%", borderRadius: 12, background: b.color, opacity: part, scale: part, transformOrigin: "center", boxShadow: `0 0 ${browserGlow * 18}px rgba(99,230,190,0.22)` }} />;
            })}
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
    <SceneFrame eyebrow="الخلاصة" title="رحلة كاملة… في أجزاء من الثانية" icon="browser" iconLabel="الصفحة النهائية" visualAsset="process-recap">
      <div style={{ width: 820, display: "flex", flexDirection: "column", gap: 17 }}>
        {steps.map(([number, label, tag], i) => {
          const reveal = spring({ frame: frame - i * 10, fps: 30, config: { damping: 16, stiffness: 110 } });
          return (
            <div key={number} style={{ opacity: reveal, translate: `0px ${(1 - reveal) * 25}px`, display: "flex", alignItems: "center", gap: 20, padding: "20px 24px", borderRadius: 20, background: PANEL, border: "1px solid var(--theme-line, #31516A)" }}>
              <div style={{ width: 62, height: 62, borderRadius: 18, background: ACCENT, display: "flex", alignItems: "center", justifyContent: "center", color: BG, fontSize: 32, fontWeight: 900, boxShadow: `0 0 ${reveal * 24}px rgba(99,230,190,0.35)` }}>{number}</div>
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

export const InternetExplainer: React.FC<{ themeId?: ThemeId; directionId?: string; layout?: string; motion?: string; graphic?: string; visualAssets?: string[]; selection?: string }> = ({ themeId = "midnight-circuit", directionId = "technical-diagram", layout = "diagram", motion = "trace-and-build", graphic = "nodes-and-paths", visualAssets = [], selection = "semantic" }) => {
  const { fps } = useVideoConfig();
  const theme = getTheme(themeId);
  const themeStyle = {
    "--theme-background": theme.background,
    "--theme-panel": theme.panel,
    "--theme-panel-alt": theme.panelAlt,
    "--theme-ink": theme.ink,
    "--theme-muted": theme.muted,
    "--theme-accent": theme.accent,
    "--theme-blue": theme.blue,
    "--theme-line": theme.line,
    "--theme-grid": theme.grid,
  } as React.CSSProperties;
  const [cues, setCues] = useState<CaptionCue[]>([]);
  const [handle] = useState(() => delayRender("load narration-synced scene timeline"));
  useEffect(() => {
    fetch(staticFile("captions/internet-explainer.json"))
      .then((response) => response.json())
      .then((data: CaptionCue[]) => { setCues(data); continueRender(handle); })
      .catch(() => { setCues([]); continueRender(handle); });
  }, [handle]);

  const anchors = [
    { id: "device", terms: ["عندما تكتب عنوان"], fallbackFrame: 0 },
    { id: "router", terms: ["الراوتر"], fallbackFrame: 180 },
    { id: "dns", terms: ["نظام dns", "dns"], fallbackFrame: 450 },
    { id: "network", terms: ["حزم صغيرة", "حزمًا صغيرة", "حزم"], fallbackFrame: 720 },
    { id: "server", terms: ["يستضيف الموقع", "تصل إلى الخادم", "الخادم"], fallbackFrame: 1110 },
    { id: "return", terms: ["تعود إلى جهازك", "يرسل النتيجة"], fallbackFrame: 1440 },
    { id: "summary", terms: ["يعيد المتصفح ترتيب الأجزاء", "يجمعها", "يرسم الصفحة", "كل ذلك يحدث", "هكذا يعمل الإنترنت"], fallbackFrame: 1860 },
  ];
  const resolvedTimeline = buildSceneTimeline({
    cues,
    anchors,
    fps,
    durationSeconds: 72,
    minSceneSeconds: 1,
  });
  const timeline = resolvedTimeline.starts;
  const sceneDuration = (index: number) => resolvedTimeline.durations[index];

  return (
    <AbsoluteFill data-art-direction={directionId} data-layout={layout} data-motion-profile={motion} data-graphic-language={graphic} data-direction-source={selection} data-visual-assets={visualAssets.join(",")} style={{ backgroundColor: BG, ...themeStyle }}>
      <Sequence from={timeline[0]} durationInFrames={sceneDuration(0)} name="01 - narration synced">
        <DeviceScene />
      </Sequence>
      <Sequence from={timeline[1]} durationInFrames={sceneDuration(1)} name="02 - narration synced">
        <RouterScene />
      </Sequence>
      <Sequence from={timeline[2]} durationInFrames={sceneDuration(2)} name="03 - narration synced">
        <DnsScene />
      </Sequence>
      <Sequence from={timeline[3]} durationInFrames={sceneDuration(3)} name="04 - narration synced">
        <RouteScene />
      </Sequence>
      <Sequence from={timeline[4]} durationInFrames={sceneDuration(4)} name="05 - narration synced">
        <ServerScene />
      </Sequence>
      <Sequence from={timeline[5]} durationInFrames={sceneDuration(5)} name="06 - narration synced">
        <ReturnScene />
      </Sequence>
      <Sequence from={timeline[6]} durationInFrames={sceneDuration(6)} name="07 - narration synced">
        <SummaryScene />
      </Sequence>
      {timeline.slice(1).map((start, index) => (
        <Sequence
          key={`transition-${index}`}
          from={Math.max(0, start - 8)}
          durationInFrames={16}
          name={`transition ${index + 1}`}
        >
          <SceneTransition />
        </Sequence>
      ))}
      <Captions />
    </AbsoluteFill>
  );
};
