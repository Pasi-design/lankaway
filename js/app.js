const V=[["🚌","Bus",35],["🚗","Car",45],["🏍️","Motorbike",40]];
const RC={good:["#16a34a","Good road"],fair:["#f59e0b","Fair – some rough patches"],rough:["#dc2626","Rough – drive carefully"]};
const $=id=>document.getElementById(id);let S={dur:0,veh:1,rt:true,trip:[]};try{S.trip=JSON.parse(localStorage.getItem("lw_trip")||"[]").filter(i=>Number.isInteger(i)&&P[i])}catch(e){}
function chips(id,items,key){$(id).innerHTML=items.map(([v,l])=>`<button class="chip ${S[key]===v?'on':''}" data-v="${v}">${l}</button>`).join("");
 $(id).onclick=e=>{const b=e.target.closest(".chip");if(!b)return;S[key]=+b.dataset.v;chips(id,items,key);render()}}
chips("dur",[[0,"All"],[1,"1 day"],[2,"2 days"],[3,"3 days"],[9,"Custom days"]],"dur");
chips("veh",V.map((v,i)=>[i,v[0]+" "+v[1]]),"veh");
[...new Set(P.map(p=>p.t))].forEach(t=>$("typ").add(new Option(t,t)));
$("rt").onclick=()=>{S.rt=!S.rt;$("rt").classList.toggle("on",S.rt);$("rt").textContent=S.rt?"Round trip":"One way";render()};
["org","typ","srt","q","cd","r0","fp","kc","wc","kb","wb"].forEach(id=>$(id).oninput=render);
$("org").onfocus=function(){this.dataset.v=this.value;this.value=""};$("org").onblur=function(){if(!this.value.trim())this.value=this.dataset.v||"Colombo";render()};
const fmt=n=>"LKR "+(Math.round(n/50)*50).toLocaleString("en-US");
const TM={};TW.forEach(t=>TM[t[0].toLowerCase()]=t);
$("tl").innerHTML=TW.map(t=>`<option value="${t[0]}">`).join("");$("pl").innerHTML=P.map(p=>`<option value="${p.n}">`).join("");
const hv=(a,b)=>{const r=Math.PI/180,dl=(b[0]-a[0])*r,dg=(b[1]-a[1])*r,x=Math.sin(dl/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dg/2)**2;return 12742*Math.asin(Math.sqrt(x))};
const km=(t,i)=>Math.max(5,Math.round(hv([t[1],t[2]],PC[i])*1.38/5)*5);
const town=id=>TM[$(id).value.trim().toLowerCase()];
const n=id=>+$(id).value||0,rt=vi=>vi===0?n("r0"):n("fp")/(n(vi===1?"kc":"kb")||1)+n(vi===1?"wc":"wb");
function render(){
 $("cdw").style.display=S.dur===9?"block":"none";$("rtl").textContent=V.map((v,i)=>v[0]+" LKR "+rt(i).toFixed(1)+"/km").join("  ·  ");
 const t=town("org"),o=t||TM.colombo,qq=$("q").value.trim().toLowerCase(),tp=$("typ").value,m=S.rt?2:1,rate=rt(S.veh),sp=V[S.veh][2];
 $("hint").textContent=$("org").value&&!t?"Town not in list, showing Colombo. Pick from suggestions.":"";
 let l=P.map((p,i)=>({...p,i})).filter(p=>(!S.dur||(S.dur===9?p.days<=(+$("cd").value||5):p.days===S.dur))&&(!tp||p.t===tp)&&(!qq||(p.n+" "+p.t+" "+PD[p.i][0]+" "+PD[p.i][1].join(" ")).toLowerCase().includes(qq))).map(p=>{const k=km(o,p.i);return{...p,km:k,cost:k*m*rate,hrs:k/sp}});
 const s=$("srt").value;l.sort((a,b)=>s==="cost"?a.cost-b.cost:s==="dist"?a.km-b.km:a.n.localeCompare(b.n));
 $("count").textContent=l.length+" place"+(l.length===1?"":"s")+" found from "+o[0];
 $("grid").innerHTML=l.map(p=>{const r=RC[p.rd],q=encodeURIComponent(p.n+" Sri Lanka");
  return`<article class="card"><div class="top" style="background:${p.img?`linear-gradient(rgba(0,0,0,.1),rgba(0,0,0,.1)),url(${p.img}) center/cover,`:""}linear-gradient(135deg,${p.bg}55,${p.bg}22)">${p.img?"":p.e}</div><div class="body"><h3>${p.n}</h3>
 <div class="tags"><span class="tag">${p.t}</span><span class="tag">${p.days} day trip</span><span class="tag">Best: ${p.best}</span></div>
 <div class="road"><span class="dot" style="background:${r[0]}"></span><b>${r[1]}</b><br><span style="color:var(--mu)">${p.rn}</span></div>
 <div class="cost"><div><small>~${p.km} km · ~${p.hrs.toFixed(1)} h one way</small><small>${V[S.veh][0]} ${V[S.veh][1]}, ${S.rt?"round trip":"one way"}</small></div><b>${p.cost?fmt(p.cost):"-"}</b></div>
 <div class="lk"><a class="hot" href="#place-${p.i}">Learn more</a><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${q}">Open map</a></div>
 <button class="addb ${S.trip.includes(p.i)?"on":""}" data-add="${p.i}">${S.trip.includes(p.i)?"✓ In my trip":"＋ Add to trip"}</button>
 <a class="soon" href="#place-${p.i}">🏨 See nearby hotels →</a></div></article>`}).join("")||"<p>No places match. Try other filters.</p>"}
function placePage(i){const p=P[i],o=town("org")||TM.colombo,m=S.rt?2:1,r=RC[p.rd],k=km(o,i);
 $("ph").style.background=(p.img?`linear-gradient(rgba(0,0,0,.3),rgba(0,0,0,.6)),url(${p.img}) center/cover,`:"")+`linear-gradient(135deg,${p.bg},#0b2b25)`;$("ph").innerHTML=`${p.img?"":`<span>${p.e}</span>`}<h1>${p.n}</h1>`;
 const rows=V.map((v,vi)=>`<tr><td>${v[0]} ${v[1]}</td><td>${k} km</td><td>${(k/v[2]).toFixed(1)} h</td><td><b>${fmt(k*m*rt(vi))}</b></td></tr>`).join("");
 const oth=TW.map(t=>[t[0],km(t,i)]).sort((a,b)=>a[1]-b[1]).map(x=>`<tr><td>${x[0]}</td><td>${x[1]} km</td><td>${(x[1]/V[S.veh][2]).toFixed(1)} h</td><td><b>${fmt(x[1]*m*rt(S.veh))}</b></td></tr>`).join("");
 $("pb").innerHTML=`<div class="tags"><span class="tag">${p.t}</span><span class="tag">${p.days} day trip</span><span class="tag">Best: ${p.best}</span></div>
 <p>${PD[i][0]}</p><h2>Highlights</h2><ul class="hl">${PD[i][1].map(h=>`<li>${h}</li>`).join("")}</ul>
 <h2>Road condition</h2><p><span class="dot" style="background:${r[0]}"></span><b>${r[1]}</b>. ${p.rn}.</p>
 <h2>Cost from ${o[0]} (${S.rt?"round trip":"one way"})</h2><div class="sc"><table class="tb"><tr><th>Vehicle</th><th>Distance</th><th>Time</th><th>Cost</th></tr>${rows}</table></div>
 <h2>Nearby hotels</h2><div id="hot"></div>
 <h2>Compare other starting towns (${V[S.veh][1]})</h2><div class="sc"><table class="tb"><tr><th>Town</th><th>Distance</th><th>Time</th><th>Cost</th></tr>${oth}</table></div>
 <p><button class="addb ${S.trip.includes(i)?"on":""}" data-add="${i}" style="max-width:260px">${S.trip.includes(i)?"✓ In my trip":"＋ Add to my trip"}</button></p><p><a class="bk" href="#finder">← Back to Trip Finder</a> <a class="bk" style="background:var(--ac2)" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.n+" Sri Lanka")}">Open in Google Maps</a></p>`;hotelLoad(i)}
$("bgrid").innerHTML=B.map(p=>`<a class="card bc" href="#${p.id}"><div class="top" style="background:linear-gradient(135deg,${p.bg.split(",")[0]},${p.bg.split(",")[1]})">${p.e}</div><div class="body"><div class="meta">${p.d} · ${p.r} read</div><h3>${p.t}</h3><p>${p.x}</p><b style="color:var(--ac);margin-top:auto">Read more →</b></div></a>`).join("");
function route(){
 const h=(location.hash||"#home").slice(1),post=B.find(p=>p.id===h),pl=/^place-\d+$/.test(h)&&P[+h.slice(6)]?+h.slice(6):-1;
 const v=post||pl>=0?"post":["home","finder","blog","about","planner"].includes(h)?h:"home";
 document.querySelectorAll(".view").forEach(s=>s.classList.toggle("show",s.id==="v-"+v));
 document.querySelectorAll("a.l").forEach(a=>a.classList.toggle("on",a.dataset.n===(pl>=0?"x":v==="post"?"blog":v)));
 if(post){const c=post.bg.split(",");$("ph").style.background=`linear-gradient(135deg,${c[0]},${c[1]})`;
  $("ph").innerHTML=`<span>${post.e}</span><h1>${post.t}</h1>`;
  $("pb").innerHTML=`<div class="meta">${post.d} · ${post.r} read</div>${post.b}<p><a href="#blog" style="color:var(--ac);font-weight:700">← Back to blog</a></p>`}
 if(pl>=0)placePage(pl);if(h==="finder")render();if(h==="planner")renderPlanner();updBar();document.querySelector("nav").classList.remove("open");window.scrollTo(0,0)}
const SL=[{"c":"Galle · Southern Coast"},{"c":"Nuwara Eliya · Tea Country"},{"c":"Sigiriya · Lion Rock"},{"c":"Ella · Nine Arches Bridge"}];
const sd=$("slides");sd.innerHTML=SL.map((s,k)=>`<div class="sl" style="background-image:url(images/hero-${k+1}.jpg),url(images/hero-${k+1}.svg)"></div>`).join("");
let si=0;const sls=sd.children;function sn(){[...sls].forEach((e,k)=>e.classList.toggle("on",k===si));$("cap").textContent="📍 "+SL[si].c;si=(si+1)%SL.length}sn();setInterval(sn,5500);
$("pts").innerHTML=Array.from({length:26},()=>`<i style="left:${Math.random()*100}%;animation-duration:${8+Math.random()*10}s;animation-delay:${-Math.random()*12}s"></i>`).join("");
addEventListener("scroll",()=>{if(scrollY<1200)sd.style.transform=`translateY(${scrollY*.25}px)`},{passive:true});
document.querySelectorAll(".box,.step,.sec h2,.sub").forEach(e=>e.classList.add("rv"));
const io=new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)return;x.target.classList.add("in");io.unobserve(x.target)}),{threshold:.15});document.querySelectorAll(".rv").forEach(e=>io.observe(e));
const io2=new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)return;const e=x.target,n=+e.dataset.c;let k=0;const t=setInterval(()=>{k+=Math.max(1,n/40);if(k>=n){k=n;clearInterval(t)}e.textContent=Math.round(k)},35);io2.unobserve(e)}),{threshold:.5});document.querySelectorAll("[data-c]").forEach(e=>io2.observe(e));
$("mb").onclick=()=>document.querySelector("nav").classList.toggle("open");addEventListener("hashchange",route);

/* ---------- Multi-stop trip builder ---------- */
const sv=()=>{try{localStorage.setItem("lw_trip",JSON.stringify(S.trip))}catch(e){}};
const tg=i=>{const k=S.trip.indexOf(i);k<0?S.trip.push(i):S.trip.splice(k,1);sv()};
function updBar(){$("tn").textContent=S.trip.length;$("tb").style.display=S.trip.length&&location.hash!=="#planner"?"flex":"none"}
function refresh(){const h=location.hash.slice(1);if(h==="finder")render();else if(/^place-\d+$/.test(h)&&P[+h.slice(6)])placePage(+h.slice(6));else if(h==="planner")renderPlanner();updBar()}
function pOrigin(){return TM[$("po").value.trim().toLowerCase()]||TM.colombo}
function optimize(){const o=pOrigin();let cur=[o[1],o[2]],left=[...S.trip],out=[];while(left.length){let bi=0,bd=1e9;left.forEach((i,k)=>{const d=hv(cur,PC[i]);if(d<bd){bd=d;bi=k}});const i=left.splice(bi,1)[0];out.push(i);cur=PC[i]}S.trip=out}
function renderPlanner(){
 const o=pOrigin(),vi=+$("pv").value,ppl=Math.max(1,+$("pp").value||1),rtn=$("pr").value==="1",tr=S.trip;
 $("pa").innerHTML='<option value="">＋ Choose a place to add…</option>'+P.map((p,i)=>tr.includes(i)?"":`<option value="${i}">${p.e} ${p.n}</option>`).join("");
 if(!tr.length){$("pout").innerHTML=`<div class="panel pbox" style="text-align:center">Your trip is empty. Add places above, or press "＋ Add to trip" on any place in the <a href="#finder" style="color:var(--ac);font-weight:700">Trip Finder</a>.</div>`;return}
 const O=[o[0],[o[1],o[2]]],pts=[O,...tr.map(i=>[P[i].n,PC[i]])];if(rtn)pts.push(O);
 let tk=0,legs=[];for(let k=1;k<pts.length;k++){const d=Math.max(5,Math.round(hv(pts[k-1][1],pts[k][1])*1.38/5)*5);tk+=d;legs.push([pts[k-1][0],pts[k][0],d])}
 const sp=V[vi][2],hrs=tk/sp,base=tk*rt(vi),units=vi===0?ppl:Math.ceil(ppl/(vi===1?4:2)),total=vi===0?base*ppl:base*units;
 const days=Math.max(Math.ceil(hrs/6),tr.length),ul=vi===0?ppl+" ticket"+(ppl>1?"s":""):units+" "+(vi===1?"car":"bike")+(units>1?"s":"");
 const warn=tr.some(i=>P[i].rd==="rough")?`<p class="cmp">⚠️ One or more stops have rough roads, so allow extra time.</p>`:"";
 $("pout").innerHTML=`<div class="sum"><div><small>Total distance</small><b>${tk} km</b></div><div><small>Travel time</small><b>${hrs.toFixed(1)} h</b></div><div><small>Suggested days</small><b>${days}</b></div><div><small>Per person</small><b>${fmt(total/ppl)}</b></div><div class="big"><small>Total cost · ${ul}</small><b>${fmt(total)}</b></div></div>
 <div class="panel pbox"><h3>Your stops (${tr.length})</h3>${tr.map((i,k)=>`<div class="stop"><span class="sn">${k+1}</span><span>${P[i].e} <b>${P[i].n}</b><small> · ${P[i].days} day trip</small></span><span class="sa"><a class="pb2" href="#place-${i}" aria-label="Hotels">🏨</a><button data-act="up" data-k="${k}" aria-label="Move up">↑</button><button data-act="dn" data-k="${k}" aria-label="Move down">↓</button><button data-act="rm" data-k="${k}" aria-label="Remove">✕</button></span></div>`).join("")}
 <div class="acts"><button class="pb2" data-act="opt" data-k="0">✨ Shortest order</button><button class="pb2" data-act="clr" data-k="0">🗑 Clear trip</button></div>${warn}</div>
 <div class="panel pbox"><h3>Route breakdown</h3><div class="sc"><table class="tb"><tr><th>From</th><th>To</th><th>Distance</th><th>Cost</th></tr>${legs.map(l=>`<tr><td>${l[0]}</td><td>${l[1]}</td><td>${l[2]} km</td><td>${fmt(l[2]*rt(vi)*(vi===0?ppl:units))}</td></tr>`).join("")}</table></div><p class="cmp">Estimates from straight-line distance × 1.38. Bus is priced per person; car (4 seats) and bike (2 seats) per vehicle.</p></div>`}
document.addEventListener("click",e=>{const b=e.target.closest("[data-add],[data-act]");if(!b)return;e.preventDefault();
 if(b.dataset.add!==undefined)tg(+b.dataset.add);
 else{const k=+b.dataset.k,a=b.dataset.act,t=S.trip;if(a==="rm")t.splice(k,1);else if(a==="up"&&k>0)[t[k-1],t[k]]=[t[k],t[k-1]];else if(a==="dn"&&k<t.length-1)[t[k+1],t[k]]=[t[k],t[k+1]];else if(a==="clr")S.trip=[];else if(a==="opt")optimize();sv()}
 refresh()});
["po","pv","pp","pr"].forEach(id=>$(id).oninput=refresh);
$("pa").onchange=()=>{if($("pa").value!=="")tg(+$("pa").value);refresh()};
$("po").onfocus=function(){this.dataset.v=this.value;this.value=""};$("po").onblur=function(){if(!this.value.trim())this.value=this.dataset.v||"Colombo";refresh()};
updBar();

/* ---------- Nearby hotels (OpenStreetMap / Overpass, free) ---------- */
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const HT={hotel:"Hotel",resort:"Resort",guest_house:"Guesthouse",hostel:"Hostel",motel:"Motel",apartment:"Apartment",chalet:"Chalet"};
const HG={all:null,hotel:["hotel","resort"],guest_house:["guest_house"],hostel:["hostel"]};
const HC={},HS={t:"all",r:10,n:12};
async function hotelLoad(i){
 if(HC[i]){hotelDraw(i);return}
 try{const c=JSON.parse(localStorage.getItem("lw_h"+i)||"null");if(c&&Date.now()-c.t<864e5){HC[i]=c.d;hotelDraw(i);return}}catch(e){}
 const q=`[out:json][timeout:20];nwr["tourism"~"hotel|guest_house|hostel|resort|motel|apartment|chalet"]["name"](around:10000,${PC[i][0]},${PC[i][1]});out center tags 150;`;
 if($("hot"))$("hot").innerHTML=(HOTELS[i]||[]).length?"":"";
 if($("hot"))$("hot").innerHTML+='<p class="cmp">🔎 Searching for nearby hotels…</p>';
 for(const u of ["https://overpass-api.de/api/interpreter","https://overpass.kumi.systems/api/interpreter"]){
  try{const c=new AbortController(),tm=setTimeout(()=>c.abort(),20000);
   const r=await fetch(u,{method:"POST",body:"data="+encodeURIComponent(q),signal:c.signal});clearTimeout(tm);if(!r.ok)continue;const j=await r.json();
   HC[i]=j.elements.map(e=>({n:e.tags.name,t:e.tags.tourism,s:e.tags.stars||"",ph:e.tags.phone||e.tags["contact:phone"]||"",w:e.tags.website||e.tags["contact:website"]||"",la:e.lat!==undefined?e.lat:e.center&&e.center.lat,lo:e.lon!==undefined?e.lon:e.center&&e.center.lon})).filter(h=>h.la&&h.lo);
   try{localStorage.setItem("lw_h"+i,JSON.stringify({t:Date.now(),d:HC[i]}))}catch(e){}
   if(location.hash==="#place-"+i)hotelDraw(i);return}catch(e){}}
 if(location.hash==="#place-"+i&&$("hot"))$("hot").innerHTML='<p class="cmp">Could not load hotels right now (the free map server may be busy). <button class="pb2" data-hr="1">Try again</button></p>'}
function hcard(h,pn){const q=encodeURIComponent(h.n+" "+pn+" Sri Lanka"),st=parseInt(h.s)||0;
 return`<div class="hc"><div><b>${esc(h.n)}</b> <span class="tag">${HT[h.t]||"Stay"}</span>${st?` <span class="tag">${"★".repeat(Math.min(5,st))}</span>`:""}<div class="cmp">${h.d.toFixed(1)} km from ${esc(pn)}${h.ph?" · "+esc(h.ph):""}</div></div>
 <span class="hb"><a class="pb2" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${q}">Map</a><a class="pb2" target="_blank" rel="noopener" href="https://www.booking.com/searchresults.html?ss=${q}">Booking.com</a>${/^https?:\/\//.test(h.w)?`<a class="pb2" target="_blank" rel="noopener" href="${esc(h.w)}">Website</a>`:""}</span></div>`}
function hotelDraw(i){const el=$("hot");if(!el)return;const g=HG[HS.t],pn=P[i].n;
 const l=(HC[i]||[]).map(h=>({...h,d:hv(PC[i],[h.la,h.lo])})).filter(h=>h.d<=HS.r&&(!g||g.includes(h.t))).sort((a,b)=>a.d-b.d);
 const rec=(HOTELS[i]||[]).map(h=>`<div class="hc rec"><div><b>⭐ ${esc(h.n)}</b>${h.price?` <span class="tag">${esc(h.price)}</span>`:""}<div class="cmp">${esc(h.note||"Recommended")}</div></div>${h.url?`<a class="pb2" target="_blank" rel="noopener" href="${esc(h.url)}">View</a>`:""}</div>`).join("");
 el.innerHTML=rec+`<div class="chips" style="margin:10px 0">`+[["all","All"],["hotel","Hotels & resorts"],["guest_house","Guesthouses"],["hostel","Hostels"]].map(([k,v])=>`<button class="chip ${HS.t===k?"on":""}" data-ht="${k}">${v}</button>`).join("")+`<select id="hr" style="width:auto"><option value="2">within 2 km</option><option value="5">within 5 km</option><option value="10">within 10 km</option></select></div>`
 +(l.length?l.slice(0,HS.n).map(h=>hcard(h,pn)).join("")+(l.length>HS.n?`<button class="pb2" data-hm="1">Show more (${l.length-HS.n})</button>`:""):`<p class="cmp">No stays found within ${HS.r} km for this filter. Try a bigger distance or "All".</p>`)
 +`<p class="cmp">Hotel data from OpenStreetMap volunteers, so some places may be missing. Check prices and availability on Booking.com or Google Maps.</p>`;
 $("hr").value=String(HS.r)}
document.addEventListener("click",e=>{const b=e.target.closest("[data-ht],[data-hm],[data-hr]");if(!b)return;const m=/^#place-(\d+)$/.exec(location.hash);if(!m)return;const i=+m[1];
 if(b.dataset.ht){HS.t=b.dataset.ht;HS.n=12}else if(b.dataset.hm)HS.n+=12;hotelLoad(i)});
document.addEventListener("change",e=>{if(e.target.id!=="hr")return;HS.r=+e.target.value;HS.n=12;const m=/^#place-(\d+)$/.exec(location.hash);if(m)hotelDraw(+m[1])});

/* start (kept last so every function and constant above exists) */
render();route();
