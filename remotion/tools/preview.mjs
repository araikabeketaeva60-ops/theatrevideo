// node tools/preview.mjs out.jpg 10,20,30  -> бақылау парағы (contact sheet) үшін кадрлар
import {bundle} from "@remotion/bundler"; import {openBrowser,renderStill,selectComposition} from "@remotion/renderer"; import path from "path"; import fs from "fs";
const [dir,list]=process.argv.slice(2); fs.mkdirSync(dir,{recursive:true}); const ex=process.env.REMOTION_CHROME;
const serveUrl=await bundle({entryPoint:path.resolve("src/index.ts")}); const o={serveUrl,browserExecutable:ex};
const br=await openBrowser("chrome",{browserExecutable:ex}); const composition=await selectComposition({...o,id:"Reel",puppeteerInstance:br});
const q=list.split(",").map(Number); await Promise.all([0,1,2].map(async()=>{while(q.length){const frame=q.shift(); await renderStill({...o,composition,frame,puppeteerInstance:br,imageFormat:"jpeg",jpegQuality:88,scale:.5,output:`${dir}/${String(frame).padStart(3,"0")}.jpg`});}})); await br.close({silent:true});
