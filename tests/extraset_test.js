const __APP=require('path').resolve(__dirname,'..','index.html');const __URL='file://'+__APP;const __TMP=require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/cdn\.jsdelivr\.net|raw\.githubusercontent\.com/,r=>r.abort());
await p.addInitScript(()=>{localStorage.setItem('coach_tour_done','1');localStorage.setItem('coach_tips_off','1');localStorage.setItem('coach_prefs',JSON.stringify({coreSuggested:true}));localStorage.setItem('coach_voice','0');});
await p.goto(__URL);await p.waitForTimeout(500);
const E=(f,a)=>p.evaluate(f,a);const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)errs.push(m)};
const btn=()=>E(()=>{const b=document.getElementById('addset-btn');return b.style.display==='none'?'':b.textContent;});
const done=()=>E(()=>{repsDone();clearInterval(tIv);});const next=()=>E(()=>{tLeft=1;advance();clearInterval(tIv);});
// --- Sätze
await E(()=>{curExercises=[{name:'Push-up',type:'reps',reps:10,sets:2,rest:30},{name:'Klimmzug',type:'reps',reps:5,sets:2,rest:30}];wuExercises=[];curSetup={muscles:['chest'],durationMin:20,trainingMode:'sets',_readyDone:true};startWorkout();startTimer();clearInterval(tIv);updateTimer();});
ok(await btn()==='','hidden in first set');
await done();await next();
ok(await E(()=>tIdx===0&&tSet===2)&&await btn()==='+ Satz','shown in last set');
await E(()=>toggleExtraSet());
ok(await E(()=>curExercises[0].sets===3&&curExercises[0].extraSets===1)&&await btn()==='− Satz','added, undo offered');
await E(()=>toggleExtraSet());ok(await E(()=>curExercises[0].sets===2&&!curExercises[0].extraSets)&&await btn()==='+ Satz','undo works');
await E(()=>toggleExtraSet());await done();
ok(await btn()==='− Satz','undo still possible in the rest before the extra set');
await next();
ok(await E(()=>tIdx===0&&tSet===3)&&await btn()==='+ Satz','extra set runs, can add another');
await done();await next();ok(await E(()=>tIdx===1&&tSet===1),'then next exercise');
await E(()=>{tReps['1_0_s3']=8;});
// --- Supersatz
await E(()=>{curExercises=[{name:'Rudern',type:'reps',reps:10,sets:2,rest:30,group:'A'},{name:'Drücken',type:'reps',reps:10,sets:2,rest:30,group:'A'},{name:'Plank',type:'hold',duration:30,sets:1,rest:30}];wuExercises=[];curSetup={muscles:['back'],durationMin:20,trainingMode:'sets',_readyDone:true};startWorkout();startTimer();clearInterval(tIv);updateTimer();});
ok(await E(()=>!!_groupRange(0)),'superset detected');
await done();await next();await done();await next();
ok(await E(()=>tIdx===0&&tSet===2)&&await btn()==='+ Satz','superset last round: button');
await E(()=>toggleExtraSet());ok(await E(()=>curExercises[0].sets===3&&curExercises[1].sets===3),'whole superset gets +1');
await done();await next();ok(await E(()=>tIdx===1&&tSet===2),'rotation continues');
await done();await next();ok(await E(()=>tIdx===0&&tSet===3),'extra superset round');
await done();await next();await done();await next();ok(await E(()=>tIdx===2),'then after the group');
// --- Zirkel
await E(()=>{curExercises=[{name:'Swing',type:'reps',reps:15,sets:1,rest:20},{name:'Squat',type:'reps',reps:15,sets:1,rest:20}];wuExercises=[];curSetup={muscles:['legs'],durationMin:20,trainingMode:'circuit',format:'rounds',rounds:2,exRest:true,roundRest:true,_readyDone:true};startWorkout();startTimer();clearInterval(tIv);updateTimer();});
ok(await btn()==='','circuit round 1: hidden');
for(let i=0;i<2;i++){await done();await next();}await next();
ok(await E(()=>tRound===2)&&await btn()==='+ Runde','last round: + Runde');
await E(()=>toggleExtraSet());ok(await E(()=>curSetup.rounds===3),'round added');
for(let i=0;i<2;i++){await done();await next();}
ok(await E(()=>tStatus==='round_rest'||tRound===3),'continues into round 3');
// EMOM: no button
await E(()=>{curExercises=[{name:'Swing',type:'reps',reps:10,sets:1}];wuExercises=[];curSetup={muscles:['legs'],durationMin:12,trainingMode:'circuit',format:'emom',emomMin:6,_readyDone:true};startWorkout();startTimer();clearInterval(tIv);updateTimer();});
ok(await btn()==='','no button for EMOM');
console.log(errs.length?'ERRORS: '+errs.join(' | '):'ALL OK');await b.close();})();
