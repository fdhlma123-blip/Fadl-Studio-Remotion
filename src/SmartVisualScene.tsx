import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Captions } from "./Captions";
import { getTheme } from "./themes/presets.cjs";
import type { ThemeId } from "./themes/presets.cjs";
import { matchCaptionToVisual } from "./visual/visual-cue-matcher.cjs";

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

type CaptionCue = { text:string; startMs:number; endMs:number };
const SemanticAssetGraphic: React.FC<{assetId:string;frame:number;accent:string;line:string}> = ({assetId,frame,accent,line}) => {
 const pulse=1+Math.sin(frame/9)*.045;
 const common={stroke:accent,strokeWidth:12,fill:"none" as const,strokeLinecap:"round" as const,strokeLinejoin:"round" as const};
 if(assetId==="server-rack") return <svg viewBox="0 0 1080 1000" width="100%" height="100%"><g transform={`translate(300 130) scale(${pulse})`}>{[0,1,2].map(i=><g key={i}><rect x={i*170} y="0" width="140" height="650" rx="24" fill="#102235" stroke={accent} strokeWidth="8"/>{[0,1,2,3].map(j=><g key={j}><rect x={i*170+20} y={35+j*145} width="100" height="105" rx="12" fill="#18364c" stroke={line} strokeWidth="4"/><circle cx={i*170+43} cy={63+j*145} r="8" fill={accent}/><path d={`M${i*170+65} ${63+j*145} h35`} stroke={accent} strokeWidth="6"/></g>)}</g>)}</g></svg>;
 if(assetId==="router-signal") return <svg viewBox="0 0 1080 1000" width="100%" height="100%"><g transform="translate(540 560)"><path d="M-260 0 Q0 -310 260 0 M-180 0 Q0 -210 180 0 M-95 0 Q0 -110 95 0" {...common} opacity=".7"/><rect x="-250" y="0" width="500" height="170" rx="45" fill="#102235" stroke={accent} strokeWidth="10"/><circle cx="-145" cy="85" r="18" fill={accent}/><circle cx="-80" cy="85" r="18" fill={accent} opacity=".7"/><path d="M-100 0 L-145 -260 M100 0 L145 -260" {...common}/><circle cx="0" cy="85" r="13" fill={accent}/></g></svg>;
 if(assetId==="satellite-orbit") return <svg viewBox="0 0 1080 1000" width="100%" height="100%"><g transform="translate(540 490)"><ellipse rx="390" ry="210" transform="rotate(-25)" {...common} strokeDasharray="18 20"/><g transform={`rotate(${frame*1.3})`}><rect x="-70" y="-70" width="140" height="140" rx="24" fill="#102235" stroke={accent} strokeWidth="10"/><rect x="-300" y="-48" width="190" height="96" rx="12" fill="#18364c" stroke={accent} strokeWidth="8"/><rect x="110" y="-48" width="190" height="96" rx="12" fill="#18364c" stroke={accent} strokeWidth="8"/><path d="M-70 0 H-110 M70 0 H110" {...common}/></g><circle cx="0" cy="0" r="20" fill={accent}/></g></svg>;
 if(assetId==="brain-sleep"||assetId==="ai-neural-network") return <svg viewBox="0 0 1080 1000" width="100%" height="100%"><g transform="translate(540 490) scale(${pulse})"><path d="M0 -240 C-190 -340 -300 -150 -220 -30 C-310 100 -160 250 0 190 C160 250 310 100 220 -30 C300 -150 190 -340 0 -240Z" fill="#102235" stroke={accent} strokeWidth="12"/>{Array.from({length:12},(_,i)=>{const x=Math.cos(i*Math.PI/6)*150,y=Math.sin(i*Math.PI/6)*150;return <g key={i}><path d={`M0 0 L${x} ${y}`} stroke={line} strokeWidth="8"/><circle cx={x} cy={y} r="18" fill={accent}/></g>})}<path d="M0 -235 V195" {...common}/></g></svg>;
 if(assetId==="android-interface"||assetId==="device-browser") return <svg viewBox="0 0 1080 1000" width="100%" height="100%"><g transform={`translate(370 100) scale(${pulse})`}><rect width="340" height="760" rx="55" fill="#102235" stroke={accent} strokeWidth="12"/><rect x="24" y="70" width="292" height="620" rx="28" fill="#18364c"/>{[0,1,2,3].map(i=><rect key={i} x="58" y={140+i*125} width="224" height="78" rx="14" fill={accent} opacity={.2+i*.12}/>)}<circle cx="170" cy="725" r="10" fill={accent}/></g></svg>;
 if(assetId==="database-storage") return <svg viewBox="0 0 1080 1000" width="100%" height="100%"><g transform={`translate(540 230) scale(${pulse})`}>{[0,1,2,3].map(i=><g key={i}><path d={`M-220 ${i*145} v100 c0 80 440 80 440 0 v-100`} fill="#102235" stroke={accent} strokeWidth="10"/><ellipse cy={i*145} rx="220" ry="58" fill="#18364c" stroke={accent} strokeWidth="10"/></g>)}</g></svg>;
 if(assetId==="battery-energy") return <svg viewBox="0 0 1080 1000" width="100%" height="100%"><g transform={`translate(540 490) scale(${pulse})`}><rect x="-300" y="-170" width="600" height="340" rx="50" fill="#102235" stroke={accent} strokeWidth="12"/><rect x="300" y="-70" width="48" height="140" rx="12" fill={accent}/><rect x="-250" y="-120" width="390" height="240" rx="24" fill={accent} opacity=".65"/><path d="M20 -100 L-65 20 H20 L-35 120 L120 -25 H40 L95 -100Z" fill="#102235"/></g></svg>;
 if(assetId==="atom-science") return <svg viewBox="0 0 1080 1000" width="100%" height="100%"><g transform="translate(540 490)"><ellipse rx="330" ry="140" {...common} transform="rotate(30)"/><ellipse rx="330" ry="140" {...common} transform="rotate(90)"/><ellipse rx="330" ry="140" {...common} transform="rotate(150)"/><circle r="48" fill={accent}/>{[0,1,2].map(i=><circle key={i} cx={Math.cos(frame/18+i*2.1)*330} cy={Math.sin(frame/18+i*2.1)*140} r="24" fill={accent}/>)}</g></svg>;
 return <svg viewBox="0 0 1080 1000" width="100%" height="100%"><g transform={`translate(540 490) scale(${pulse})`}>{Array.from({length:8},(_,i)=>{const x=Math.cos(i*Math.PI/4)*300,y=Math.sin(i*Math.PI/4)*230;return <g key={i}><path d={`M0 0 L${x} ${y}`} stroke={line} strokeWidth="9"/><circle cx={x} cy={y} r="35" fill="#102235" stroke={accent} strokeWidth="8"/></g>})}<circle r="70" fill={accent}/></g></svg>;
};

export const SmartVisualScene: React.FC<Props> = ({title,subtitle,themeId,directionId,layout,motion,graphic,visualAssets,accent}) => {
 const frame=useCurrentFrame(),{fps,durationInFrames,id}=useVideoConfig(),theme=getTheme(themeId);\n const [captions,setCaptions]=useState<CaptionCue[]>([]);\n const [captionHandle]=useState(()=>delayRender(`visual-cues-${id}`));\n useEffect(()=>{fetch(staticFile(`captions/${id}.json`)).then(r=>r.json()).then(data=>{setCaptions(Array.isArray(data)?data:[]);continueRender(captionHandle);}).catch(()=>continueRender(captionHandle));},[captionHandle,id]);\n const currentMs=(frame/fps)*1000;\n const activeCaption=captions.find(c=>currentMs>=c.startMs&&currentMs<c.endMs);\n const visualCue=activeCaption?matchCaptionToVisual(activeCaption.text):null;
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
   {visualCue ? <SemanticAssetGraphic assetId={visualCue.id} frame={frame-Math.round((activeCaption?.startMs||0)*fps/1000)} accent={a} line={theme.line}/> : <Graphic frame={frame} accent={a} line={theme.line}/>}
  </div>
  <AbsoluteFill style={{justifyContent:"flex-start",alignItems:"center",padding:"190px 70px 0",transform:`translateY(${y}px)`}}>
   <div style={{fontSize:25,fontWeight:700,color:a,letterSpacing:3,textTransform:"uppercase",marginBottom:35}}>{directionId.replace(/-/g," ").toUpperCase()}</div>
   <div style={{fontSize:88,fontWeight:900,lineHeight:1.25,textAlign:"center",textShadow:`0 10px 55px ${a}35`,maxWidth:940}}>{title}</div>
   <div style={{marginTop:30,fontSize:42,lineHeight:1.5,color:theme.muted,textAlign:"center",maxWidth:900}}>{subtitle}</div>
  </AbsoluteFill>
  <div style={{position:"absolute",bottom:145,left:65,right:65,display:"flex",justifyContent:"space-between",alignItems:"center",color:theme.muted,fontSize:22}}>
   <span>{visualCue ? visualCue.id : visualAssets.slice(0,2).join("  •  ")}</span><span>{String(Math.max(1,Math.ceil((durationInFrames-frame)/fps))).padStart(2,"0")}s</span>
  </div>
  <div style={{position:"absolute",bottom:100,left:70,right:70,height:4,background:theme.line}}><div style={{height:4,width:`${(frame/durationInFrames)*100}%`,background:a}}/></div>
  <Captions/>
 </AbsoluteFill>;
};
