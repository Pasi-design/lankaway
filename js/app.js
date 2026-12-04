const V=[["🚌","Bus",35],["🚗","Car",45],["🏍️","Motorbike",40]];
const RC={good:["#16a34a","Good road"],fair:["#f59e0b","Fair – some rough patches"],rough:["#dc2626","Rough – drive carefully"]};
P.forEach((p,i)=>{if(!p.id)p.id="p"+i});
function pidx(h){const m=/^place-(.+)$/.exec(h||"");if(!m)return -1;let k=P.findIndex(p=>p.id===m[1]);if(k<0&&/^\d+$/.test(m[1])&&P[+m[1]])k=+m[1];return k}
const $=id=>document.getElementById(id);let S={dur:0,veh:1,rt:true,trip:[]};try{S.trip=JSON.parse(localStorage.getItem("lw_trip")||"[]").map(x=>typeof x==="string"?P.findIndex(p=>p.id===x):x).filter(i=>Number.isInteger(i)&&i>=0&&P[i])}catch(e){}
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
 <p><button class="addb ${S.trip.includes(i)?"on":""}" data-add="${i}" style="max-width:260px">${S.trip.includes(i)?"✓ In my trip":"＋ Add to my trip"}</button></p><p><a class="bk" href="#finder">← Back to Trip Finder</a> <a class="bk" style="background:var(--ac2)" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.n+" Sri Lanka")}">Open in Google Maps</a></p>`;hotelLoad(i)}
/* blog grid is built by blogGrid() */
function route(){
 const h=(location.hash||"#home").slice(1),post=BP().find(p=>p.id===h),pl=pidx(h);
 const v=post||pl>=0?"post":["home","finder","blog","about","planner"].includes(h)?h:"home";
 document.querySelectorAll(".view").forEach(s=>s.classList.toggle("show",s.id==="v-"+v));
 document.querySelectorAll("a.l").forEach(a=>a.classList.toggle("on",a.dataset.n===(pl>=0?"x":v==="post"?"blog":v)));
 if(post)postPage(post);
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
const sv=()=>{try{localStorage.setItem("lw_trip",JSON.stringify(S.trip.map(i=>P[i].id)))}catch(e){}};
const tg=i=>{const k=S.trip.indexOf(i);k<0?S.trip.push(i):S.trip.splice(k,1);sv()};
function updBar(){$("tn").textContent=S.trip.length;$("tb").style.display=S.trip.length&&location.hash!=="#planner"?"flex":"none"}
function refresh(){const h=location.hash.slice(1);if(h==="finder")render();else if(pidx(h)>=0)placePage(pidx(h));else if(h==="planner")renderPlanner();updBar()}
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
 <div class="panel pbox"><h3>Your stops (${tr.length})</h3>${tr.map((i,k)=>`<div class="stop"><span class="sn">${k+1}</span><span>${P[i].e} <b>${P[i].n}</b><small> · ${P[i].days} day trip</small></span><span class="sa"><a class="pb2" href="#place-${P[i].id}" aria-label="Hotels">🏨</a><button data-act="up" data-k="${k}" aria-label="Move up">↑</button><button data-act="dn" data-k="${k}" aria-label="Move down">↓</button><button data-act="rm" data-k="${k}" aria-label="Remove">✕</button></span></div>`).join("")}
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
function inl(s){return esc(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\[([^\]]+)\]\((#[\w-]+|https?:\/\/[^)\s]+)\)/g,(m,t,u)=>`<a href="${u}"${u[0]==="#"?"":' target="_blank" rel="noopener"'} style="color:var(--ac);font-weight:700">${t}</a>`)}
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

/* start (kept last so every function and constant above exists) */
blogGrid();render();route();
