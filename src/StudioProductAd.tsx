import React from "react";
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Captions } from "./Captions";

const BG = "#07111F";
const PANEL = "#10243A";
const WHITE = "#F5F8FC";
const MUTED = "#A9BDCF";
const CYAN = "#62E5E0";
const GOLD = "#FFC978";
const FONT = '"Noto Sans Arabic", "Cairo", Tahoma, Arial, sans-serif';
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const IntroVisual: React.FC = () => {
  const f=useCurrentFrame(), {fps}=useVideoConfig();
  const p=spring({frame:f,fps,config:{damping:14,stiffness:90}});
  return <svg viewBox="0 0 900 700" width="900" height="700">
    <circle cx="450" cy="330" r={190+Math.sin(f/9)*12} fill="none" stroke={CYAN} strokeWidth="3" opacity=".25"/>
    <circle cx="450" cy="330" r="135" fill={CYAN} opacity=".08"/>
    <path d="M450 150 C350 150 300 220 300 300 C300 380 370 410 385 475 H515 C530 410 600 380 600 300 C600 220 550 150 450 150Z" fill={PANEL} stroke={GOLD} strokeWidth="9" transform={`translate(0 ${(1-p)*70})`}/>
    <path d="M385 505 H515 M400 540 H500 M420 575 H480" stroke={GOLD} strokeWidth="13" strokeLinecap="round"/>
    {[0,1,2,3,4,5].map(i=><g key={i} transform={`rotate(${i*60+f*1.1} 450 330)`}><path d="M450 65 V105" stroke={CYAN} strokeWidth="9" strokeLinecap="round"/></g>)}
    <path d="M410 300 Q450 250 490 300 Q450 350 410 300Z" fill={CYAN} opacity=".9"/><circle cx="450" cy="300" r="17" fill={BG}/>
  </svg>;
};

const PipelineVisual: React.FC<{kind:"script"|"design"|"motion"}> = ({kind}) => {
 const f=useCurrentFrame(),{fps}=useVideoConfig();
 const p=spring({frame:f,fps,config:{damping:16,stiffness:100}});
 const y=interpolate(p,[0,1],[90,0]);
 if(kind==="script") return <div style={{width:680,display:"grid",gap:22,transform:`translateY(${y}px)`}}>
  {["الفكرة الرئيسية","السيناريو العربي","تقسيم المشاهد"].map((s,i)=><div key={s} style={{padding:"25px 32px",borderRadius:24,background:PANEL,border:`1px solid ${i===1?GOLD:CYAN}88`,display:"flex",alignItems:"center",gap:24,opacity:interpolate(f,[i*10,i*10+14],[0,1],clamp)}}><div style={{width:48,height:48,borderRadius:15,background:i===1?GOLD:CYAN,display:"grid",placeItems:"center",color:BG,fontSize:27,fontWeight:900}}>{i+1}</div><div dir="rtl" style={{fontSize:36,fontWeight:800,color:WHITE,fontFamily:FONT}}>{s}</div></div>)}
 </div>;
 if(kind==="design") return <div style={{width:700,height:560,position:"relative",display:"grid",placeItems:"center"}}>
  <div style={{width:390,height:500,borderRadius:34,background:"linear-gradient(145deg,#132D46,#081522)",border:`3px solid ${CYAN}`,boxShadow:"0 25px 80px #0008",padding:26,transform:`rotate(${Math.sin(f/20)*3}deg) scale(${.94+p*.06})`}}>
   <div style={{height:12,width:110,background:GOLD,borderRadius:20,marginBottom:34}}/><div style={{fontFamily:FONT,color:WHITE,fontWeight:900,fontSize:48,textAlign:"center",lineHeight:1.4}}>هوية بصرية لكل فكرة</div>
   <div style={{height:170,marginTop:25,borderRadius:24,background:"radial-gradient(circle at 50% 40%,#62E5E055,transparent 60%),#10243A",display:"grid",placeItems:"center"}}><div style={{width:110,height:110,border:"5px solid "+GOLD,borderRadius:"50%",boxShadow:"0 0 40px #FFC97855"}}/></div>
   <div style={{display:"flex",gap:12,marginTop:25}}>{[CYAN,GOLD,"#A78BFA","#F58B8B"].map(c=><div key={c} style={{height:30,flex:1,borderRadius:12,background:c}}/>)}</div>
   <div style={{height:10,background:"#416078",borderRadius:10,marginTop:26}}/><div style={{height:10,width:"70%",background:"#416078",borderRadius:10,marginTop:12}}/>
  </div>
  <div style={{position:"absolute",right:0,top:80,padding:"17px 24px",borderRadius:18,background:PANEL,border:"1px solid "+GOLD,color:GOLD,fontFamily:FONT,fontSize:26,fontWeight:800}}>ألوان • خطوط • أسلوب</div>
 </div>;
 return <div style={{width:760,display:"grid",gap:24,transform:`translateY(${y}px)`}}>
  {["الصورة","التعليق الصوتي","المؤثرات"].map((s,i)=><div key={s} style={{display:"flex",alignItems:"center",gap:20}}><div style={{width:150,color:WHITE,fontFamily:FONT,fontSize:28,fontWeight:800,textAlign:"right"}}>{s}</div><div style={{height:54,flex:1,background:PANEL,borderRadius:16,overflow:"hidden",border:"1px solid #31516A"}}><div style={{height:"100%",width:`${Math.min(100,Math.max(0,(f-i*12)*2.2))}%`,background:i===1?GOLD:CYAN,opacity:.82,borderRadius:16}}/></div></div>)}
  <div style={{display:"flex",justifyContent:"center",gap:12,marginTop:20}}>{Array.from({length:12},(_,i)=><div key={i} style={{width:16,height:16,borderRadius:"50%",background:i<f/5%12?GOLD: "#31516A"}}/>)}</div>
 </div>;
};

const FinalVisual: React.FC = () => {
 const f=useCurrentFrame(),{fps}=useVideoConfig(),p=spring({frame:f,fps,config:{damping:15,stiffness:85}});
 return <div style={{position:"relative",width:650,height:700,display:"grid",placeItems:"center"}}>
  <div style={{width:360,height:610,borderRadius:36,background:"#091522",border:"4px solid "+CYAN,padding:18,boxShadow:"0 0 90px #62E5E033",transform:`scale(${.88+p*.12}) rotate(-2deg)`}}>
   <div style={{height:190,borderRadius:22,background:"linear-gradient(135deg,#174B5A,#7B5B36)",display:"grid",placeItems:"center"}}><div style={{width:100,height:100,borderRadius:"50%",border:"5px solid "+GOLD,boxShadow:"0 0 35px "+GOLD}}/></div>
   <div style={{fontFamily:FONT,color:WHITE,fontWeight:900,fontSize:37,textAlign:"center",marginTop:25,lineHeight:1.4}}>فكرتك تستحق أن تُرى</div>
   <div style={{height:12,background:"#38556A",borderRadius:12,marginTop:22}}/><div style={{height:12,width:"70%",background:"#38556A",borderRadius:12,marginTop:12}}/>
   <div style={{height:70,background:CYAN,borderRadius:18,marginTop:40,display:"grid",placeItems:"center",fontFamily:FONT,fontWeight:900,fontSize:28,color:BG}}>جاهز للنشر</div>
  </div>
  {[0,1,2,3,4,5].map(i=><div key={i} style={{position:"absolute",left:325+Math.cos(i*Math.PI/3+f/20)*270,top:340+Math.sin(i*Math.PI/3+f/20)*290,width:16,height:16,borderRadius:"50%",background:i%2?GOLD:CYAN,boxShadow:"0 0 22px "+(i%2?GOLD:CYAN)}}/>)}
 </div>;
};

const AdScene: React.FC<{index:number;eyebrow:string;title:string;subtitle:string;children:React.ReactNode;accent?:string}> = ({index,eyebrow,title,subtitle,children,accent=CYAN}) => {
 const f=useCurrentFrame(),{fps}=useVideoConfig(),p=spring({frame:f,fps,config:{damping:17,stiffness:90}});
 const opacity=interpolate(f,[0,10,165,180],[0,1,1,0],clamp);
 return <AbsoluteFill style={{opacity,alignItems:"center",justifyContent:"flex-start",padding:"125px 54px 150px",gap:16}}>
  <div style={{fontFamily:FONT,color:accent,fontSize:25,fontWeight:800,letterSpacing:2}}>{eyebrow}</div>
  <div dir="rtl" style={{fontFamily:FONT,color:WHITE,fontSize:68,fontWeight:900,textAlign:"center",lineHeight:1.35,transform:`translateY(${(1-p)*35}px)`}}>{title}</div>
  <div dir="rtl" style={{fontFamily:FONT,color:MUTED,fontSize:32,fontWeight:600,textAlign:"center",lineHeight:1.5}}>{subtitle}</div>
  <div style={{marginTop:28,flex:1,display:"flex",alignItems:"center",justifyContent:"center"}}>{children}</div>
  <div style={{position:"absolute",bottom:38,left:58,right:58,height:4,background:"#29445B",borderRadius:8}}><div style={{height:4,width:`${(index+f/180)/5*100}%`,background:accent,borderRadius:8}}/></div>
 </AbsoluteFill>;
};

export const StudioProductAd: React.FC = () => {
 const frame=useCurrentFrame();
 return <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 40%,#17334A 0%,#091827 48%,#030812 100%)",overflow:"hidden",fontFamily:FONT}}>
  <AbsoluteFill style={{opacity:.22,backgroundImage:"linear-gradient(#62E5E015 1px,transparent 1px),linear-gradient(90deg,#62E5E015 1px,transparent 1px)",backgroundSize:"64px 64px"}}/>
  <div style={{position:"absolute",width:900,height:900,border:"1px solid #62E5E033",borderRadius:"50%",left:"50%",top:"48%",transform:`translate(-50%,-50%) rotate(${frame*.12}deg)`}}/>
  <Sequence from={0} durationInFrames={180}><AdScene index={0} eyebrow="FADL STUDIO" title="من فكرة… إلى فيديو" subtitle="أنت تحدد الفكرة، ونحن نحولها إلى قصة مرئية"><IntroVisual/></AdScene></Sequence>
  <Sequence from={180} durationInFrames={180}><AdScene index={1} eyebrow="01 / فهم الفكرة" title="يبدأ بفهم فكرتك" subtitle="ثم يكتب السيناريو ويقسمه إلى مشاهد"><PipelineVisual kind="script"/></AdScene></Sequence>
  <Sequence from={360} durationInFrames={180}><AdScene index={2} eyebrow="02 / الإخراج البصري" title="أسلوب بصري يناسب موضوعك" subtitle="ألوان ورسوم وتكوينات متغيرة… لا قالب واحد للجميع" accent={GOLD}><PipelineVisual kind="design"/></AdScene></Sequence>
  <Sequence from={540} durationInFrames={180}><AdScene index={3} eyebrow="03 / التنفيذ والمزامنة" title="كل تفصيل في توقيته" subtitle="حركة ورسوم وتعليق صوتي ومؤثرات متزامنة"><PipelineVisual kind="motion"/></AdScene></Sequence>
  <Sequence from={720} durationInFrames={180}><AdScene index={4} eyebrow="FADL STUDIO / النتيجة" title="فيديو جاهز ليحكي فكرتك" subtitle="من الفكرة إلى فيديو… ابدأ بفكرتك الآن" accent={GOLD}><FinalVisual/></AdScene></Sequence>
  <div style={{position:"absolute",top:44,left:54,right:54,display:"flex",justifyContent:"space-between",alignItems:"center",color:"#A9BDCF",fontSize:20,fontWeight:800}}><span>FADL STUDIO</span><span>IDEA → VIDEO</span></div>
  <Captions/>
 </AbsoluteFill>;
};
