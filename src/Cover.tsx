import React from 'react';import {AbsoluteFill,Img,staticFile} from 'remotion';import {C,FONT} from './util';import {goldText,depth} from './ui';
const T:React.FC<{t:string;s:number;gold?:boolean}>=({t,s,gold})=><div style={{position:'relative',display:'inline-block',fontFamily:FONT,fontWeight:900,fontSize:s,letterSpacing:'-0.045em',lineHeight:1,whiteSpace:'pre'}}><span style={{position:'absolute',left:0,top:0,color:gold?'#6f5227':'#59657d',textShadow:depth(gold?'#6f5227':'#3f4a61',12)}}>{t}</span><span style={{position:'relative',...(gold?goldText:{color:C.cream})}}>{t}</span></div>;
/** Мұқаба: маңыздысы профиль торындағы 3:4 қиындыға (y 240–1680) сияды */
export const Cover:React.FC=()=>{const s=1.27,ty=-178,tx=-20;const im=(src:string,top:number)=><Img src={staticFile(src)} style={{position:'absolute',left:0,top:0,width:1080,transformOrigin:'0 0',transform:`translate(${tx}px,${ty+top*s}px) scale(${s})`,filter:'brightness(1.22) contrast(1.06) saturate(1.08)'}}/>;
 return <AbsoluteFill style={{background:'#05070c',overflow:'hidden'}}>{im('frames/bg/1084.jpg',0)}
 <AbsoluteFill style={{background:'linear-gradient(180deg,rgba(3,5,10,.55),transparent 42%,transparent 66%,rgba(3,5,10,.85) 86%)'}}/>
 <div style={{position:'absolute',left:0,right:0,top:320,display:'flex',justifyContent:'center',alignItems:'center',gap:26}}><T t="ОҚУ" s={126}/>
 <div style={{width:122,height:122,borderRadius:40,background:'linear-gradient(160deg,#ff6a6a,#d92a35)',boxShadow:'0 10px 0 #7d0f1c,0 0 60px rgba(255,75,75,.75)',transform:'rotate(-6deg)',display:'grid',placeItems:'center'}}><svg width="84" height="84" viewBox="0 0 24 24" stroke="#fff" strokeWidth="3.6" strokeLinecap="round"><path d="M4 9h16M4 15.500h16M16 3.500 8 20.500"/></svg></div><T t="САБАҚ" s={126}/></div>
 <div style={{position:'absolute',left:0,right:0,top:482,textAlign:'center'}}><T t="МАҚСАТЫ" s={172} gold/></div>
 {im('frames/fg/1084.webp',620)}
 <div style={{position:'absolute',left:0,right:0,top:1440,display:'flex',flexDirection:'column',alignItems:'center',gap:24,fontFamily:FONT}}>
 <div style={{padding:'20px 46px 24px',borderRadius:44,background:'linear-gradient(170deg,#FFF0CE,#C99F5E)',boxShadow:'0 11px 0 #7c5b2b,0 26px 50px rgba(0,0,0,.7),0 0 60px rgba(214,181,122,.45)',color:C.navy,fontWeight:900,fontSize:68,letterSpacing:'-0.035em',transform:'rotate(-1.5deg)'}}>Айырмашылығы неде?</div>
 <div style={{fontWeight:800,fontSize:42,color:C.cream,letterSpacing:'-0.01em',textShadow:'0 4px 14px #000'}}>ҚМЖ жазатын мұғалімдерге</div></div></AbsoluteFill>};
