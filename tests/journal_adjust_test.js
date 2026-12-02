const __APP=require('path').resolve(__dirname,'..','index.html');const __URL='file://'+__APP;const __TMP=require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install({time:new Date('2026-12-02T08:00:00')});
await p.addInitScript(()=>{localStorage.setItem('coach_tour_done','1');localStorage.setItem('coach_tips_off','1');localStorage.setItem('coach_api_key','sk-test');});
await p.goto(__URL);await p.waitForTimeout(500);
const E=(f,a)=>p.evaluate(f,a);const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)errs.push(m)};
const setup=(prev)=>E(prev=>{plan={title:'T',goal:'fitness',startDate:'2026-11-30',weeks:[{theme:'A',sessions:[{dow:3,focus:'Drücken',durationMin:30,intensity:'medium'},{dow:5,focus:'Ziehen',durationMin:30},{dow:0,focus:'Beine',durationMin:30}]}]};savePlan();
  localStorage.setItem('coach_journal',JSON.stringify(prev||[]));window.loadKey=()=>'sk-test';},prev);
const say=(resp)=>E(async resp=>{window._pr=[];window.callAPI=async m=>{_pr.push(m[0].content);return JSON.stringify(resp);};document.getElementById('journal-input').value='Leichter Muskelkater in Brust und Rücken';await saveJournalEntry();const j=loadJournal();return j[j.length-1];},resp);
await setup([]);
let e=await say({message:'Trainier normal, wärm die Brust gut auf.',planShift:null,planPause:null,adjust:{muscles:['chest','back','toes'],lighter:true,avoid:false}});
ok(e.adjust&&e.adjust.muscles.join()==='chest,back'&&!e.planShift,'adjust parsed, invalid muscle dropped');
ok(await E(()=>/HEUTIGE PLAN-EINHEIT: .*Drücken.*Brust/.test(_pr[0])&&/LEICHTER \/ abklingender Muskelkater ist KEIN Grund/.test(_pr[0])),'prompt has session muscles and soreness rule');
ok(await E(()=>/Etwas leichter \+ gezielt aufwärmen/.test(document.getElementById('journal-list').textContent)&&!/Heute ohne/.test(document.getElementById('journal-list').textContent)),'buttons rendered (no avoid)');
await E(()=>show('s-journal'));await p.waitForTimeout(200);await p.screenshot({path:require('path').join(__TMP,'journal_adjust.png')});
await E(ts=>applyJournalAdjust(ts,'light'),e.ts);
ok(await E(()=>{const s=plan.weeks[0].sessions[0];return s.intensity==='easy'&&s.soreDate==='2026-12-02'&&s.soreWarmup.join()==='chest,back'&&s.soreLighter;}),'light: intensity down + warmup flags');
ok(await E(()=>loadJournal().slice(-1)[0].planApplied&&/leichter/.test(document.getElementById('journal-list').textContent)),'entry marked applied');
// generation prompt contains the adjustment
const gp=await E(async()=>{let got='';window.generateWorkout=x=>{got=x;};pendingPlanSession={wi:0,si:0};try{startPlanSession();}catch(e){}return got;});
ok(/HEUTE ANGEPASST \(leichter Muskelkater in Brust, Rücken\)/.test(gp)&&/eine Stufe leichter/.test(gp),'workout generation gets warm-up/lighter instruction');
// avoid
await setup([]);
e=await say({message:'x',adjust:{muscles:['chest'],lighter:true,avoid:true}});
ok(await E(()=>/Heute ohne Brust/.test(document.getElementById('journal-list').textContent)),'avoid button when AI flags it');
await E(ts=>applyJournalAdjust(ts,'avoid'),e.ts);
ok(await E(()=>{const s=plan.weeks[0].sessions[0];return s.refocused&&s.avoidMuscles.includes('chest')&&s.origFocus==='Drücken';}),'avoid: session refocused');
// shift guard: shifted yesterday → no shift button
await setup([{date:'2026-12-01',ts:1,text:'Muskelkater',ai:'x',planApplied:true,planShiftTo:'Mi'}]);
e=await say({message:'Verschieb lieber',planShift:1,adjust:{muscles:['chest'],lighter:true}});
ok(!e.planShift&&!!e.adjust,'no second shift in a row');
await E(()=>{const j=loadJournal();j.push({date:'2026-12-02',ts:5,text:'alt',ai:'x',planShift:1});localStorage.setItem('coach_journal',JSON.stringify(j));renderJournal();});
ok(await E(()=>!/auf morgen verschieben/.test(document.getElementById('journal-list').textContent)),'existing shift button hidden when blocked');
ok(await E(()=>/bereits verschoben/.test(_pr[0])),'prompt says shifting not possible');
// shift guard: trip ahead
await setup([]);await E(()=>{plan.away={from:'2026-12-04',to:'2026-12-07',mode:'pull'};savePlan();});
e=await say({message:'x',planShift:1});
ok(!e.planShift,'no shift with trip ahead');
// allowed normally
await setup([]);e=await say({message:'x',planShift:1});
ok(e.planShift===1,'shift still possible normally');
console.log(errs.length?'ERRORS: '+errs.join(' | '):'ALL OK');await b.close();})();
