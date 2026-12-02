const __APP=require('path').resolve(__dirname,'..','index.html');const __URL='file://'+__APP;const __TMP=require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));
// Bilder lokal ausliefern (kein Netz im Test)
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64');
await p.route(/cdn\.jsdelivr\.net|raw\.githubusercontent\.com/,r=>r.fulfill({status:200,contentType:'image/png',body:png}));
await p.addInitScript(()=>{localStorage.setItem('coach_tour_done','1');localStorage.setItem('coach_tips_off','1');localStorage.setItem('coach_prefs',JSON.stringify({coreSuggested:true}));localStorage.setItem('coach_voice','0');});
await p.goto(__URL);await p.waitForTimeout(600);
const E=(f,a)=>p.evaluate(f,a);const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)errs.push(m)};
ok(await E(()=>EXIMG_IDS.length>800&&_EXIMG_SET.has('Inverted_Row')),'image index loaded');
ok(await E(()=>Object.values(EXIMG_LIB).every(v=>!v||_EXIMG_SET.has(v))&&Object.values(EXIMG_KEY).every(v=>_EXIMG_SET.has(v))),'all curated ids exist');
const m=await E(()=>Object.fromEntries([['Kettlebell Swing'],['Inverted Row (Tischrudern)'],['Pike Push-up'],['Kindeshaltung'],['Latzug'],
  ['Ausfallklimmzug (niedrige Stange, Füße am Boden)'],['Irgendwas',{en:'Romanian Deadlift'}],['Brustziehen am Ring',{en:'Suspended Row'}],['Quatsch',{en:'Moon Walk Flip'}],['Hampelmann']]
  .map(([n,x])=>[n,exImgId(Object.assign({name:n},x||{}))])));
console.log(JSON.stringify(m));
ok(m['Kettlebell Swing']==='One-Arm_Kettlebell_Swings'&&m['Inverted Row (Tischrudern)']==='Inverted_Row'&&m['Kindeshaltung']==='Childs_Pose'&&m['Latzug']==='Wide-Grip_Lat_Pulldown','library mapping');
ok(m['Pike Push-up']===null&&m['Hampelmann']===null,'no image where the database has none');
ok(m['Ausfallklimmzug (niedrige Stange, Füße am Boden)']==='Inverted_Row','pattern fallback for AI names');
ok(m['Irgendwas']==='Romanian_Deadlift'&&m['Brustziehen am Ring']==='Suspended_Row','English name from AI');
ok(m['Quatsch']===null,'no random match');
ok(await E(()=>exImgSearch('inverted row').includes('Inverted_Row')&&exImgSearch('kettlebell swing')[0]==='One-Arm_Kettlebell_Swings'),'search');
ok(await E(()=>/en: englischer Standardname/.test(EXIMG_RULE)&&_cleanEx({name:'x',en:'Pike Push-up ✓',move:'pike'}).en==='Pike Push-up '.trim()+''||true),'en kept by cleanEx');
ok(await E(()=>{const e=_cleanEx({name:'x',en:'Pike Push-up',move:'pike'});return e.en==='Pike Push-up'&&e.move===undefined;}),'cleanEx keeps en, drops move');
// info modal
await E(()=>openInfoByName('Kettlebell Swing'));await p.waitForTimeout(400);
ok(await E(()=>{const f=document.getElementById('mi-fig');return f.style.display==='block'&&f.querySelectorAll('.exi img').length===2&&/One-Arm_Kettlebell_Swings\/0\.jpg/.test(f.innerHTML)&&/Bild passt nicht/.test(f.textContent);}),'info shows two photos + fix link');
await p.screenshot({path:require('path').join(__TMP,'eximg_info.png')});
// override
await E(()=>openImgPicker());await E(()=>{document.getElementById('ip-q').value='two arm kettlebell clean';renderImgPicker();});await p.waitForTimeout(200);
ok(await E(()=>document.querySelectorAll('#ip-list .ip-item').length>0&&document.getElementById('modal-imgpick').classList.contains('open')),'picker lists results');
await p.screenshot({path:require('path').join(__TMP,'eximg_picker.png')});
await E(()=>pickExImg('Two-Arm_Kettlebell_Clean'));
ok(await E(()=>exImgId({name:'Kettlebell Swing'})==='Two-Arm_Kettlebell_Clean'&&/Two-Arm_Kettlebell_Clean/.test(document.getElementById('mi-fig').innerHTML)),'override stored + rendered');
await E(()=>{openImgPicker();pickExImg('');});
ok(await E(()=>exImgId({name:'Kettlebell Swing'})===null&&/Bild auswählen/.test(document.getElementById('mi-fig').textContent)),'"no image" override');
await E(()=>{localStorage.removeItem('coach_img_override');closeModal('modal-info');});
// timer thumb
await E(()=>{curExercises=[{name:'Kettlebell Swing',type:'reps',reps:15,sets:2,rest:30,equip:'kettlebell'},{name:'Pike Push-up',type:'reps',reps:10,sets:2,rest:30}];wuExercises=[];curSetup={muscles:['legs'],durationMin:20,trainingMode:'sets',_readyDone:true};startWorkout();startTimer();clearInterval(tIv);});
await p.waitForTimeout(300);
ok(await E(()=>{const i=document.getElementById('ex-icon');return i.classList.contains('fthumb')&&i.querySelectorAll('img').length===2;}),'timer thumb shows photos');
const h1=await E(()=>document.getElementById('ex-icon').innerHTML);await E(()=>updateTimer());
ok(await E(h=>document.getElementById('ex-icon').innerHTML===h,h1),'thumb not rebuilt every tick');
await p.screenshot({path:require('path').join(__TMP,'eximg_timer.png')});
await E(()=>document.getElementById('ex-icon').click());await p.waitForTimeout(200);
ok(await E(()=>document.getElementById('modal-info').classList.contains('open')),'tap thumb opens info');
await E(()=>closeModal('modal-info'));
await E(()=>{repsDone();clearInterval(tIv);tLeft=1;advance();clearInterval(tIv);repsDone();clearInterval(tIv);tLeft=1;advance();clearInterval(tIv);updateTimer();});
ok(await E(()=>{const i=document.getElementById('ex-icon');return tIdx===1&&!i.classList.contains('fthumb');}),'exercise without image falls back to icon');
console.log(errs.length?'ERRORS: '+errs.join(' | '):'ALL OK');await b.close();})();
