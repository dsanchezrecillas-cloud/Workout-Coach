const __APP=require('path').resolve(__dirname,'..','index.html');
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');
(async()=>{
 let mode='stream',hits={edge:0,legacy:0};
 const srv=http.createServer((q,r)=>{
  if(q.url==='/api/ai'){hits.edge++;
    if(mode==='noedge'){r.writeHead(404,{'content-type':'text/html'});return r.end('<h1>404</h1>');}
    if(mode==='overload'&&hits.edge<2){r.writeHead(200,{'content-type':'text/event-stream'});r.write('event: error\ndata: {"type":"error","error":{"type":"overloaded_error","message":"Overloaded"}}\n\n');return r.end();}
    r.writeHead(200,{'content-type':'text/event-stream'});
    const ev=(o)=>`event: ${o.type}\ndata: ${JSON.stringify(o)}\n\n`;
    r.write(ev({type:'message_start',message:{model:'claude-sonnet-5-5'}}));
    const parts=['{"ok":','true,"t":"Hallo ','Welt"}'];let i=0;
    const iv=setInterval(()=>{if(i<parts.length){const s=ev({type:'content_block_delta',index:0,delta:{type:'text_delta',text:parts[i++]}});r.write(s.slice(0,7));setTimeout(()=>r.write(s.slice(7)),5);}else{clearInterval(iv);r.write(ev({type:'message_delta',delta:{stop_reason:'end_turn'}}));r.write(ev({type:'message_stop'}));r.end();}},20);
    return;}
  if(q.url==='/.netlify/functions/proxy'){hits.legacy++;r.writeHead(200,{'content-type':'application/json'});return r.end(JSON.stringify({model:'m',stop_reason:'end_turn',content:[{type:'text',text:'legacy ok'}]}));}
  r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync(__APP));
 }).listen(8791);
 const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/cdn\.jsdelivr|raw\.githubusercontent|fonts\./,r=>r.abort());
 await p.addInitScript(()=>{localStorage.setItem('coach_tour_done','1');localStorage.setItem('coach_api_key','sk-test');});
 await p.goto('http://localhost:8791/');await p.waitForTimeout(400);
 const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)errs.push(m)};
 ok(await p.evaluate(()=>callAPI([{role:'user',content:'x'}],100))==='{"ok":true,"t":"Hallo Welt"}','stream text assembled across split chunks');
 mode='overload';hits.edge=0;ok(await p.evaluate(()=>callAPI([{role:'user',content:'x'}],100))==='{"ok":true,"t":"Hallo Welt"}'&&hits.edge===2,'overload error retried');
 mode='noedge';ok(await p.evaluate(()=>callAPI([{role:'user',content:'x'}],100))==='legacy ok'&&hits.legacy===1,'falls back to legacy proxy');
 console.log(errs.length?'ERRORS: '+errs.join(' | '):'ALL OK');await b.close();srv.close();})();
