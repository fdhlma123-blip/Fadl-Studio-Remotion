import React from "react";
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Captions } from "./Captions";

const C = { ink:"#160D12", wine:"#4A1725", vermilion:"#F15A38", amber:"#F6B94A", paper:"#F4E7D4", pale:"#FFF8EF", teal:"#6DB7A8" };
const FONT = '"Noto Sans Arabic", "Cairo", Tahoma, sans-serif';
const clamp = {extrapolateLeft:"clamp" as const, extrapolateRight:"clamp" as const};
const rtl: React.CSSProperties = {fontFamily:FONT,direction:"rtl",textAlign:"center",fontWeight:900};
const Word:React.FC<{children:React.ReactNode;size?:number;color?:string}> = ({children,size=62,color=C.pale}) => <div style={{...rtl,fontSize:size,color,lineHeight:1.35,textShadow:"0 5px 22px #0008"}}>{children}</div>;

const Spark:React.FC = () => {
 const f=useCurrentFrame(),{fps}=useVideoConfig(),p=spring({frame:f,fps,config:{damping:11,stiffness:110}});
 return <div style={{position:"relative",width:680,height:690,display:"grid",placeItems:"center"}}>
  <div style={{width:240,height:240,borderRadius:"50%",background:"radial-gradient(circle,#FFF4C7 0%,#F6B94A 12%,#F15A38 38%,#F15A3800 72%)",transform:`scale(${.3+p*1.25})`,filter:"blur(1px)"}}/>
  {Array.from({length:18},(_,i)=>{const a=i*Math.PI/9,dist=130+((i*37)%120);return <i key={i} style={{position:"absolute",left:340+Math.cos(a)*dist,top:345+Math.sin(a)*dist,width:8+(i%4)*3,height:8+(i%4)*3,borderRadius:"50%",background:i%3?C.amber:C.paper,transform:`translateY(${Math.sin(f/8+i)*18}px) scale(${.3+p})`,boxShadow:"0 0 22px #F6B94A"}}/>;})}
  <div style={{position:"absolute",width:430,height:430,border:"2px solid #F6B94A88",borderRadius:"50%",transform:`rotate(${f*.7}deg) scale(${.7+p*.3})`}}/>
 </div>;
};

const StoryMachine:React.FC = () => {
 const f=useCurrentFrame(),{fps}=useVideoConfig(),p=spring({frame:f,fps,config:{damping:16,stiffness:80}});
 const cards=["الفكرة","السيناريو","المشاهد"];
 return <div style={{position:"relative",width:850,height:650,display:"flex",alignItems:"center",justifyContent:"center",gap:18,transform:`perspective(1200px) rotateY(-${interpolate(f,[0,90],[24,0],clamp)}deg)`}}>
  {cards.map((v,i)=><div key={v} style={{width:220,height:360,background:i===1?C.amber:C.paper,color:C.ink,borderRadius:8,padding:22,boxShadow:"18px 28px 45px #0008",transform:`translateY(${(1-p)*170+Math.sin(f/13+i)*8}px) rotate(${(i-1)*7}deg)`,display:"flex",flexDirection:"column",justifyContent:"space-between"}}>
   <div style={{fontSize:22,fontWeight:900}}>FADL / 0{i+1}</div><div style={{...rtl,fontSize:35,color:C.ink}}>{v}</div>
   <div style={{height:130,border:"2px solid #160D1233",display:"grid",placeItems:"center"}}>{i===0?"✳":i===1?"◈":"▧"}</div>
  </div>)}
  <div style={{position:"absolute",bottom:12,color:C.amber,fontSize:20,fontWeight:900,letterSpacing:3}}>DIRECTOR'S TABLE</div>
 </div>;
};

const WorldBuild:React.FC = () => {
 const f=useCurrentFrame(),{fps}=useVideoConfig(),p=spring({frame:f,fps,config:{damping:14,stiffness:75}});
 return <div style={{width:900,height:690,position:"relative",perspective:1000}}>
  <div style={{position:"absolute",left:115,top:115,width:660,height:450,background:"linear-gradient(135deg,#F4E7D4,#D9BFA0)",borderRadius:18,boxShadow:"0 45px 70px #0009",transform:`rotateX(58deg) rotateZ(-12deg) scale(${.7+p*.3})`}}/>
  {[0,1,2,3].map(i=><div key={i} style={{position:"absolute",left:180+i*145,top:180+(i%2)*85,width:120,height:250-i*25,background:[C.vermilion,C.wine,C.teal,C.amber][i],borderRadius:12,boxShadow:"12px 22px 28px #0006",transform:`translateY(${(1-p)*280+Math.sin(f/12+i)*8}px) rotate(${(i-1.5)*4}deg)`}}/>)}
  <div style={{position:"absolute",left:320,top:95,width:240,height:240,border:"12px solid "+C.pale,borderRadius:"50%",background:"radial-gradient(circle at 35% 30%,#F6B94A,#F15A38 55%,#4A1725)",boxShadow:"0 0 80px #F15A3877",transform:`scale(${p}) rotate(${f*.35}deg)`}}/>
  <div style={{position:"absolute",right:65,bottom:15,color:C.pale,fontWeight:900,fontSize:22}}>A WORLD, BUILT FOR YOUR IDEA</div>
 </div>;
};

const MotionInk:React.FC = () => {
 const f=useCurrentFrame(),{fps}=useVideoConfig(),p=spring({frame:f,fps,config:{damping:13,stiffness:95}});
 return <div style={{width:850,height:620,position:"relative",display:"grid",placeItems:"center"}}>
  <div style={{width:570,height:360,border:"3px solid "+C.paper,borderRadius:18,background:"#210F18",overflow:"hidden",position:"relative",boxShadow:"0 30px 90px #0009"}}>
   <div style={{position:"absolute",left:0,right:0,bottom:0,height:interpolate(f,[0,100],[8,330],clamp),background:"linear-gradient(0deg,#F15A38,#F6B94A)",clipPath:"polygon(0 35%,18% 10%,38% 50%,60% 0,82% 32%,100% 5%,100% 100%,0 100%)"}}/>
   <div style={{position:"absolute",left:100+Math.sin(f/9)*90,top:90,width:120,height:120,borderRadius:"50%",background:C.amber,boxShadow:"0 0 50px "+C.amber,transform:`scale(${p})`}}/>
   <div style={{position:"absolute",left:0,right:0,top:22,textAlign:"center",fontSize:24,fontWeight:900,color:C.paper}}>FRAME {String(Math.floor(f)).padStart(3,"0")} / MOTION STUDY</div>
  </div>
  {["صورة","صوت","إيقاع"].map((s,i)=><div key={s} style={{position:"absolute",right:30+i*5,top:100+i*135,background:i===1?C.amber:C.paper,color:C.ink,padding:"15px 25px",fontSize:25,fontWeight:900,transform:`translateX(${(1-p)*240}px) rotate(-5deg)`,boxShadow:"8px 12px 25px #0008"}}>{s}</div>)}
 </div>;
};

const HeroFilm:React.FC = () => {
 const f=useCurrentFrame(),{fps}=useVideoConfig(),p=spring({frame:f,fps,config:{damping:12,stiffness:65}});
 return <div style={{width:850,height:680,position:"relative",display:"grid",placeItems:"center"}}>
  <div style={{width:510,height:600,background:C.paper,borderRadius:12,padding:18,boxShadow:"0 40px 100px #000b",transform:`rotate(-3deg) scale(${.78+p*.22})`}}>
   <div style={{height:380,background:"linear-gradient(150deg,#F6B94A 0%,#F15A38 35%,#4A1725 72%,#160D12 100%)",position:"relative",overflow:"hidden"}}>
    <div style={{position:"absolute",width:260,height:260,borderRadius:"50%",background:"#F8D48B",left:120,top:65,boxShadow:"0 0 90px #F8D48B"}}/>
    <div style={{position:"absolute",left:-20,right:-20,bottom:0,height:190,background:"#25101A",clipPath:"polygon(0 65%,20% 25%,43% 70%,68% 5%,100% 48%,100% 100%,0 100%)"}}/>
   </div>
   <div style={{...rtl,color:C.ink,fontSize:38,marginTop:22}}>فكرتك… تستحق هذا المشهد</div>
   <div style={{color:C.vermilion,fontSize:17,fontWeight:900,marginTop:12}}>AN IDEA BY YOU / A FILM BY FADL</div>
  </div>
  {Array.from({length:12},(_,i)=><div key={i} style={{position:"absolute",left:425+Math.cos(i*Math.PI/6+f/35)*330,top:340+Math.sin(i*Math.PI/6+f/35)*270,width:10,height:10,background:i%2?C.amber:C.vermilion,borderRadius:"50%",opacity:p}}/>)}
 </div>;
};

const Beat:React.FC<{eyebrow:string;title:string;subtitle:string;children:React.ReactNode;accent?:string}> = ({eyebrow,title,subtitle,children,accent=C.amber}) => {
 const f=useCurrentFrame(),{fps}=useVideoConfig(),p=spring({frame:f,fps,config:{damping:18,stiffness:85}});
 return <AbsoluteFill style={{alignItems:"center",padding:"125px 55px 130px",opacity:interpolate(f,[0,9,139,150],[0,1,1,0],clamp),background:"radial-gradient(ellipse at 50% 42%,#5B2531 0%,#29121C 48%,#160D12 100%)"}}>
  <div style={{fontFamily:FONT,color:accent,fontSize:23,fontWeight:900,letterSpacing:2}}>{eyebrow}</div>
  <div style={{...rtl,fontSize:65,color:C.paper,marginTop:15,transform:`translateY(${(1-p)*45}px)`}}>{title}</div>
  <div style={{...rtl,fontSize:29,color:"#D9BFA0",marginTop:10}}>{subtitle}</div>
  <div style={{flex:1,display:"grid",placeItems:"center",width:"100%"}}>{children}</div>
  <div style={{position:"absolute",bottom:40,left:70,right:70,height:5,background:"#6B3C43"}}><div style={{height:5,width:`${Math.min(100,(f/150)*100)}%`,background:accent}}/></div>
 </AbsoluteFill>;
};

export const IdeaToFilmAd:React.FC = () => {
 const f=useCurrentFrame();
 return <AbsoluteFill style={{background:C.ink,overflow:"hidden",fontFamily:FONT}}>
  <div style={{position:"absolute",inset:0,opacity:.08,backgroundImage:"radial-gradient(#F4E7D4 1px,transparent 1px)",backgroundSize:"28px 28px"}}/>
  <div style={{position:"absolute",top:38,left:58,right:58,display:"flex",justifyContent:"space-between",color:"#D9BFA0",fontSize:19,fontWeight:900}}><span>FADL STUDIO</span><span>IDEA / TO FILM</span></div>
  <Sequence from={0} durationInFrames={150}><Beat eyebrow="كل فيلم يبدأ بشيء صغير" title="ماذا لو…؟" subtitle="فكرة واحدة قد تصنع عالماً كاملاً"><Spark/></Beat></Sequence>
  <Sequence from={150} durationInFrames={150}><Beat eyebrow="01 — THE STORY" title="نكتشف جوهر الفكرة" subtitle="ونحوّلها إلى حكاية لها بداية وذروة ونهاية"><StoryMachine/></Beat></Sequence>
  <Sequence from={300} durationInFrames={150}><Beat eyebrow="02 — ART DIRECTION" title="نبني عالماً لا قالباً" subtitle="ألوان وخامات ومشاهد تولد من طبيعة فكرتك" accent={C.vermilion}><WorldBuild/></Beat></Sequence>
  <Sequence from={450} durationInFrames={150}><Beat eyebrow="03 — MOTION & SOUND" title="نعطي كل لحظة حياة" subtitle="حركة وصورة وصوت بإيقاع واحد"><MotionInk/></Beat></Sequence>
  <Sequence from={600} durationInFrames={150}><Beat eyebrow="THE FINAL FRAME" title="من الخيال إلى شاشة جمهورك" subtitle="مشهد نهائي يحمل بصمتك"><HeroFilm/></Beat></Sequence>
  <Sequence from={750} durationInFrames={150}><Beat eyebrow="FADL STUDIO" title="أرسل فكرتك… ولنبدأ" subtitle="من فكرة إلى فيلم يستحق المشاهدة" accent={C.vermilion}><HeroFilm/></Beat></Sequence>
  <Captions/>
 </AbsoluteFill>;
};
