(()=>{
const root=$("prog"),DAY=864e5;
const B=()=>{const b=S.body=S.body||{};b.weights=b.weights||[];return b};
const key=t=>new Date(t).toLocaleDateString("en-CA");
const ago=d=>Math.round((new Date(key(Date.now()))-new Date(d))/DAY);
const avg=a=>a.reduce((t,x)=>t+x,0)/a.length;
const span=(list,from,to)=>list.filter(x=>ago(x.d)>=from&&ago(x.d)<to);
const sec=t=>{const s=el("section");s.append(el("h2",t));root.append(s);return s};
const note=(s,t,c)=>s.append(el("p",t,c||"m"));
const score=(name,e)=>name.startsWith("Assisted")?-Math.min(...e.sets.map(a=>a.w)):Math.max(...e.sets.map(a=>a.w?a.w*(1+a.r/30):a.r));
function lifts(){const m={};[...S.sessions].sort((a,b)=>a.at-b.at).forEach(s=>s.ex.forEach(e=>{if(e.sets.length)(m[e.name]=m[e.name]||[]).push({at:s.at,v:score(e.name,e),top:Math.max(...e.sets.map(a=>a.w))})}));return m}
function chart(vals,label){const N="http://www.w3.org/2000/svg",svg=document.createElementNS(N,"svg");svg.setAttribute("viewBox","0 0 300 70");svg.setAttribute("role","img");svg.setAttribute("aria-label",label);svg.style.width="100%";
const lo=Math.min(...vals),hi=Math.max(...vals),pt=vals.map((v,i)=>[vals.length>1?6+i*288/(vals.length-1):150,hi===lo?35:62-(v-lo)*54/(hi-lo)]);
const add=(t,a)=>{const e=document.createElementNS(N,t);for(const k in a)e.setAttribute(k,a[k]);svg.append(e)};
add("polyline",{points:pt.join(" "),fill:"none",stroke:"var(--acc)","stroke-width":2.5});pt.forEach(([x,y])=>add("circle",{cx:x,cy:y,r:3,fill:"var(--acc)"}));return svg}
function verdict(){const b=B(),now=span(b.weights,0,7),then=span(b.weights,14,35);
if(now.length<3||then.length<3)return{text:"Weigh in at least 3 mornings a week. After about 3 weeks I can judge the trend."};
const mid=a=>avg(a.map(x=>ago(x.d))),rate=(avg(now.map(x=>x.v))-avg(then.map(x=>x.v)))/(mid(then)-mid(now))*30;
const t=`Weight is changing by ${rate>=0?"+":""}${rate.toFixed(1)}kg a month. `;
if(rate>1.2)return{text:t+"That's faster than a lean gain. Eat about 200 kcal less.",delta:-200};
if(rate<0.3)return{text:t+"Too slow to build much. Eat about 200 kcal more.",delta:200};
const l=Object.values(lifts()).filter(a=>a.length>=4),up=l.filter(a=>a[a.length-1].v>a[a.length-4].v).length;
if(l.length>=3&&up<l.length/2)return{text:t+"Weight is on track but most lifts have stalled. Check you're sleeping enough and pushing sets to 1-3 reps spare."};
return{text:t+"On track. Change nothing."}}
function latest(){const s=sec("Latest workout"),last=[...S.sessions].sort((a,b)=>b.at-a.at)[0];
if(!last)return note(s,"Finish a workout to see how it went.");
const before=S.sessions.filter(x=>x.at<last.at),rows=last.ex.filter(e=>e.sets.length).map(e=>{const old=entries(e.name,before),w=topW(e.name,e),unit=isAssist(e.name)?"kg assistance":"kg";
let tag="First time",up=0,best="";if(old.length){const c=compare(e.name,e,old[old.length-1]);tag=c>0?"Up":c<0?"Down":"Same";up=c;
if(old.every(o=>compare(e.name,e,o)>0))best=old.every(o=>topW(e.name,o)!==w)?`New best weight: ${w}${unit}`:`Most reps yet at ${w}${unit}`}
return{e,tag,up,best}});
const n=t=>rows.filter(r=>r.tag===t).length;
note(s,`${last.day} · ${new Date(last.at).toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"})}`);
if(before.length)note(s,[["Up","up"],["Same","the same"],["Down","down"],["First time","new"]].filter(x=>n(x[0])).map(x=>n(x[0])+" "+x[1]).join(" · "),"up");
rows.forEach(({e,tag,up,best})=>{const d=el("div");d.append(el("p",`${up>0?"▲":up<0?"▼":"•"} ${e.name} · ${tag}`),el("p",e.sets.map(a=>`${a.w}kg × ${a.r}`).join(", "),"m"));
if(best)d.append(el("p","★ "+best,"up"));const p=slot(e.name);if(p){const d2=el("p",target(e.name,p[1],p[2],p[3]).text.replace("Today:","Next time:"),"m");d.append(d2)}s.append(d)})}
function changes(){const names=Object.keys(EX).filter(n=>slot(n)),stuck=names.map(n=>[n,stall(n)]).filter(x=>x[1]);
const recent=[...S.sessions].sort((a,b)=>b.at-a.at).slice(0,2).flatMap(x=>x.ex),maxed=recent.length>=6&&recent.filter(e=>e.effort==="Maxed").length>=recent.length/2;
if(!stuck.length&&!maxed)return;const s=sec("Needs a change");
if(stuck.length>=3||maxed)note(s,"Have an easier week: 2 sets of each exercise, stopping about 3 reps short of failure.","tip");
stuck.forEach(([n,k])=>note(s,`${n}: ${k==="swap"?"stuck twice. Swap it for another exercise (Train, under Form, settings and swap).":"no progress for 3 sessions. Drop about 10% and build back up."}`))}
window.drawProgress=function(){const b=B();root.textContent="";latest();changes();
const check=s=>{const v=verdict();note(s,v.text,"up");
const done=S.food&&S.food.adjusted&&Date.now()-S.food.adjusted<21*DAY;
if(v.delta&&done)note(s,"You changed your target recently. Give it 3 weeks before changing again.");
else if(v.delta)s.append(btn(`Change calorie target by ${v.delta>0?"+":""}${v.delta}`,()=>{drawFood();S.food.targets.k=Math.max(1500,S.food.targets.k+v.delta);S.food.adjusted=Date.now();save();drawProgress();$("msg").textContent="Target is now "+S.food.targets.k+" kcal."},"go"))};
let s;
const body=(title,list,unit,lo,hi)=>{const s=sec(title);check(s);const i=el("input");i.inputMode="decimal";i.placeholder=unit;i.setAttribute("aria-label",title+" in "+unit);
const r=el("div",null,"row");r.append(i,btn("Save today",()=>{const n=parseFloat(i.value.replace(",","."));if(!(n>=lo&&n<=hi)){$("msg").textContent=`Enter a number in ${unit}.`;scrollTo(0,0);return}const d=key(Date.now()),x=list.find(x=>x.d===d);if(x)x.v=n;else list.push({d,v:n});save();drawProgress()}));s.append(r);
if(!list.length)return note(s,"Nothing logged yet.");
const x=list[list.length-1],week=span(list,0,7);note(s,`Latest ${x.v}${unit} on ${new Date(x.d).toLocaleDateString("en-GB",{day:"numeric",month:"short"})}${unit==="kg"&&week.length?` · 7-day average ${avg(week.map(a=>a.v)).toFixed(1)}kg`:""}`);
if(list.length>1)s.append(chart(list.slice(-30).map(a=>a.v),title+" trend"));
s.append(btn("Remove latest",()=>{list.pop();save();drawProgress()},"plain"))};
body("Weight",b.weights,"kg",40,200);
s=sec("Lifts");const l=Object.entries(lifts());if(!l.length)note(s,"Finish a workout to start your charts.");
l.forEach(([name,a])=>{const d=el("details");d.append(el("summary",`${name} · ${a[a.length-1].top}kg`));note(d,name.startsWith("Assisted")?"Higher is better (less assistance).":a.some(x=>x.top)?"Estimated strength, from weight and reps.":"Best reps.");d.append(chart(a.slice(-20).map(x=>x.v),name+" trend"));s.append(d)});
s=sec("Sets in the last 7 days");const sets={};S.sessions.filter(x=>Date.now()-x.at<7*DAY).forEach(x=>x.ex.forEach(e=>{const m=(EX[e.name]||[])[0];if(m)sets[m]=(sets[m]||0)+e.sets.length}));
[...new Set(Object.values(EX).map(e=>e[0]))].forEach(m=>{const n=sets[m]||0,big=["Chest","Back","Side delts","Quads","Hamstrings"].includes(m);const r=el("div",null,"item");const bar=el("progress");bar.max=10;bar.value=Math.min(n,10);bar.setAttribute("aria-label",m+" sets");r.append(el("span",`${m}: ${n}${big?" of 10":""}`,"m"),bar);s.append(r)});
note(s,"Counts direct sets only. Presses and rows also work shoulders and arms.");
};
})();
