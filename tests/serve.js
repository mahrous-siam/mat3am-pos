const http=require('http'),fs=require('fs'),path=require('path');
const root=__dirname;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.ttf':'font/ttf','.png':'image/png','.svg':'image/svg+xml'};
http.createServer((req,res)=>{
  const u=decodeURIComponent(req.url.split('?')[0]);
  let f=path.join(root,u);
  if(!fs.existsSync(f)||fs.statSync(f).isDirectory())f=path.join(root,'index.html');
  const b=fs.readFileSync(f);
  res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});
  res.end(b);
}).listen(8099,()=>console.log('http://localhost:8099'));
