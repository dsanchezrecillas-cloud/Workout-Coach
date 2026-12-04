const __APP=require('path').resolve(__dirname,'..','index.html');const __URL='file://'+__APP;
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:700},hasTouch:false});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/cdn\.jsdelivr\.net|raw\.githubusercontent\.com/,r=>r.abort());
await p.addInitScript(()=>{localStorage.setItem('coach_tour_done','1');localStorage.setItem('coach_tips_off','1');});
await p.goto(__URL);await p.waitForTimeout(400);
const E=(f,a)=>p.evaluate(f,a);const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)errs.push(m)};
await E(()=>{curExercises='ABCDEFGH'.split('').map(c=>({name:'Übung '+c,type:'reps',reps:10,sets:3,rest:60}));wuExercises=[];curSetup={muscles:['chest'],durationMin:30};showReview();});
await p.waitForTimeout(300);
const order=()=>E(()=>curExercises.map(e=>e.name.slice(-1)).join(''));
async function drag(from,toY,steps=12,hold=0){
  const h=await p.$(`#rev-${from} .drag-handle`);await h.scrollIntoViewIfNeeded();const bb=await h.boundingBox();
  await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.down();
  await p.mouse.move(bb.x+bb.width/2,toY,{steps});if(hold)await p.waitForTimeout(hold);await p.mouse.up();await p.waitForTimeout(200);}
// C (index 2) one up: drop just above B's middle
await E(()=>window.scrollTo(0,0));
let r1=await E(()=>document.getElementById('rev-1').getBoundingClientRect());
await drag(2,r1.top+r1.height*0.3);
ok(await order()==='ACBDEFGH','move one up: '+await order());
// H (last, off screen) all the way to the top using edge auto-scroll
await drag(7,20,10,2500);
const o=await order();ok(o[0]==='H','drag last to top with auto-scroll: '+o);
// down
await E(()=>window.scrollTo(0,0));await p.waitForTimeout(100);
let r3=await E(()=>document.getElementById('rev-3').getBoundingClientRect());
await drag(0,r3.top+r3.height*0.7);
ok((await order()).indexOf('H')===3,'move down: '+await order());
// tiny move = no change
const before=await order();await drag(2,(await E(()=>document.getElementById('rev-2').getBoundingClientRect().top))+20,3);
ok(await order()===before,'tiny move keeps order');
console.log(errs.length?'ERRORS: '+errs.join(' | '):'ALL OK');await b.close();})();
