import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const page = fileURLToPath(new URL('./index.html',import.meta.url));
const port = Number(process.env.PORT || 3000);
const model = process.env.OPENAI_MODEL || 'gpt-5.4-mini';
const key = process.env.OPENAI_API_KEY;
function json(res,status,data) {
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify(data));
}
const server = http.createServer(async (req,res)=>{
  try {
    const path = new URL(req.url,'http://localhost').pathname;
    if (req.method==='GET' && (path==='/' || path==='/index.html')) {
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
      return res.end(await readFile(page));
    }
    if (req.method==='GET' && path==='/api/status') return json(res,200,{configured:!!key});
    if (req.method==='POST' && path==='/api/sample') {
      if (!key) return json(res,503,{error:'Set OPENAI_API_KEY on the server.'});
      let body='';
      for await (const chunk of req) {
        body+=chunk;
        if (body.length>100000) return json(res,413,{error:'Request too large.'});
      }
      let data;
      try { data=JSON.parse(body); } catch { return json(res,400,{error:'Invalid JSON.'}); }
      if (typeof data.prompt!=='string' || !data.prompt.length || data.prompt.length>90000)
        return json(res,400,{error:'Invalid prompt.'});
      const upstream=await fetch('https://api.openai.com/v1/responses',{
        method:'POST',
        headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
        body:JSON.stringify({model,input:data.prompt,store:false,text:{format:{type:'json_object'}}}),
        signal:AbortSignal.timeout(120000)
      });
      const result=await upstream.json();
      if (!upstream.ok) return json(res,502,{error:result.error?.message || 'OpenAI request failed.'});
      const text=(result.output||[]).filter(x=>x.type==='message')
        .flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('');
      if (!text) return json(res,502,{error:'OpenAI returned no text.'});
      return json(res,200,{text});
    }
    return json(res,404,{error:'Not found.'});
  } catch { if (!res.headersSent) json(res,502,{error:'Request failed. Check server connectivity and API configuration.'}); else res.end(); }
});
server.listen(port,process.env.HOST || (process.env.PORT ? '0.0.0.0' : '127.0.0.1'),()=>console.log('Match Oracle listening on port '+port));
