const {chromium}=require('playwright'),{serve}=require('./lib');const fs=require('fs');
(async()=>{const [,,mode,n,only,sh]=process.argv;const {s,url}=await serve();const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log(m.text()));
await p.goto(url+'broll.html');await p.waitForFunction('window.ready',null,{timeout:60000});fs.mkdirSync('broll',{recursive:true});const t=Date.now();
for(let i=0;i<+n;i++){if(only=='s'?i%3!=+sh:only&&i!=+only)continue;const d=await p.evaluate(([m,i,n])=>{draw(m,i,n);return document.querySelector('canvas').toDataURL('image/jpeg',.95)},[mode,i,+n]);fs.writeFileSync(`broll/${mode}${String(i).padStart(3,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}
console.log(mode,Date.now()-t,'ms');await b.close();s.close()})()
