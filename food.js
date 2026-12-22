(()=>{
const F=()=>{const f=S.food=S.food||{};f.targets=f.targets||{k:2900,p:140};f.log=f.log||{};f.codes=f.codes||{};f.hidden=f.hidden||[];
f.meals=f.meals||[{id:"m1",name:"Protein oat bowl",k:430,p:45,usual:true},{id:"m2",name:"Chicken, rice and veg",k:750,p:55,usual:true},{id:"m3",name:"Beef, potatoes and veg",k:700,p:50,usual:true}];
if(f.targets.s===undefined)f.targets.s=90;
const known={m1:8,m2:5,m3:6};f.meals.forEach(m=>{if(m.s===undefined&&known[m.id]!==undefined)m.s=known[m.id]});
Object.values(f.log).flat().forEach(x=>{if(x.s===undefined){const m=f.meals.find(m=>m.name===x.name);if(m&&m.s!==undefined)x.s=m.s}});return f};
const sg=x=>x.s===undefined?"sugar not set":x.s+"g sugar";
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
function log(name,k,p,s){const f=F(),d=today();(f.log[d]=f.log[d]||[]).push({id:uid(),name,k,p,s});save();drawFood();say("Added "+name+".")}
let form=null,stream=null,reader=null;
const icon=(t,label,fn,c)=>{const b=btn(t,fn,c);b.setAttribute("aria-label",label);return b},cross=(l,fn)=>icon("✕",l,fn,"x"),plus=(l,fn)=>icon("+",l,fn,"plus");
function rings(data){const w=el("div",null,"rings");data.forEach(([v,max,unit,col])=>{const d=el("div"),N="http://www.w3.org/2000/svg",svg=document.createElementNS(N,"svg");svg.setAttribute("viewBox","0 0 36 36");svg.setAttribute("aria-hidden","true");
[["var(--fill)",100],[col,Math.min(100,v/max*100)]].forEach(([c,n])=>{if(!n)return;const e=document.createElementNS(N,"circle");Object.entries({cx:18,cy:18,r:15.9155,fill:"none",stroke:c,"stroke-width":3.2,"stroke-linecap":"round","stroke-dasharray":n+" 100",transform:"rotate(-90 18 18)"}).forEach(([k,x])=>e.setAttribute(k,x));svg.append(e)});
d.append(svg,el("b",`${v} / ${max}`),el("span",`${unit} · ${v>max&&unit==="g sugar"?v-max+" over":Math.max(max-v,0)+" left"}`,"m"));w.append(d)});return w}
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
window.drawFood=function(){stop();const f=F(),list=f.log[today()]||[],t=sum(list),left={k:f.targets.k-t.k,p:f.targets.p-t.p};root.textContent="";
let s=sec("Today");s.append(rings([[t.k,f.targets.k,"kcal","var(--acc)"],[t.p,f.targets.p,"g protein","var(--up)"],[t.s,f.targets.s,"g sugar",t.s>f.targets.s?"#d70015":"#c25e00"]]));
if(list.some(x=>x.s===undefined))s.append(el("p","Some items have no sugar figure, so the real total is higher.","m"));
list.forEach(x=>{const r=el("div",null,"item");r.append(el("span",`${x.name} · ${x.k} kcal, ${x.p}g protein, ${sg(x)}`,"m"),cross("Remove "+x.name,()=>{f.log[today()]=list.filter(y=>y!==x);save();drawFood()}));s.append(r)});
s.append(row(btn("Log usual day",()=>{const d=today(),have=(f.log[d]||[]).map(x=>x.name),add=f.meals.filter(m=>m.usual&&!have.includes(m.name));if(!add.length)return say("Your usual meals are already logged.");f.log[d]=(f.log[d]||[]).concat(add.map(m=>({id:uid(),name:m.name,k:m.k,p:m.p,s:m.s})));save();drawFood();say("Usual day logged.")},"go")));
s=sec("Add food");const box=el("div");s.append(box);
if(form){const c=form,[a,name]=field("Name",c.name),[b,k]=field("Calories per 100g",c.k100,"decimal"),[d,p]=field("Protein per 100g",c.p100,"decimal"),[e,g]=field("Grams you're having",c.g,"decimal"),[h,su]=field("Sugar per 100g (optional)",c.s100,"decimal");
const use=(add,keep)=>{if(!name.value.trim()||k.value===""||p.value===""||!num(g.value))return say("Fill in name, calories, protein and grams.");
const info={name:name.value.trim(),k100:parseFloat(k.value)||0,p100:parseFloat(p.value)||0,g:num(g.value),s100:su.value===""?"":parseFloat(su.value.replace(",","."))||0},sv=info.s100===""?undefined:num(info.s100*info.g/100),kc=num(info.k100*info.g/100),pr=num(info.p100*info.g/100);
if(c.code)f.codes[c.code]=info;if(keep)f.meals.push({id:uid(),name:info.name,k:kc,p:pr,s:sv,usual:false});form=null;save();if(add)log(info.name,kc,pr,sv);else{drawFood();say("Saved.")}};
box.append(a,b,d,h,e,row(btn("Add to today",()=>use(true,false),"go"),btn("Add and save",()=>use(true,true)),btn("Cancel",close)))}
else{const file=el("input");file.type="file";file.accept="image/*";file.hidden=true;file.onchange=()=>file.files[0]&&photo(file.files[0]);
const [a,code]=field("Or type the barcode number","","numeric");
box.append(row(btn("Scan barcode",()=>scan(box),"go"),btn("Use a photo",()=>file.click())),file,a,row(btn("Look up",()=>lookup(code.value)),btn("Enter from label",()=>{form={name:"",k100:"",p100:"",s100:"",g:100};drawFood()})),el("p","Ate something else? Tap the closest (rough estimates):","m"),row(btn("Snack · 200 kcal",()=>log("Snack",200,5,15)),btn("Meal · 450 kcal",()=>log("Extra meal",450,15,10)),btn("Takeaway · 900 kcal",()=>log("Takeaway or meal out",900,35,15))))}
s=sec("Saved meals");
f.meals.forEach(m=>{const d=el("details");d.append(el("summary",`${m.name} · ${m.k} kcal, ${m.p}g protein, ${sg(m)}${m.usual?" · usual":""}`));
const [a,k]=field("Calories",m.k,"numeric"),[b,p]=field("Protein (g)",m.p,"numeric");const [c,su]=field("Sugar (g)",m.s,"numeric");k.onchange=p.onchange=su.onchange=()=>{m.k=num(k.value);m.p=num(p.value);m.s=su.value===""?undefined:num(su.value);save();drawFood()};
const del=btn("Delete",()=>{if(del.textContent==="Delete"){del.textContent="Tap again";return}f.meals=f.meals.filter(x=>x!==m);save();drawFood()});
d.append(a,b,c,row(btn(m.usual?"Remove from usual":"Add to usual",()=>{m.usual=!m.usual;save();drawFood()}),del));const line=el("div",null,"meal");line.append(d,plus("Add "+m.name,()=>log(m.name,m.k,m.p,m.s)));s.append(line)});
s=sec("Ideas to fill the gap");
if(left.k<150&&left.p<10)s.append(el("p","You've hit today's targets.","m"));else{
const fits=IDEAS.filter(x=>!f.hidden.includes(x[0])&&x[1]<=Math.max(left.k,0)+150);
fits.sort(left.p>20?(a,b)=>b[2]/b[1]-a[2]/a[1]:(a,b)=>b[1]-a[1]);
if(!fits.length)s.append(el("p",left.p>10?"Low on calories left: go for lean protein, such as chicken or white fish.":"Nothing on the list fits what's left.","m"));
fits.slice(0,3).forEach(([n,k,p,su])=>{const r=el("div",null,"item"),h=cross("Hide "+n,()=>{f.hidden.push(n);save();drawFood()});r.append(el("span",`${n} · about ${k} kcal, ${p}g protein, ${su}g sugar`,"m"),h,plus("Add "+n,()=>log(n,k,p,su)));s.append(r)})}
if(f.hidden.length)s.append(row(btn("Show hidden ideas",()=>{f.hidden=[];save();drawFood()})));
s=sec("Last 7 days");const days=[0,1,2,3,4,5,6].map(i=>f.log[today(i+1)]).filter(a=>a&&a.length).map(sum);
s.append(el("p",days.length?`On target ${days.filter(d=>Math.abs(d.k-f.targets.k)<=f.targets.k*.1&&d.p>=f.targets.p-10).length} of ${days.length} logged days. Average ${num(sum(days).k/days.length)} kcal, ${num(sum(days).p/days.length)}g protein, ${num(sum(days).s/days.length)}g sugar.`:"Nothing logged before today yet.","m"));
s=sec("Targets");const [a,tk]=field("Calories",f.targets.k,"numeric"),[b,tp]=field("Protein (g)",f.targets.p,"numeric"),[c,ts]=field("Sugar limit (g, total)",f.targets.s,"numeric");
s.append(a,b,c,row(btn("Save targets",()=>{if(num(tk.value)<1500||num(tp.value)<50)return say("Those look too low. Check the numbers.");f.targets={k:num(tk.value),p:num(tp.value),s:num(ts.value)||90};save();drawFood();say("Targets saved.")})));
};
function view(v){stop();[["train","vt"],["food","vf"],["progress","vp"],["settings","vs"]].forEach(([id,t])=>{$(id).hidden=v!==id;$(t).className=v===id?"on":""});say("");if(v==="food")drawFood();if(v==="progress")drawProgress()}
$("vt").onclick=()=>view("train");$("vf").onclick=()=>view("food");$("vp").onclick=()=>view("progress");$("vs").onclick=()=>view("settings");
document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();else if(!$("food").hidden&&!form&&root.querySelector("video"))drawFood()});
})();
