(()=>{
const root=$("prog"),DAY=864e5;
const B=()=>{const b=S.body=S.body||{};b.weights=b.weights||[];return b};
const key=t=>new Date(t).toLocaleDateString("en-CA");
const ago=d=>Math.round((new Date(key(Date.now()))-new Date(d))/DAY);
const avg=a=>a.reduce((t,x)=>t+x,0)/a.length;
const span=(list,from,to)=>list.filter(x=>ago(x.d)>=from&&ago(x.d)<to);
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
const flat=(t,c)=>{const s=el("section",null,"flat "+(c||""));if(t)s.append(el("h2",t));root.append(s);return s};
const line=(a,b)=>{const r=el("div",null,"line");r.append(el("span",a),el("b",b,"num up"));return r};
function gain(n,e,o){const w=topW(n,e)-topW(n,o);if(w)return isAssist(n)?`${Math.abs(+w.toFixed(2))} kg less help`:`+${+w.toFixed(2)} kg`;
const x=atTop(n,e),y=atTop(n,o),m=Math.min(x.length,y.length),sum=l=>l.slice(0,m).reduce((t,a)=>t+a.r,0),r=sum(x)-sum(y);return `+${r} rep${r===1?"":"s"}`}
function latest(){const head=el("div",null,"head"),last=[...S.sessions].sort((a,b)=>b.at-a.at)[0];root.append(head);
if(!last){head.append(el("h2","Finish a workout to see how it went"));return}
const before=S.sessions.filter(x=>x.at<last.at),rows=last.ex.filter(e=>e.sets.length).map(e=>{const old=entries(e.name,before),w=topW(e.name,e),prev=old[old.length-1],c=prev?compare(e.name,e,prev):null;
let best="";if(old.length&&old.every(o=>compare(e.name,e,o)>0))best=old.every(o=>topW(e.name,o)!==w)?`New best weight: ${w}kg`:`Most reps yet at ${w}kg`;
return{e,prev,c,best}});
const ups=rows.filter(r=>r.c>0),downs=rows.filter(r=>r.c<0).length,d=new Date(last.at),when=ago(key(last.at))<7?d.toLocaleDateString("en-GB",{weekday:"long"}):d.toLocaleDateString("en-GB",{day:"numeric",month:"short"});
if(ups.length)head.append(el("b",ups.length));
head.append(el("h2",ups.length?`${ups.length===1?"lift":"lifts"} went up on ${when}`:rows.every(r=>r.c===null)?`${last.day} logged on ${when}`:downs?`No lifts up on ${when}`:`Held steady on ${when}`));
const s=el("div",null,"lines");root.append(s);ups.forEach(r=>s.append(line(r.e.name,gain(r.e.name,r.e,r.prev))));
const all=el("details"),sm=el("summary",`Everything from ${last.day}`);all.append(sm);
rows.forEach(({e,c,best})=>{const b=el("div");b.append(el("p",`${e.name}: ${c===null?"first time":c>0?"up":c<0?"down":"same"}`),el("p",e.sets.map(a=>`${a.w}kg × ${a.r}`).join(", "),"m"));if(best)b.append(el("p",best,"up"));const q=slot(e.name);if(q)b.append(el("p",target(e.name,q[1],q[2],q[3]).text.replace("Today:","Next time:"),"m"));all.append(b)});s.append(all)}
function changes(){const names=Object.keys(EX).filter(n=>slot(n)),stuck=names.map(n=>[n,stall(n)]).filter(x=>x[1]);
const recent=[...S.sessions].sort((a,b)=>b.at-a.at).slice(0,2).flatMap(x=>x.ex),maxed=recent.length>=6&&recent.filter(e=>e.effort==="Maxed").length>=recent.length/2;
if(!stuck.length&&!maxed)return;const s=el("section",null,"fix");root.append(s);
if(stuck.length>=3||maxed)s.append(el("h2","Have an easier week"),el("p","Do 2 sets of each exercise and stop about 3 reps short of failure."));
stuck.forEach(([n,k])=>{const q=slot(n),t=target(n,q[1],q[2],q[3]);s.append(el("h2",n+" is stuck"),el("p",k==="swap"?"Stuck twice now. Swap it in Train, under Form, settings and swap.":`No change in 3 sessions. ${t.w>0?`${isAssist(n)?"Use":"Drop to"} ${t.w} kg${isAssist(n)?" of help":""} and build back up.`:"Rest it for a session, then build back up."}`))})}
window.drawProgress=function(){const b=B();root.textContent="";latest();changes();
const sets={};S.sessions.filter(x=>Date.now()-x.at<7*DAY).forEach(x=>x.ex.forEach(e=>{const m=(EX[e.name]||[])[0];if(m)sets[m]=(sets[m]||0)+e.sets.length}));
const BIG=[["Chest","Chest"],["Back","Back"],["Side delts","Side delts"],["Quads","Quads"],["Hamstrings","Hams"]];
let s=flat("Sets this week, out of 10");const cols=el("div",null,"cols");BIG.forEach(([m,short])=>{const n=sets[m]||0,d=el("div");for(let i=10;i>0;i--)d.append(el("i",null,i<=n?"f":""));d.append(el("b",n),el("span",short));cols.append(d)});s.append(cols);
const rest=el("div",null,"lines"),od=el("details");od.append(el("summary","Other muscles"));[...new Set(Object.values(EX).map(e=>e[0]))].filter(m=>!BIG.some(b=>b[0]===m)).forEach(m=>od.append(line(m,sets[m]||0)));note(od,"Counts direct sets from the last 7 days. Presses and rows also work shoulders and arms.");rest.append(od);s.append(rest);
s=flat("Weight");const list=b.weights,week=span(list,0,7),lastW=list[list.length-1],top=el("div",null,"item");
const add=btn("Log weight",()=>{form.hidden=!form.hidden;add.setAttribute("aria-expanded",!form.hidden);if(!form.hidden)i.focus()});add.setAttribute("aria-expanded","false");
const val=el("span");val.append(el("b",week.length?avg(week.map(a=>a.v)).toFixed(1)+" kg":lastW?lastW.v+" kg":"No weigh-ins yet","num"));if(lastW)val.append(el("small",week.length>1?"7-day average":"Last weigh-in "+new Date(lastW.d).toLocaleDateString("en-GB",{day:"numeric",month:"short"}),"m"));top.append(val,add);s.append(top);
const form=el("div",null,"row"),i=el("input");form.hidden=true;i.inputMode="decimal";i.placeholder="kg";i.setAttribute("aria-label","Weight in kg");
form.append(i,btn("Save today",()=>{const n=parseFloat(i.value.replace(",","."));if(!(n>=40&&n<=200)){$("msg").textContent="Enter a number in kg.";return}const d=key(Date.now()),x=list.find(x=>x.d===d);if(x)x.v=n;else list.push({d,v:n});save();drawProgress()},"go"));s.append(form);
const v=verdict(),done=S.food&&S.food.adjusted&&Date.now()-S.food.adjusted<21*DAY;note(s,v.text);
if(v.delta&&done)note(s,"You changed your target recently. Give it 3 weeks before changing again.");
else if(v.delta)s.append(btn(`Change calorie target by ${v.delta>0?"+":""}${v.delta}`,()=>{drawFood();S.food.targets.k=Math.max(1500,S.food.targets.k+v.delta);S.food.adjusted=Date.now();save();drawProgress();$("msg").textContent="Target is now "+S.food.targets.k+" kcal."},"go"));
if(list.length>1)s.append(chart(list.slice(-30).map(a=>a.v),"Weight trend"));
if(list.length)s.append(btn("Remove latest weigh-in",()=>{list.pop();save();drawProgress()},"plain"));
s=flat("Lift charts","tight");const l=Object.entries(lifts());if(!l.length)note(s,"Finish a workout to start your charts.");
const box=el("div",null,"lines");s.append(box);l.forEach(([name,a])=>{const d=el("details"),q=el("summary");q.append(el("span",name),el("b",a[a.length-1].top+" kg","num"));q.lastChild.style.marginLeft="auto";d.append(q);note(d,name.startsWith("Assisted")?"Higher is better (less assistance).":a.some(x=>x.top)?"Estimated strength, from weight and reps.":"Best reps.");d.append(chart(a.slice(-20).map(x=>x.v),name+" trend"));box.append(d)})};
})();
