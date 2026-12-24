import React,{useLayoutEffect,useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {Font} from 'three/examples/jsm/loaders/FontLoader.js';
import {TextGeometry} from 'three/examples/jsm/geometries/TextGeometry.js';
import glyphs from './glyphs.json';
import {C,rnd,sp,lin,mix} from './util';
type V=[number,number,number];
const FOV=28;
const Env=()=>{const{gl,scene}=useThree();useLayoutEffect(()=>{const p=new THREE.PMREMGenerator(gl);scene.environment=p.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.68;gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=.92},[gl,scene]);return null};
/** 100px = 1 бірлік, ортасы (0,0) */
export const Stage:React.FC<{x:number;y:number;w:number;h:number;children:React.ReactNode;style?:React.CSSProperties}>=({x,y,w,h,children,style})=>(
<div style={{position:'absolute',left:x,top:y,width:w,height:h,filter:'drop-shadow(0 26px 26px rgba(0,0,0,.55))',...style}}>
<ThreeCanvas width={w} height={h} gl={{alpha:true,antialias:true}} camera={{fov:FOV,position:[0,0,(h/200)/Math.tan(FOV*Math.PI/360)],near:.1,far:200}}>
<Env/><ambientLight intensity={.12}/><directionalLight position={[4,7,8]} intensity={1.5} color="#fff3dc"/><directionalLight position={[-6,2,-3]} intensity={2} color="#7fa8ff"/><pointLight position={[3,-2,5]} intensity={14} color={C.gold}/>
{children}</ThreeCanvas></div>);
const Gold=(p:any)=><meshStandardMaterial color="#EBC47C" metalness={.82} roughness={.27} emissive="#7a4f18" emissiveIntensity={.42} {...p}/>;
const box=(w:number,h:number,d:number,r=.1)=>new RoundedBoxGeometry(w,h,d,4,r);
const RB:React.FC<{s:V;r?:number;p?:V;rot?:V;c:string;m?:number;ro?:number;e?:string;ei?:number}>=({s,r=.1,p=[0,0,0],rot=[0,0,0],c,m=0,ro=.5,e='#000',ei=0})=>{const g=useMemo(()=>box(s[0],s[1],s[2],r),[]);return <mesh geometry={g} position={p} rotation={rot}><meshStandardMaterial color={c} metalness={m} roughness={ro} emissive={e} emissiveIntensity={ei}/></mesh>};
const font=new Font(glyphs as any);
export const Glyph:React.FC<{ch:string;size:number;color?:string;depth?:number;opacity?:number}>=({ch,size,color='#EBC47C',depth=.3})=>{
 const g=useMemo(()=>{const t=new TextGeometry(ch,{font,size,depth:size*depth,curveSegments:14,bevelEnabled:true,bevelThickness:size*.035,bevelSize:size*.025,bevelSegments:5});t.center();return t},[ch,size]);
 return <mesh geometry={g}><Gold color={color}/></mesh>};
export const G:React.FC<{p:V;rot?:V;s?:number;children:React.ReactNode}>=({p,rot=[0,0,0],s=1,children})=>s<.001?null:<group position={p} rotation={rot} scale={s}>{children}</group>;

export const Bed:React.FC=()=>{
 const quilt=useMemo(()=>{const g=new THREE.PlaneGeometry(2.15,1.75,60,50);g.rotateX(-Math.PI/2);const a=g.attributes.position as THREE.BufferAttribute;
  for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i);let y=.17+.11*Math.sin(x*4.1+z*2.2)+.08*Math.sin(z*6.3-x*3.1)+.05*Math.sin(x*11+z*7);y+=.16*Math.exp(-((x+.35)**2+(z+.3)**2)*3);const ed=Math.max(Math.abs(x)-.92,0)*2.6+Math.max(z-.62,0)*2.2;y-=ed*ed*1.4+ed*.35;y=Math.max(y,-.42);a.setXYZ(i,x+.09*Math.sin(z*5),y,z+.12*Math.sin(x*4+1))}
  g.computeVertexNormals();return g},[]);
 return <group>
 <RB s={[2.2,.35,3]} c="#8A5A34" p={[0,-.42,0]} ro={.45}/>
 <RB s={[2.4,1.7,.2]} c="#9C6A3E" p={[0,.15,-1.5]} ro={.4} r={.09}/>
 <RB s={[1.9,1.1,.1]} c={C.gold} m={.3} p={[0,.3,-1.38]} r={.05}/>
 <RB s={[2.08,.42,2.85]} c="#F8F5EF" p={[0,-.08,.02]} r={.16} ro={.8}/>
 <RB s={[.95,.28,.6]} c="#ffffff" p={[-.5,.28,-1]} rot={[.25,.35,.2]} r={.13} ro={.9}/>
 <RB s={[.95,.28,.6]} c="#E9DCC3" p={[.45,.42,-.75]} rot={[-.3,-.7,-.35]} r={.13} ro={.9}/>
 <mesh geometry={quilt} position={[.12,.12,.55]} rotation={[0,.22,0]}><meshStandardMaterial color="#4F78C4" roughness={.85} side={THREE.DoubleSide}/></mesh>
 {([[-1.05,1.3],[1.05,1.3]] as const).map(([x,z],i)=><mesh key={i} position={[x*.9,-.75,z]}><cylinderGeometry args={[.09,.07,.35,20]}/><Gold/></mesh>)}
 </group>};
export const Phone:React.FC<{f:number}>=({f})=><group>
 <RB s={[1.5,3,.2]} r={.09} c="#D6B57A" m={.9} ro={.25}/><RB s={[1.38,2.86,.05]} r={.02} c="#0b1424" p={[0,0,.1]} e="#1d3a78" ei={.9}/>
 <RB s={[.42,.1,.03]} r={.015} c="#000" p={[0,1.28,.13]}/>
 {[0,1,2].map(i=>{const k=sp(f,3+i*4);return <G key={i} p={[mix(.5,.0,k),.78-i*.62,.2+.12*k]} s={k}><RB s={[1.2,.48,.08]} r={.035} c={i==1?'#D6B57A':'#F8F5EF'} e={i==1?'#D6B57A':'#F8F5EF'} ei={.25}/><mesh position={[-.4,0,.07]}><circleGeometry args={[.13,24]}/><meshBasicMaterial color={['#3DDC84','#101C30','#FF4B4B'][i]}/></mesh><RB s={[.55,.07,.02]} r={.009} p={[.14,.08,.06]} c="#101C30"/><RB s={[.38,.06,.02]} r={.009} p={[.06,-.08,.06]} c="#8b93a3"/></G>})}
</group>;

export const Cup:React.FC<{clean:number;tint?:string}>=({clean,tint='#F8F5EF'})=>{
 const g=useMemo(()=>new THREE.LatheGeometry(new THREE.SplineCurve([[.001,-.6],[.34,-.6],[.4,-.56],[.44,-.47],[.57,-.25],[.67,.08],[.72,.42],[.74,.6],[.71,.625],[.67,.58],[.64,.4],[.57,0],[.44,-.32],[.2,-.45],[.001,-.46]].map(([x,y])=>new THREE.Vector2(x,y))).getPoints(90),64),[]);
 const stains=useMemo(()=>[...Array(9)].map((_,i)=>({a:-1.3+rnd(i)*2.6,y:-.3+rnd(i+20)*.75,s:.06+rnd(i+40)*.09})),[]);
 const col=new THREE.Color('#b89f7e').lerp(new THREE.Color(tint),clean);
 return <group><mesh geometry={g}><meshPhysicalMaterial color={col} roughness={mix(.75,.16,clean)} clearcoat={clean} clearcoatRoughness={.1} side={THREE.DoubleSide}/></mesh>
 <mesh position={[0,.605,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.715,.028,12,64]}/><Gold/></mesh>
 <mesh position={[0,.1,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.683,.016,10,64]}/><Gold/></mesh>
 <mesh position={[.78,.1,0]} rotation={[0,0,-.12]}><torusGeometry args={[.27,.07,16,40]}/><meshPhysicalMaterial color={col} roughness={mix(.75,.16,clean)} clearcoat={clean}/></mesh>
 {clean<.98&&stains.map((s,i)=>{const r=.6+.17*(s.y+.1);return <mesh key={i} position={[Math.sin(s.a)*r,s.y,Math.cos(s.a)*r]} scale={[1,1.3,.4]}><sphereGeometry args={[s.s*(1-clean),14,10]}/><meshStandardMaterial color="#5a3a1f" roughness={.9}/></mesh>})}</group>};
export const Water:React.FC<{f:number;x:number}>=({f,x})=><group>{f>-1&&f<34&&[...Array(26)].map((_,i)=>{const t=(f-i*.55)/30;if(t<0||t>.62)return null;const a=rnd(i+x)*6.28,v=1.3+rnd(i+x+50)*1.9,vy=1.6+rnd(i+x+90)*1.9;return <mesh key={i} position={[x+Math.cos(a)*v*t,.35+vy*t-7.5*t*t,.5+Math.sin(a)*v*t]} scale={(.05+.08*rnd(i+7))*lin(t,.4,.62,1,0)}><sphereGeometry args={[1,14,12]}/><meshPhysicalMaterial color="#9fd4ff" roughness={.05} metalness={.1} transparent opacity={.85} emissive="#3b8fe0" emissiveIntensity={.35}/></mesh>})}
 {[...Array(9)].map((_,i)=>{const t=f/30-i*.05;if(t<0||t>.85)return null;return <mesh key={'b'+i} position={[x-.6+rnd(i+x*3)*1.2,-.2+t*1.5+.2*rnd(i),.75]} scale={(.08+.1*rnd(i+3))*Math.sin(Math.min(1,t/.85)*Math.PI)}><sphereGeometry args={[1,20,16]}/><meshPhysicalMaterial color="#ffffff" transparent opacity={.45} roughness={0} metalness={.2}/></mesh>})}</group>;
export const Shelf:React.FC<{w:number}>=({w})=><group><RB s={[w,.2,1.7]} c="#8A5A34" ro={.4} r={.07}/><RB s={[w+.02,.06,.05]} c={C.gold} m={.9} ro={.25} p={[0,0,.86]} r={.02}/></group>;

export const Book:React.FC<{open:number;flip:number}>=({open,flip})=>{
 const page=useMemo(()=>{const g=new THREE.BoxGeometry(1.5,.16,2,24,1,1);g.translate(.75,.1,0);const a=g.attributes.position as THREE.BufferAttribute;for(let i=0;i<a.count;i++){const x=a.getX(i);a.setY(i,a.getY(i)+.13*Math.sin(Math.min(1,x/1.5)*Math.PI*.95))}g.computeVertexNormals();return g},[]);
 const leaf=useMemo(()=>{const g=new THREE.PlaneGeometry(1.45,1.95,20,1);g.rotateX(-Math.PI/2);g.translate(.725,.24,0);const a=g.attributes.position as THREE.BufferAttribute;for(let i=0;i<a.count;i++){a.setY(i,a.getY(i)+.15*Math.sin(a.getX(i)/1.45*Math.PI))}g.computeVertexNormals();return g},[]);
 const lines=(k:number)=>[...Array(6)].map((_,i)=><mesh key={i} position={[k*.75,.345-.02*Math.abs(i-2.5)*0,-.72+i*.28]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[i%3==2?.6:1,.055]}/><meshBasicMaterial color={i==1?'#C9973F':'#8b93a3'}/></mesh>);
 const a=(1-open)*1.45;
 return <group>{[1,-1].map(k=><group key={k} rotation={[0,0,k*a]}><group scale={[k,1,1]}><mesh geometry={page}><meshStandardMaterial color="#F8F5EF" roughness={.8} side={THREE.DoubleSide}/></mesh><mesh position={[.79,-.02,0]}><boxGeometry args={[1.62,.07,2.15]}/><meshStandardMaterial color="#24427c" roughness={.4}/></mesh></group>{open>.9&&lines(k)}</group>)}
 {flip>0&&flip<1&&<mesh geometry={leaf} rotation={[0,0,flip*Math.PI]}><meshStandardMaterial color="#fffaf0" side={THREE.DoubleSide} roughness={.8}/></mesh>}</group>};
export const Compass:React.FC<{needle:number}>=({needle})=><group>
 <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[1,1,.26,72]}/><Gold/></mesh>
 <mesh position={[0,0,.13]}><torusGeometry args={[.94,.09,18,72]}/><Gold/></mesh>
 <mesh position={[0,0,.135]}><circleGeometry args={[.88,64]}/><meshBasicMaterial color="#1b3157"/></mesh>
 {[...Array(24)].map((_,i)=><mesh key={i} position={[Math.sin(i*Math.PI/12)*.76,Math.cos(i*Math.PI/12)*.76,.145]} rotation={[0,0,-i*Math.PI/12]}><planeGeometry args={[i%6?.02:.055,i%6?.09:.17]}/><meshBasicMaterial color={i%6?'#F8F5EF':C.gold}/></mesh>)}
 <group rotation={[0,0,needle]} position={[0,0,.23]}><mesh position={[0,.31,0]} scale={[1,1,.35]}><coneGeometry args={[.12,.62,4]}/><meshStandardMaterial color="#FF4B4B" emissive="#FF4B4B" emissiveIntensity={.3} roughness={.3}/></mesh><mesh position={[0,-.31,0]} rotation={[0,0,Math.PI]} scale={[1,1,.35]}><coneGeometry args={[.12,.62,4]}/><meshStandardMaterial color="#F8F5EF" roughness={.3}/></mesh><mesh><sphereGeometry args={[.09,20,16]}/><Gold/></mesh></group>
 <mesh position={[0,1.15,0]}><torusGeometry args={[.16,.05,14,30]}/><Gold/></mesh></group>;

export const Target:React.FC=()=><group>{[1.5,1.2,.9,.6,.3].map((r,i)=><mesh key={i} position={[0,0,i*.05]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[r,r,.16,80]}/>{i==4?<Gold/>:<meshStandardMaterial color={i%2?'#F8F5EF':'#D93A3A'} roughness={.38}/>}</mesh>)}
 <mesh position={[0,0,-.02]}><torusGeometry args={[1.52,.07,16,90]}/><Gold/></mesh></group>;
export const Arrow:React.FC=()=><group rotation={[Math.PI/2,0,0]}>{/* ұшы -> -z */}
 <mesh position={[0,1.35,0]}><cylinderGeometry args={[.045,.045,2.6,16]}/><meshStandardMaterial color="#F8F5EF" roughness={.4}/></mesh>
 <mesh rotation={[Math.PI,0,0]}><coneGeometry args={[.12,.32,20]}/><Gold/></mesh>
 {[0,1,2].map(i=><group key={i} rotation={[0,i*2.094,0]}><mesh position={[.15,2.4,0]}><boxGeometry args={[.24,.55,.03]}/><meshStandardMaterial color={i?C.gold:'#3DDC84'} roughness={.4}/></mesh></group>)}</group>;
/** Алтын ұшқындар */
export const Burst:React.FC<{f:number;n?:number;color?:string;seed?:number;power?:number}>=({f,n=34,color=C.gold,seed=1,power=1})=>f<0||f>34?null:<group>{[...Array(n)].map((_,i)=>{const t=f/30,a=rnd(i+seed)*6.283,b=(rnd(i+seed+60)-.35)*1.6,v=(2.5+rnd(i+seed+99)*6)*power,k=1-Math.exp(-t*3.2);return <mesh key={i} position={[Math.cos(a)*v*k*.8,Math.sin(a)*v*k*.6+b*t-2*t*t,b*k*2]} rotation={[f*.2+i,f*.13,i]} scale={(.05+.09*rnd(i))*(1-t/1.15)}><boxGeometry args={[1,1.8,.25]}/><Gold color={i%4==0?'#F8F5EF':color} emissive={color} emissiveIntensity={.35}/></mesh>})}</group>;
