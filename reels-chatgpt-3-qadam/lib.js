const http=require('http'),fs=require('fs'),path=require('path');
const ty={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.woff2':'font/woff2'};
exports.serve=()=>new Promise(r=>{const s=http.createServer((q,a)=>{const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){a.writeHead(404);return a.end()}a.writeHead(200,{'content-type':ty[path.extname(f)]||'text/plain'});a.end(d)})}).listen(0,'127.0.0.1',()=>r({s,url:`http://127.0.0.1:${s.address().port}/`}))});
