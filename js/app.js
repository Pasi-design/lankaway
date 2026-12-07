const V=[["🚌","Bus",35],["🚗","Car",45],["🏍️","Motorbike",40]];
const RC={good:["#16a34a","Good road"],fair:["#f59e0b","Fair – some rough patches"],rough:["#dc2626","Rough – drive carefully"]};
P.forEach((p,i)=>{if(!p.id)p.id="p"+i});
function pidx(h){const m=/^place-(.+)$/.exec(h||"");if(!m)return -1;let k=P.findIndex(p=>p.id===m[1]);if(k<0&&/^\d+$/.test(m[1])&&P[+m[1]])k=+m[1];return k}
/* Every page loads this file, so a missing element is replaced by a harmless stand-in */
const NOOP=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>"":k==="length"?0:(k==="children"||k==="options")?[]:NOOP,set:()=>true,apply:()=>NOOP,construct:()=>NOOP});
const $=id=>document.getElementById(id)||NOOP;const PAGE=document.body.dataset.page||"";
/* Fuel and fare settings: one panel shared by Find Place, Route Budget and Trip Builder (saved in the browser) */
(function(){const m=document.getElementById("fuel-mount");if(!m)return;const DEF={r0:5,fp:300,kc:12,wc:8,kb:40,wb:3};
 m.innerHTML=`<details><summary>Fuel &amp; fare settings (LKR)</summary><div class="rates"><div>🚌 Bus fare per km<input type="number" id="r0" value="5" min="0"></div><div>⛽ Fuel price per litre<input type="number" id="fp" value="300" min="0"></div></div>
  <div class="rates"><div>🚗 Car km per litre<input type="number" id="kc" value="12" min="1"></div><div>🚗 Car wear per km<input type="number" id="wc" value="8" min="0"></div><div>🏍️ Bike km per litre<input type="number" id="kb" value="40" min="1"></div><div>🏍️ Bike wear per km<input type="number" id="wb" value="3" min="0"></div></div>
  <div id="rtl" style="margin-top:10px;font-weight:600;color:var(--tx)"></div><div style="font-size:12px">Cost per km = fuel price ÷ km per litre + wear (tyres, service).</div></details>`;let s={};try{s=JSON.parse(localStorage.getItem("lw_fuel")||"{}")}catch(e){}
 Object.keys(DEF).forEach(k=>{document.getElementById(k).value=s[k]!==undefined?s[k]:DEF[k]});
 m.addEventListener("input",()=>{const o={};Object.keys(DEF).forEach(k=>o[k]=document.getElementById(k).value);try{localStorage.setItem("lw_fuel",JSON.stringify(o))}catch(e){}
  if(PAGE==="find-place")render();else if(PAGE==="route-budget")renderRoute();else if(PAGE==="trip-builder")renderPlanner()})})();
let S={dur:0,veh:1,rt:true,trip:[]};try{S.trip=JSON.parse(localStorage.getItem("lw_trip")||"[]").map(x=>typeof x==="string"?P.findIndex(p=>p.id===x):x).filter(i=>Number.isInteger(i)&&i>=0&&P[i])}catch(e){}
function chips(id,items,key){$(id).innerHTML=items.map(([v,l])=>`<button class="chip ${S[key]===v?'on':''}" data-v="${v}">${l}</button>`).join("");
 $(id).onclick=e=>{const b=e.target.closest(".chip");if(!b)return;S[key]=+b.dataset.v;chips(id,items,key);render()}}
chips("dur",[[0,"All"],[1,"1 day"],[2,"2 days"],[3,"3 days"],[9,"Custom days"]],"dur");
chips("veh",V.map((v,i)=>[i,v[0]+" "+v[1]]),"veh");
[...new Set(P.map(p=>p.t))].forEach(t=>$("typ").add(new Option(t,t)));
{const q=new URLSearchParams(location.search).get("type");if(q&&PAGE==="find-place")$("typ").value=q}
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
 let l=P.map((p,i)=>({...p,i})).filter(p=>(!S.dur||(S.dur===9?p.days<=(+$("cd").value||5):p.days===S.dur))&&(!tp||p.t===tp)&&(!qq||(p.n+" "+p.t+" "+PD[p.i][0]+" "+PD[p.i][1].join(" ")).toLowerCase().includes(qq))).map(p=>{const k=km(o,p.i);return{...p,ci:p.card||p.img||"",km:k,cost:k*m*rate,hrs:k/sp}});
 const s=$("srt").value;l.sort((a,b)=>s==="cost"?a.cost-b.cost:s==="dist"?a.km-b.km:a.n.localeCompare(b.n));
 $("count").textContent=l.length+" place"+(l.length===1?"":"s")+" found from "+o[0];
 $("grid").innerHTML=l.map(p=>{const r=RC[p.rd],q=encodeURIComponent(p.n+" Sri Lanka");
  return`<article class="card"><div class="top" style="background:${p.ci?`linear-gradient(rgba(0,0,0,.1),rgba(0,0,0,.1)),url(${p.ci}) center/cover,`:""}linear-gradient(135deg,${p.bg}55,${p.bg}22)">${p.ci?"":p.e}</div><div class="body"><h3>${p.n}</h3>
 <div class="tags"><span class="tag">${p.t}</span><span class="tag">${p.days} day trip</span><span class="tag">Best: ${p.best}</span></div>
 <div class="road"><span class="dot" style="background:${r[0]}"></span><b>${r[1]}</b><br><span style="color:var(--mu)">${p.rn}</span></div>
 <div class="cost"><div><small>~${p.km} km · ~${p.hrs.toFixed(1)} h one way</small><small>${V[S.veh][0]} ${V[S.veh][1]}, ${S.rt?"round trip":"one way"}</small></div><b>${p.cost?fmt(p.cost):"-"}</b></div>
 <div class="lk"><a class="hot" href="#place-${P[p.i].id}">Learn more</a><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${q}">Open map</a></div>
 <button class="addb ${S.trip.includes(p.i)?"on":""}" data-add="${p.i}">${S.trip.includes(p.i)?"✓ In my trip":"＋ Add to trip"}</button>
 <a class="soon" href="#place-${P[p.i].id}">🏨 See nearby hotels →</a></div></article>`}).join("")||"<p>No places match. Try other filters.</p>"}
function placePage(i){const p=P[i],o=town("org")||TM.colombo,m=S.rt?2:1,r=RC[p.rd],k=km(o,i);
 const hi=p.hero||p.card||p.img||"";$("ph").style.background=(hi?`linear-gradient(rgba(0,0,0,.3),rgba(0,0,0,.6)),url(${hi}) center/cover,`:"")+`linear-gradient(135deg,${p.bg},#0b2b25)`;$("ph").innerHTML=`${hi?"":`<span>${p.e}</span>`}<h1>${p.n}</h1>`;
 const rows=V.map((v,vi)=>`<tr><td>${v[0]} ${v[1]}</td><td>${k} km</td><td>${(k/v[2]).toFixed(1)} h</td><td><b>${fmt(k*m*rt(vi))}</b></td></tr>`).join("");
 const oth=TW.map(t=>[t[0],km(t,i)]).sort((a,b)=>a[1]-b[1]).map(x=>`<tr><td>${x[0]}</td><td>${x[1]} km</td><td>${(x[1]/V[S.veh][2]).toFixed(1)} h</td><td><b>${fmt(x[1]*m*rt(S.veh))}</b></td></tr>`).join("");
 $("pb").innerHTML=`<div class="tags"><span class="tag">${p.t}</span><span class="tag">${p.days} day trip</span><span class="tag">Best: ${p.best}</span></div>
 <p>${PD[i][0]}</p>${PD[i][1].length?`<h2>Highlights</h2><ul class="hl">${PD[i][1].map(h=>`<li>${h}</li>`).join("")}</ul>`:""}${p.img&&!p.card&&!p.hero?`<p class="cmp">Photo: Wikipedia / Wikimedia Commons</p>`:""}
 <h2>Road condition</h2><p><span class="dot" style="background:${r[0]}"></span><b>${r[1]}</b>. ${p.rn}.</p>
 <h2>Cost from ${o[0]} (${S.rt?"round trip":"one way"})</h2><div class="sc"><table class="tb"><tr><th>Vehicle</th><th>Distance</th><th>Time</th><th>Cost</th></tr>${rows}</table></div>
 <h2>Nearby hotels</h2><div id="hot"></div>
 <h2>Compare other starting towns (${V[S.veh][1]})</h2><div class="sc"><table class="tb"><tr><th>Town</th><th>Distance</th><th>Time</th><th>Cost</th></tr>${oth}</table></div>
 <p><button class="addb ${S.trip.includes(i)?"on":""}" data-add="${i}" style="max-width:260px">${S.trip.includes(i)?"✓ In my trip":"＋ Add to my trip"}</button></p><p><a class="bk" href="#finder">← Back to Find Place</a> <a class="bk" style="background:var(--ac2)" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.n+" Sri Lanka")}">Open in Google Maps</a></p>`;hotelLoad(i)}
/* blog grid is built by blogGrid() */
function route(){
 const h=(location.hash||"").slice(1),post=PAGE==="blog"?BP().find(p=>p.id===h):null,pl=PAGE==="find-place"?pidx(h):-1;
 const base={"find-place":"finder","blog":"blog","route-budget":"route","trip-builder":"planner"}[PAGE],v=post||pl>=0?"post":base;
 document.querySelectorAll(".view").forEach(s=>s.classList.toggle("show",s.id==="v-"+v));
 if(post)postPage(post);else if(pl>=0)placePage(pl);
 else if(PAGE==="find-place")render();else if(PAGE==="blog")blogGrid();else if(PAGE==="trip-builder")renderPlanner();else if(PAGE==="route-budget"){loadAuto();renderRoute()}
 updBar();window.scrollTo(0,0)}
addEventListener("hashchange",route);

/* ---------- Multi-stop trip builder ---------- */
const sv=()=>{try{localStorage.setItem("lw_trip",JSON.stringify(S.trip.map(i=>P[i].id)))}catch(e){}};
const tg=i=>{const k=S.trip.indexOf(i);k<0?S.trip.push(i):S.trip.splice(k,1);sv()};
function updBar(){$("tn").textContent=S.trip.length;$("tb").style.display=S.trip.length&&PAGE!=="trip-builder"?"flex":"none"}
function refresh(){const i=PAGE==="find-place"?pidx(location.hash.slice(1)):-1;if(i>=0)placePage(i);else if(PAGE==="find-place")render();else if(PAGE==="trip-builder")renderPlanner();updBar()}
function pOrigin(){return TM[$("po").value.trim().toLowerCase()]||TM.colombo}
function optimize(){const o=pOrigin();let cur=[o[1],o[2]],left=[...S.trip],out=[];while(left.length){let bi=0,bd=1e9;left.forEach((i,k)=>{const d=hv(cur,PC[i]);if(d<bd){bd=d;bi=k}});const i=left.splice(bi,1)[0];out.push(i);cur=PC[i]}S.trip=out}
function renderPlanner(){
 const o=pOrigin(),vi=+$("pv").value,ppl=Math.max(1,+$("pp").value||1),rtn=$("pr").value==="1",tr=S.trip;
 $("pa").innerHTML='<option value="">＋ Choose a place to add…</option>'+P.map((p,i)=>tr.includes(i)?"":`<option value="${i}">${p.e} ${p.n}</option>`).join("");
 if(!tr.length){$("pout").innerHTML=`<div class="panel pbox" style="text-align:center">Your trip is empty. Add places above, or press "＋ Add to trip" on any place in <a href="find-place.html" style="color:var(--ac);font-weight:700">Find Place</a>.</div>`;return}
 const O=[o[0],[o[1],o[2]]],pts=[O,...tr.map(i=>[P[i].n,PC[i]])];if(rtn)pts.push(O);
 let tk=0,legs=[];for(let k=1;k<pts.length;k++){const d=Math.max(5,Math.round(hv(pts[k-1][1],pts[k][1])*1.38/5)*5);tk+=d;legs.push([pts[k-1][0],pts[k][0],d])}
 const sp=V[vi][2],hrs=tk/sp,base=tk*rt(vi),units=vi===0?ppl:Math.ceil(ppl/(vi===1?4:2)),total=vi===0?base*ppl:base*units;
 const days=Math.max(Math.ceil(hrs/6),tr.length),ul=vi===0?ppl+" ticket"+(ppl>1?"s":""):units+" "+(vi===1?"car":"bike")+(units>1?"s":"");
 const warn=tr.some(i=>P[i].rd==="rough")?`<p class="cmp">⚠️ One or more stops have rough roads, so allow extra time.</p>`:"";
 $("pout").innerHTML=`<div class="sum"><div><small>Total distance</small><b>${tk} km</b></div><div><small>Travel time</small><b>${hrs.toFixed(1)} h</b></div><div><small>Suggested days</small><b>${days}</b></div><div><small>Per person</small><b>${fmt(total/ppl)}</b></div><div class="big"><small>Total cost · ${ul}</small><b>${fmt(total)}</b></div></div>
 <div class="panel pbox"><h3>Your stops (${tr.length})</h3>${tr.map((i,k)=>`<div class="stop"><span class="sn">${k+1}</span><span>${P[i].e} <b>${P[i].n}</b><small> · ${P[i].days} day trip</small></span><span class="sa"><a class="pb2" href="find-place.html#place-${P[i].id}" aria-label="Hotels">🏨</a><button data-act="up" data-k="${k}" aria-label="Move up">↑</button><button data-act="dn" data-k="${k}" aria-label="Move down">↓</button><button data-act="rm" data-k="${k}" aria-label="Remove">✕</button></span></div>`).join("")}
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

/* ---------- Nearby hotels: saved data (fetch-hotels.html) + always-working search links ---------- */
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const HT={hotel:"Hotel",resort:"Resort",guest_house:"Guesthouse",hostel:"Hostel",motel:"Motel",apartment:"Apartment",chalet:"Chalet"};
const HG={all:null,hotel:["hotel","resort"],guest_house:["guest_house"],hostel:["hostel"]};
const HS={t:"all",r:10,n:12};
/* To use affiliate links later, change these four lines */
const AFF={maps:(c,q)=>`https://www.google.com/maps/search/hotels/@${c[0]},${c[1]},14z`,booking:q=>`https://www.booking.com/searchresults.html?ss=${q}`,agoda:q=>`https://www.agoda.com/search?textToSearch=${q}`,ta:q=>`https://www.tripadvisor.com/Search?q=${q}`};
function hotelLoad(i){hotelDraw(i)}
function hcard(h,pn){const q=encodeURIComponent(h.n+" "+pn+" Sri Lanka"),st=parseInt(h.s)||0;
 return`<div class="hc"><div><b>${esc(h.n)}</b> <span class="tag">${HT[h.t]||"Stay"}</span>${st?` <span class="tag">${"★".repeat(Math.min(5,st))}</span>`:""}<div class="cmp">${h.d.toFixed(1)} km from ${esc(pn)}${h.ph?" · "+esc(h.ph):""}</div></div>
 <span class="hb"><a class="pb2" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${q}">Map</a><a class="pb2" target="_blank" rel="noopener" href="${AFF.booking(q)}">Booking.com</a>${/^https?:\/\//.test(h.w)?`<a class="pb2" target="_blank" rel="noopener" href="${esc(h.w)}">Website</a>`:""}</span></div>`}
function hotelDraw(i){const el=$("hot");if(!el)return;const g=HG[HS.t],pn=P[i].n,q=encodeURIComponent(pn+" Sri Lanka"),data=HAUTO[pn]||[];
 const l=data.map(h=>({...h,d:hv(PC[i],[h.la,h.lo])})).filter(h=>h.d<=HS.r&&(!g||g.includes(h.t))).sort((a,b)=>a.d-b.d);
 const rec=(HOTELS[P[i].id]||HOTELS[i]||[]).map(h=>`<div class="hc rec"><div><b>⭐ ${esc(h.n)}</b>${h.price?` <span class="tag">${esc(h.price)}</span>`:""}<div class="cmp">${esc(h.note||"Recommended")}</div></div>${h.url?`<a class="pb2" target="_blank" rel="noopener" href="${esc(h.url)}">View</a>`:""}</div>`).join("");
 const quick=`<div class="hb" style="margin:4px 0 12px"><a class="pb2" target="_blank" rel="noopener" href="${AFF.maps(PC[i])}">📍 Hotels on Google Maps</a><a class="pb2" target="_blank" rel="noopener" href="${AFF.booking(q)}">Booking.com</a><a class="pb2" target="_blank" rel="noopener" href="${AFF.agoda(q)}">Agoda</a><a class="pb2" target="_blank" rel="noopener" href="${AFF.ta(q)}">Tripadvisor</a></div>`;
 const ctl=data.length?`<div class="chips" style="margin:10px 0">`+[["all","All"],["hotel","Hotels & resorts"],["guest_house","Guesthouses"],["hostel","Hostels"]].map(([k,v])=>`<button class="chip ${HS.t===k?"on":""}" data-ht="${k}">${v}</button>`).join("")+`<select id="hr" style="width:auto"><option value="2">within 2 km</option><option value="5">within 5 km</option><option value="10">within 10 km</option></select></div>`:"";
 const list=data.length?(l.length?l.slice(0,HS.n).map(h=>hcard(h,pn)).join("")+(l.length>HS.n?`<button class="pb2" data-hm="1">Show more (${l.length-HS.n})</button>`:""):`<p class="cmp">No stays found within ${HS.r} km for this filter. Try a bigger distance or "All".</p>`)+`<p class="cmp">Hotel list from OpenStreetMap volunteers, so some places may be missing. Check prices on the sites above.</p>`:(rec?"":`<p class="cmp">Use the buttons above to see hotels, prices and reviews near ${esc(pn)}.</p>`);
 el.innerHTML=`<p class="cmp" style="margin:0 0 6px">Find stays near ${esc(pn)}:</p>`+quick+rec+ctl+list;const s=$("hr");if(s)s.value=String(HS.r)}
document.addEventListener("click",e=>{const b=e.target.closest("[data-ht],[data-hm]");if(!b)return;const m=pidx(location.hash.slice(1));if(m<0)return;
 if(b.dataset.ht){HS.t=b.dataset.ht;HS.n=12}else HS.n+=12;hotelDraw(m)});
document.addEventListener("change",e=>{if(e.target.id!=="hr")return;HS.r=+e.target.value;HS.n=12;const m=pidx(location.hash.slice(1));if(m>=0)hotelDraw(m)});

/* ---------- Blog (block format written by the dashboard) ---------- */
function BP(){return B.filter(p=>p.status!=="draft").sort((a,b)=>String(b.date).localeCompare(String(a.date)))}
function bd(d){const x=new Date(d);return isNaN(x)?String(d||""):x.toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}
function inl(s){return esc(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\[([^\]]+)\]\((#[\w-]+|[\w-]+\.html(?:#[\w-]+)?|https?:\/\/[^)\s]+)\)/g,(m,t,u)=>`<a href="${u}"${/^https?:/.test(u)?' target="_blank" rel="noopener"':""} style="color:var(--ac);font-weight:700">${t}</a>`)}
function blocks(b){return b.map(x=>{switch(x.t){case"h":return`<h2>${inl(x.x)}</h2>`;case"p":return`<p>${inl(x.x)}</p>`;
 case"img":return x.src?`<figure style="margin:22px 0"><img src="${esc(x.src)}" alt="${esc(x.cap||"")}" style="width:100%;border-radius:14px">${x.cap?`<figcaption class="cmp" style="text-align:center">${inl(x.cap)}</figcaption>`:""}</figure>`:"";
 case"list":return`<ul>${(x.items||[]).map(i=>`<li>${inl(i)}</li>`).join("")}</ul>`;
 case"quote":return`<blockquote style="border-left:4px solid var(--ac);margin:22px 0;padding:4px 16px;color:var(--mu)">${inl(x.x)}${x.by?`<div class="cmp">— ${esc(x.by)}</div>`:""}</blockquote>`;
 case"tip":return`<div class="tip">${inl(x.x)}</div>`}return""}).join("")}
function postPage(p){const c=(p.bg||"#10b981,#0b6e8a").split(",");
 $("ph").style.background=(p.hero?`linear-gradient(rgba(0,0,0,.3),rgba(0,0,0,.6)),url(${p.hero}) center/cover,`:"")+`linear-gradient(135deg,${c[0]},${c[1]||c[0]})`;
 $("ph").innerHTML=`${p.hero?"":`<span>${esc(p.e||"📝")}</span>`}<h1>${esc(p.title)}</h1>`;
 $("pb").innerHTML=`<div class="meta">${[bd(p.date),p.read&&p.read+" read",p.cat].filter(Boolean).map(esc).join(" · ")}</div>${p.sub?`<p style="font-size:19px;color:var(--mu)">${inl(p.sub)}</p>`:""}${blocks(p.blocks||[])}<p><a href="#blog" style="color:var(--ac);font-weight:700">← Back to blog</a></p>`}
function blogGrid(){const l=BP();$("bgrid").innerHTML=l.length?l.map(p=>{const c=(p.bg||"#10b981,#0b6e8a").split(","),cv=p.cover||p.hero||"";
 return`<a class="card bc" href="#${esc(p.id)}"><div class="top" style="background:${cv?`url(${esc(cv)}) center/cover,`:""}linear-gradient(135deg,${c[0]},${c[1]||c[0]})">${cv?"":esc(p.e||"📝")}</div><div class="body"><div class="meta">${[bd(p.date),p.read&&p.read+" read"].filter(Boolean).map(esc).join(" · ")}</div><h3>${esc(p.title)}</h3><p>${esc(p.summary||"")}</p><b style="color:var(--ac);margin-top:auto">Read more →</b></div></a>`}).join(""):"<p>No posts yet.</p>"}

/* ---------- Route budget: route choices + stops on the way ---------- */
const RS={ta:"town",tb:"town",open:false,key:"",sel:new Set(),w:6,list:[],opt:null,pr:"balanced",live:null};
const PRI={balanced:["⚖️ Balanced",{t:.3,c:.2,r:.2,s:.3}],fastest:["⚡ Fastest",{t:.7,c:.1,r:.1,s:.1}],cheapest:["💰 Cheapest",{t:.15,c:.7,r:.05,s:.1}],smooth:["🛣️ Smoothest road",{t:.2,c:.1,r:.6,s:.1}],beauty:["🌄 Most beautiful",{t:.1,c:.1,r:.1,s:.7}]};
const RRANK={good:0,fair:.5,rough:1};
const fmtH=h=>{const m=Math.round(h*60);return Math.floor(m/60)+"h "+String(m%60).padStart(2,"0")+"m"};
function locOf(name,type){const n=String(name||"").trim().toLowerCase();if(!n)return null;
 if(type!=="place"){if(TM[n])return{n:TM[n][0],c:[TM[n][1],TM[n][2]],k:"t:"+TM[n][0]};if(type==="town")return null}
 let i=P.findIndex(p=>p.n.toLowerCase()===n);if(i<0&&n.length>=4)i=P.findIndex(p=>p.n.toLowerCase().includes(n));return i>=0?{n:P[i].n,c:PC[i],k:"p:"+P[i].id}:null}
function optionsFor(A,B){const f=(x,name)=>{const p=x.n.toLowerCase(),q=name.toLowerCase();return p===q||p.startsWith(q)||q.startsWith(p)};
 let r=ROUTES.find(r=>f(A,r.a)&&f(B,r.b)),rev=false;if(!r){r=ROUTES.find(r=>f(A,r.b)&&f(B,r.a));rev=!!r}
 if(!r){const au=autoOpts(A,B);if(au.length)return au}
 if(!r)return[{id:"direct",direct:true,name:"Direct route (estimate)",road:"fair",unknown:true,scenic:3,mult:.8,via:[],good:"No saved road path for this pair yet.",watch:"Check the real route in Google Maps."}];
 return r.opts.map(o=>({...o,via:o.via&&rev?[...o.via].reverse():o.via}))}
/* Saved real routes (data/routes-auto.js, loaded only on the route page) */
function loadAuto(){if(typeof RAUTO!=="undefined"||window.__ra)return;window.__ra=1;const s=document.createElement("script");s.src="data/routes-auto.js";s.onload=()=>{if(PAGE==="route-budget")renderRoute()};document.head.appendChild(s)}
function keysFor(e){const ks=e.k?[e.k]:[];if(e.k&&e.k[0]==="p"){let b=null,bd=5;(RAUTO.main||[]).forEach(n=>{const t=TM[n.toLowerCase()];if(t){const d=hv(e.c,[t[1],t[2]]);if(d<bd){bd=d;b="t:"+t[0]}}});if(b)ks.push(b)}return ks}
function autoOpts(A,B){if(typeof RAUTO==="undefined"||!RAUTO.r)return[];
 for(const ka of keysFor(A))for(const kb of keysFor(B)){if(ka===kb)continue;const rev=ka>kb,L=RAUTO.r[rev?kb+"|"+ka:ka+"|"+kb];if(!L||!L.length)continue;
  return L.map((o,i)=>{const mid=o.p.slice(1,-1),via=rev?[...mid].reverse():mid,hill=o.h>.3,road=o.rd||(o.x?"good":"fair");
   return{id:"auto"+i,name:o.n+(L.length>1?" · route "+(i+1):""),km:o.k,mult:o.u||.8,road,unknown:!(o.rd||o.x),scenic:o.s,est:!o.rv,via,
    good:o.g||(o.c>0?"About "+o.c+" attraction"+(o.c>1?"s":"")+" near this road. Real road route from the map.":"Real road route from the map."),
    watch:o.w||((o.x?"A toll applies (check the current rate). ":"")+(hill?"Winding hill roads, allow extra time. ":"")+"Check traffic in Google Maps.")}})}
 return[]}
function geoOn(pts,s){const k=Math.cos(pts[0][0]*Math.PI/180)*111.32,X=p=>[(p[1]-pts[0][1])*k,(p[0]-pts[0][0])*110.57],q=X(s);let best=1e9,pos=0,cum=0,ok=true;
 for(let i=1;i<pts.length;i++){const a=X(pts[i-1]),b=X(pts[i]),dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy,raw=L2?((q[0]-a[0])*dx+(q[1]-a[1])*dy)/L2:0,t=Math.max(0,Math.min(1,raw)),d=Math.hypot(q[0]-(a[0]+t*dx),q[1]-(a[1]+t*dy)),L=Math.sqrt(L2);
  if(d<best){best=d;pos=cum+t*L;ok=!((i===1&&raw<0)||(i===pts.length-1&&raw>1))}cum+=L}
 return{d:best,pos,total:cum,ok}}
function cand(){return[...STOPS.filter(s=>!P.some(p=>p.n.toLowerCase()===s.n.toLowerCase())).map(s=>({n:s.n,t:s.t,c:[s.la,s.lo],m:s.m,note:s.note})),...P.map((p,i)=>({n:p.n,t:p.t,c:PC[i],m:p.days>1?240:180,note:"Featured place · road: "+p.rd,id:p.id}))]}
function stopsAlong(pts,A,B,W,sc){return cand().map(s=>({...s,g:geoOn(pts,s.c)})).filter(s=>s.g.ok&&s.g.d<=W&&hv(A.c,s.c)>3&&hv(B.c,s.c)>3).sort((a,b)=>a.g.pos-b.g.pos).map(s=>({...s,at:Math.round(s.g.pos*1.38*sc),dt:Math.max(1,Math.round(2*s.g.d*1.38))}))}
const stars=n=>"★".repeat(n)+"☆".repeat(5-n);
async function liveRoutes(A,B){RS.live={key:RS.key,s:"loading"};renderRoute();
 try{const c=new AbortController(),t=setTimeout(()=>c.abort(),15000),r=await fetch(`https://router.project-osrm.org/route/v1/driving/${A.c[1]},${A.c[0]};${B.c[1]},${B.c[0]}?alternatives=3&overview=false`,{signal:c.signal});clearTimeout(t);const j=await r.json();if(j.code!=="Ok")throw 0;RS.live={key:RS.key,s:"ok",r:j.routes.map(x=>({km:Math.round(x.distance/1000),min:Math.round(x.duration/60)}))}}catch(e){RS.live={key:RS.key,s:"err"}}renderRoute()}
function renderRoute(){
 const A=locOf($("ra").value,RS.ta),B=locOf($("rb").value,RS.tb),out=$("rout");$("rhint").textContent="";
 if(!A||!B){$("rhint").textContent="Choose "+(!A?RS.ta:RS.tb)+" names from the suggestions for From and To (use the Town / Place switch to change the list).";out.innerHTML="";return}
 if(A.n===B.n){$("rhint").textContent="From and To are the same place.";out.innerHTML="";return}
 const key=A.k+">"+B.k;if(RS.key!==key){RS.key=key;RS.sel=new Set();RS.open=false;RS.opt=null;RS.live=null}
 const ppl=Math.max(1,+$("rp").value||1),m=$("rr").value==="1"?2:1,vi=+$("rv").value,ov=+$("rk").value;
 const units=v=>v===0?ppl:Math.ceil(ppl/(v===1?4:2)),cost=(k,v)=>k*m*rt(v)*units(v);
 const opts=optionsFor(A,B).map(o=>{if(o.mode==="train")return{...o};const pts=[A.c,...(o.via||[]),B.c],L=geoOn([...pts,pts[pts.length-1]],pts[0]).total,km=o.km||Math.max(5,Math.round(L*1.38/5)*5);
  return{...o,pts,L,km,sc:km/(L*1.38||1),hrs:km/(V[vi][2]*(o.mult||1)),cost:cost(km,vi)}});
 const roads=opts.filter(o=>o.mode!=="train"),w=PRI[RS.pr][1],rg=a=>[Math.min(...a),Math.max(...a)],[t0,t1]=rg(roads.map(o=>o.hrs)),[c0,c1]=rg(roads.map(o=>o.cost)),[s0,s1]=rg(roads.map(o=>o.scenic||3)),g=(x,a,b)=>b===a?1:(b-x)/(b-a);
 roads.forEach(o=>o.score=w.t*g(o.hrs,t0,t1)+w.c*g(o.cost,c0,c1)+w.r*(1-(o.unknown?.5:RRANK[o.road]))+w.s*(s1===s0?1:((o.scenic||3)-s0)/(s1-s0)));
 const best=roads.slice().sort((a,b)=>b.score-a.score)[0],many=roads.length>1,pick=(f)=>roads.reduce((a,b)=>f(b,a)?b:a);
 const fast=pick((b,a)=>b.hrs<a.hrs),short=pick((b,a)=>b.km<a.km),beauty=pick((b,a)=>(b.scenic||0)>(a.scenic||0)),smooth=pick((b,a)=>RRANK[b.road]<RRANK[a.road]);
 const badges=o=>{const x=[];if(o.mode==="train")return["🚆 Scenic rail"];if(o===best&&many)x.push("✅ Recommended");if(many){if(o===fast)x.push("⚡ Fastest");if(o===short&&short!==fast)x.push("📏 Shortest");if(o===beauty&&beauty.scenic>=4&&beauty.scenic>s0)x.push("🌄 Most beautiful");if(o===smooth&&RRANK[smooth.road]<Math.max(...roads.map(r=>RRANK[r.road])))x.push("🛣️ Smoothest")}return x};
 const sel=roads.find(o=>o.id===RS.opt)||best,kmSel=ov>0?Math.round(ov):sel.km,sc=kmSel/(sel.L*1.38||1);
 RS.list=stopsAlong(sel.pts,A,B,RS.w,sc);
 const gm=ch=>`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(A.n+", Sri Lanka")}&destination=${encodeURIComponent(B.n+", Sri Lanka")}&travelmode=driving${ch.length?"&waypoints="+encodeURIComponent(ch.map(s=>s.n+", Sri Lanka").join("|")):""}`;
 const chosen=RS.list.filter(s=>RS.sel.has(s.n)),extra=chosen.reduce((a,s)=>a+s.dt,0),vmin=chosen.reduce((a,s)=>a+s.m,0),spd=V[vi][2]*(sel.mult||1);
 const card=o=>{if(o.mode==="train")return`<div class="oc"><div class="ob">${badges(o).map(b=>`<span class="tag">${b}</span>`).join("")}</div><h3>${esc(o.name)}</h3><div class="os"><div><small>Time</small><b>${esc(o.hrs)}</b></div><div><small>Cost</small><b>Ticket</b></div></div><div class="road">Scenery <span style="color:var(--ac2)">${stars(o.scenic)}</span></div><p>${esc(o.good)}</p><p class="cmp">⚠️ ${esc(o.watch)}</p><div class="cmp">Not a road route, so it isn't in the cost calculation. Check fares and times with Sri Lanka Railways.</div></div>`;
  const r=RC[o.road]||RC.fair,on=o===sel,st=stopsAlong(o.pts,A,B,4,o.sc),km=on?kmSel:o.km;
  return`<div class="oc ${on?"on":""} ${o===best&&many?"best":""}"><div class="ob">${badges(o).map(b=>`<span class="tag">${b}</span>`).join("")}</div><h3>${esc(o.name)}</h3>
  <div class="os"><div><small>Distance</small><b>${km} km</b></div><div><small>${V[vi][1]} time</small><b>${fmtH(km/(V[vi][2]*(o.mult||1)))}</b></div><div><small>${V[vi][1]} cost</small><b>${fmt(cost(km,vi))}</b></div></div>
  <div class="road"><span class="dot" style="background:${o.unknown?"#888":r[0]}"></span><b>${o.unknown?"Road not rated":r[1]}</b> · Scenery <span style="color:var(--ac2)">${stars(o.scenic||3)}</span>${o.est?` <span class="cmp">(estimated)</span>`:""}</div>
  <p>${esc(o.good)}</p><p class="cmp">⚠️ ${esc(o.watch)}</p>${st.length?`<div class="cmp">On the way: ${st.slice(0,3).map(s=>esc(s.n)).join(", ")}${st.length>3?" +"+(st.length-3)+" more":""}</div>`:""}
  <button class="addb ${on?"on":""}" data-ro="${esc(o.id)}">${on?"✓ Selected route":"Use this route"}</button></div>`};
 const lv=RS.live&&RS.live.key===key?RS.live:null;
 let h=`<div class="rhead"><h2>${esc(A.n)} → ${esc(B.n)}</h2><div>${many?roads.length+" road routes found":"Route"} · you are viewing: <b>${esc(sel.name)}</b></div><div style="margin-top:6px;font-size:13px"><a target="_blank" rel="noopener" href="${gm([])}">Open the exact route in Google Maps ↗</a></div></div>
 <div class="panel pbox"><div class="d-lab" style="font-weight:700;font-size:13px;margin-bottom:8px">What matters most to you?</div><div class="chips">${Object.entries(PRI).map(([k,v])=>`<button class="chip ${RS.pr===k?"on":""}" data-pr="${k}">${v[0]}</button>`).join("")}</div>
 <div class="ocs">${opts.map(card).join("")}</div>
 ${many?`<p class="cmp">✅ Recommended uses your choice above: ${PRI[RS.pr][0]}. Times and costs are for a ${V[vi][1].toLowerCase()} (${m===2?"round trip":"one way"}, ${ppl} ${ppl>1?"people":"person"}).</p>`:`<p class="cmp">Only one common road route is saved for this pair. Check live routes below for other options.</p>`}</div>
 <div class="rhead" style="background:var(--card);color:var(--tx);border:1px solid var(--bd)"><b>Budget for the selected route</b> · ${kmSel} km${ov>0?" (your figure)":""}</div>
 <div class="vc3">${V.map((v,k)=>`<div class="vc"><span class="vt">${v[0]} ${v[1]}</span><b>${fmt(cost(kmSel,k))}</b><small>${m===2?"round trip":"one way"} · ${k===0?ppl+" ticket"+(ppl>1?"s":""):units(k)+" "+(k===1?"car":"bike")+(units(k)>1?"s":"")}</small><small>${fmt(cost(kmSel,k)/ppl)} per person · ${fmtH(kmSel/(v[2]*(sel.mult||1)))} one way</small></div>`).join("")}</div>
 <p class="cmp">Distances and times are approximate and can be off by 10–20%. Tolls are not included. Type the real distance above to correct the budget.</p>
 <button class="stopcta" data-rt="tog">🗺️ ${RS.open?"Hide":"See"} best stops on the way (${RS.list.length} found)</button>`;
 if(RS.open){h+=`<div class="panel pbox"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between"><h3 style="margin:0">Best stops on: ${esc(sel.name)}</h3><label style="font-size:13px">Search width <select data-rw="1" style="width:auto">${[4,6,10,15,25].map(x=>`<option value="${x}"${x===RS.w?" selected":""}>${x} km from the road</option>`).join("")}</select></label></div><p class="cmp">In order from ${esc(A.n)}. Tick the stops you like to see the extra distance, time and cost.</p>`+
 (RS.list.length?RS.list.map((s,i)=>`<label class="sc2 ${RS.sel.has(s.n)?"on":""}"><input type="checkbox" data-rs="${i}"${RS.sel.has(s.n)?" checked":""}><div><b>${esc(s.n)}</b> <span class="tag">${esc(s.t)}</span><div class="cmp">${esc(s.note||"")}</div><div class="meta">~${s.at} km from ${esc(A.n)} · adds about ${s.dt} km · visit ${s.m>=60?(s.m/60).toFixed(s.m%60?1:0)+" h":s.m+" min"}</div></div><span class="sb">${s.id?`<a class="pb2" href="find-place.html#place-${esc(s.id)}">View place</a>`:""}<a class="pb2" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.n+" Sri Lanka")}">Map</a></span></label>`).join(""):`<p class="cmp">No saved stops within ${RS.w} km of this road. Try a wider search.</p>`)+
 `<div class="sum"><div><small>Stops chosen</small><b>${chosen.length}</b></div><div><small>Extra distance</small><b>+${extra} km</b></div><div><small>Total time (${V[vi][1]})</small><b>${fmtH((kmSel+extra)/spd+vmin/60)}</b><small>one way, with visits</small></div><div class="big"><small>${V[vi][0]} ${V[vi][1]} total · ${m===2?"round trip":"one way"}</small><b>${fmt(cost(kmSel+extra,vi))}</b></div></div>
 ${chosen.length?`<p><a class="bk" target="_blank" rel="noopener" href="${gm(chosen)}">Open route with my stops in Google Maps ↗</a></p>`:""}<p class="cmp">Stop locations are approximate. Check the real route in Google Maps before you go.</p></div>`}
 h+=`<div class="panel pbox"><b>Want to compare more routes?</b> <button class="pb2" data-rt="live">${lv&&lv.s==="loading"?"Checking…":"Check live map routes"}</button>${lv&&lv.s==="err"?`<p class="cmp">Could not reach the free routing server right now. Try again later.</p>`:""}${lv&&lv.s==="ok"?`<div class="ocs" style="margin-top:10px">${lv.r.map((x,i)=>`<div class="oc"><h3>Live route ${i+1}</h3><div class="os"><div><small>Distance</small><b>${x.km} km</b></div><div><small>Drive time</small><b>${fmtH(x.min/60)}</b></div><div><small>${V[vi][1]} cost</small><b>${fmt(cost(x.km,vi))}</b></div></div></div>`).join("")}</div><p class="cmp">Live data from OpenStreetMap routing. Drive times are for a car in free-flowing traffic, so hill roads usually take longer. No scenery information.</p>`:""}</div>`;
 out.innerHTML=h}
$("rlt").innerHTML=[...new Set(TW.map(t=>t[0]))].sort().map(n=>`<option value="${esc(n)}">`).join("");$("rlp").innerHTML=[...new Set(P.map(p=>p.n))].sort().map(n=>`<option value="${esc(n)}">`).join("");
function syncType(side){const id=side==="a"?"ra":"rb",type=RS["t"+side],inp=$(id);inp.setAttribute("list",type==="place"?"rlp":"rlt");inp.placeholder="Choose or type a "+type;[...$(side==="a"?"rat":"rbt").children].forEach(b=>b.classList.toggle("on",b.dataset.t===type))}
function setType(side,type){const inp=$(side==="a"?"ra":"rb");RS["t"+side]=type;syncType(side);if(!locOf(inp.value,type))inp.value="";renderRoute()}
["a","b"].forEach(s=>$(s==="a"?"rat":"rbt").addEventListener("click",e=>{const b=e.target.closest("button");if(b)setType(s,b.dataset.t)}));
["ra","rb","rp","rr","rk","rv"].forEach(id=>$(id).oninput=renderRoute);
["ra","rb"].forEach(id=>{$(id).onfocus=function(){this.dataset.v=this.value;this.value=""};$(id).onblur=function(){if(!this.value.trim())this.value=this.dataset.v||"";renderRoute()}});
$("rsw").onclick=()=>{const va=$("ra").value,vb=$("rb").value,ta=RS.ta;RS.ta=RS.tb;RS.tb=ta;$("ra").value=vb;$("rb").value=va;syncType("a");syncType("b");renderRoute()};
$("rout").addEventListener("click",e=>{const b=e.target.closest("[data-rt],[data-pr],[data-ro]");if(!b)return;
 if(b.dataset.pr){RS.pr=b.dataset.pr;RS.opt=null}else if(b.dataset.ro){RS.opt=b.dataset.ro;RS.sel=new Set()}else if(b.dataset.rt==="live"){liveRoutes(locOf($("ra").value,RS.ta),locOf($("rb").value,RS.tb));return}else RS.open=!RS.open;renderRoute()});
$("rout").addEventListener("change",e=>{const t=e.target;if(t.dataset.rw){RS.w=+t.value;renderRoute()}else if(t.dataset.rs!==undefined){const s=RS.list[+t.dataset.rs];if(s){t.checked?RS.sel.add(s.n):RS.sel.delete(s.n);renderRoute()}}});

/* start (kept last so every function and constant above exists) */
route();
