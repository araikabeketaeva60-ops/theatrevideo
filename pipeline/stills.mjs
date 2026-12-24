// node pipeline/stills.mjs <outDir> 12,40,... — жылдам тексеру кадрлары
import {bundle} from '@remotion/bundler';import {selectComposition,renderStill,openBrowser} from '@remotion/renderer';import path from 'path';
const [,,out,list]=process.argv;const be=process.env.CHROME||null,ch={gl:'swangle'};
const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts'),symlinkPublicDir:true});
const b=await openBrowser('chrome',{browserExecutable:be,chromiumOptions:ch});
const composition=await selectComposition({serveUrl,id:'Reel',puppeteerInstance:b,browserExecutable:be,chromiumOptions:ch});
const q=list.split(',').map(Number);await Promise.all([0,1,2,3].map(async()=>{let f;while((f=q.shift())!==undefined)await renderStill({serveUrl,composition,frame:f,output:`${out}/${String(f).padStart(4,'0')}.jpg`,imageFormat:'jpeg',scale:.5,puppeteerInstance:b,browserExecutable:be,chromiumOptions:ch,onBrowserLog:l=>l.type=='error'&&console.log(f,l.text.slice(0,300))})}));
await b.close({silent:true});process.exit(0);
