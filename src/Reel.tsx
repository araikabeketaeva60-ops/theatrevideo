import React from 'react';
import {AbsoluteFill,Audio,Img,staticFile,useCurrentFrame} from 'remotion';
import data from './data.json';import K from './keys.json';import {LINES} from './captions';
import {C,FONT,sp,lin,mix,rnd,shake} from './util';
import {Card,Mask,goldText,depth,Glitch,Check,Sweep,Dust,Plane,Heart} from './ui';
import {Stage,G,Glyph,Bed,Phone,Cup,Water,Shelf,Book,Compass,Target,Arrow,Burst} from './three';
const pad=(n:number)=>String(n).padStart(4,'0');
/* ---------- камера: [кадр, масштаб] ---------- */
const SHOT:[number,number,number][]=[[0,1.26,1.32],[74,1.1,1.15],[135,1.16,1.1],[234,1.06,1.02],[307,1.0,1.03],[372,1.03,1.06],[432,1.08,1.14],[509,1.18,1.21],[558,1.08,1.12],[600,1.16,1.22],[690,1.1,1.1],[988,1.04,1.2]];
const HITS:[number,number][]=[[2,16],[8,22],[56,9],[76,8],[86,8],[97,8],[374,12],[398,14],[600,20],[730,26],[764,18],[782,16],[836,16],[944,30],[1086,6]];
const useCam=(f:number)=>{
 let i=SHOT.length-1;while(SHOT[i][0]>f)i--;const[a,s0,s1]=SHOT[i],b=i<SHOT.length-1?SHOT[i+1][0]:data.total;
 let s=lin(f,a,b,s0,s1,(x:number)=>x);
 if(i>0)s=mix(SHOT[i-1][2],s,sp(f,a,18,210,.6)); else s=mix(1,s,sp(f,0,15,240,.6));
 if(f>=56&&f<74)s*=1+.05*sp(f,56,20,200);
 const h=shake(f,HITS);
 const full={s,tx:Math.min(0,h.x-(s>1.2?(s-1.2)*180:0)-6),ty:Math.min(0,1000-990*s+h.y-4)};
 const w=sp(f,690,17,120,.8)*(1-sp(f,980,18,130,.8));
 const win={x:mix(0,230,w),y:mix(0,1000,w),w:mix(1080,620,w),h:mix(1920,425,w),r:mix(0,54,w)};
 return{s:mix(full.s,.78,w),tx:mix(full.tx,224+h.x*.5,w),ty:mix(full.ty,376+h.y*.5,w),win,w}};
const Person:React.FC<{f:number;cam:ReturnType<typeof useCam>;behind:React.ReactNode}>=({f,cam,behind})=>{
 const n=pad(data.frame[f]),{s,tx,ty,win,w}=cam,frozen=f>=56&&f<74;
 const whip=Math.max(...[74,234,432,558,690,988].map(t=>f>=t-3&&f<t+5?1-Math.abs(f-t)/5:0));
 const img=(src:string,top:number,h:number,ox:number,oy:number)=><Img src={staticFile(src)} style={{position:'absolute',left:0,top:0,width:1080,height:h,transformOrigin:'0 0',transform:`translate(${tx-ox}px,${ty-oy+top*s}px) scale(${s})`}}/>;
 const flt=`${whip>.05?`url(#mb) `:''}${frozen?'saturate(.35) contrast(1.12) brightness(1.08)':''}`||undefined;
 const up=mix(0,300,w);
 return <>
 <svg width="0" height="0" style={{position:'absolute'}}><filter id="mb" x="-20%" width="140%"><feGaussianBlur stdDeviation={`${whip*34} ${whip*3}`}/></filter></svg>
 {w>.001&&<div style={{position:'absolute',left:win.x-5,top:win.y-5,width:win.w+10,height:win.h+10,borderRadius:win.r+5,background:'linear-gradient(140deg,#F3DDB0,#8a6a3b 50%,#F3DDB0)',boxShadow:`0 40px 80px rgba(0,0,0,.7),0 0 70px ${C.gold}55`,opacity:w}}/>}
 <div style={{position:'absolute',left:win.x,top:win.y,width:win.w,height:win.h,borderRadius:win.r,overflow:'hidden',background:C.navy}}>
  <div style={{position:'absolute',inset:0,filter:flt}}>{img(`frames/bg/${n}.jpg`,0,1920,win.x,win.y)}</div>
  {/* артқы жарық: тек адамның артында */}
  <div style={{position:'absolute',left:tx-win.x,top:ty-win.y,width:1080,height:1920,transformOrigin:'0 0',transform:`scale(${s})`,mixBlendMode:'screen',opacity:1-.8*lin(f,1034,1044)*lin(f,1078,1092,1,0),maskImage:'linear-gradient(180deg,#000 0,#000 52%,transparent 66%)',background:`radial-gradient(640px 620px at ${620+Math.sin(f/40)*40}px 860px,rgba(74,112,190,.62),transparent 70%),radial-gradient(420px 380px at ${880-Math.sin(f/50)*50}px 640px,rgba(214,181,122,.30),transparent 70%),linear-gradient(180deg,rgba(28,48,84,.85),rgba(16,28,48,.55))`}}/>
 </div>
 {w<.5&&behind}
 <div style={{position:'absolute',left:win.x,top:win.y-up,width:win.w,height:win.h+up,borderRadius:win.r,overflow:'hidden'}}>
  <div style={{position:'absolute',inset:0,filter:flt}}>{img(`frames/fg/${n}.webp`,620,720,win.x,win.y-up)}</div></div>
 </>};

/* ---------- 1. ХУК ---------- */
const Impact:React.FC<{f:number;at:number;text:string;size:number;y:number;gold?:boolean}>=({f,at,text,size,y,gold})=>{if(f<at)return null;const k=sp(f,at,15,260,.6),out=lin(f,68,75);
 return <div style={{position:'absolute',left:0,right:0,top:y,textAlign:'center',transform:`scale(${mix(2.9,1,k)*(1+out*.5)}) rotate(${mix(-5,-1.5,k)}deg)`,opacity:Math.min(1,(f-at+1)/2)*(1-out),filter:`blur(${(1-Math.min(1,k))*16+out*14}px)`}}>
 <div style={{position:'relative',display:'inline-block',fontFamily:FONT,fontWeight:900,fontSize:size,letterSpacing:'-0.035em',lineHeight:1}}>
 <span style={{position:'absolute',left:0,top:0,color:gold?'#6f5227':'#7b869b',textShadow:depth(gold?'#6f5227':'#4a566f',12)}}>{text}</span><span style={{position:'relative',...(gold?goldText:{color:C.cream})}}>{text}</span></div></div>};
const S1:React.FC<{f:number;hx:number;hy:number}>=({f,hx,hy})=>f>=78?null:<>
 <Impact f={f} at={2} text="ҮЙДІ" size={262} y={225}/><Impact f={f} at={8} text="ЖИНАҢЫЗДАР!" size={112} y={508} gold/>
 {f>=24&&<Stage x={0} y={640} w={1080} h={800} style={{transform:`translate(${hx}px,${hy}px)`,opacity:lin(f,72,77,1,0)}}>
 {([[-4.3,1.6,2.5,-.35],[3.75,1.5,3.1,.3],[4.25,-1.25,2.2,.45]] as const).map(([x,y,s,r],i)=>{const k=sp(f,K.hook.q[i],9,190),fr=lin(f,56,66);return <G key={i} p={[x*(1-fr*.05),y+Math.sin(f/8+i*2)*.12,-.4]} rot={[Math.sin(f/11+i)*.15,(1-k)*5+Math.sin(f/9+i)*.5+fr*.5,-r*.6]} s={k*(1+fr*.22)}><Glyph ch="?" size={s*.95} color={i==1?'#F3E6CC':'#E0B566'}/></G>})}
 </Stage>}</>;
/* ---------- 2. ТҮСІНІКСІЗ ТАПСЫРМА ---------- */
const S2:React.FC<{f:number}>=({f})=>{if(f<74||f>=240)return null;const w=K.start.words,out=lin(f,228,238),g=Math.max(...w.map(t=>f>=t&&f<t+6?1-(f-t)/6:0),f>=146&&f<154?.45:0,f>=198&&f<206?.5:0);
 const word=(t:string,at:number,gold=false)=>{const k=sp(f,at,11,230);return <span style={{display:'inline-block',opacity:f<at?0:1,transform:`translateY(${(1-k)*-70}px) scale(${mix(1.7,1,k)}) rotate(${(1-k)*-9}deg)`,marginRight:26,...(gold?goldText:{color:C.cream})}}>{t}</span>};
 const b=sp(f,K.start.bed,11,140),p=sp(f,K.start.phone,11,150),q=sp(f,K.start.q,10,170),mv=lin(f,188,212);
 return <div style={{opacity:1-out,transform:`translateX(${-out*300}px)`}}>
 <Stage x={0} y={430} w={1080} h={900}>
  <G p={[mix(1.9,3.7,sp(f,146,16,90)),mix(1.2,2.3,sp(f,146,16,90))+Math.sin(f/12)*.14,-1.2]} rot={[.1,Math.sin(f/10)*.6+(1-q)*6,-.15]} s={q*mix(1.35,.7,sp(f,146,16,90))}><Glyph ch="?" size={2.3}/></G>
  <G p={[mix(mix(-7,-.6,b),-3.05,mv),mix(2.0,1.95,mv)+Math.sin(f/14)*.12,-1]} rot={[.42,-.62+Math.sin(f/22)*.16+(1-b)*-2.5+mv*.95,.03]} s={b*mix(1.35,1.0,mv)}><Bed/></G>
  <G p={[mix(7,3.35,p),-.5+Math.sin(f/11+1)*.13,.2]} rot={[.05,-.42+Math.sin(f/18)*.15+(1-p)*4,-.12+Math.sin(f*2.4)*.05*lin(f,206,226,1,0)]} s={p*1.12}><Phone f={f-K.start.phone}/></G>
 </Stage>
 <Glitch f={f} a={g} style={{position:'absolute',left:70,right:40,top:236,fontFamily:FONT,fontWeight:900,fontSize:112,lineHeight:1.08,letterSpacing:'-0.035em',filter:'drop-shadow(0 12px 18px rgba(0,0,0,.6))'}}><div>{word('Неден',w[0])}{word('бастау',w[1])}</div><div>{word('керек?',w[2],true)}</div></Glitch>
 </div>};
/* ---------- 3. КЕСЕЛЕР ---------- */
const S3:React.FC<{f:number}>=({f})=>{if(f<234||f>=440)return null;const k=K.cups,inn=sp(f,238,15,130),sw=lin(f,364,374),out=lin(f,428,438),clean=lin(f,k.wash+4,k.washEnd),sh=sp(f,k.shelf-8,16,120);
 const rows:[string,number][]=[['3 кесені алу',k.check[0]],['Жуу',k.check[1]],['Сөреге қою',k.check[2]]];
 return <>
 {sw<1&&<div style={{perspective:1400,position:'absolute',inset:0,opacity:Math.min(1,inn*1.4)*(1-sw)}}><Card x={150} y={246} w={780} h={420} style={{padding:'34px 46px',transformOrigin:'50% 0',transform:`translateY(${(1-inn)*-160-sw*120}px) rotateX(${(1-inn)*50}deg) rotateY(${Math.sin(f/30)*3}deg)`}}>
  {rows.map(([t,at],i)=>{const e=sp(f,246+i*6,15,170),on=f>=at;return <div key={t} style={{display:'flex',alignItems:'center',gap:30,height:116,transform:`translateX(${(1-e)*-90}px)`,opacity:e}}><Check f={f} at={at} s={70}/><span style={{fontWeight:800,fontSize:60,letterSpacing:'-0.02em',color:on?C.cream:'rgba(248,245,239,.62)',position:'relative'}}>{t}{on&&<span style={{position:'absolute',left:0,bottom:-6,height:6,borderRadius:3,width:`${lin(f,at,at+9)*100}%`,background:C.green}}/>}</span></div>})}
 </Card></div>}
 <Stage x={0} y={1075} w={1080} h={520} style={{opacity:1-out,transform:`translateY(${out*200}px)`}}>
  {f>k.shelf-10&&<G p={[0,mix(-5,-1.18,sh),0]} rot={[.16,0,0]}><Shelf w={8.6}/></G>}
  {[0,1,2].map(i=>{const x=(i-1)*2.55,d=sp(f,k.drop[i],12,170,.7),w=f>=k.wash&&f<k.washEnd?1:0,j=lin(f,k.land[i]-10,k.land[i],0,1,(t:number)=>t),bump=sp(f,k.land[i],7,260,.5);
   const y=mix(6,-.95,d)+(w?.18*Math.sin((f+i*3)*.8):0)+Math.sin(j*Math.PI)*1.25+j*.40;const sq=f>=k.land[i]?1-.13*Math.exp(-(f-k.land[i])*.35)*Math.cos((f-k.land[i])*.9):1;
   return <React.Fragment key={i}><G p={[x,y,0]} rot={[.3,-.45+lin(f,k.wash,k.washEnd)*6.283+(1-d)*2+j*.0,(1-d)*.8+(w?Math.sin(f*.9+i)*.14:0)]} s={f<k.drop[i]?0:1.03}><group scale={[1/Math.sqrt(sq),sq,1/Math.sqrt(sq)]}><Cup clean={clean}/></group></G><Water f={f-k.wash-i*2} x={x}/></React.Fragment>})}
 </Stage>
 {f>=370&&<div style={{position:'absolute',left:70,top:250,opacity:1-out,transform:`translateX(${-out*400}px)`,filter:'drop-shadow(0 12px 16px rgba(0,0,0,.7))'}}>
  <Mask f={f} at={k.eq[0]-2} text="НАҚТЫ" size={86} step={.6}/><Mask f={f} at={k.eq[0]+2} text="ТАПСЫРМА" size={118} step={.6}/>
  <div style={{display:'flex',alignItems:'center',gap:26,marginTop:4}}><div style={{transform:`scale(${sp(f,388,9,240)}) rotate(${(1-sp(f,388,12,160))*180}deg)`,fontFamily:FONT,fontWeight:900,fontSize:130,lineHeight:.9,color:C.green,textShadow:`0 0 40px ${C.green}99`}}>=</div><div><Mask f={f} at={k.eq[1]-3} text="НАҚТЫ" size={86} step={.5} gold/><Mask f={f} at={k.eq[1]} text="ӘРЕКЕТ" size={118} step={.5} gold/></div></div></div>}
 </>};
/* ---------- 4. ОҚУ МАҚСАТЫ ---------- */
const Doc:React.FC<{f:number}>=({f})=>{const g=K.goal,d=lin(f,g.path,g.pathEnd),e=sp(f,g.doc,14,120);return <div style={{position:'absolute',right:34,top:-46,width:330,height:440,background:'linear-gradient(160deg,#fff,#EFE7D8)',borderRadius:26,boxShadow:'0 30px 50px rgba(0,0,0,.55),0 8px 0 -1px #cdbfa5',transform:`perspective(1100px) translateY(${(1-e)*-420}px) rotateY(${-16+Math.sin(f/22)*6}deg) rotateX(6deg) rotate(${mix(24,4,e)}deg)`,padding:24,boxSizing:'border-box'}}>
 <div style={{fontFamily:FONT,fontWeight:900,fontSize:21,lineHeight:1.08,color:C.navy}}>ОҚУ<br/>БАҒДАРЛАМАСЫ</div>
 {[0,1,2,3,4,5,6].map(i=><div key={i} style={{position:'absolute',left:24,top:104+i*44,height:11,borderRadius:6,background:'#c9ccd6',width:i%3==1?200:i%3==2?250:282,transformOrigin:'0 0',transform:`scaleX(${sp(f,g.doc+5+i*2,18,150)})`}}/>)}
 <svg viewBox="0 0 330 440" style={{position:'absolute',inset:0}}><path d="M46 404C130 404 70 330 150 318S290 300 262 236 120 238 132 172 236 150 274 116" fill="none" stroke="#fff" strokeWidth="30" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1-d} opacity={d>0?1:0}/><path d="M46 404C130 404 70 330 150 318S290 300 262 236 120 238 132 172 236 150 274 116" fill="none" stroke="#C9973F" strokeWidth="17" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1-d} opacity={d>0?1:0} style={{filter:'drop-shadow(0 0 9px #E9C98C)'}}/>
 <g transform={`translate(274 112) scale(${sp(f,g.pathEnd-3,8,220)})`}><path d="M0 0C-24-28-24-58 0-60 24-58 24-28 0 0z" fill="#E5484D" stroke="#fff" strokeWidth="4"/><circle cy="-38" r="8" fill="#fff"/></g></svg></div>};
const S4:React.FC<{f:number}>=({f})=>{const g=K.goal;if(f<432||f>=574)return null;const e=sp(f,434,15,120),out=lin(f,558,572,0,1,(t:number)=>t*t);
 return <><div style={{position:'absolute',inset:0,perspective:1500}}><Card tone="gold" x={64} y={280} w={952} h={366} style={{padding:'38px 46px',transform:`translateX(${-out*1250}px) rotateY(${(1-e)*-75-out*30+Math.sin(f/28)*2}deg) scale(${mix(.6,1,e)})`,opacity:Math.min(1,e*1.5)}}>
 <Mask f={f} at={g.title} text="ОҚУ" size={90} step={1.2}/><Mask f={f} at={g.title+4} text="МАҚСАТЫ" size={90} step={.9} gold style={{letterSpacing:'-0.045em'}}/>
 <div style={{marginTop:14,fontWeight:600,fontSize:32,lineHeight:1.2,width:500,opacity:sp(f,g.sub,18),transform:`translateY(${(1-sp(f,g.sub,18))*30}px)`}}>Оқу бағдарламасындағы бағыт</div><Doc f={f}/></Card></div>
 <Stage x={0} y={1000} w={1080} h={500} style={{transform:`translateX(${-out*1100}px)`}}>
 <G p={[mix(-8,-2.9,sp(f,g.book,14,110)),-1.0+Math.sin(f/14)*.08,0]} rot={[.72,.28+Math.sin(f/25)*.08,.05]} s={f<g.book?0:1.12}><Book open={sp(f,g.book+6,16,80)} flip={lin(f,g.book+14,g.book+32)}/></G>
 <G p={[mix(8,3.55,sp(f,g.compass-10,13,120)),.55+Math.sin(f/12)*.1,.2]} rot={[-.25,-.35+Math.sin(f/20)*.2,-.08]} s={f<g.compass-10?0:1.3}><Compass needle={mix(-7,-.65,sp(f,g.compass-6,5,34,1))}/></G></Stage></>};
/* ---------- 5. САБАҚ МАҚСАТЫ ---------- */
const S5:React.FC<{f:number;hx:number;hy:number}>=({f,hx,hy})=>{const g=K.les;if(f<558||f>=704)return null;const e=sp(f,559,15,110),out=lin(f,690,702),fly=lin(f,g.shoot,g.hit,0,1,(t:number)=>t*t),wob=f>=g.hit?Math.exp(-(f-g.hit)*.13)*Math.sin((f-g.hit)*1.5):0;
 return <div style={{opacity:1-out,transform:`scale(${1+out*.25})`,position:'absolute',inset:0}}><div style={{position:'absolute',inset:0,perspective:1500}}><Card tone="gold" x={64} y={290} w={952} h={340} style={{padding:'48px 50px',transform:`translateX(${(1-e)*1250}px) rotateY(${(1-e)*50+wob*3+Math.sin(f/28)*2}deg)`}}>
 <Mask f={f} at={g.title} text="САБАҚ" size={96} step={1.1}/><Mask f={f} at={g.title+4} text="МАҚСАТЫ" size={96} step={.8} gold style={{letterSpacing:'-0.045em'}}/>
 <div style={{marginTop:16,fontWeight:600,fontSize:34,opacity:sp(f,g.sub,18),transform:`translateY(${(1-sp(f,g.sub,18))*30}px)`}}>Бүгінгі нақты нәтиже</div></Card></div>
 <Stage x={480} y={150} w={600} h={640}><G p={[mix(8,.95,e),.25+Math.sin(f/14)*.05,0]} rot={[.08+wob*.18,-.42+wob*.22,0]} s={1.13}><Target/>{f>=g.shoot&&<G p={[mix(2.5,0,fly),mix(-1.5,0,fly),mix(11,.27,fly)]} rot={[mix(.16,0,fly)+wob*.1,mix(.24,0,fly)+wob*.08,0]} s={.95}><Arrow/></G>}<Burst f={f-g.hit} n={26} power={.6}/></G></Stage>
 {f>=g.hit&&f<g.hit+14&&<div style={{position:'absolute',left:875,top:445,width:0,height:0}}>{[0,5].map(d=>{const r=lin(f,g.hit+d,g.hit+14,0,330);return <div key={d} style={{position:'absolute',left:-r,top:-r,width:2*r,height:2*r,borderRadius:'50%',border:`7px solid ${C.gold}`,opacity:lin(f,g.hit+d,g.hit+14,.9,0)}}/>})}</div>}
 {['НАҚТЫ','ӨЛШЕНЕТІН','ҚОЛЖЕТІМДІ'].map((t,i)=>{const k=sp(f,g.words[i],11,210);return f<g.words[i]?null:<div key={t} style={{position:'absolute',right:44,top:1090+i*112,transformOrigin:'100% 50%',transform:`translate(${(1-k)*260+hx*.4}px,${hy*.4+Math.sin(f/13+i)*4}px) scale(${mix(.5,1,k)}) rotate(${(1-k)*12-1.5+i*1.2}deg)`,display:'flex',alignItems:'center',gap:18,padding:'16px 30px 16px 20px',borderRadius:34,background:i==1?'linear-gradient(170deg,#F6E3BC,#C99F5E)':'linear-gradient(170deg,#fff,#E6DCC8)',boxShadow:'0 9px 0 -1px rgba(120,90,45,.95),0 30px 44px rgba(0,0,0,.6)',fontFamily:FONT,fontWeight:900,fontSize:42,letterSpacing:'-0.02em',color:C.navy}}><Check f={f} at={g.words[i]+3} s={46}/>{t}</div>})}
 </div>};
/* ---------- 6. WOW ---------- */
const VERBS=['оқыды','жазды','келді','айтты','көрді'];
const S6:React.FC<{f:number}>=({f})=>{const w=K.wow,m=K.form;if(f<690||f>=1002)return null;
 const r=sp(f,690,15,130),x=sp(f,w.x,11,300,.7),gl=lin(f,w.gone-4,w.good,0,1,(t:number)=>t),A=sp(f,w.good,13,130),B=sp(f,w.two-6,13,140),mg=lin(f,m.in-6,m.in+8),five=sp(f,w.five-2,10,190),two=sp(f,w.two-1,10,190),out=lin(f,984,998);
 const res=sp(f,m.res,11,190);
 const tile=(t:string,at:number,dx:number,tone:'green'|'navy',left:number)=>{const k=sp(f,at,13,170);return f<at?null:<Card tone={tone} x={left} y={300} w={410} h={190} style={{display:'grid',placeItems:'center',transform:`translate(${(1-k)*dx}px,${(1-k)*180}px) rotateY(${(1-k)*dx/6}deg) scale(${mix(1.5,1,k)})`,fontWeight:900,fontSize:80,letterSpacing:'-0.04em'}}><span>{t}</span></Card>};
 return <div style={{position:'absolute',inset:0,opacity:1-out,transform:`scale(${1+out*.2})`,perspective:1600}}>
 {f<w.good&&<div style={{position:'absolute',inset:0,perspective:1500}}><Glitch f={f} a={gl} style={{position:'absolute',inset:0,opacity:1-lin(f,w.good-5,w.good)}}><Card tone="red" x={70} y={360} w={940} h={400} style={{display:'flex',flexDirection:'column',justifyContent:'center',padding:'0 60px',transform:`translateY(${(1-r)*-700}px) rotateX(${(1-r)*60}deg) rotateZ(${f>=w.x?-2*x:0}deg) scale(${1-.05*Math.exp(-Math.max(0,f-w.x)*.3)*(f>=w.x?1:0)})`}}>
  <div style={{fontWeight:800,fontSize:34,color:'#ffb3b3',letterSpacing:'.08em',marginBottom:14}}>БҰЛДЫР</div><Mask f={f} at={w.text} text="Етістікті" size={106} step={1.4}/><Mask f={f} at={w.text+16} text="түсінеді" size={106} step={1.4}/></Card>
  {f>=w.x&&<svg viewBox="0 0 400 400" style={{position:'absolute',left:655,top:370,width:390,height:390,transform:`scale(${mix(3,1,x)}) rotate(${mix(35,-6,x)}deg)`,filter:`drop-shadow(0 14px 0 #7d0f1c) drop-shadow(0 0 50px ${C.red})`}}>{['M70 70 330 330','M330 70 70 330'].map((d,i)=><path key={i} d={d} stroke={C.red} strokeWidth="62" strokeLinecap="round" pathLength={1} strokeDasharray="1.2" strokeDashoffset={1.2*(1-lin(f,w.x+i*3,w.x+4+i*3))}/>)}</svg>}</Glitch></div>}
 {f>=w.good&&mg<1&&<>
  <Card tone="green" x={60} y={236} w={960} h={350} style={{transform:`translate(${mg*-230}px,${mg*60}px) scale(${mix(.35,1,A)*(1-mg*.6)}) rotateY(${(1-A)*85}deg)`,opacity:1-mg}}>
   <div style={{position:'absolute',left:330,top:36}}><Mask f={f} at={w.good+4} text="Мәтіннен" size={56} w={800} step={1}/><div style={{height:4}}/><Mask f={f} at={w.five+4} text="етістік табады" size={70} step={.7} gold/></div>
   <div style={{position:'absolute',left:322,right:20,bottom:26,display:'flex',flexWrap:'wrap',gap:12}}>{VERBS.map((v,i)=>{const k=sp(f,w.verbs[i],9,230);return <div key={v} style={{transform:`translateY(${(1-k)*140}px) scale(${k}) rotate(${(1-k)*40+Math.sin(f/9+i)*1.6}deg)`,padding:'6px 20px 9px',borderRadius:20,background:'linear-gradient(170deg,#fff,#E8DEC9)',boxShadow:'0 6px 0 #a98a55,0 16px 24px rgba(0,0,0,.45)',color:C.navy,fontWeight:800,fontSize:30}}>{v}</div>})}</div></Card>
  {f>=w.two-6&&<Card tone="gold" x={60} y={612} w={960} h={318} style={{transform:`translate(${mg*230}px,${mg*-260}px) scale(${mix(.35,1,B)*(1-mg*.6)}) rotateX(${(1-B)*-80}deg)`,opacity:1-mg}}>
   <div style={{position:'absolute',left:330,top:26}}><Mask f={f} at={w.two+3} text="сөйлем құрайды" size={60} step={.7} gold/></div>
   {['Асан кітап оқыды.','Ол достарына хат жазды.'].map((t,i)=>{const k=sp(f,w.sents[i],12,190),v=i?'жазды':'оқыды',[a,b]=t.split(v);return <div key={t} style={{position:'absolute',left:330,top:122+i*84,width:590,height:70,borderRadius:22,background:'linear-gradient(170deg,#fff,#E8DEC9)',boxShadow:'0 6px 0 #a98a55,0 18px 26px rgba(0,0,0,.45)',color:C.navy,fontWeight:800,fontSize:35,display:'flex',alignItems:'center',paddingLeft:26,boxSizing:'border-box',whiteSpace:'pre',transform:`translateX(${(1-k)*700}px) rotate(${(1-k)*14}deg)`}}>{a}<span style={{background:'linear-gradient(#8DF0B8,#8DF0B8) no-repeat 0 50%',backgroundSize:`${lin(f,w.sents[i]+8,w.sents[i]+16)*100}% 100%`,borderRadius:10,padding:'2px 8px',margin:'0 -8px'}}>{v}</span>{b}</div>})}</Card>}
  <Stage x={0} y={170} w={440} h={800} style={{opacity:1-mg,transform:`scale(${1-mg*.5})`}}>
   {f>=w.five-8&&<G p={[-.15,mix(3.4,1.72,five),.4]} rot={[.05,(1-five)*6+Math.sin(f/13)*.38-.12,0]} s={mix(1.7,1,five)}><Glyph ch="5" size={2.75}/></G>}
   {f>=w.two-1&&<G p={[-.15,mix(-3.6,-1.95,two),.4]} rot={[.05,(1-two)*-6+Math.sin(f/13+1.5)*.38-.12,0]} s={mix(1.8,1,two)}><Glyph ch="2" size={2.55} color="#F0D9A8"/></G>}
   <group position={[-.15,1.72,1]}><Burst f={f-w.five} n={22} power={.55} color={C.green}/></group><group position={[-.15,-1.95,1]}><Burst f={f-w.two} n={22} power={.55} seed={7}/></group></Stage></>}
 {f>=m.a&&<>
  {tile('ӘРЕКЕТ',m.a,-260,'green',60)}{tile('ӨЛШЕМ',m.b,260,'navy',610)}
  {f>=m.plus&&<div style={{position:'absolute',left:470,top:310,width:140,textAlign:'center',fontFamily:FONT,fontWeight:900,fontSize:150,lineHeight:1.1,transform:`scale(${sp(f,m.plus,8,230)}) rotate(${(1-sp(f,m.plus,11,130))*270}deg)`,...goldText}}>+</div>}
  {f>=m.eq&&<div style={{position:'absolute',left:440,top:478,width:200,textAlign:'center',fontFamily:FONT,fontWeight:900,fontSize:150,lineHeight:1,color:C.cream,textShadow:`0 0 40px ${C.gold}`,transform:`scale(${sp(f,m.eq,8,230)})`}}>=</div>}
  {f>=m.res&&<div style={{position:'absolute',left:60,top:620,width:960,height:290,borderRadius:56,overflow:'hidden',background:'linear-gradient(165deg,#FFF1D2,#DDB876 45%,#B98C4B)',boxShadow:`0 3px 0 #fff inset,0 16px 0 -2px #7c5b2b,0 50px 80px rgba(0,0,0,.6),0 0 ${90+30*Math.sin(f/4)}px ${C.gold}`,display:'grid',placeItems:'center',transform:`scale(${mix(2.3,1,res)}) rotate(${mix(-7,-1.5,res)}deg)`,filter:`blur(${Math.max(0,1-res)*12}px)`}}>
   <div style={{fontFamily:FONT,fontWeight:900,color:C.navy,textAlign:'center',letterSpacing:'-0.035em',lineHeight:1.0}}><div style={{fontSize:98}}>НАҚТЫ</div><div style={{fontSize:142}}>НӘТИЖЕ</div></div>
   <div style={{position:'absolute',top:-100,bottom:-100,width:150,left:lin(f,m.res+8,m.res+28,-300,1200),background:'linear-gradient(90deg,transparent,rgba(255,255,255,.85),transparent)',transform:'rotate(18deg)'}}/></div>}
  {f>=m.res&&<Stage x={0} y={200} w={1080} h={1100}><Burst f={f-m.res} n={70} power={1.5} seed={3}/></Stage>}</>}
 </div>};
const WowBg:React.FC<{f:number;w:number}>=({f,w})=>w<.001?null:<AbsoluteFill style={{background:`radial-gradient(900px 700px at 50% ${f<748?28:36}%,${f<748?'#6a2033':f<895?'#23675f':'#5a4d38'},transparent 72%),linear-gradient(180deg,#16263f,${C.navy} 55%,#0a1220)`}}>
 <div style={{position:'absolute',left:-700,right:-700,top:1120,height:1300,transform:'perspective(700px) rotateX(64deg)',transformOrigin:'50% 0',backgroundImage:`linear-gradient(${C.gold}66 3px,transparent 3px),linear-gradient(90deg,${C.gold}66 3px,transparent 3px)`,backgroundSize:'130px 130px',backgroundPosition:`50% ${(f*7)%130}px`,maskImage:'linear-gradient(180deg,transparent,#000 25%,transparent 85%)'}}/>
 {[0,1,2].map(i=><div key={i} style={{position:'absolute',left:-200+i*520,top:-300,width:180,height:1500,transform:`rotate(${-24+i*24+Math.sin(f/30+i)*6}deg)`,background:`linear-gradient(180deg,${C.gold}40,transparent 80%)`,filter:'blur(34px)'}}/>)}</AbsoluteFill>;
/* ---------- 7. CTA ---------- */
const S7:React.FC<{f:number}>=({f})=>{const g=K.cta;if(f<988)return null;const e=sp(f,g.card,14,120),fl=lin(f,g.plane,g.plane+26,0,1,(t:number)=>t*t*(1.6-.6*t)),press=f>=g.plane-6&&f<g.plane+4?.93:1,au=sp(f,g.author,13,150);
 const px=(t:number)=>862+t*260+Math.sin(t*Math.PI)*50,py=(t:number)=>1330-t*1480;
 return <>{f>=g.card&&<div style={{position:'absolute',inset:0,perspective:1500}}>
 <div style={{position:'absolute',left:64,top:1236,width:952,height:226,borderRadius:58,overflow:'hidden',transform:`translateY(${(1-e)*600}px)`,filter:'blur(16px)',opacity:.95}}><div style={{position:'absolute',left:-300,top:-650,width:1550,height:1550,background:`conic-gradient(from ${f*7}deg,transparent 0 12%,#FFE7B5 22%,${C.gold} 30%,transparent 42% 62%,#FFE7B5 72%,${C.gold} 80%,transparent 92%)`}}/></div>
 <Card tone="gold" x={76} y={1248} w={928} h={202} style={{display:'flex',alignItems:'center',padding:'0 34px 0 44px',transform:`translateY(${(1-e)*600}px) rotateX(${(1-e)*-50}deg)`}}>
 <div style={{flex:1,fontWeight:800,fontSize:41,lineHeight:1.2,letterSpacing:'-0.02em'}}><span style={goldText}>ҚМЖ</span> жазып отырған<br/>әріптесіңізге <span style={goldText}>жіберіңіз</span> <Heart s={44} k={1+.18*Math.max(0,Math.sin(f/4.2))}/></div>
 <div style={{width:130,height:130,borderRadius:42,display:'grid',placeItems:'center',background:'linear-gradient(160deg,#F6E3BC,#C2985A)',boxShadow:'0 9px 0 #7c5b2b,0 0 44px rgba(214,181,122,.65)',transform:`scale(${sp(f,g.card+8,9,200)*press*(1+.05*Math.sin(f/5))})`}}><div style={{opacity:f>=g.plane&&f<g.plane+22?0:1,transform:`translate(-4px,3px) rotate(${Math.sin(f/5)*7}deg) scale(${f>=g.plane+22?sp(f,g.plane+22):1})`}}><Plane s={82} c={C.navy}/></div></div></Card></div>}
 {fl>0&&fl<1&&<>{[...Array(16)].map((_,i)=>{const t=fl-i*.022;return t<=0?null:<div key={i} style={{position:'absolute',left:px(t)+40+(rnd(i)-.5)*26,top:py(t)+50+(rnd(i+9)-.5)*26,width:16-i*.7,height:16-i*.7,borderRadius:9,background:C.gold,opacity:.9-i*.05,boxShadow:`0 0 18px ${C.gold}`}}/>})}
 <div style={{position:'absolute',left:px(fl)-30,top:py(fl)-20,transform:`rotate(${mix(-50,18,fl)}deg) scale(${1+Math.sin(fl*Math.PI)*.9})`,filter:'drop-shadow(0 16px 18px rgba(0,0,0,.6))'}}><Plane s={130}/></div></>}
 {f>=g.author&&<div style={{position:'absolute',left:0,right:0,top:1494,textAlign:'center',opacity:au,transform:`translateY(${(1-au)*40}px)`,fontFamily:FONT,fontWeight:800,fontSize:38,color:C.cream,textShadow:'0 4px 14px #000'}}><span style={{color:C.gold}}>@</span>aray.beketayeva<div style={{margin:'10px auto 0',height:4,borderRadius:2,width:lin(f,g.author+4,g.author+20,0,330),background:C.gold}}/></div>}</>};
/* ---------- субтитр ---------- */
const Captions:React.FC<{f:number}>=({f})=>{const t=f/30+.03,l=LINES.find(l=>t>=l.w[0][1]&&t<l.end);if(!l)return null;const st=l.w[0][1];const top=f>=988?440:f>=234&&f<432?1522:1492;
 const big=f>=988;return <div style={{position:'absolute',left:60,right:60,top,display:'flex',flexWrap:'wrap',justifyContent:'center',gap:'4px 25px',fontFamily:FONT,fontWeight:800,fontSize:big?76:58,letterSpacing:'-0.025em',lineHeight:1.15}}>{l.w.map(([w,s,g],i)=>{const n=l.w[i+1]?.[1]??l.end,on=t>=s,act=on&&t<n,k=sp(f,Math.round(s*30)-1,11,260,.5);return <span key={i} style={{display:'inline-block',opacity:on?1:0,transform:`translateY(${(1-k)*34}px) scale(${mix(.7,1,k)*(act?1.015:1)})`,filter:`drop-shadow(0 3px 2px rgba(0,0,0,.85)) drop-shadow(0 8px 20px rgba(0,0,0,.8))`}}><span style={g?goldText:{color:act?'#fff':'rgba(248,245,239,.93)'}}>{w}</span></span>})}</div>};
export const Reel:React.FC=()=>{const f=useCurrentFrame(),cam=useCam(f),[h0,h1]=data.head[f],hx=(h0-430)*cam.s*.8,hy=(h1-735)*cam.s*.8;
 const fl=Math.max(lin(f,56,61,f>=56?.45:0,0),f>=74?lin(f,74,78,.25,0):0,f>=764?lin(f,764,769,.42,0):0,f>=944?lin(f,944,950,.45,0):0,f>=988?lin(f,988,992,.2,0):0);
 return <AbsoluteFill style={{background:C.navy,overflow:'hidden'}}>
 <WowBg f={f} w={cam.w}/>
 <Person f={f} cam={cam} behind={<><S1 f={f} hx={hx} hy={hy}/><S2 f={f}/></>}/>
 <AbsoluteFill style={{background:'radial-gradient(900px 1300px at 48% 52%,transparent 55%,rgba(5,9,18,.62))'}}/>
 {(f<690||f>980)&&<AbsoluteFill style={{background:'linear-gradient(180deg,transparent 66%,rgba(8,14,26,.72) 82%)'}}/>}
 <Dust f={f}/>
 <S3 f={f}/><S4 f={f}/><S5 f={f} hx={hx} hy={hy}/><S6 f={f}/><S7 f={f}/><Captions f={f}/>
 {[74,234,432,558,895,988].map(t=><Sweep key={t} f={f} at={t} o={t==432?1:.7}/>)}
 <AbsoluteFill style={{background:'#FFF6E0',opacity:fl,mixBlendMode:'screen'}}/>
 <AbsoluteFill style={{background:'#080d18',opacity:lin(f,1126,1135,0,.85)}}/>
 <Audio src={staticFile('mix.wav')}/></AbsoluteFill>};
