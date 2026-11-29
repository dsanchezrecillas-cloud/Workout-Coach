const __APP=require('path').resolve(__dirname,'..','index.html');const __URL='file://'+__APP;const __TMP=require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const now=Date.now(),D=864e5;
const log=[...Array(16)].map((_,i)=>({date:new Date(now-(i*5+1)*D).toISOString(),rpe:6+(i%3),durationMin:30,actualMin:25+i%5,muscles:['back'],exercises:[{name:'Kettlebell Rudern einarmig',type:'reps',reps:20,bilateral:true,trackWeight:true},{name:'Liegestütze',type:'reps',reps:10}],
  repLog:{'1_0_s1_L':10,'1_0_s1_R':10,'1_0_s1_w':i>8?10:i>3?12:16,'1_0_s2_L':9,'1_0_s2_R':9,'1_1_s1':10+(15-i)%4,'1_1_s2':10}})).reverse();
await p.addInitScript(([log])=>{localStorage.setItem('coach_tour_done','1');localStorage.setItem('coach_tips_off','1');localStorage.setItem('coach_prefs',JSON.stringify({coreSuggested:true,core:['Liegestütze']}));
 localStorage.setItem('coach_v5',JSON.stringify({version:5,data:log}));
 localStorage.setItem('coach_profile',JSON.stringify({name:'Dario',weightHistory:[{date:'2026-09-01',v:84.2},{date:'2026-10-01',v:83.1},{date:'2026-11-01',v:82.4}]}));},[log]);
await p.goto(__URL);await p.waitForTimeout(700);
const E=(f,a)=>p.evaluate(f,a);const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)errs.push(m)};
await E(()=>{show('s-analytics');analyticsRange('month');});await p.waitForTimeout(400);
ok(await E(()=>document.querySelectorAll('.stat-tile').length===5&&/82,4 kg/.test(document.querySelector('.stat-tile:last-of-type')?.textContent||document.getElementById('analytics-content').textContent)),'5 tiles incl. body weight');
await p.click('.stat-tile >> nth=1');await p.waitForTimeout(400);
ok(await E(()=>document.getElementById('modal-stat').classList.contains('open')&&/Wiederholungen/.test(document.getElementById('sd-title').textContent)&&document.querySelectorAll('#sd-chart-wrap rect').length>=12),'reps detail with 12 weekly bars');
await p.screenshot({path:require('path').join(__TMP,'stat_reps.png')});
await E(()=>setStatPer('month'));await p.waitForTimeout(200);
ok(await E(()=>/Monat/.test(document.getElementById('sd-kpis').textContent)&&document.querySelectorAll('#sd-list .sd-row').length>=2),'month view');
await E(()=>setStatPer('year'));ok(await E(()=>/Jahr/.test(document.getElementById('sd-kpis').textContent)),'year view');
await E(()=>{closeModal('modal-stat');openStatDetail('bw');setStatPer('month');});await p.waitForTimeout(200);
ok(await E(()=>/82,4 kg/.test(document.getElementById('sd-list').textContent)&&document.querySelector('#sd-chart-wrap svg path')),'body weight line');
await p.screenshot({path:require('path').join(__TMP,'stat_bw.png')});
// add body weight → daily, unlimited
await E(()=>{closeModal('modal-stat');openWeightLog();document.getElementById('weight-log-inp').value='81,9';saveWeightLog();});
ok(await E(()=>(loadProfile().weightHistory||[]).length===4),'weight entry added (kept history)');
// exercise detail with weight view
await E(()=>{closeModal('modal-weight');openExDetail('Kettlebell Rudern einarmig');});await p.waitForTimeout(200);
ok(await E(()=>/je Seite/.test(document.getElementById('exd-body').textContent)&&document.querySelectorAll('#exd-view .chip').length===2),'exercise detail reps per side + weight toggle');
await E(()=>setExdView('weight'));
ok(await E(()=>/Start[\s\S]*10 kg[\s\S]*Aktuell[\s\S]*16 kg/.test(document.getElementById('exd-body').textContent)),'weight progression start → current');
await p.screenshot({path:require('path').join(__TMP,'exdetail.png')});
console.log(errs.length?'ERRORS: '+errs.join(' | '):'ALL OK');await b.close();})();
