(()=>{
const F=()=>{const f=S.food=S.food||{};f.targets=f.targets||{k:2900,p:140};f.log=f.log||{};f.codes=f.codes||{};f.hidden=f.hidden||[];
f.meals=f.meals||[{id:"m1",name:"Protein oat bowl",k:430,p:45,usual:true},{id:"m2",name:"Chicken, rice and veg",k:750,p:55,usual:true},{id:"m3",name:"Beef, potatoes and veg",k:700,p:50,usual:true}];
if(f.targets.s===undefined)f.targets.s=90;
const known={m1:8,m2:5,m3:6};f.meals.forEach(m=>{if(m.s===undefined&&known[m.id]!==undefined)m.s=known[m.id]});
Object.values(f.log).flat().forEach(x=>{if(x.s===undefined){const m=f.meals.find(m=>m.name===x.name);if(m&&m.s!==undefined)x.s=m.s}});return f};
const facts=x=>`${x.k} kcal · ${x.p}g protein · ${x.s===undefined?"sugar not set":x.s+"g sugar"}`;
const label=(name,sub)=>{const s=el("span");s.append(el("span",name),el("small",sub,"m"));return s};
let page="",editing=false;
const MORE=["saved","ideas","past","shop"],PAGES={add:"Add food",more:"Meals, ideas and shopping",saved:"Saved meals",ideas:"Ideas to fill the gap",past:"Past days",shop:"Shopping list"};
window.foodPages={};
const IDEAS=[["Greek yoghurt 0% (200g) with berries",150,21,14],["Banana and peanut butter (30g)",285,9,17],["Glass of semi-skimmed milk (500ml)",240,18,24],["3 scrambled eggs on 2 wholemeal toast",430,27,4],["Tuna (1 tin) wholemeal sandwich",360,35,4],["Salmon fillet, potatoes and veg",600,35,4],["Cottage cheese (200g) and fruit",240,21,18],["Mixed nuts (40g)",240,8,2],["Lentil and chicken rice bowl",600,45,5],["Oats (60g) with milk and banana",440,16,28]];
const today=(o=0)=>{const d=new Date();d.setDate(d.getDate()-o);return d.toLocaleDateString("en-CA")};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const sum=a=>a.reduce((t,x)=>({k:t.k+x.k,p:t.p+x.p,s:t.s+(x.s||0)}),{k:0,p:0,s:0});
const say=t=>{$("msg").textContent=t};
const num=v=>Math.round(parseFloat(String(v).replace(",","."))||0);
const root=$("food");
const sec=(title)=>{const s=el("section");s.append(el("h2",title));root.append(s);return s};
const field=(label,value,mode)=>{const l=el("label",label,"m"),i=el("input");i.value=value??"";if(mode)i.inputMode=mode;l.append(i);return[l,i]};
const row=(...x)=>{const r=el("div",null,"row");r.append(...x);return r};
function log(name,k,p,s){const f=F(),d=today();(f.log[d]=f.log[d]||[]).push({id:uid(),name,k,p,s});save();if(page==="add"){page="";scrollTo(0,0)}drawFood();say("Added "+name+".")}
let form=null,stream=null,reader=null;
const icon=(t,label,fn,c)=>{const b=btn(t,fn,c);b.setAttribute("aria-label",label);return b},cross=(l,fn)=>icon("✕",l,fn,"x"),plus=(l,fn)=>icon("+",l,fn,"plus");
function bar(name,v,max,unit,over){const d=el("div"),t=el("div",null,"item"),b=el("div",null,"blocks"),n=v>0?Math.max(1,Math.min(14,Math.round(v/max*14))):0;if(over)b.style.setProperty("--c","var(--over)");b.setAttribute("aria-hidden","true");for(let i=0;i<14;i++)b.append(el("i",null,i<n?"f":""));
t.append(el("span",over?name+", over the limit":name),el("b",`${v.toLocaleString("en-GB")} / ${max.toLocaleString("en-GB")}${unit}`,"num"));d.append(t,b);return d}
function stop(){if(reader){reader.reset();reader=null}stream=null}
function close(){stop();form=null;drawFood()}
async function lookup(code){code=code.replace(/\D/g,"");if(code.length<8)return say("That barcode looks too short.");
stop();const known=F().codes[code];if(known){form={...known,code};return drawFood()}
say("Looking up "+code+"…");
try{const r=await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,brands,nutriments,serving_quantity`);
if(!r.ok&&r.status!==404)throw 0;const j=await r.json(),x=j.product,n=x&&x.nutriments||{};
form={code,name:x?[x.product_name,x.brands].filter(Boolean).join(", "):"",k100:n["energy-kcal_100g"]??"",p100:n.proteins_100g??"",s100:n.sugars_100g??"",g:num(x&&x.serving_quantity)||100};
say(!x?"Not in the database. Type it from the label.":form.k100===""||form.p100===""?"Some figures are missing. Fill them from the label.":"Found. Check it against the label.")}
catch(e){form={code,name:"",k100:"",p100:"",s100:"",g:100};say("Couldn't look it up. Check your signal, or type it from the label.")}
drawFood()}
async function scan(box){stop();say("");box.textContent="";const v=el("video");v.setAttribute("playsinline","");v.muted=true;v.style.width="100%";box.append(v,row(btn("Cancel",()=>{stop();drawFood()})));
try{reader=new ZXing.BrowserMultiFormatReader();stream=true;await reader.decodeFromConstraints({video:{facingMode:"environment"}},v,res=>{if(res&&stream){stream=null;lookup(res.getText())}})}
catch(e){stop();drawFood();say("Camera unavailable. Use a photo or type the number.")}}
async function photo(file){const url=URL.createObjectURL(file);try{const r=await new ZXing.BrowserMultiFormatReader().decodeFromImageUrl(url);lookup(r.getText())}catch(e){say("Couldn't read a barcode in that photo. Get closer, or type the number.")}URL.revokeObjectURL(url)}
window.drawFood=function(){stop();const f=F(),list=f.log[today()]||[],t=sum(list),left={k:f.targets.k-t.k,p:f.targets.p-t.p};root.textContent="";drawTargets();
const open=p=>{page=p;editing=false;if(p)form=null;say("");drawFood();scrollTo(0,0)};
if(page){const up=MORE.includes(page)?"more":"";root.append(btn(up?"‹ Meals and ideas":"‹ Food",()=>open(up),"plain back"));if(page==="add"){addFood(f);saved(f)}else if(page==="more"){const menu=el("section",null,"menu");MORE.forEach(p=>menu.append(btn(PAGES[p],()=>open(p))));root.append(menu)}else if(page==="saved")saved(f);else if(page==="ideas")ideas(f,left);else{if(page==="past")week(f);window.foodPages[page]?.()}return}
const over=t.k>f.targets.k,main=el("div",null,"lines");root.append(main);
main.append(el("h2",over?"Calories over today":"Calories left today"),el("div",Math.abs(left.k).toLocaleString("en-GB"),"huge"));
const bars=el("div");bars.style.cssText="display:grid;gap:13px;margin-bottom:22px";bars.append(bar("Calories",t.k,f.targets.k,""),bar("Protein",t.p,f.targets.p," g"),bar("Sugar",t.s,f.targets.s," g",t.s>f.targets.s));main.append(bars);
if(list.some(x=>x.s===undefined))main.append(el("p","Some items have no sugar figure, so the real total is higher.","m"));
list.forEach(x=>{const d=el("details"),q=el("summary");q.append(el("span",x.name),el("b",x.k,"num"));q.lastChild.style.marginLeft="auto";d.append(q,el("p",facts(x),"m"),btn("Remove from today",()=>{f.log[today()]=list.filter(y=>y!==x);save();drawFood()}));main.append(d)});
if(!list.length)main.append(el("p","Nothing logged yet today.","m"));
const two=el("div",null,"pair");two.append(btn("Add food",()=>open("add"),"cta"),btn("Usual day",()=>{const d=today(),have=(f.log[d]||[]).map(x=>x.name),add=f.meals.filter(m=>m.usual&&!have.includes(m.name));if(!add.length)return say("Your usual meals are already logged.");f.log[d]=(f.log[d]||[]).concat(add.map(m=>({id:uid(),name:m.name,k:m.k,p:m.p,s:m.s})));save();drawFood();say("Usual day logged.")},"cta soft"));
const go=el("div",null,"menu");go.style.cssText="padding:0;margin-top:14px";go.append(btn(PAGES.more,()=>open("more")));go.firstChild.style.cssText="width:100%;border-top:1px solid var(--line)";main.append(two,go)};
function addFood(f){let s;
s=sec("Add food");const box=el("div",null,"stack");s.append(box);
if(form){const c=form,[a,name]=field("Name",c.name),[b,k]=field("Calories per 100g",c.k100,"decimal"),[d,p]=field("Protein per 100g",c.p100,"decimal"),[e,g]=field("Grams you're having",c.g,"decimal"),[h,su]=field("Sugar per 100g (optional)",c.s100,"decimal");
const use=(add,keep)=>{if(!name.value.trim()||k.value===""||p.value===""||!num(g.value))return say("Fill in name, calories, protein and grams.");
const info={name:name.value.trim(),k100:parseFloat(k.value)||0,p100:parseFloat(p.value)||0,g:num(g.value),s100:su.value===""?"":parseFloat(su.value.replace(",","."))||0},sv=info.s100===""?undefined:num(info.s100*info.g/100),kc=num(info.k100*info.g/100),pr=num(info.p100*info.g/100);
if(c.code)f.codes[c.code]=info;if(keep)f.meals.push({id:uid(),name:info.name,k:kc,p:pr,s:sv,usual:false});form=null;save();if(add)log(info.name,kc,pr,sv);else{drawFood();say("Saved.")}};
box.append(a,b,d,h,e,row(btn("Add to today",()=>use(true,false),"go"),btn("Add and save",()=>use(true,true)),btn("Cancel",close)))}
else{const file=el("input");file.type="file";file.accept="image/*";file.hidden=true;file.onchange=()=>file.files[0]&&photo(file.files[0]);
const code=el("input");code.inputMode="numeric";code.placeholder="Barcode number";code.setAttribute("aria-label","Barcode number");
const find=el("div",null,"find");find.append(code,btn("Look up",()=>lookup(code.value)));
const quick=(name,sub,k,p,su)=>{const b=btn("",()=>log(name,k,p,su),"quick");b.setAttribute("aria-label",`Add ${sub}, about ${k} kcal`);b.append(el("span",sub),el("small",k+" kcal","m"));return b};
box.append(row(btn("Scan barcode",()=>scan(box),"go"),btn("Use a photo",()=>file.click())),file,find,row(btn("Enter from label",()=>{form={name:"",k100:"",p100:"",s100:"",g:100};drawFood()})),el("p","Quick add (rough estimates)","m"),row(quick("Snack","Snack",200,5,15),quick("Extra meal","Meal",450,15,10),quick("Takeaway or meal out","Takeaway",900,35,15)))}
}
function saved(f){const s=sec(PAGES.saved);if(!f.meals.length)s.append(el("p","Nothing saved yet. Use Add and save when you enter a food.","m"));
f.meals.forEach(m=>{const d=el("details"),sum=el("summary");sum.append(label(m.name,facts(m)+(m.usual?" · usual":"")));d.append(sum);
const [a,k]=field("Calories",m.k,"numeric"),[b,p]=field("Protein (g)",m.p,"numeric");const [c,su]=field("Sugar (g)",m.s,"numeric");k.onchange=p.onchange=su.onchange=()=>{m.k=num(k.value);m.p=num(p.value);m.s=su.value===""?undefined:num(su.value);save();drawFood()};
const del=btn("Delete",()=>{if(del.textContent==="Delete"){del.textContent="Tap again";return}f.meals=f.meals.filter(x=>x!==m);save();drawFood()});
d.append(a,b,c,row(btn(m.usual?"Remove from usual":"Add to usual",()=>{m.usual=!m.usual;save();drawFood()}),del));const line=el("div",null,"meal");line.append(d,plus("Add "+m.name,()=>log(m.name,m.k,m.p,m.s)));s.append(line)})}
function ideas(f,left){const s=sec(PAGES.ideas);
if(left.k<150&&left.p<10)s.append(el("p","You've hit today's targets.","m"));else{
const fits=IDEAS.filter(x=>!f.hidden.includes(x[0])&&x[1]<=Math.max(left.k,0)+150);
fits.sort(left.p>20?(a,b)=>b[2]/b[1]-a[2]/a[1]:(a,b)=>b[1]-a[1]);
if(!fits.length)s.append(el("p",left.p>10?"Low on calories left: go for lean protein, such as chicken or white fish.":"Nothing on the list fits what's left.","m"));
fits.slice(0,5).forEach(([n,k,p,su])=>{const r=el("div",null,"item food");r.append(label(n,"About "+facts({k,p,s:su})),editing?cross("Hide "+n,()=>{f.hidden.push(n);save();drawFood()}):plus("Add "+n,()=>log(n,k,p,su)));s.append(r)});
if(fits.length)s.append(btn(editing?"Done":"Hide ones I don't eat",()=>{editing=!editing;drawFood()},"plain"))}
if(f.hidden.length)s.append(row(btn("Show hidden ideas",()=>{f.hidden=[];save();drawFood()})))}
function week(f){const s=sec("Last 7 days");const days=[0,1,2,3,4,5,6].map(i=>f.log[today(i+1)]).filter(a=>a&&a.length).map(sum);
s.append(el("p",days.length?`On target ${days.filter(d=>Math.abs(d.k-f.targets.k)<=f.targets.k*.1&&d.p>=f.targets.p-10).length} of ${days.length} logged days. Average ${num(sum(days).k/days.length)} kcal, ${num(sum(days).p/days.length)}g protein, ${num(sum(days).s/days.length)}g sugar.`:"Nothing logged before today yet.","m"))}
function drawTargets(){const f=F(),s=$("targets");s.textContent="";s.append(el("h2","Food targets"));const [a,tk]=field("Calories",f.targets.k,"numeric"),[b,tp]=field("Protein (g)",f.targets.p,"numeric"),[c,ts]=field("Sugar limit (g, total)",f.targets.s,"numeric");
s.append(a,b,c,row(btn("Save targets",()=>{if(num(tk.value)<1500||num(tp.value)<50)return say("Those look too low. Check the numbers.");f.targets={k:num(tk.value),p:num(tp.value),s:num(ts.value)||90};save();drawFood();say("Targets saved.")})))}
function view(v){stop();page="";form=null;document.documentElement.dataset.view=v;paint();editing=false;[["train","vt"],["food","vf"],["progress","vp"],["settings","vs"]].forEach(([id,t])=>{$(id).hidden=v!==id;$(t).className=v===id?"on":""});say("");if(v==="food")drawFood();if(v==="progress")drawProgress();if(v==="settings")drawTargets()}
$("vt").onclick=()=>view("train");$("vf").onclick=()=>view("food");$("vp").onclick=()=>view("progress");$("vs").onclick=()=>view("settings");
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else if(!$("food").hidden&&!form&&root.querySelector("video"))drawFood()});
})();
