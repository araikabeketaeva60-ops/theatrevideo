// node render.js all <out.mp4-part> from to | node render.js stills dir f1 f2 ...
const {chromium}=require('playwright'),{serve}=require('./lib');const fs=require('fs'),{spawn}=require('child_process');
(async()=>{const [,,mode,out,...a]=process.argv;const {s,url}=await serve();const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>{console.log('ERR',e.message)});await p.goto(url+'comp.html');await p.waitForFunction('window.ready',null,{timeout:30000});const t=Date.now();
if(mode=='events'){fs.writeFileSync(out,JSON.stringify(await p.evaluate('E')))}
else if(mode=='stills'){fs.mkdirSync(out,{recursive:true});for(const f of a){await p.evaluate(f=>render(f),+f);await p.screenshot({path:`${out}/${f.padStart(4,'0')}.jpg`,type:'jpeg',quality:90})}}
else{const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-vf','scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','10','-threads','1',out],{stdio:['pipe','inherit','inherit']});
 const end=Math.min(+a[1],await p.evaluate('total'));for(let f=+a[0];f<end;f++){await p.evaluate(f=>render(f),f);const d=await p.screenshot({type:'jpeg',quality:98});if(!ff.stdin.write(d))await new Promise(r=>ff.stdin.once('drain',r))}
 ff.stdin.end();await new Promise(r=>ff.on('close',r))}
console.log(mode,out,Date.now()-t,'ms');await b.close();s.close()})()
