const __APP=require('path').resolve(__dirname,'..','index.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/cdn\.jsdelivr|raw\.githubusercontent|fonts\.|google/,r=>r.abort());
await p.addInitScript(()=>{localStorage.setItem('coach_tour_done','1');localStorage.setItem('coach_tips_off','1');localStorage.setItem('coach_prefs',JSON.stringify({coreSuggested:true}));localStorage.setItem('coach_voice','0');});
await p.goto('file://'+__APP);await p.waitForTimeout(400);
const E=(f,a)=>p.evaluate(f,a);const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)errs.push(m)};
await E(()=>{curExercises=[{name:'Swing',type:'reps',reps:10,sets:1},{name:'Klimmzug',type:'reps',reps:5,sets:1},{name:'Rudern',type:'reps',reps:10,sets:1,bilateral:true}];wuExercises=[];curSetup={muscles:['back'],trainingMode:'circuit',format:'ladder'};showReview();setLadder('pyr2');window._revOpen=1;showReview();});
await E(()=>setExLadder(1,'scale',0.5));
ok(await E(()=>_ladderSeq(curExercises[1]).join()==='1,2,3,4,5,4,3,2,1'),'½ scale');
ok(await E(()=>/Leiter 1·2·3·4·5/.test(document.getElementById('rev-1').textContent)),'summary shows own ladder');
await E(()=>{setExLadder(2,'cap',-1);setExLadder(2,'cap',-1);});
ok(await E(()=>curExercises[2].ladderCap===8&&_ladderSeq(curExercises[2]).join()==='2,4,6,8,8,8,6,4,2'),'cap 8');
await E(()=>setLadderCustom('3-6-9-6-3'));ok(await E(()=>_ladderArr().join()==='3,6,9,6,3'&&document.getElementById('ladder-custom').value==='3-6-9-6-3'),'custom ladder');
await E(()=>setLadderCustom('2 4 6 8 10 8 6 4 2'));ok(await E(()=>curSetup.ladderKey==='pyr2'&&!curSetup.ladderCustom),'custom matching preset maps to preset');
// timer: stage 5 -> swing 10, klimmzug 5, rudern 8 je Seite (16 total)
await E(()=>{curSetup._readyDone=true;startWorkout();startTimer();clearInterval(tIv);_applyLadderRung(5);});
console.log(await E(()=>JSON.stringify(curExercises.map(e=>[e.name,e.reps,e.ladderScale,e.ladderCap]))));ok(await E(()=>curExercises[0].reps===10&&curExercises[1].reps===5&&curExercises[2].reps===16),'timer rung 5 per exercise');
console.log(errs.length?'ERRORS: '+errs.join(' | '):'ALL OK');await b.close();})();
