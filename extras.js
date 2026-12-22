(()=>{
let lock=null,busy=false;
const want=()=>S.awake&&!$("train").hidden&&!document.hidden;
async function awake(){if(!("wakeLock" in navigator)||busy)return;busy=true;
try{if(want()&&(!lock||lock.released))lock=await navigator.wakeLock.request("screen");else if(!want()&&lock){await lock.release();lock=null}}
catch(e){$("msg").textContent="Couldn't keep the screen on. Check Low Power Mode is off."}busy=false}
const wb=$("wake"),label=()=>{wb.textContent="Screen stays on: "+(S.awake?"yes":"no");wb.className=S.awake?"on":""};
if("wakeLock" in navigator){label();wb.onclick=()=>{S.awake=!S.awake;save();label();awake()}}else wb.hidden=true;
document.addEventListener("visibilitychange",awake);document.addEventListener("click",()=>setTimeout(awake));
const START={m1:"60g oats\n30g protein powder\n150g Greek yoghurt 0%",m2:"200g chicken breast (raw)\n90g rice (dry)\n80g vegetables\n10ml olive oil",m3:"200g beef mince 5% (raw)\n350g potatoes\n80g vegetables\n10ml olive oil"};
const items=m=>m.items??START[m.id]??"";
function totals(meals,days){const t={};meals.forEach(m=>{const lines=items(m).split("\n").map(s=>s.trim()).filter(Boolean);(lines.length?lines:[m.name+" (meal)"]).forEach(line=>{
const x=line.match(/^(\d+(?:\.\d+)?)\s*(kg|g|ml|l)?(?:\s*x)?\s+(.+)$/i);let q=x?parseFloat(x[1]):1,u=x?(x[2]||"").toLowerCase():"";const n=x?x[3]:line;
if(u==="kg"){q*=1000;u="g"}if(u==="l"){q*=1000;u="ml"}const k=n.toLowerCase()+"|"+u;t[k]=t[k]||{n,u,q:0};t[k].q+=q*days})});return t}
const amount=x=>x.q>=1000&&x.u?`${+(x.q/1000).toFixed(2)}${x.u==="g"?"kg":"l"}`:`${Math.round(x.q*10)/10}${x.u||" ×"}`;
const base=window.drawFood;
window.drawFood=function(){base();const f=S.food;f.shop=f.shop||{days:7,got:[]};
const s=el("section");s.append(el("h2","Shopping list"),el("p","Built from your usual meals.","m"));
const sel=el("select");sel.setAttribute("aria-label","Days to shop for");for(let d=1;d<=14;d++){const o=el("option",d+(d===1?" day":" days"));o.value=d;o.selected=d===f.shop.days;sel.append(o)}
sel.onchange=()=>{f.shop.days=+sel.value;f.shop.got=[];save();drawFood()};s.append(sel);
const usual=f.meals.filter(m=>m.usual);if(!usual.length)s.append(el("p","Mark a saved meal as usual to build a list.","m"));
Object.entries(totals(usual,f.shop.days)).forEach(([k,x])=>{const l=el("label"),c=el("input");c.type="checkbox";c.checked=f.shop.got.includes(k);c.style.cssText="width:auto;min-height:0;margin-right:10px";c.onchange=()=>{f.shop.got=c.checked?[...f.shop.got,k]:f.shop.got.filter(y=>y!==k);save()};l.append(c,`${x.n}: ${amount(x)}`);s.append(l)});
const d=el("details");d.append(el("summary","Edit ingredients"),el("p","One per line for one serving, such as 90g rice (dry). This doesn't change calories.","m"));
usual.forEach(m=>{const l=el("label",m.name,"m"),t=el("textarea");t.rows=4;t.value=items(m);t.style.cssText="width:100%;font:inherit;color:inherit;background:var(--bg)";t.onchange=()=>{m.items=t.value;save();drawFood()};l.append(t);d.append(l)});s.append(d);
s.append(btn("Clear ticks",()=>{f.shop.got=[];save();drawFood()}));$("food").append(s)};
awake();
})();
