const __APP=require('path').resolve(__dirname,'..','index.html');const __URL='file://'+__APP;const __TMP=require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/cdn\.jsdelivr\.net|raw\.githubusercontent\.com/,r=>r.abort());
await p.clock.install({time:new Date('2026-12-04T08:00:00')});
await p.addInitScript(()=>{localStorage.setItem('coach_tour_done','1');localStorage.setItem('coach_tips_off','1');localStorage.setItem('coach_api_key','sk-test');});
await p.goto(__URL);await p.waitForTimeout(500);
const E=(f,a)=>p.evaluate(f,a);const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)errs.push(m)};
await E(()=>{plan={title:'T',goal:'fitness',startDate:'2026-11-30',weeks:[{theme:'A',sessions:[{dow:5,focus:'Oberkörper',durationMin:30},{dow:0,focus:'Beine',durationMin:30}]},{theme:'B',sessions:[{dow:2,focus:'Ganzkörper',durationMin:30}]}]};savePlan();
  window.loadKey=()=>'sk-test';window.callAPI=async()=>JSON.stringify([{name:'Push-up',type:'reps',reps:10,sets:3,rest:60,muscles:['chest']},{name:'Klimmzug',type:'reps',reps:5,sets:3,rest:90,muscles:['back']}]);});
// generate for next week's Tuesday session from the plan screen
await E(async()=>{pendingPlanSession={wi:1,si:0};startPlanSession();await new Promise(r=>setTimeout(r,1500));});
ok(await E(()=>curSetup.fromSess&&curSetup.fromSess.wi===1&&curSetup.fromSess.si===0),'workout remembers its plan session');
await E(()=>openSaveForLater());await p.waitForTimeout(200);
ok(await E(()=>/Für diese Plan-Einheit erstellt/.test(document.getElementById('modal-save-later').textContent)&&/Di 8\.12\./.test(document.getElementById('modal-save-later').textContent)),'save modal offers that session');
await p.screenshot({path:require('path').join(__TMP,'savelater_src.png')});
await E(()=>attachWorkoutToSession(1,0,false));
ok(await E(()=>plan.weeks[1].sessions[0].savedWorkout.exercises.length===2),'saved to the Tuesday session');
// regenerate keeps the link
await E(async()=>{pendingPlanSession={wi:0,si:1};startPlanSession();await new Promise(r=>setTimeout(r,1200));window._genFromReview=true;await generateWorkout();});
ok(await E(()=>curSetup.fromSess&&curSetup.fromSess.si===1),'link survives "Neu generieren"');
// free workout: no link
await E(async()=>{await generateWorkout('Oberkörper, 20 Minuten');});
ok(await E(()=>!curSetup.fromSess),'free workout has no plan link');
// picker: tap opens details
await E(()=>{curExercises=[{name:'Push-up',type:'reps',reps:10,sets:3}];openAddExToWorkout();});await p.waitForTimeout(300);
const hasPicker=await E(()=>!!document.querySelector('#add-ex-list [role=button]'));
if(hasPicker){await E(()=>document.querySelector('#add-ex-list [role=button]').click());await p.waitForTimeout(200);ok(await E(()=>document.getElementById('modal-info').classList.contains('open')),'tap in picker opens details');}
else ok(false,'picker rows present');
console.log(errs.length?'ERRORS: '+errs.join(' | '):'ALL OK');await b.close();})();
