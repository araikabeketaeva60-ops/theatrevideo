import React from "react";
import {AbsoluteFill,Easing,Img,interpolate,random,spring,staticFile,useCurrentFrame} from "remotion";
import tl from "./timeline.json";
export const W=tl.words; export const C={navy:"#101C30",gold:"#D6B57A",ivory:"#F8F5EF",white:"#FFFFFF",blue:"#528BFF",red:"#FF4D4D",green:"#3FCF8E"};
export const FONT="Montserrat, sans-serif";
// Sequence ішінде де жалпы кадр нөмірімен жұмыс істеу үшін
export const Off=React.createContext(0); export const useG=()=>useCurrentFrame()+React.useContext(Off);
export const cl={extrapolateLeft:"clamp",extrapolateRight:"clamp"} as const;
export const ip=(f:number,a:number[],b:number[],e:(n:number)=>number=Easing.bezier(.22,1,.36,1))=>interpolate(f,a,b,{...cl,easing:e});
export const lin=(f:number,a:number[],b:number[])=>interpolate(f,a,b,cl);
export const sp=(f:number,at:number,damping=12,stiffness=170,mass=.7)=>f<at?0:spring({frame:f-at,fps:30,config:{damping,stiffness,mass}});
export const abs=(s:React.CSSProperties):React.CSSProperties=>({position:"absolute",...s});
const pad=(n:number)=>String(n).padStart(3,"0");

export const HBlur:React.FC<{x?:number;y?:number;children:React.ReactNode;style?:React.CSSProperties}>=({x=0,y=0,children,style})=>{
  const id=`b${Math.round(x*10)}_${Math.round(y*10)}`; const on=x>.3||y>.3;
  return <AbsoluteFill style={{...style,filter:on?`url(#${id})`:undefined}}>
    {on&&<svg width="0" height="0" style={{position:"absolute"}}><filter id={id} x="-20%" width="140%" y="-20%" height="140%"><feGaussianBlur stdDeviation={`${x} ${y}`}/></filter></svg>}{children}</AbsoluteFill>;
};
/** Сөйлеп тұрған кадр; children фон мен адамның арасында тұрады (depth) */
export const Talk:React.FC<{f:number;scale?:number;x?:number;y?:number;rot?:number;children?:React.ReactNode}>=({f,scale=1,x=0,y=0,rot=0,children})=>
  <AbsoluteFill style={{transform:`translate(${x}px,${y}px) scale(${scale}) rotate(${rot}deg)`,transformOrigin:"520px 860px"}}>
    <Img src={staticFile(`talk/${pad(f)}.jpg`)} style={abs({inset:0,width:1080,height:1920})}/>
    {children&&<>{children}<Img src={staticFile(`fg/${pad(f)}.webp`)} style={abs({inset:0,width:1080,height:1920})}/></>}
  </AbsoluteFill>;
export const Particles:React.FC<{n?:number;seed?:string;color?:string;max?:number;o?:number}>=({n=46,seed="p",color="#F2D79F",max=9,o=1})=>{
  const f=useG();
  return <AbsoluteFill style={{opacity:o}}>{Array.from({length:n},(_,i)=>{const r=(k:string)=>random(seed+i+k); const z=r("z"); const s=2+z*z*max;
    const y=((r("y")*2100-f*(.6+z*3.4))%2100+2100)%2100-90, x=r("x")*1080+Math.sin(f/28+i)*22*z;
    return <div key={i} style={abs({left:x,top:y,width:s,height:s,borderRadius:99,background:color,opacity:(.25+.6*r("o"))*(.6+.4*Math.sin(f/9+i*2)),filter:z>.8?`blur(${(z-.8)*16}px)`:undefined,boxShadow:`0 0 ${s*2}px ${color}`})}/>;})}</AbsoluteFill>;
};
export const NavyBg:React.FC<{glow?:number;cy?:number}>=({glow=1,cy=46})=>{const f=useG();
  return <AbsoluteFill style={{background:`radial-gradient(circle at 50% ${cy}%, #274476 0%, #182A49 34%, ${C.navy} 66%, #0A1322 100%)`}}>
    <AbsoluteFill style={{opacity:.34*glow,background:`conic-gradient(from ${f*.35}deg at 50% ${cy}%, transparent 0 8%, ${C.gold}66 11%, transparent 15% 34%, ${C.gold}44 38%, transparent 43% 62%, ${C.gold}55 66%, transparent 71% 100%)`,maskImage:`radial-gradient(circle at 50% ${cy}%, #000 0, transparent 58%)`,filter:"blur(22px)"}}/>
  </AbsoluteFill>;};
/** Көлемді 3D алтын мәтін + үстінен сырғитын жарық */
export const Gold3D:React.FC<{children:string;size:number;sweepAt?:number;depth?:number;style?:React.CSSProperties;ls?:number}>=({children,size,sweepAt=-99,depth=12,style,ls=-.02})=>{
  const f=useG(); const p=lin(f,[sweepAt,sweepAt+22],[130,-60]);
  const base:React.CSSProperties={fontFamily:FONT,fontWeight:900,fontSize:size,lineHeight:1.3,letterSpacing:`${ls}em`,whiteSpace:"nowrap",textAlign:"center"};
  return <div style={{position:"relative",display:"inline-block",...style}}>
    <div style={{...base,position:"absolute",inset:0,color:"transparent",textShadow:`0 ${depth+16}px 44px rgba(0,0,0,.65), 0 0 70px rgba(214,181,122,.45)`}}>{children}</div>
    {Array.from({length:depth},(_,i)=>depth-i).map(i=><div key={i} style={{...base,position:"absolute",inset:0,transform:`translate(${i*.45}px,${i}px)`,color:i===depth?"#3A2910":`rgb(${150-i*5},${112-i*4},${56-i*2})`}}>{children}</div>)}
    <div style={{...base,position:"relative",backgroundImage:`linear-gradient(180deg,#FFF6DD 12%,#EBCB8E 40%,#C39A55 60%,#F1D9A6 86%)`,WebkitBackgroundClip:"text",backgroundClip:"text",color:"transparent"}}>{children}</div>
    <div style={{...base,position:"absolute",inset:0,backgroundImage:"linear-gradient(105deg,transparent 42%,rgba(255,255,255,.98) 50%,transparent 58%)",backgroundSize:"260% 100%",backgroundPosition:`${p}% 0`,WebkitBackgroundClip:"text",backgroundClip:"text",color:"transparent"}}>{children}</div>
  </div>;
};
/** Сөзбе-сөз шығатын kinetic мәтін */
export type KW={w:string;t:number;gold?:boolean;size?:number;br?:boolean};
export const Kinetic:React.FC<{words:KW[];y:number;size?:number;out?:number;color?:string;shadow?:boolean}>=({words,y,size=70,out=9999,color=C.white,shadow=true})=>{
  const f=useG(); if(f<words[0].t-1||f>out+5) return null; const o=lin(f,[out,out+5],[1,0]);
  const lines:KW[][]=[[]]; words.forEach(w=>{if(w.br)lines.push([]);lines[lines.length-1].push(w);});
  return <div style={abs({left:60,right:60,top:y,opacity:o,transform:`translateY(${(1-o)*-26}px) scale(${.94+.06*o})`})}>{lines.map((l,j)=><div key={j} style={{display:"flex",justifyContent:"center",gap:".28em",fontSize:l[0].size??size,fontFamily:FONT,fontWeight:900,lineHeight:1.2,letterSpacing:"-.02em"}}>
    {l.map((w,i)=>{const s=sp(f,w.t-1,11,210,.6), a=lin(f,[w.t-1,w.t+2],[0,1]);
      return <span key={i} style={{display:"inline-block",fontSize:w.size,opacity:a,filter:a<1?`blur(${(1-a)*12}px)`:undefined,transform:`translateY(${(1-s)*46}px) scale(${.6+.4*s})`,whiteSpace:"nowrap",
        color:w.gold?C.gold:color,textShadow:shadow?"0 4px 22px rgba(0,0,0,.7),0 2px 4px rgba(0,0,0,.5)":undefined}}>{w.w}</span>;})}</div>)}</div>;
};
export const glass=(o=.16):React.CSSProperties=>({background:`linear-gradient(135deg,rgba(255,255,255,${o+.12}),rgba(255,255,255,${o*.45}))`,backdropFilter:"blur(22px)",border:"1.5px solid rgba(255,255,255,.38)",boxShadow:"0 30px 70px rgba(4,10,22,.45), inset 0 1px 0 rgba(255,255,255,.5)",borderRadius:34});
export const Check:React.FC<{at:number;size?:number;color?:string}>=({at,size=64,color=C.green})=>{const f=useG(); const s=sp(f,at,10,220,.6),d=lin(f,[at+2,at+9],[40,0]);
  return <svg width={size} height={size} viewBox="0 0 64 64" style={{transform:`scale(${s})`,overflow:"visible",flex:"none"}}><circle cx="32" cy="32" r={30+lin(f,[at,at+14],[0,26])} fill="none" stroke={color} strokeWidth="3" opacity={lin(f,[at,at+14],[.9,0])}/><circle cx="32" cy="32" r="30" fill={color}/><path d="M19 33l9 9 18-19" fill="none" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="40" strokeDashoffset={d}/></svg>;};
export const Cursor:React.FC<{x:number;y:number;press?:number}>=({x,y,press=0})=><>
  <div style={abs({left:x-46,top:y-46,width:92,height:92,borderRadius:99,border:`5px solid ${C.blue}`,opacity:press>0?1-press:0,transform:`scale(${.3+press})`})}/>
  <svg width="74" height="74" viewBox="0 0 24 24" style={abs({left:x-10,top:y-6,transform:`scale(${press>0&&press<.4?.84:1})`,transformOrigin:"10px 6px",filter:"drop-shadow(0 8px 10px rgba(0,0,0,.45))"})}><path d="M4 2l15 11.2-6.6 1L9 20.6z" fill="#fff" stroke={C.navy} strokeWidth="1.5" strokeLinejoin="round"/></svg></>;
/** Жинақтың нақты мұқабасы мен беттерінен құралған 3D кітап */
const PAGES=["p02","p03","p04","p05","p07","p08","p10","p13","p14","p15","p16"];
export const Book:React.FC<{w?:number;ry?:number;rx?:number;rz?:number;open?:number[];sweepAt?:number}>=({w=560,ry=-26,rx=8,rz=0,open,sweepAt=-99})=>{
  const f=useG(); const h=w*1842/1301,T=w*.085; const sw=lin(f,[sweepAt,sweepAt+26],[140,-60]);
  const face:React.CSSProperties={position:"absolute",inset:0,width:w,height:h,backfaceVisibility:"hidden"};
  const im=(n:string,st:React.CSSProperties={})=><Img src={staticFile(`pages/${n}.jpg`)} style={{...face,...st}}/>;
  const op=open??[0];
  return <div style={{width:w,height:h,perspective:2300}}><div style={{width:w,height:h,position:"relative",transformStyle:"preserve-3d",transform:`rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`}}>
    <div style={{...face,backfaceVisibility:"visible",transform:`translateZ(${-T/2}px)`,background:"#0B1526",borderRadius:"4px 12px 12px 4px",boxShadow:"0 0 90px 10px rgba(0,0,0,.55)"}}/>
    <div style={abs({left:0,top:0,width:T,height:h,transform:`translateX(${-T/2}px) rotateY(-90deg)`,background:`linear-gradient(90deg,#0B1526,#22406F 45%,#0E1A2E)`})}><div style={{position:"absolute",top:"6%",bottom:"6%",left:"44%",width:3,background:C.gold}}/></div>
    <div style={abs({left:w-T/2-6,top:6,width:T-4,height:h-12,transform:"rotateY(90deg)",background:"repeating-linear-gradient(90deg,#fff 0 2px,#cfc9bc 2px 3px)"})}/>
    <div style={abs({left:4,top:h-T/2-6,width:w-10,height:T-4,transform:"rotateX(-90deg)",background:"repeating-linear-gradient(0deg,#fff 0 2px,#c9c2b4 2px 3px)"})}/>
    <div style={abs({left:4,top:-T/2+6,width:w-10,height:T-4,transform:"rotateX(90deg)",background:"repeating-linear-gradient(0deg,#fff 0 2px,#d9d3c6 2px 3px)"})}/>
    {op.length>1&&im(PAGES[10],{transform:`translateZ(${T/2-8}px)`})}
    {op.map((o,i)=>({o,i})).reverse().map(({o,i})=>{const z=T/2-i*1.2+(o>.5?-i*0+i*2.4:0), bend=Math.sin(o*Math.PI);
      return <div key={i} style={{position:"absolute",inset:0,transformStyle:"preserve-3d",transformOrigin:"left center",transform:`translateZ(${z}px) rotateY(${-o*168}deg) skewY(${-bend*3}deg)`}}>
        {i===0?<div style={{...face,overflow:"hidden",borderRadius:"3px 12px 12px 3px"}}>{im("cover",{backfaceVisibility:"visible"})}
          <AbsoluteFill style={{background:"linear-gradient(90deg,rgba(0,0,0,.4),rgba(255,255,255,.14) 3%,rgba(0,0,0,.12) 5%,transparent 9%,rgba(255,255,255,.07) 60%,rgba(255,255,255,.12))"}}/>
          <AbsoluteFill style={{background:"linear-gradient(112deg,transparent 40%,rgba(255,232,180,.75) 50%,transparent 60%)",backgroundSize:"280% 100%",backgroundPosition:`${sw}% 0`,mixBlendMode:"screen"}}/></div>
        :im(PAGES[2*i-2])}
        {i===0?<div style={{...face,transform:"rotateY(180deg) translateZ(.5px)",background:"#16294A"}}/>:im(PAGES[2*i-1],{transform:"rotateY(180deg) translateZ(.5px)"})}
        {bend>.05&&<div style={{...face,background:`rgba(8,16,32,${bend*.35})`,transform:"translateZ(1px)"}}/>}
      </div>;})}
  </div></div>;
};
