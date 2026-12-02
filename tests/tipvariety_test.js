const __APP=require('path').resolve(__dirname,'..','index.html');const __URL='file://'+__APP;
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('coach_tour_done','1');localStorage.setItem('coach_tips_off','1');localStorage.setItem('coach_api_key','sk-test');});
await p.goto(__URL);await p.waitForTimeout(500);
const E=(f,a)=>p.evaluate(f,a);const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)errs.push(m)};
const r=await E(async()=>{
  if(!log.length)log.push({id:1,date:new Date(Date.now()-86400000).toISOString(),title:'Test',exercises:[{name:'Kettlebell Swing',reps:15,sets:3}],durationMin:20,rpe:6});
  const prompts=[];let n=0;
  window.loadKey=()=>'sk-test';
  window.callAPI=async(msgs)=>{prompts.push(msgs[0].content);n++;return JSON.stringify({message:'Gut gemacht.',tip:'Tipp Nummer '+n});};
  const topics=[];
  for(let i=0;i<9;i++){localStorage.removeItem('coach_cache');await fetchCoach(true);topics.push(_tipHist().slice(-1)[0].topic);}
  return {prompts,topics,hist:_tipHist()};
});
ok(r.prompts.length===9,'9 coach calls');
ok(new Set(r.topics.slice(0,7)).size===7,'7 different topics in a row: '+r.topics.join(','));
ok(r.topics[7]===r.topics[0],'rotation wraps around');
ok(/TIPP-THEMA/.test(r.prompts[0])&&!/Bisherige Tipps/.test(r.prompts[0]),'first prompt has topic, no history');
ok(/Bisherige Tipps[\s\S]*Tipp Nummer 1[\s\S]*Tipp Nummer 2/.test(r.prompts[2]),'later prompt lists previous tips');
ok(r.hist.length===9&&r.hist.every(h=>h.tip&&h.topic&&h.d),'history stored');
ok(/Allgemeinplätze/.test(r.prompts[0]),'generic tips forbidden');
const r2=await E(async()=>{for(let i=0;i<5;i++){localStorage.removeItem('coach_cache');await fetchCoach(true);}return _tipHist().length;});
ok(r2===10,'history capped at 10');
const r3=await E(async()=>{const before=_tipHist().length;const c=JSON.parse(localStorage.getItem('coach_cache'));await fetchCoach(false);return _tipHist().length===before&&!!c;});
ok(r3,'cached result does not add history');
console.log(errs.length?'ERRORS: '+errs.join(' | '):'ALL OK');await b.close();})();
