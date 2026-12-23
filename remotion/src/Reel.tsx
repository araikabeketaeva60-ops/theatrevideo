import React from "react";
import {AbsoluteFill,Audio,Easing,Img,Sequence,staticFile} from "remotion";
import {Book,C,Check,Cursor,FONT,Gold3D,HBlur,Kinetic,NavyBg,Off,Particles,Talk,W,abs,glass,ip,lin,sp,useG} from "./lib";
import {CARDS,CH,CW} from "./Cards";
const Scene:React.FC<{a:number;b:number;children:React.ReactNode}>=({a,b,children})=><Sequence from={a} durationInFrames={b-a}><Off.Provider value={a}>{children}</Off.Provider></Sequence>;
const shake=(f:number,at:number,amp=16)=>{const d=f-at; if(d<0||d>12) return {x:0,y:0}; const k=amp*Math.exp(-d/3.5); return {x:k*Math.sin(d*2.4),y:k*Math.cos(d*3.1)};};
const Flash:React.FC<{at:number;o?:number;c?:string}>=({at,o=.8,c="#FFF3D6"})=>{const f=useG();return <AbsoluteFill style={{background:c,opacity:f<at?0:lin(f,[at,at+7],[o,0]),pointerEvents:"none"}}/>;};
// мәтін оқылуы үшін төменгі градиент
const Scrim=()=><AbsoluteFill style={{background:"linear-gradient(180deg,rgba(10,18,34,.45) 0,transparent 24%,transparent 56%,rgba(10,18,34,.72) 78%,rgba(10,18,34,.82) 100%)"}}/>;
const AiIcon:React.FC<{s?:number}>=({s=64})=><div style={{width:s,height:s,borderRadius:s*.3,background:`linear-gradient(140deg,${C.blue},#2A4FA8)`,display:"grid",placeItems:"center",flex:"none"}}><svg width={s*.62} height={s*.62} viewBox="0 0 24 24"><path d="M12 1.5l2.6 7.9 7.9 2.6-7.9 2.6L12 22.5l-2.6-7.9L1.5 12l7.9-2.6z" fill="#fff"/></svg></div>;

/* 1. HOOK */
const Hook=()=>{const f=useG(); const z=ip(f,[0,7],[1,1.12],Easing.out(Easing.exp))+lin(f,[7,51],[0,.025]); const s=shake(f,W.alsiz,14); const g=f>=W.alsiz&&f<W.alsiz+7;
  const card=sp(f,W.jauap-6,12,150); const type=Math.floor(lin(f,[W.jauap-2,W.jauap+10],[0,200])/200*47);
  const txt="Сабақта әртүрлі әдістерді қолдануға болады…"; const ws=sp(f,W.alsiz-1,8,240,.6);
  return <AbsoluteFill><Talk f={f} scale={z} x={s.x} y={s.y+ip(f,[0,7],[0,44])}/><Scrim/>
    <div style={abs({left:230,top:226,width:690,padding:"26px 30px",...glass(.3),background:"linear-gradient(135deg,rgba(24,38,66,.88),rgba(16,28,48,.72))",fontFamily:FONT,color:"#fff",opacity:lin(f,[W.jauap-6,W.jauap-2],[0,1]),transform:`perspective(1200px) translateX(${(1-card)*380}px) rotateY(${-14*(1-card)-7}deg) rotateZ(${1.5}deg) translateY(${Math.sin(f/8)*5}px)`})}>
      <div style={{display:"flex",alignItems:"center",gap:18,fontWeight:800,fontSize:30}}><AiIcon s={52}/>ЖИ жауабы<span style={{marginLeft:"auto",fontSize:25,color:"#fff",background:C.red,borderRadius:14,padding:"8px 16px"}}>Жалпылама</span></div>
      <div style={{fontSize:33,fontWeight:500,lineHeight:1.32,marginTop:18,minHeight:88,opacity:.92}}>{txt.slice(0,type)}</div></div>
    <Kinetic y={1286} size={72} out={48} words={[{w:"ЖИ",t:-4},{w:"сізге",t:W.sizge}]}/>
    {f>=W.alsiz-1&&f<52&&<div style={abs({left:0,right:0,top:1364,textAlign:"center",fontFamily:FONT,fontWeight:900,fontSize:118,letterSpacing:"-.03em",lineHeight:1.2,opacity:lin(f,[47,51],[1,0]),display:"flex",justifyContent:"center",gap:26,whiteSpace:"nowrap"})}>
      <span style={{position:"relative",color:C.gold,transform:`scale(${ws+(1-Math.min(1,ws))*1.4}) translateX(${g?Math.sin(f*9)*7:0}px) skewX(${g?Math.sin(f*5)*7:0}deg)`,opacity:f>W.alsiz+7&&f<W.alsiz+10?.55:1,textShadow:g?`-9px 0 0 ${C.red}, 9px 0 0 ${C.blue}`:"0 6px 26px rgba(0,0,0,.75)"}}>ӘЛСІЗ</span>
      {f>=W.jauap-1&&<span style={{color:"#fff",transform:`scale(${sp(f,W.jauap-1,10,220,.6)})`,textShadow:"0 6px 26px rgba(0,0,0,.75)"}}>ЖАУАП</span>}</div>}
    <Kinetic y={1500} size={72} out={48} words={[{w:"бере",t:W.bere},{w:"ме?",t:W.me}]}/>
    <Flash at={0} o={.12}/></AbsoluteFill>;};

/* 2. PATTERN INTERRUPT */
const Interrupt=()=>{const f=useG(); const b=120; const s=shake(f,b,24); const cut=f>=97;
  const z=f<97?lin(f,[51,97],[1.03,1.08]):f<b?1.17:1.17+ip(f,[b,b+5],[0,.07])+lin(f,[b,142],[0,.03]); const card=sp(f,60,13,160),x=sp(f,W.jide,9,260,.6);
  const out=lin(f,[92,97],[1,0]); const pz=f<b?0:sp(f,b,11,170,.8); const wh=ip(f,[136,142],[0,1],Easing.in(Easing.cubic));
  return <HBlur x={wh*60}><AbsoluteFill style={{transform:`translateX(${-wh*900}px)`}}>
    <Talk f={f} scale={z} x={s.x} y={s.y+(cut?30:40)}>{f>=b&&<AbsoluteFill style={{opacity:lin(f,[b,b+3,142],[0,1,.75])}}>
      <AbsoluteFill style={{background:"rgba(10,18,34,.62)"}}/><AbsoluteFill style={{background:`conic-gradient(from ${f*1.2}deg at 48% 45%,transparent 0 5%,${C.gold}aa 7%,transparent 10% 22%,${C.gold}77 25%,transparent 28% 45%,${C.gold}99 48%,transparent 52% 70%,${C.gold}77 73%,transparent 77%)`,filter:"blur(16px)",maskImage:"radial-gradient(circle at 48% 45%,#000 20%,transparent 62%)"}}/><Particles n={40} max={14}/></AbsoluteFill>}</Talk><Scrim/>
    <div style={abs({left:250,top:232,width:580,...glass(.3),background:"linear-gradient(135deg,rgba(24,38,66,.9),rgba(16,28,48,.74))",padding:"28px 32px",display:"flex",alignItems:"center",gap:26,fontFamily:FONT,color:"#fff",opacity:lin(f,[60,64],[0,1])*out,transform:`perspective(1100px) rotateX(${(1-card)*60}deg) rotateY(${Math.sin(f/9)*5}deg) translateX(${f>=W.jide&&f<W.jide+7?Math.sin(f*4)*10:0}px)`})}>
      <AiIcon s={104}/><div style={{flex:1}}><div style={{fontWeight:900,fontSize:42}}>ЖИ</div>{[1,.7].map((w,i)=><div key={i} style={{height:13,borderRadius:9,width:`${w*100}%`,background:"rgba(255,255,255,.28)",marginTop:14}}/>)}</div>
      <svg width="170" height="170" viewBox="0 0 100 100" style={abs({right:-46,top:-38,transform:`scale(${x}) rotate(${(1-x)*-70}deg)`,filter:"drop-shadow(0 12px 22px rgba(0,0,0,.5))"})}><circle cx="50" cy="50" r="42" fill={C.red}/><path d="M34 34l32 32M66 34L34 66" stroke="#fff" strokeWidth="11" strokeLinecap="round"/></svg></div>
    <Kinetic y={1290} size={104} out={93} words={[{w:"Мәселе",t:W.masele1},{w:"ЖИ-де",t:W.jide,br:true,gold:true},{w:"емес",t:W.emes}]}/>
    <Kinetic y={1262} size={92} out={200} words={[{w:"Мәселе —",t:W.masele2}]}/>
    {f>=b&&<div style={abs({left:0,right:0,top:1352,textAlign:"center",transform:`perspective(1000px) translateZ(${(1-pz)*420}px) rotateX(${(1-pz)*46}deg) scale(${1+lin(f,[b+6,142],[0,.03])})`,filter:f<b+3?`blur(${(b+3-f)*5}px)`:undefined})}><Gold3D size={150} depth={15} sweepAt={b+4}>ПРОМПТТА</Gold3D></div>}
    <Flash at={b} o={.9}/></AbsoluteFill></HBlur>;};

/* 3. PRODUCT REVEAL */
const Reveal=()=>{const f=useG(); const wi=ip(f,[142,151],[1,0]); const s=shake(f,150,10);
  const o=(i:number)=>{const a=176+i*4,b=206+(5-i)*2; return ip(f,[a,a+9],[0,1],Easing.inOut(Easing.cubic))-ip(f,[b-6,b+3],[0,1],Easing.inOut(Easing.cubic));};
  const open=Array.from({length:6},(_,i)=>o(i)); const m=open[0];
  const ry=ip(f,[142,176],[-78,-30])*(1-m)+m*-10+lin(f,[218,270],[0,20])*(1-m); const sc=ip(f,[142,176],[.55,1.04])*(1-m)+m*.8+lin(f,[218,264],[-.02,.03]);
  const n=Math.round(ip(f,[W.elu,W.elu+23],[0,50],Easing.out(Easing.cubic))); const cs=sp(f,W.elu-2,12,160),done=sp(f,W.elu+23,8,260,.5); const end=ip(f,[263,270],[0,1],Easing.in(Easing.cubic));
  const chip=(at:number,t:React.ReactNode,x:number,y:number,r:number,sz=46)=>{const k=sp(f,at,11,170);return <div style={abs({left:x,top:y,...glass(.24),padding:"24px 40px",fontFamily:FONT,fontWeight:900,fontSize:sz,color:"#fff",whiteSpace:"nowrap",opacity:lin(f,[at,at+4],[0,1]),transform:`perspective(900px) translateY(${(1-k)*90+Math.sin(f/10)*6}px) rotateY(${r}deg) scale(${.7+.3*k})`})}>{t}</div>;};
  return <HBlur x={wi*70+end*0} y={end*40}><AbsoluteFill style={{transform:`translate(${wi*1000+s.x}px,${s.y-end*500}px) scale(${1+end*.25})`}}>
    <NavyBg cy={50}/><Particles seed="bg" n={40} max={8}/>
    <div style={abs({left:"50%",top:1240,width:760,height:120,marginLeft:-380,borderRadius:"50%",background:"rgba(0,0,0,.6)",filter:"blur(34px)"})}/>
    <div style={abs({left:260,top:470,transform:`translate(${m*200}px,${Math.sin(f/14)*10+lin(f,[205,222],[0,74])}px) scale(${sc})`})}><Book w={560} ry={ry} rx={7} open={open} sweepAt={154}/></div>
    <Particles seed="fg" n={9} max={26} o={.55}/>
    <Kinetic y={262} size={58} out={159} color={C.ivory} words={[{w:"Сондықтан",t:W.sondyqtan+4},{w:"мен",t:W.men}]}/>
    <Kinetic y={250} size={76} out={204} words={[{w:"Мұғалімдерге",t:W.mugalimderge,gold:true},{w:"арналған",t:W.arnalgan,br:true}]}/>
    {f>=W.elu-2&&<div style={abs({left:0,right:0,top:196,display:"flex",justifyContent:"center",alignItems:"center",gap:34,opacity:lin(f,[W.elu-2,W.elu+2],[0,1])})}>
      <div style={{transform:`scale(${cs*(1+(f>=W.elu+23?.12*(1-done):0))})`,minWidth:330,textAlign:"right"}}><Gold3D size={250} depth={14} sweepAt={W.elu+24}>{String(n)}</Gold3D></div>
      <div style={{fontFamily:FONT,fontWeight:900,fontSize:84,lineHeight:1.06,color:"#fff",letterSpacing:"-.02em",textShadow:"0 8px 30px rgba(0,0,0,.5)"}}>{([["ДАЙЫН",W.daiyn],["ПРОМПТ",W.prompt]] as const).map(([t,a])=>{const k=sp(f,a-1,11,200);return <div key={t} style={{opacity:lin(f,[a-1,a+3],[0,1]),transform:`translateX(${(1-k)*120}px)`}}>{t}</div>;})}</div></div>}
    {f>=228&&chip(230,<><span style={{color:"#FFE2A8"}}>8</span> бөлім</>,660,1180,-14,58)}
    {f>=236&&chip(238,"Мұғалімдерге арналған",96,1352,8,44)}
    <Flash at={150} o={.35}/></AbsoluteFill></HBlur>;};

/* 4. VALUE EXPLOSION */
const AT=[W.qmj,W.test,W.bagalau,W.kornekilik,W.jumys,W.video,W.sait];
const LB=["ҚМЖ","ТЕСТ","БАҒАЛАУ","КӨРНЕКІЛІК","ЖҰМЫС ПАРАҒЫ","ВИДЕО","САЙТ"];
const FROM:[number,number,number][]=[[-1100,-200,40],[1100,100,-40],[0,1500,12],[-1000,700,-30],[1100,-500,34],[0,-1500,-14],[1000,900,-34]];
const SLOT:[number,number][]=[[205,560],[540,508],[875,560],[150,935],[930,935],[262,1318],[818,1318]];
const BACK=["p03","p05","p04","p07","p14",null,null];
const Value=()=>{const f=useG(); const G=412; const inn=ip(f,[270,276],[1,0]); const dark=ip(f,[404,420],[0,1]); const end=ip(f,[427,434],[0,1],Easing.in(Easing.cubic)); const cur=AT.filter(a=>f>=a-4).length-1; const s=shake(f,420,12);
  const bk=sp(f,G,13,130); const drift=(f-270)*.35;
  return <HBlur x={end*60}><AbsoluteFill style={{background:C.ivory,transform:`translate(${s.x-end*1000}px,${s.y}px)`,overflow:"hidden"}}>
    <AbsoluteFill style={{background:"radial-gradient(circle at 50% 45%,#fff 0,#F8F5EF 45%,#E9E1D1 100%)"}}/>
    <AbsoluteFill style={{opacity:.13,backgroundImage:`radial-gradient(${C.navy} 3px,transparent 3.5px)`,backgroundSize:"54px 54px",backgroundPosition:`${drift}px ${drift*1.6}px`}}/>
    <div style={abs({left:540-560,top:900-560,width:1120,height:1120,borderRadius:"50%",background:`radial-gradient(circle,#1D3357,${C.navy})`,transform:`scale(${.86+.03*Math.sin(f/7)+dark*1.6+inn*2})`})}/>
    <Particles seed="v" n={26} max={10} o={.9}/>
    {f>=G-2&&<div style={abs({left:540-205,top:905-290,transform:`scale(${bk}) translateY(${Math.sin(f/9)*6}px)`,zIndex:30})}><Book w={410} ry={-50+bk*28+lin(f,[420,434],[0,10])} rx={6} sweepAt={418}/></div>}
    {CARDS.map((K,i)=>{const a=AT[i]-5; if(f<a) return null; const nx=i<6?AT[i+1]-6:G-2; const e=sp(f,a,12,150,.75), q=ip(f,[nx,nx+10],[0,1],Easing.inOut(Easing.cubic)); const [fx,fy,fr]=FROM[i],[sx,sy]=SLOT[i];
      const push=1+lin(f,[a+6,nx],[0,.04]); const S=(.62+.42*e)*push*(1-q)+q*(.345+.02*Math.sin(f/8+i)); const cx=540+(1-e)*fx*(1-q), cy=905+(1-e)*fy*(1-q); const x=cx+(sx-cx)*q,y=cy+(sy-cy)*q+Math.sin(f/9+i)*5; const bl=Math.max(0,(1-e))*16; const B=BACK[i];
      return <div key={i} style={abs({left:x-CW/2,top:y-CH/2,width:CW,height:CH,zIndex:q>.5?10+i:40+i,filter:bl>.6?`blur(${bl}px)`:undefined,transform:`perspective(1600px) scale(${S}) rotateY(${(1-e)*fr*1.6+(1-q)*Math.sin((f-a)/11)*7+q*(540-sx)/38}deg) rotateX(${(1-q)*4}deg) rotateZ(${(1-e)*fr*.5+q*(sx-540)/90}deg)`})}>
        {B&&q<.6&&<Img src={staticFile(`pages/${B}.jpg`)} style={abs({left:150,top:-92,width:620,borderRadius:22,transform:`rotateZ(${7*e}deg) translateX(${60*e}px)`,opacity:(1-q/.6)*e,boxShadow:"0 30px 70px rgba(16,28,48,.35)"})}/>}
        <div style={{position:"relative"}}><K at={AT[i]}/></div></div>;})}
    {cur>=0&&f<G+2&&LB.map((t,i)=>{if(i!==cur) return null; const k=sp(f,AT[i]-(i===6?-1:2),10,240,.55);return <div key={t} style={abs({left:0,right:0,top:228,textAlign:"center",zIndex:90,opacity:i===6?lin(f,[404,408],[0,1]):lin(f,[AT[i]-4,AT[i]-1],[0,1])})}><div style={{display:"inline-block",fontFamily:FONT,fontWeight:900,fontSize:t.length>10?92:124,letterSpacing:"-.02em",lineHeight:1.2,color:i===6?"#fff":C.navy,whiteSpace:"nowrap",transform:`translateY(${(1-k)*50}px) scale(${.6+.4*k})`}}>{t}<div style={{height:12,borderRadius:9,background:`linear-gradient(90deg,${C.gold},#B98D47)`,width:`${ip(f,[AT[i],AT[i]+8],[0,100])}%`,margin:"4px auto 0"}}/></div></div>;})}
    {f>=G+2&&<div style={abs({left:0,right:0,top:214,textAlign:"center",zIndex:90,transform:`scale(${sp(f,G+3,10,220,.6)})`})}><Gold3D size={86} depth={9} sweepAt={418}>50 ДАЙЫН ПРОМПТ</Gold3D></div>}
    <div style={abs({left:0,right:0,top:1500,display:"flex",justifyContent:"center",gap:16,zIndex:90})}>{LB.map((t,i)=><div key={t} style={{width:i===cur?64:18,height:18,borderRadius:18,background:i<=cur?C.gold:"rgba(120,135,165,.55)"}}/>)}</div>
    <Flash at={420} o={.45}/></AbsoluteFill></HBlur>;};

/* 5. DEMO: №01 промпттың нақты мәтіні */
const Demo=()=>{const f=useG(); const inn=ip(f,[434,443],[1,0]); const end=ip(f,[546,552],[0,1],Easing.in(Easing.cubic)); const adapt=f>=458; const sw=ip(f,[456,464],[0,1],Easing.inOut(Easing.cubic));
  const sel=lin(f,[437,445],[0,100]); const copied=f>=446;
  const ty=(s:string,a:number,b:number)=>s.slice(0,Math.floor(lin(f,[a,b],[0,s.length])+.001));
  const v1=ty("қазақ әдебиеті",466,478),v2=ty("7-сынып",482,488),v3=ty("Қыз Жібек",492,503); const car=(a:number,b:number)=>f>=a&&f<=b+1&&f%6<4?"|":"";
  const Tok:React.FC<{ph:string;v:string;at:number;glue?:boolean}>=({ph,v,at})=>{const on=f>=at;return <span style={{background:on?"#D5F5E6":"#DCE8FF",color:on?"#17734A":"#2257D6",fontWeight:800,borderRadius:12,padding:"2px 10px",boxShadow:!on&&adapt?`0 0 0 ${3+Math.sin(f/2)*2}px ${C.blue}66`:undefined}}>{on?v:ph}</span>;};
  const body=<><span>Сен тәжірибелі </span><Tok ph="[пән]" v={v1} at={466}/><span> мұғалімі әрі әдіскерсің. </span><Tok ph="[Сынып]" v={f>=482?"7-сыныбына":""} at={482}/><span>{f>=482?" ":" сыныбына "}</span><span>«</span><Tok ph="[тақырып]" v={v3} at={492}/><span>» бойынша 45 минуттық сабақтың ҚМЖ жобасын әзірле…</span></>;
  // курсор жолы
  const K:[number,number,number][]=[[434,900,1500],[439,300,640],[445,790,1000],[450,790,1000],[463,800,905],[479,800,905],[481,800,1020],[490,800,1135],[508,800,1135],[523,690,1325],[534,690,1325],[546,820,1420]];
  let i=K.findIndex((k,j)=>j===K.length-1||f<K[j+1][0]); const a=K[i],b=K[Math.min(i+1,K.length-1)]; const p=a===b?0:ip(f,[a[0],b[0]],[0,1],Easing.inOut(Easing.cubic));
  const press=f>=446&&f<456?(f-446)/10:f>=464&&f<472?(f-464)/8:f>=526&&f<536?(f-526)/10:0; const STEP:[string,number,number,number][]=[["КӨШІРЕСІЗ",W.koshiresiz,449,459],["БЕЙІМДЕЙСІЗ",W.jaqsha-1,504,511],["ТЕКСЕРЕСІЗ",W.auys,530,560]];
  const win=1+lin(f,[464,506],[0,.035]);
  return <HBlur x={inn*60} y={end*40}><AbsoluteFill style={{transform:`translate(${inn*1000}px,${end*400}px)`}}><NavyBg cy={44}/><Particles seed="d" n={34} max={8} color="#9DBBFF" o={.8}/>
    {STEP.map(([t,at,ck,out],j)=>{if(f<at-1||f>out+4) return null;const k=sp(f,at-1,10,210,.6),o=lin(f,[out,out+4],[1,0]);return <div key={t} style={abs({left:0,right:0,top:236,display:"flex",justifyContent:"center",alignItems:"center",gap:26,opacity:o,transform:`translateY(${(1-k)*70-(1-o)*40}px) scale(${.7+.3*k})`,fontFamily:FONT,fontWeight:900,fontSize:98,letterSpacing:"-.02em",color:"#fff",whiteSpace:"nowrap"})}><span style={{color:j===1?C.gold:"#fff"}}>{t}</span>{f>=ck&&<Check at={ck} size={92} color={j===1?"#C99B4E":C.green}/>}</div>;})}
    <div style={abs({left:0,right:0,top:372,display:"flex",justifyContent:"center",gap:14})}>{STEP.map(([t,at],j)=><div key={t} style={{width:150,height:9,borderRadius:9,background:"rgba(255,255,255,.18)",overflow:"hidden"}}><div style={{height:9,width:`${lin(f,[at,STEP[j][2]],[0,100])}%`,background:C.gold}}/></div>)}</div>
    <div style={abs({left:70,top:440,width:940,transform:`perspective(1800px) rotateX(${inn*30+4}deg) rotateY(${Math.sin(f/22)*4}deg) scale(${win})`,borderRadius:38,background:"#fff",boxShadow:"0 60px 130px rgba(0,0,0,.6),0 0 0 2px rgba(255,255,255,.25)",overflow:"hidden",fontFamily:FONT,color:C.navy})}>
      <div style={{display:"flex",alignItems:"center",gap:14,padding:"24px 32px",background:"#E9EFFA"}}>{["#FF6B5E","#FFC24B","#3FCF8E"].map(c=><span key={c} style={{width:24,height:24,borderRadius:24,background:c}}/>)}<span style={{marginLeft:20,fontWeight:800,fontSize:31}}>№01 · Қысқа мерзімді сабақ жоспары</span></div>
      <div style={{padding:"32px 40px 40px",height:760,position:"relative"}}>
        <div style={{fontSize:adapt?37:42,lineHeight:1.5,fontWeight:500,position:"relative",height:360}}>
          {!adapt&&<div style={abs({left:-10,right:-10,top:-4,height:`${sel*.72}%`,background:"#BFD4FF",borderRadius:12,opacity:copied?lin(f,[450,456],[1,0]):1})}/>}
          <div style={{position:"relative"}}>{body}</div></div>
        <div style={abs({left:40,right:40,top:430,transform:`translateX(${-sw*1000}px)`,display:"flex",justifyContent:"flex-end"})}><div style={{display:"flex",alignItems:"center",gap:18,fontSize:44,fontWeight:900,color:"#fff",background:copied?"#23A56C":C.blue,borderRadius:26,padding:"26px 46px",marginTop:70,transform:`scale(${f>=446&&f<449?.92:1})`,boxShadow:`0 18px 40px ${copied?"#23A56C":C.blue}66`}}>{copied?"Көшірілді ✓":"Көшіру"}</div></div>
        <div style={abs({left:40,right:40,top:372,transform:`translateX(${(1-sw)*1000}px)`})}>{([["Пән",v1,466,478],["Сынып",v2,482,488],["Тақырып",v3&&`«${v3}»`,492,503]] as [string,string,number,number][]).map(([l,v,a1,b1])=><div key={l} style={{display:"flex",alignItems:"center",height:98,marginBottom:16,borderRadius:24,border:`4px solid ${f>=a1-3&&f<=b1+1?C.blue:v?"#9ADBBB":"#DCE4F2"}`,background:"#F7FAFF",padding:"0 28px",fontSize:36,fontWeight:800}}><span style={{width:210,color:"#60708F",fontWeight:700}}>{l}</span><span style={{flex:1}}>{v}{car(a1-3,b1)}</span>{f>b1+1&&<Check at={b1+2} size={52}/>}</div>)}</div>
      </div></div>
    {f>=510&&<div style={abs({left:290,top:1268,width:500,height:112,borderRadius:32,display:"flex",alignItems:"center",justifyContent:"center",gap:20,fontFamily:FONT,fontWeight:900,fontSize:48,color:f>=530?"#fff":C.navy,background:f>=530?"linear-gradient(150deg,#46D898,#1F9A63)":`linear-gradient(150deg,#FBE7BD,${C.gold})`,boxShadow:"0 26px 60px rgba(0,0,0,.5)",transform:`scale(${sp(f,511,11,200,.6)*(f>=526&&f<529?.93:1)})`})}>{f>=530?<>Дайын<Check at={530} size={62} color="#157A4C"/></>:"Тексеру"}</div>}
    <Cursor x={a[1]+(b[1]-a[1])*p} y={a[2]+(b[2]-a[2])*p} press={press}/>
    <Kinetic y={1424} size={64} out={459} words={[{w:"Көшіресіз,",t:W.koshiresiz}]}/>
    <Kinetic y={1424} size={64} out={508} words={[{w:"жақшадағыны",t:W.jaqsha,gold:true},{w:"өз",t:W.oz,br:true},{w:"сабағыңызға",t:W.sabaq}]}/>
    <Kinetic y={1424} size={64} out={546} words={[{w:"ауыстырасыз,",t:W.auys},{w:"болды.",t:W.boldy,gold:true}]}/>
  </AbsoluteFill></HBlur>;};

/* 6. CTA */
const Cta=()=>{const f=useG(); const T=W.tegin,s=shake(f,T,20); const inn=ip(f,[552,558],[1,0]); const z=f<T?1.05:f<581?1.12+lin(f,[T,581],[0,.03]):f<629?1.075+lin(f,[581,629],[0,.03]):1.1+lin(f,[629,669],[0,.04]);
  const tg=sp(f,T,9,190,.7),tout=lin(f,[583,587],[1,0]); const n=Math.floor(lin(f,[600,613],[0,6])+.001); const sent=f>=622; const ui=sp(f,586,13,170); const uo=lin(f,[663,669],[1,0]); const post=sp(f,626,11,200);
  const dm=ip(f,[W.direct-4,W.direct+12],[0,1],Easing.out(Easing.cubic)); const ds=sp(f,W.direct-4,9,170);
  return <HBlur y={inn*40}><AbsoluteFill style={{transform:`translateY(${-inn*500}px)`}}>
    <Talk f={f} scale={z} x={s.x} y={s.y+(f>=581?52:36)}>{f>=T&&f<596&&<AbsoluteFill style={{opacity:tout}}><AbsoluteFill style={{background:"rgba(10,18,34,.5)"}}/><AbsoluteFill style={{background:`radial-gradient(circle at 48% 42%,${C.gold}99,transparent 56%)`}}/><Particles seed="t" n={44} max={14}/></AbsoluteFill>}</Talk><Scrim/>
    <Kinetic y={1236} size={92} out={582} words={[{w:"ЖИНАҚ",t:W.jinaq}]}/>
    {f>=T&&f<594&&<div style={abs({left:0,right:0,top:1306,textAlign:"center",opacity:tout,transform:`perspective(1000px) translateZ(${(1-tg)*400}px) rotateX(${(1-tg)*-40}deg)`})}><Gold3D size={218} depth={18} sweepAt={T+3}>ТЕГІН</Gold3D></div>}
    {f>=581&&f<632&&<Kinetic y={252} size={86} out={628} words={[{w:"Пікірге",t:W.pikirge},{w:"“ПРОМПТ”",t:W.PROMPT,gold:true},{w:"деп",t:W.dep,br:true},{w:"жазыңыз",t:W.jazynyz}]}/>}
    {f>=629&&<Kinetic y={236} size={92} out={664} words={[{w:"Direct-ке",t:W.direct,gold:true,size:106},{w:"жіберемін",t:W.jiberemin,br:true}]}/>}
    {f>=586&&<div style={abs({left:70,top:1296,width:900,fontFamily:FONT,opacity:uo*lin(f,[586,590],[0,1]),transform:`perspective(1300px) translateY(${(1-ui)*300}px) rotateX(${(1-ui)*-40+3}deg)`})}>
      {sent&&<div style={abs({left:0,top:0,...glass(.3),background:"rgba(16,28,48,.86)",borderRadius:32,padding:"20px 28px",display:"flex",alignItems:"center",gap:20,color:"#fff",transform:`scale(${post}) translateY(${(1-post)*120}px)`,transformOrigin:"0% 100%"})}><Ava/><div><div style={{fontSize:25,fontWeight:700,opacity:.75}}>Сіздің пікіріңіз</div><div style={{fontSize:42,fontWeight:900}}>ПРОМПТ</div></div><div style={{marginLeft:24,display:"flex",alignItems:"center",gap:14,fontSize:28,fontWeight:800,color:"#8FF0C2"}}><Check at={628} size={46}/>Жарияланды</div></div>}
      <div style={{opacity:lin(f,[622,626],[1,0]),display:"flex",alignItems:"center",gap:22,background:"#fff",borderRadius:70,padding:"18px 20px 18px 24px",boxShadow:"0 30px 80px rgba(0,0,0,.55)"}}><Ava/><div style={{flex:1,fontSize:48,fontWeight:n&&!sent?900:500,color:n&&!sent?C.navy:"#7A879E",whiteSpace:"nowrap"}}>{sent||!n?<>{f%10<6&&!sent&&<span style={{color:C.blue}}>|</span>}Пікір қосу…</>:<>{"ПРОМПТ".slice(0,n)}<span style={{color:C.blue}}>{f%8<5?"|":""}</span></>}</div>
        <div style={{width:96,height:96,borderRadius:96,background:n>=6||sent?C.blue:"#C6D2E8",display:"grid",placeItems:"center",transform:`scale(${f>=621&&f<624?.8:1})`}}><svg width="50" height="50" viewBox="0 0 24 24"><path d="M12 20V5M5 11.5L12 4.5l7 7" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/></svg></div></div>
      {f>=612&&f<628&&<div style={abs({left:0,top:0})}><Cursor x={ip(f,[612,620],[640,838])} y={ip(f,[612,620],[230,70])} press={f>=621?(f-621)/7:0}/></div>}
    </div>}
    {f>=596&&<svg width="96" height="110" viewBox="0 0 24 27" style={abs({left:472,top:1448+Math.abs(Math.sin((f-596)/5))*34,opacity:uo*lin(f,[596,600],[0,1]),filter:"drop-shadow(0 8px 18px rgba(0,0,0,.6))"})}><path d="M12 2v20M4 14.5l8 8 8-8" fill="none" stroke={C.gold} strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round"/></svg>}
    {f>=W.direct-4&&<div style={abs({left:640+dm*180,top:1080-Math.sin(dm*Math.PI*.8)*330,transform:`scale(${ds}) rotate(${(1-dm)*-50+Math.sin(f/6)*5}deg)`,opacity:uo})}><div style={{width:150,height:150,borderRadius:48,background:`linear-gradient(145deg,#7FA8FF,${C.blue} 50%,#2A4FA8)`,display:"grid",placeItems:"center",boxShadow:"0 26px 60px rgba(20,50,130,.65), inset 0 3px 0 rgba(255,255,255,.5)"}}><svg width="88" height="88" viewBox="0 0 24 24"><path d="M21.5 3L2.5 9.8l7.4 3.3L21.5 3zM21.5 3l-6.6 18-5-7.9z" fill="#fff" stroke="#fff" strokeWidth="1" strokeLinejoin="round"/></svg></div><div style={abs({right:-16,top:-16,width:54,height:54,borderRadius:54,background:C.red,color:"#fff",fontFamily:FONT,fontWeight:900,fontSize:32,display:"grid",placeItems:"center"})}>1</div></div>}
    <Flash at={T} o={.85}/></AbsoluteFill></HBlur>;};
const Ava=()=><div style={{width:78,height:78,borderRadius:78,flex:"none",background:`linear-gradient(140deg,${C.gold},#A97E3D)`,display:"grid",placeItems:"center"}}><svg width="46" height="46" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4.6" fill="#fff"/><path d="M2.8 22c0-5.6 4-8.6 9.2-8.6s9.2 3 9.2 8.6z" fill="#fff"/></svg></div>;

/* 7. OUTRO + LOOP */
const Outro=()=>{const f=useG(); const r=ip(f,[669,676],[0,1],Easing.inOut(Easing.cubic)); const b=sp(f,673,13,130,.8); const lp=ip(f,[714,720],[0,1],Easing.in(Easing.cubic));
  return <AbsoluteFill style={{background:C.navy}}>{f<686&&<HBlur x={r*10} y={r*10}><Talk f={f} scale={1.14+r*.1} y={60}/></HBlur>}
    <HBlur x={lp*26} y={lp*26} style={{opacity:lin(f,[669,675],[0,1]),transform:`scale(${1+lp*.5})`}}><NavyBg cy={46}/><Particles seed="o" n={56} max={10}/>
      <div style={abs({left:"50%",top:1190,width:680,height:110,marginLeft:-340,borderRadius:"50%",background:"rgba(0,0,0,.6)",filter:"blur(32px)"})}/>
      <div style={abs({left:285,top:470,opacity:lin(f,[673,676],[0,1]),transform:`scale(${.25+.75*b}) translateY(${Math.sin(f/13)*7}px)`})}><Book w={510} ry={-64+b*42+lin(f,[680,720],[0,8])} rx={6} sweepAt={681}/></div><Particles seed="of" n={8} max={24} o={.5}/>
      <div style={abs({left:0,right:0,top:232,textAlign:"center",fontFamily:FONT,fontWeight:900,fontSize:84,color:"#fff",letterSpacing:"-.02em",whiteSpace:"nowrap",transform:`scale(${sp(f,674,17,170,.6)})`,textShadow:"0 10px 34px rgba(0,0,0,.5)"})}><span style={{color:C.gold}}>50</span> ДАЙЫН ПРОМПТ</div>
      <div style={abs({left:0,right:0,top:1196,textAlign:"center",transform:`scale(${sp(f,678,10,190,.6)})`})}><Gold3D size={156} depth={13} sweepAt={685}>ТЕГІН</Gold3D></div>
      <div style={abs({left:0,right:0,top:1414,display:"flex",justifyContent:"center",transform:`translateY(${(1-sp(f,681,13,170))*80}px)`,opacity:lin(f,[681,685],[0,1])})}><div style={{...glass(.2),padding:"18px 44px",borderRadius:50,fontFamily:FONT,fontWeight:800,fontSize:48,color:"#fff"}}>@aray.beketayeva</div></div></HBlur>
    {f>=715&&<AbsoluteFill style={{opacity:lin(f,[715,719],[0,.92])}}><HBlur x={(719-f)*7} y={(719-f)*7}><Talk f={0} scale={1+(719-f)*.05}/><Scrim/></HBlur></AbsoluteFill>}
    <Flash at={671} o={.3}/></AbsoluteFill>;};

export const Reel:React.FC=()=><AbsoluteFill style={{background:C.navy}}>
  <Scene a={0} b={51}><Hook/></Scene><Scene a={51} b={142}><Interrupt/></Scene><Scene a={142} b={270}><Reveal/></Scene>
  <Scene a={270} b={434}><Value/></Scene><Scene a={434} b={552}><Demo/></Scene><Scene a={552} b={669}><Cta/></Scene><Scene a={669} b={720}><Outro/></Scene>
  <Audio src={staticFile("audio.wav")}/>
</AbsoluteFill>;
