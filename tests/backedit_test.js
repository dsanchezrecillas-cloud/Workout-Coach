const __APP=require('path').resolve(__dirname,'..','index.html');const __URL='file://'+__APP;const __TMP=require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('coach_tour_done','1');localStorage.setItem('coach_tips_off','1');localStorage.setItem('coach_prefs',JSON.stringify({coreSuggested:true}));localStorage.setItem('coach_voice','0');});
await p.goto(__URL);await p.waitForTimeout(700);
const E=(f,a)=>p.evaluate(f,a);const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)errs.push(m)};
await E(()=>{curExercises=[{name:'Kettlebell Reverse Lunge',type:'reps',reps:16,sets:2,rest:30,bilateral:true,trackWeight:true,defaultWeight:12},{name:'Liegestütze',type:'reps',reps:10,sets:2,rest:30}];wuExercises=[];curSetup={muscles:['legs'],durationMin:20,trainingMode:'sets',_readyDone:true};startWorkout();startTimer();clearInterval(tIv);});
ok(await E(()=>document.getElementById('t-disp').textContent==='8'&&/je Seite/i.test(document.getElementById('t-disp-unit').textContent)&&document.getElementById('ph-label').textContent==='ZIEL'),'ring shows 8 je Seite, no duplicate label');
ok(await E(()=>/8 je Seite/.test(document.getElementById('erow-0').textContent)),'list target per side');
await E(()=>{repsDone();tReps['1_0_s1_L']=8;tReps['1_0_s1_R']=7;renderExList();clearInterval(tIv);});
ok(await E(()=>/8\/7/.test(document.getElementById('erow-0').textContent)),'different sides shown as 8/7');
// back: from rest → back to set 1 work
ok(await E(()=>getComputedStyle(document.getElementById('back-btn')).display!=='none'),'back button visible');
await E(()=>stepBack());
ok(await E(()=>tStatus==='work'&&tIdx===0&&tSet===1&&tReps['1_0_s1_L']===8),'step back to set 1, values kept');
// advance through to exercise 2, then back
await E(()=>{repsDone();clearInterval(tIv);tLeft=1;advance();clearInterval(tIv);repsDone();clearInterval(tIv);tLeft=1;advance();clearInterval(tIv);});
ok(await E(()=>tIdx===1&&tSet===1&&tStatus==='work'),'now at exercise 2');
await E(()=>stepBack());
ok(await E(()=>tIdx===0&&tSet===2&&tStatus==='work'),'back to previous exercise set 2');
// edit logged sets via list
await E(()=>{tReps['1_0_s2_L']=8;tReps['1_0_s2_R']=8;tReps['1_0_s1_w']=12;peekExercise(0);});await p.waitForTimeout(300);
ok(await E(()=>document.querySelectorAll('#mi-sets .se-row').length===2&&/Links/.test(document.getElementById('mi-sets').textContent)),'set editor lists sets with L/R');
await p.screenshot({path:require('path').join(__TMP,'setedit.png')});
await E(()=>{const btn=[...document.querySelectorAll('#mi-sets .se-row')][0].querySelectorAll('.se-b')[3];btn.click();});
ok(await E(()=>tReps['1_0_s1_R']===8&&window._resumeAfterInfo===false),'edit R +1 saved, stays paused');
await E(()=>closeModal('modal-info'));
console.log(errs.length?'ERRORS: '+errs.join(' | '):'ALL OK');await b.close();})();
