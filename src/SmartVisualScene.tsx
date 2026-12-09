import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Captions } from "./Captions";
import { getTheme } from "./themes/presets.cjs";
import type { ThemeId } from "./themes/presets.cjs";

type Props = {
  title: string; subtitle: string; themeId: ThemeId; directionId: string;
  layout: string; motion: string; graphic: string; visualAssets: string[];
  accent?: string;
};
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const TechnicalGraphic: React.FC<{frame:number;accent:string;line:string}> = ({frame,accent,line}) => {
 const nodes=[{x:180,y:280},{x:540,y:150},{x:900,y:310},{x:300,y:720},{x:720,y:760},{x:520,y:500}];
 const edges=[[0,1],[1,2],[0,5],[1,5],[2,5],[3,5],[4,5],[3,4]];
 return <svg viewBox="0 0 1080 1000" width="100%" height="100%" style={{overflow:"visible"}}>
  {edges.map(([a,b],i)=><line key={i} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} stroke={line} strokeWidth="5" strokeDasharray="14 18" strokeDashoffset={-frame*3} opacity=".9"/>)}
  {edges.map(([a,b],i)=>{const p=(frame*0.012+i*0.19)%1;return <circle key={"p"+i} cx={nodes[a].x+(nodes[b].x-nodes[a].x)*p} cy={nodes[a].y+(nodes[b].y-nodes[a].y)*p} r="11" fill={accent}/>;})}
  {nodes.map((n,i)=><g key={i}><circle cx={n.x} cy={n.y} r={i===5?78:54} fill={accent} opacity=".12"/><circle cx={n.x} cy={n.y} r={i===5?48:31} fill="#102235" stroke={accent} strokeWidth="5"/><circle cx={n.x} cy={n.y} r="9" fill={accent}/></g>)}
 </svg>;
};
const ScienceGraphic: React.FC<{frame:number;accent:string;line:string}> = ({frame,accent,line}) => <svg viewBox="0 0 1080 1000" width="100%" height="100%">
 <g transform="translate(540 490)"><ellipse rx="350" ry="145" fill="none" stroke={line} strokeWidth="5" transform={`rotate(-28 ${Math.sin(frame/50)*5})`}/><ellipse rx="350" ry="145" fill="none" stroke={line} strokeWidth="5" transform="rotate(52)"/><ellipse rx="350" ry="145" fill="none" stroke={line} strokeWidth="5" transform="rotate(112)"/><circle r="76" fill={accent} opacity=".2"/><circle r="34" fill={accent}/>{[0,1,2].map(i=><circle key={i} cx={Math.cos(frame/25+i*2.1)*350} cy={Math.sin(frame/25+i*2.1)*145} r="22" fill={accent}/>)}</g>
 </svg>;
const StoryGraphic: React.FC<{frame:number;accent:string;line:string}> = ({frame,accent,line}) => <svg viewBox="0 0 1080 1000" width="100%" height="100%">
 <path d={`M0 730 Q220 ${500+Math.sin(frame/35)*25} 420 690 T840 650 T1080 700 L1080 1000 L0 1000Z`} fill={accent} opacity=".13"/>
 <path d="M0 820 Q260 610 480 790 T1080 720" fill="none" stroke={accent} strokeWidth="7"/>
 <path d="M100 640 L300 360 L480 600 L660 260 L930 650" fill="none" stroke={line} strokeWidth="9" strokeLinejoin="round"/>
 <circle cx={660+Math.sin(frame/28)*15} cy="260" r="30" fill={accent}/>
 <circle cx="300" cy="360" r="18" fill={accent}/>
 </svg>;
const ProductGraphic: React.FC<{frame:number;accent:string;line:string}> = ({frame,accent,line}) => <svg viewBox="0 0 1080 1000" width="100%" height="100%">
 <g transform={`translate(360 ${130+Math.sin(frame/25)*8})`}><rect x="0" y="0" width="360" height="700" rx="54" fill="#0b1522" stroke={accent} strokeWidth="10"/><rect x="22" y="45" width="316" height="610" rx="28" fill="#14283a"/><rect x="58" y="105" width="244" height="40" rx="12" fill={accent} opacity=".8"/>{[0,1,2].map(i=><g key={i}><rect x="58" y={200+i*125} width="244" height="86" rx="16" fill="#203c50"/><rect x="80" y={222+i*125} width={120+i*22} height="12" rx="6" fill={line}/><rect x="80" y={248+i*125} width="190" height="10" rx="5" fill={line} opacity=".5"/></g>)}<circle cx="180" cy="675" r="7" fill={accent}/></g>
 <path d={`M730 520 l80 0 l0 60 l-80 0 z`} fill={accent} opacity=".18"/><path d="M760 480 l0 100 M710 530 l100 0" stroke={accent} strokeWidth="8"/>
 </svg>;
const BusinessGraphic: React.FC<{frame:number;accent:string;line:string}> = ({frame,accent,line}) => <svg viewBox="0 0 1080 1000" width="100%" height="100%">
 <path d="M130 820 H960 M170 820 V180" stroke={line} strokeWidth="7"/>
 {[0,1,2,3,4].map(i=>{const h=220+((i*83+Math.sin(frame/30+i)*30)%360);return <g key={i}><rect x={240+i*135} y={820-h} width="78" height={h} rx="15" fill={accent} opacity={.35+i*.12}/><path d={`M${240+i*135} ${820-h} h78`} stroke={accent} strokeWidth="8"/></g>;})}
 <path d="M220 600 L390 500 L530 540 L700 330 L880 250" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"/>
 <circle cx="880" cy="250" r="22" fill={accent}/>
 </svg>;

export const SmartVisualScene: React.FC<Props> = ({title,subtitle,themeId,directionId,layout,motion,graphic,visualAssets,accent}) => {
 const frame=useCurrentFrame(),{fps,durationInFrames}=useVideoConfig(),theme=getTheme(themeId);
 const enter=spring({frame,fps,config:{damping:18,stiffness:90}});
 const opacity=interpolate(frame,[0,12,durationInFrames-14,durationInFrames-1],[0,1,1,0],clamp);
 const y=interpolate(enter,[0,1],[90,0]);
 const scale=interpolate(enter,[0,1],[.88,1]);
 const a=accent||theme.accent;
 const Graphic=directionId==="technical-diagram"?TechnicalGraphic:directionId==="scientific-editorial"?ScienceGraphic:directionId==="cinematic-story"?StoryGraphic:directionId==="product-showcase"?ProductGraphic:BusinessGraphic;
 return <AbsoluteFill style={{background:theme.background,color:theme.ink,overflow:"hidden",opacity,fontFamily:"Noto Sans Arabic, Cairo, Arial, sans-serif"}}>
  <AbsoluteFill style={{backgroundImage:`linear-gradient(135deg,${theme.background},${theme.panel})`}}/>
  <div style={{position:"absolute",inset:0,opacity:.24,backgroundImage:`linear-gradient(${theme.grid} 1px,transparent 1px),linear-gradient(90deg,${theme.grid} 1px,transparent 1px)`,backgroundSize:"64px 64px"}}/>
  <div style={{position:"absolute",width:900,height:900,borderRadius:"50%",border:`1px solid ${theme.line}`,left:"50%",top:"42%",transform:`translate(-50%,-50%) rotate(${frame*.12}deg)`,opacity:.32}}/>
  <div style={{position:"absolute",left:30,right:30,top:210,height:780,transform:`translateY(${Math.sin(frame/28)*9}px) scale(${scale})`,opacity:.95}}>
   <Graphic frame={frame} accent={a} line={theme.line}/>
  </div>
  <AbsoluteFill style={{justifyContent:"flex-start",alignItems:"center",padding:"190px 70px 0",transform:`translateY(${y}px)`}}>
   <div style={{fontSize:25,fontWeight:700,color:a,letterSpacing:3,textTransform:"uppercase",marginBottom:35}}>{directionId.replace(/-/g," ").toUpperCase()}</div>
   <div style={{fontSize:88,fontWeight:900,lineHeight:1.25,textAlign:"center",textShadow:`0 10px 55px ${a}35`,maxWidth:940}}>{title}</div>
   <div style={{marginTop:30,fontSize:42,lineHeight:1.5,color:theme.muted,textAlign:"center",maxWidth:900}}>{subtitle}</div>
  </AbsoluteFill>
  <div style={{position:"absolute",bottom:145,left:65,right:65,display:"flex",justifyContent:"space-between",alignItems:"center",color:theme.muted,fontSize:22}}>
   <span>{visualAssets.slice(0,3).join("  •  ")}</span><span>{String(Math.max(1,Math.ceil((durationInFrames-frame)/fps))).padStart(2,"0")}s</span>
  </div>
  <div style={{position:"absolute",bottom:100,left:70,right:70,height:4,background:theme.line}}><div style={{height:4,width:`${(frame/durationInFrames)*100}%`,background:a}}/></div>
  <Captions/>
 </AbsoluteFill>;
};
