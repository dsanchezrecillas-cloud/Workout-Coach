const __APP=require('path').resolve(__dirname,'..','index.html');const __URL='file://'+__APP;const __TMP=require('os').tmpdir();
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('coach_tour_done','1');localStorage.setItem('coach_tips_off','1');localStorage.setItem('coach_prefs',JSON.stringify({coreSuggested:true}));localStorage.setItem('coach_voice','0');});
await p.goto(__URL);await p.waitForTimeout(700);
const E=(f,a)=>p.evaluate(f,a);const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)errs.push(m)};
// every pattern renders A and B without NaN
ok(await E(()=>Object.keys(FG_PAT).every(k=>{const pt=FG_PAT[k];const a=fgSVG(pt,pt.A),b=fgSVG(pt,pt.B);return a.startsWith('<svg')&&!/NaN/.test(a+b);})),'all patterns render without NaN');
// mapping
const map=await E(()=>Object.fromEntries(['Kettlebell Swing','Push-up','Knie Push-up','Reverse Lunge','Goblet Squat (Kettlebell)','Klimmzug','Plank','Russian Twist','Hampelmann','Beinpresse','Latzug','Kurzhantel Curl','Glute Bridge','Bird Dog','Rumänisches Kreuzheben','Taubenhaltung (Gesäß)','Einarmiges Kettlebell-Rudern'].map(n=>{const e=_libFind(n)||{name:n};return [n,(figPatternFor(e)||{}).key||null];})));
console.log(JSON.stringify(map));
ok(map['Kettlebell Swing']==='swing'&&map['Push-up']==='pushup'&&map['Knie Push-up']==='pushup_knee'&&map['Reverse Lunge']==='lunge'&&map['Goblet Squat (Kettlebell)']==='goblet','core mappings');
ok(map['Klimmzug']==='pullup'&&map['Plank']==='plank'&&map['Russian Twist']==='twist'&&map['Hampelmann']==='jack'&&map['Kurzhantel Curl']==='curl'&&map['Glute Bridge']==='bridge'&&map['Bird Dog']==='birddog'&&map['Rumänisches Kreuzheben']==='deadlift'&&map['Einarmiges Kettlebell-Rudern']==='row','more mappings');
ok(map['Beinpresse']===null&&map['Latzug']===null,'machines without figure');
ok(map['Taubenhaltung (Gesäß)']==='s_pigeon','stretch mapped');
ok(await E(()=>figPatternFor({name:'Irgendwas Neues',move:'squat'}).key==='squat'&&figPatternFor({name:'Irgendwas',move:'quatsch'})===null),'AI move fallback');
ok(await E(()=>{const e=_cleanEx({name:'x',move:'quatsch'});const f=_cleanEx({name:'y',move:'swing'});return e.move===undefined&&f.move==='swing';}),'cleanEx validates move');
ok(await E(()=>/move: Bewegungsmuster/.test(FG_MOVE_RULE)&&FG_MOVE_RULE.includes('swing')),'AI rule lists keys');
// info modal
await E(()=>openInfoByName('Kettlebell Swing'));await p.waitForTimeout(600);
ok(await E(()=>{const f=document.getElementById('mi-fig');return f.style.display==='block'&&!!f.querySelector('.fg-stage svg')&&/var\(--hot|#fb7185|#f43f5e/i.test(f.querySelector('.fg-stage').innerHTML)||/fill="#f[0-9a-f]{5}"/i.test(f.querySelector('.fg-stage').innerHTML);}),'info modal shows figure with muscle highlight');
const s1=await E(()=>document.querySelector('#mi-fig .fg-stage').innerHTML);await p.waitForTimeout(700);
const s2=await E(()=>document.querySelector('#mi-fig .fg-stage').innerHTML);
ok(s1!==s2,'info figure animates');
await p.screenshot({path:require('path').join(__TMP,'fig_info.png')});
await E(()=>closeModal('modal-info'));await p.waitForTimeout(200);
ok(await E(()=>document.querySelector('#mi-fig .fg-stage')._fgRun===false),'animation stops when modal closed');
const smap=await E(()=>Object.fromEntries(STRETCH_LIB.map(e=>[e.name,(figPatternFor(e)||{}).key||null])));
const miss=Object.entries(smap).filter(([,v])=>!v).map(([k])=>k);console.log('ohne Figur: '+miss.join(', '));
ok(Object.values(smap).filter(Boolean).length>=33,'≥33 stretches have a figure ('+Object.values(smap).filter(Boolean).length+')');
ok(smap['Unterarm-Dehnung']===null&&smap['Hüftbeuger-Dehnung (Ausfallschritt)']==='s_hipflexor'&&smap['Bauchdehnung im Ausfallschritt']==='s_abdlunge'&&smap['Wadendehnung im Sitzen (Handtuch)']==='s_calfseat'&&smap['Nacken-Seitneige']==='s_neck','stretch mapping specifics');
ok(await E(()=>Object.keys(FG_PAT).filter(k=>/^s_/.test(k)).every(k=>{const pt=FG_PAT[k];return !/NaN/.test(fgSVG(pt,pt.A)+fgSVG(pt,pt.B));})),'stretch patterns render');
ok(await E(()=>/#38bdf8|#1f6a8c|#[0-9a-f]{6}/i.test(fgSVG(FG_PAT.s_hamseat,FG_PAT.s_hamseat.B))&&fgSVG(FG_PAT.s_hamseat,FG_PAT.s_hamseat.B)!==fgSVG(Object.assign({},FG_PAT.s_hamseat,{muscles:{st:[],st2:[]},_vb:FG_PAT.s_hamseat._vb}),FG_PAT.s_hamseat.B)),'stretch muscles colored');
ok(await E(()=>!FG_MOVE_RULE.includes('s_')&&FG_MOVE_RULE_S.includes('s_pigeon')),'separate move rules');
await E(()=>openInfoByName('Taubenhaltung (Gesäß)'));await p.waitForTimeout(500);
ok(await E(()=>document.getElementById('mi-fig').style.display==='block'),'stretch figure in info');
await p.screenshot({path:require('path').join(__TMP,'fig_stretch.png')});
await E(()=>closeModal('modal-info'));
await E(()=>openInfoByName('Unterarm-Dehnung'));await p.waitForTimeout(200);
ok(await E(()=>document.getElementById('mi-fig').style.display==='none'),'no figure for forearm stretch');
await E(()=>closeModal('modal-info'));
// timer
await E(()=>{curExercises=[{name:'Kettlebell Swing',type:'reps',reps:15,sets:2,rest:30,equip:'kettlebell',muscles:['glutes','hams']},{name:'Latzug',type:'reps',reps:10,sets:2,rest:30,equip:'cables'}];wuExercises=[];curSetup={muscles:['legs'],durationMin:20,trainingMode:'sets',_readyDone:true};startWorkout();startTimer();clearInterval(tIv);});
await p.waitForTimeout(400);
ok(await E(()=>{const i=document.getElementById('ex-icon');return i.classList.contains('fthumb')&&!!i.querySelector('svg')&&!/fg-chip/.test(i.innerHTML);}),'timer thumb shows figure');
const k1=await E(()=>document.getElementById('ex-icon').dataset.fg);await E(()=>updateTimer());
ok(await E(k=>document.getElementById('ex-icon').dataset.fg===k&&document.getElementById('ex-icon')._fgRun,k1),'thumb not restarted on tick');
await p.screenshot({path:require('path').join(__TMP,'fig_timer.png')});
await E(()=>document.getElementById('ex-icon').click());await p.waitForTimeout(300);
ok(await E(()=>document.getElementById('modal-info').classList.contains('open')&&document.getElementById('mi-name').textContent==='Kettlebell Swing'),'tap thumb opens info');
await E(()=>closeModal('modal-info'));
await E(()=>{repsDone();clearInterval(tIv);tLeft=1;advance();clearInterval(tIv);repsDone();clearInterval(tIv);tLeft=1;advance();clearInterval(tIv);updateTimer();});
ok(await E(()=>{const i=document.getElementById('ex-icon');return tIdx===1&&!i.classList.contains('fthumb')&&i.textContent.length>0;}),'machine exercise falls back to icon');
// light theme
await E(()=>{applyTheme('light');});const lt=await E(()=>fgColors().bodyN);ok(/d9d1f0/i.test(lt),'light theme colors');
await E(()=>applyTheme('dark'));
console.log(errs.length?'ERRORS: '+errs.join(' | '):'ALL OK');await b.close();})();
