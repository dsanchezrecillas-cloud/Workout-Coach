const __APP=require('path').resolve(__dirname,'..','index.html');const __URL='file://'+__APP;const __TMP=require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install({time:new Date('2026-12-02T08:00:00')}); // Mittwoch
await p.addInitScript(()=>{localStorage.setItem('coach_tour_done','1');localStorage.setItem('coach_tips_off','1');});
await p.goto(__URL);await p.waitForTimeout(500);
const E=(f,a)=>p.evaluate(f,a);const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)errs.push(m)};
const mk=()=>E(()=>{plan={title:'Test',goal:'fitness',startDate:'2026-11-30',weeks:[
  {theme:'A',sessions:[{dow:3,focus:'Ganzkörper',durationMin:30,intensity:'medium'},{dow:5,focus:'Oberkörper',durationMin:30,intensity:'hard'},{dow:0,focus:'Unterkörper & Core',durationMin:30,intensity:'medium'}]},
  {theme:'B',sessions:[{dow:1,focus:'Ganzkörper',durationMin:30},{dow:3,focus:'Oberkörper',durationMin:30},{dow:5,focus:'Unterkörper & Core',durationMin:30}]},
  {theme:'C',sessions:[{dow:1,focus:'Ganzkörper',durationMin:30}]}]};savePlan();});
await mk();
ok(await E(()=>todayIso()==='2026-12-02'),'clock fixed to Wed 2.12.');
// pull: Fr–Mo away, slots Wed+Thu → 3 sessions become 2, Monday session moves to Tuesday
let r=await E(()=>{const r=awayPlan('2026-12-04','2026-12-07','pull');return {err:r.err,info:r.info,rows:r.rows.map(x=>[x.d,x.s.focus,x.s.durationMin,!!x.s.merged]),w0:r.p.weeks[0].sessions.filter(s=>!s.skipped).map(s=>[s.dow,s.focus,s.durationMin]),w1:r.p.weeks[1].sessions.filter(s=>!s.skipped).map(s=>s.dow),live:plan.weeks[0].sessions.length};});
console.log(JSON.stringify(r));
ok(!r.err&&r.w0.length===2,'3 sessions → 2 before trip');
ok(r.w0.map(x=>x[0]).join()==='3,4','on Wed and Thu');
ok(r.w0.some(x=>x[1]==='Oberkörper')&&r.w0.some(x=>x[1]==='Unterkörper & Core'),'back-to-back days split upper/lower');
ok(r.w0.every(x=>x[2]>=30&&x[2]<=55),'durations sensible');
ok(await E(()=>{const r=awayPlan('2026-12-04','2026-12-07','pull');return r.p.weeks[0].sessions.filter(s=>!s.skipped).every(s=>INT_LABELS[s.intensity||'medium']);}),'valid intensity labels');
ok(r.w1.join()==='2,3,5','next week Monday session moved to Tuesday');
ok(/3 Einheiten → 2/.test(r.info),'info text');
ok(r.live===3,'preview does not change the real plan');
// already trained today → only Thu left → everything merged into 1
await E(()=>{log.push({id:99,date:'2026-12-02T07:00:00',title:'x',exercises:[],durationMin:20});});
r=await E(()=>{const r=awayPlan('2026-12-04','2026-12-07','pull');return {w0:r.p.weeks[0].sessions.filter(s=>!s.skipped).map(s=>[s.dow,s.focus,s.durationMin])};});
console.log(JSON.stringify(r));
ok(r.w0.length===1&&r.w0[0][0]===4,'trained today → one merged session Thursday');
await E(()=>{log=log.filter(w=>w.id!==99);});
// travel + skip
r=await E(()=>{const t=awayPlan('2026-12-04','2026-12-07','travel');const s=awayPlan('2026-12-04','2026-12-07','skip');
  return {t:t.p.weeks[0].sessions.map(x=>[x.dow,!!x.travel,x.durationMin,(x.equipment||[]).join()]),tMon:t.p.weeks[1].sessions[0].travel,s0:s.p.weeks[0].sessions.filter(x=>!x.skipped).map(x=>x.dow),s1:s.p.weeks[1].sessions.filter(x=>!x.skipped).map(x=>x.dow)};});
console.log(JSON.stringify(r));
ok(r.t.filter(x=>x[1]).length===2&&r.t.every(x=>!x[1]||(x[2]<=20&&x[3]==='bodyweight')),'travel version for Fri+Sun');
ok(r.tMon===true,'travel version also for Monday in trip');
ok(r.s0.join()==='3'&&r.s1.join()==='2,3,5','skip drops Fri+Sun, Monday moves to Tuesday');
// none + errors
ok(await E(()=>awayPlan('2026-12-08','2026-12-08','pull').none===true),'no sessions in range → nothing to do');
ok(await E(()=>!!awayPlan('2026-11-20','2026-11-22','pull').err),'past range → error');
ok(await E(()=>!!awayPlan('2026-12-02','2026-12-06','pull').err),'no free day before trip → error');
// UI + apply + undo
await E(()=>{show('s-plan');renderPlanView(0);});await p.waitForTimeout(200);
ok(await E(()=>/Unterwegs\? Woche umplanen/.test(document.getElementById('plan-away').textContent)),'CTA on plan screen');
await E(()=>{openAway();setAway('from','2026-12-04');setAway('to','2026-12-07');setAway('mode','pull');});await p.waitForTimeout(200);
ok(await E(()=>document.getElementById('modal-away').classList.contains('open')&&/3 Einheiten → 2/.test(document.getElementById('away-body').textContent)),'modal shows preview');
await p.screenshot({path:require('path').join(__TMP,'away_modal.png')});
await E(()=>applyAway());await p.waitForTimeout(200);
ok(await E(()=>plan.away&&plan.away.mode==='pull'&&plan.weeks[0].sessions.filter(s=>!s.skipped).length===2&&!!plan._awayUndo),'applied + undo snapshot');
ok(await E(()=>JSON.parse(localStorage.getItem('coach_plan_v3')).away.to==='2026-12-07'),'persisted');
ok(await E(()=>/Unterwegs Fr 4\.12\./.test(document.getElementById('plan-away').textContent)&&/Rückgängig/.test(document.getElementById('plan-away').textContent)),'banner shown');
ok(await E(()=>/unterwegs/.test(awayCtxTxt())&&awayActive()),'coach context');
ok(await E(()=>missedSessions().length===0),'nothing counted as missed');
await p.screenshot({path:require('path').join(__TMP,'away_plan.png')});
await E(()=>undoAway());
ok(await E(()=>!plan.away&&plan.weeks[0].sessions.filter(s=>!s.skipped).length===3&&plan.weeks[0].sessions.map(s=>s.dow).join()==='3,5,0'),'undo restores plan');

// Empfehlungen + Verschieben + Deload
ok(await E(()=>awayRecommend('2026-12-04','2026-12-07').mode==='pull'),'short trip → recommend pull');
r=await E(()=>{const rc=awayRecommend('2026-12-04','2026-12-13');const x=awayPlan('2026-12-04','2026-12-13','shift');
  return {rc:rc.mode,info:x.info,weeks:x.p.weeks.length,rows:x.rows.map(o=>[o.d,o.s.focus]),w0:x.p.weeks[0].sessions.map(s=>s.dow),ins:x.p.weeks[1].travelWeek,w2:x.p.weeks[2].sessions.map(s=>s.dow)};});
console.log(JSON.stringify(r));
ok(r.rc==='shift','10-day trip → recommend shift');
ok(r.weeks===5&&r.ins===true,'two weeks inserted (10 days)');
ok(r.w0.join()==='3','pre-trip Wednesday stays');
ok(r.w2.join()==='5,0','Fri+Sun moved two weeks later');
ok(r.rows.every(o=>o[0]<'2026-12-04'||o[0]>'2026-12-13'),'no session inside the trip');
ok(/Ende So 20\.12\. → So 3\.1\./.test(r.info),'info shows new plan end: '+r.info);
await E(()=>{plan.weeks[1].theme='Deload';savePlan();});
r=await E(()=>{const rc=awayRecommend('2026-12-04','2026-12-13');const x=awayPlan('2026-12-04','2026-12-07','deload');const y=awayPlan('2026-12-04','2026-12-13','deload');window._y=[y.p.weeks[1].theme,y.info];
  return {rc:rc.mode,t0:x.p.weeks[0].theme,t1:x.p.weeks[1].theme,trav:x.p.weeks[0].sessions.filter(s=>s.travel).map(s=>s.intensity).join(),weeks:x.p.weeks.length,info:x.info};});
console.log(JSON.stringify(r));
ok(r.rc==='deload','long trip with deload ahead → recommend deload');
ok(/Deload/.test(r.t0)&&/statt Deload/.test(r.t1)&&r.weeks===3,'trip week becomes deload, deload week becomes normal, end unchanged');
ok(r.trav==='easy,easy','trip sessions easy travel versions');
ok(await E(()=>_y[0]==='Deload'&&/fällt in die Deload-Woche/.test(_y[1])),'trip covering the deload week keeps it');
await E(()=>{_away={from:'2026-12-04',to:'2026-12-13',mode:'pull',manual:false};renderAway();document.getElementById('modal-away').classList.add('open');});await p.waitForTimeout(150);
ok(await E(()=>/Empfohlen/.test(document.getElementById('away-body').textContent)&&/Reise als Deload-Woche/.test(document.getElementById('away-body').textContent)&&_away.mode==='deload'),'UI preselects recommendation');
await p.screenshot({path:require('path').join(__TMP,'away_rec.png')});
await E(()=>{setAway('mode','shift');});ok(await E(()=>_away.mode==='shift'&&_away.manual),'manual choice sticks');
await E(()=>closeModal('modal-away'));
console.log(errs.length?'ERRORS: '+errs.join(' | '):'ALL OK');await b.close();})();
