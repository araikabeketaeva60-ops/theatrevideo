import {spring,interpolate,Easing} from 'remotion';
export const C={navy:'#101C30',gold:'#D6B57A',cream:'#F8F5EF',red:'#FF4B4B',green:'#3DDC84'};
export const FONT='Montserrat, sans-serif';
export const sp=(f:number,at:number,damping=13,stiffness=170,mass=.7)=>f<at?0:spring({frame:f-at,fps:30,config:{damping,stiffness,mass}});
export const lin=(f:number,a:number,b:number,x=0,y=1,e:any=Easing.inOut(Easing.cubic))=>interpolate(f,[a,b],[x,y],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:e});
export const rnd=(s:number)=>{const x=Math.sin(s*127.1+11.7)*43758.5453;return x-Math.floor(x)};
export const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
/** соққы дірілі */
export const shake=(f:number,hits:[number,number][])=>{let x=0,y=0;for(const[h,a]of hits){const d=f-h;if(d>=0&&d<12){const k=a*Math.exp(-d*.38);x+=k*Math.sin(d*2.7+h);y+=k*Math.cos(d*3.3+h*2)}}return{x,y}};
