import React from "react"; import {AbsoluteFill} from "remotion"; import {Book,C,FONT,Gold3D,Off,Particles,Talk,abs} from "./lib";
export const Cover:React.FC=()=><Off.Provider value={0}><AbsoluteFill style={{background:C.navy}}>
  <Talk f={COVER_F}><AbsoluteFill style={{background:"rgba(14,26,48,.7)"}}/><AbsoluteFill style={{background:`radial-gradient(circle at 48% 40%,${C.gold}bb,transparent 50%)`}}/><Particles n={60} max={13}/></Talk>
  <AbsoluteFill style={{background:"linear-gradient(180deg,rgba(10,18,34,.75) 0,rgba(10,18,34,.35) 22%,transparent 32%,transparent 58%,rgba(10,18,34,.85) 86%,#0A1222 100%)"}}/>
  <div style={abs({left:0,right:0,top:256,textAlign:"center",fontFamily:FONT,fontWeight:900,fontSize:104,lineHeight:1.15,color:"#fff",letterSpacing:"-.02em",textShadow:"0 8px 30px rgba(0,0,0,.7)"})}>МҰҒАЛІМГЕ</div>
  <div style={abs({left:0,right:0,top:368,textAlign:"center"})}><Gold3D size={92} depth={10}>50 ДАЙЫН ПРОМПТ</Gold3D></div>
  <div style={abs({left:596,top:1110})}><Book w={390} ry={-24} rx={6} rz={4} sweepAt={-14}/></div>
  <div style={abs({left:70,top:1380,transform:"rotate(-4deg)"})}><Gold3D size={150} depth={14}>ТЕГІН</Gold3D></div>
</AbsoluteFill></Off.Provider>;
const COVER_F=6;
