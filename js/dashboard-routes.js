/* LankaWay dashboard: Routes tab (popular routes, saved real routes, stops). Uses globals STOPS, ROUTES, RAUTO, TW, P. */
const DR={STOPS,ROUTES},RV={sub:"pop",pi:-1,ak:null,si:-1};let dirtyR=false,dirtyA=false;
const KNOWN=()=>new Set([...TW.map(t=>t[0]),...P.map(p=>p.n)].map(x=>x.toLowerCase()));
const nameOfKey=k=>{const[t,v]=[k[0],k.slice(2)];if(t==="p"){const p=D.P.find(x=>x.id===v);return p?p.n:v}return v};
const keyLabel=k=>k.split("|").map(nameOfKey).join(" → ");
function markR(a){if(a)dirtyA=true;else dirtyR=true;$("bsave").textContent="💾 Save all changes ●"}
function routesSaved(){dirtyR=false;dirtyA=false}
function routesFiles(){const o=[];if(dirtyR)o.push({path:"data/routes.js",text:DC.serializeRoutes(DR)});if(dirtyA)o.push({path:"data/routes-auto.js",text:DC.serializeAuto(RAUTO)});return o}
function routesCheck(){let errs=0;const k=KNOWN();ROUTES.forEach((r,i)=>errs+=DC.checkRoute(DR,i,k).E.length);STOPS.forEach((s,i)=>errs+=DC.checkStop(DR,i).E.length);Object.keys(RAUTO.r||{}).forEach(x=>errs+=DC.checkAuto(RAUTO.r[x]).E.length);return{errs}}
function routesReportHTML(){const k=KNOWN(),L=[];let w=0;
 ROUTES.forEach((r,i)=>{const c=DC.checkRoute(DR,i,k);w+=c.W.length;if(c.E.length)L.push(`<p><b>Route: ${esc(r.a)} → ${esc(r.b)}</b><ul>${c.E.map(x=>"<li>"+esc(x)+"</li>").join("")}</ul></p>`)});
 STOPS.forEach((s,i)=>{const c=DC.checkStop(DR,i);w+=c.W.length;if(c.E.length)L.push(`<p><b>Stop: ${esc(s.n)}</b><ul>${c.E.map(x=>"<li>"+esc(x)+"</li>").join("")}</ul></p>`)});
 let unrev=0,tot=0;Object.keys(RAUTO.r||{}).forEach(x=>{const c=DC.checkAuto(RAUTO.r[x]);RAUTO.r[x].forEach(o=>{tot++;if(!o.rv)unrev++});if(c.E.length)L.push(`<p><b>Saved route: ${esc(keyLabel(x))}</b><ul>${c.E.map(y=>"<li>"+esc(y)+"</li>").join("")}</ul></p>`)});
 return`<h3>Routes</h3><p>${ROUTES.length} popular routes · ${STOPS.length} stops · ${tot} saved real routes (${unrev} not checked yet, shown to visitors as “estimated”)</p>`+(L.length?"<h3>Route errors (must fix)</h3>"+L.join(""):"<p>✓ No route errors.</p>")+(w?`<p class="d-hint">${w} small suggestions (empty “why go” / “watch out” / tips) are shown inside each editor.</p>`:"")}
/* ---------- tabs ---------- */
document.querySelector(".d-tabs").addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(!b)return;document.querySelectorAll(".d-tabs:first-of-type button").forEach(x=>x.classList.toggle("on",x===b));
 $("tab-places").hidden=b.dataset.tab!=="places";$("tab-routes").hidden=b.dataset.tab!=="routes";$("tab-blog").hidden=b.dataset.tab!=="blog";if(b.dataset.tab==="blog")bList();if(b.dataset.tab==="routes")rList()});
$("rsub").addEventListener("click",e=>{const b=e.target.closest("[data-sub]");if(!b)return;RV.sub=b.dataset.sub;[...$("rsub").children].forEach(x=>x.classList.toggle("on",x===b));$("rq").value="";$("runrevw").hidden=RV.sub!=="auto";$("r_ed").innerHTML="<p style='color:var(--mu)'>Pick an item on the left.</p>";rList()});
/* ---------- list ---------- */
function rList(){const q=$("rq").value.trim().toLowerCase(),k=KNOWN();let h="";
 if(RV.sub==="pop")h=ROUTES.map((r,i)=>({r,i})).filter(x=>!q||(x.r.a+" "+x.r.b).toLowerCase().includes(q)).map(({r,i})=>{const c=DC.checkRoute(DR,i,k);return`<button class="li ${i===RV.pi?"on":""}" data-pi="${i}"><span>${esc(r.a||"?")} → ${esc(r.b||"?")}</span><span class="bd ${c.E.length?"error":"ok"}">${c.E.length?"Fix":(r.opts||[]).length+" ✓"}</span></button>`}).join("");
 else if(RV.sub==="auto"){const only=$("runrev").checked;let keys=Object.keys(RAUTO.r||{}).filter(x=>(RAUTO.r[x]||[]).length&&(!q||keyLabel(x).toLowerCase().includes(q))&&(!only||RAUTO.r[x].some(o=>!o.rv))).sort((a,b)=>keyLabel(a).localeCompare(keyLabel(b)));
  const n=keys.length;h=keys.slice(0,300).map(x=>{const L=RAUTO.r[x],ok=L.filter(o=>o.rv).length,c=DC.checkAuto(L);return`<button class="li ${x===RV.ak?"on":""}" data-ak="${esc(x)}"><span>${esc(keyLabel(x))}</span><span class="bd ${c.E.length?"error":ok===L.length?"ok":"review"}">${c.E.length?"Fix":ok+"/"+L.length}</span></button>`}).join("")+(n>300?`<p class="d-hint">Showing 300 of ${n}. Use the search.</p>`:"")||"<p class='d-hint'>No saved real routes yet. Run update-site.html to fetch them.</p>"}
 else h=STOPS.map((s,i)=>({s,i})).filter(x=>!q||String(x.s.n).toLowerCase().includes(q)).map(({s,i})=>{const c=DC.checkStop(DR,i);return`<button class="li ${i===RV.si?"on":""}" data-si="${i}"><span>${esc(s.n||"(no name)")}</span><span class="bd ${c.E.length?"error":"ok"}">${c.E.length?"Fix":esc(s.t)}</span></button>`}).join("");
 $("rlist").innerHTML=h||"<p class='d-hint'>Nothing here.</p>"}
$("rq").oninput=rList;$("runrev").onchange=rList;
/* ---------- editors ---------- */
const sel5=(v,f,o)=>`<select data-f="${f}"${o!==undefined?` data-o="${o}"`:""}>${[1,2,3,4,5].map(n=>`<option value="${n}"${n===v?" selected":""}>${"★".repeat(n)}${"☆".repeat(5-n)} (${n})</option>`).join("")}</select>`;
const selRoad=(v,f,o,blank)=>`<select data-f="${f}"${o!==undefined?` data-o="${o}"`:""}>${blank?`<option value=""${!v?" selected":""}>Not rated</option>`:""}${DC.ROADS.map(x=>`<option value="${x}"${x===v?" selected":""}>${x[0].toUpperCase()+x.slice(1)}</option>`).join("")}</select>`;
const nearTown=p=>{let b="",bd=6;TW.forEach(t=>{const d=RCORE_hav(p,[t[1],t[2]]);if(d<bd){bd=d;b=t[0]}});return b};
const RCORE_hav=(a,b)=>{const r=Math.PI/180,x=Math.sin((b[0]-a[0])*r/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin((b[1]-a[1])*r/2)**2;return 12742*Math.asin(Math.sqrt(x))};
const star=n=>"★".repeat(n)+"☆".repeat(5-n);
function optPrev(o){if(o.mode==="train")return`<div class="oc"><div class="ob"><span class="tag">🚆 Scenic rail</span></div><h3>${esc(o.name)}</h3><div class="os"><div><small>Time</small><b>${esc(o.hrs)}</b></div></div><div class="road">Scenery <span style="color:var(--ac2)">${star(o.scenic||3)}</span></div><p>${esc(o.good)}</p><p class="cmp">⚠️ ${esc(o.watch)}</p></div>`;
 const r=RC[o.road]||RC.fair;return`<div class="oc"><h3>${esc(o.name)}</h3><div class="os"><div><small>Distance</small><b>${esc(o.km)} km</b></div><div><small>Car time</small><b>${o.km>0&&o.mult>0?(o.km/(45*o.mult)).toFixed(1)+" h":"?"}</b></div></div><div class="road"><span class="dot" style="background:${r[0]}"></span><b>${r[1]}</b> · Scenery <span style="color:var(--ac2)">${star(o.scenic||3)}</span></div><p>${esc(o.good)}</p><p class="cmp">⚠️ ${esc(o.watch)}</p></div>`}
function viaNames(o){return(o.via||[]).map(p=>nearTown(p)||"…").join(" → ")}
function popEdit(){const r=ROUTES[RV.pi];if(!r){$("r_ed").innerHTML="";return}
 $("r_ed").innerHTML=`<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><h2 style="margin:0;flex:1">Popular route</h2><button class="d-b del" data-rdel="1">Delete this pair</button></div><div id="rchk" class="d-check"></div>
 <datalist id="rdl">${[...new Set([...TW.map(t=>t[0]),...P.map(p=>p.n)])].sort().map(n=>`<option value="${esc(n)}">`).join("")}</datalist>
 <div class="row"><div><label>From</label><input type="text" list="rdl" data-f="a" value="${esc(r.a)}"></div><div><label>To</label><input type="text" list="rdl" data-f="b" value="${esc(r.b)}"></div></div>
 ${r.opts.map((o,k)=>{if(o._via===undefined)o._via=(o.via||[]).map(p=>p.join(", ")).join("\n");const tr=o.mode==="train";
  return`<div class="d-opt"><h4><span>Option ${k+1} · ${tr?"🚆 Scenic train (information only)":"🚗 Road route"}</span><button class="d-b" data-rmv="up" data-o="${k}">↑</button><button class="d-b" data-rmv="dn" data-o="${k}">↓</button><button class="d-b del" data-rmv="del" data-o="${k}">✕</button></h4>
  <div class="row"><div style="flex:2 1 260px"><label>Name</label><input type="text" data-f="name" data-o="${k}" value="${esc(o.name)}"></div><div><label>ID (letters, no spaces)</label><input type="text" data-f="id" data-o="${k}" value="${esc(o.id)}"></div></div>
  ${tr?`<div class="row"><div><label>Travel time (text)</label><input type="text" data-f="hrs" data-o="${k}" value="${esc(o.hrs)}"></div><div><label>Scenery</label>${sel5(o.scenic,"scenic",k)}</div></div>`:
  `<div class="row"><div><label>Distance (km)</label><input type="number" min="1" data-f="km" data-t="num" data-o="${k}" value="${esc(o.km)}"></div>
   <div><label>Speed type</label><select data-f="mult-preset" data-o="${k}"><option value="">Custom</option>${DC.MULTS.map(m=>`<option value="${m[1]}"${m[1]===o.mult?" selected":""}>${m[0]} (${m[1]})</option>`).join("")}</select></div>
   <div><label>Speed factor</label><input type="number" step="0.05" min="0.3" max="2" data-f="mult" data-t="num" data-o="${k}" value="${esc(o.mult)}"></div></div>
   <div class="row"><div><label>Road condition</label>${selRoad(o.road,"road",k)}</div><div><label>Scenery</label>${sel5(o.scenic,"scenic",k)}</div></div>`}
  <label>Why go (good things)</label><textarea data-f="good" data-o="${k}">${esc(o.good)}</textarea><label>Watch out</label><textarea data-f="watch" data-o="${k}">${esc(o.watch)}</textarea>
  ${tr?"":`<label>Road points <small>(advanced: one “lat,lng” per line, in driving order. Used to find stops along the road)</small></label><textarea data-f="via" data-o="${k}" data-t="via" style="min-height:70px;font-family:monospace">${esc(o._via)}</textarea><div class="d-rp" id="vn${k}">Path: ${esc(r.a)} → ${esc(viaNames(o))} → ${esc(r.b)}</div>
  <div class="row" style="margin-top:6px"><div><input type="text" list="rdl" placeholder="Add a town to the path…" data-addpt="${k}"></div><div style="flex:0 0 auto"><button class="d-b" data-addbtn="${k}">＋ Add point</button></div></div>`}
  <div style="margin-top:8px"><b style="font-size:12px;color:var(--mu)">PREVIEW</b><div style="max-width:420px" id="op${k}">${optPrev(o)}</div></div></div>`}).join("")}
 <button class="d-b pri" data-addopt="road">＋ Add road option</button> <button class="d-b" data-addopt="train">＋ Add train info</button>`;popChk()}
function popChk(){const r=ROUTES[RV.pi],el=$("rchk");if(!r||!el)return;const c=DC.checkRoute(DR,RV.pi,KNOWN());
 if(c.E.length){el.className="d-check err";el.innerHTML="<b>Fix before saving:</b><ul>"+c.E.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul>"}
 else if(c.W.length){el.className="d-check warn";el.innerHTML="<b>Looks valid.</b> Suggestions:<ul>"+c.W.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul>"}else{el.className="d-check ok";el.innerHTML="✓ Everything looks good"}}
function autoEdit(){const L=RAUTO.r[RV.ak];if(!L){$("r_ed").innerHTML="";return}
 $("r_ed").innerHTML=`<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><h2 style="margin:0;flex:1">${esc(keyLabel(RV.ak))}</h2><button class="d-b" data-allrev="1">✓ Mark all as checked</button><button class="d-b del" data-adel="1">Delete (fetched again next time)</button></div><div id="rchk" class="d-check"></div>
 <p class="d-hint" style="margin-top:0">These were fetched automatically. Scenery stars are a guess until you check them. Visitors see “(estimated)” until you tick “I checked this route”.</p>
 ${L.map((o,j)=>`<div class="d-opt"><h4><span>Route ${j+1} · ${o.k} km · ${Math.floor(o.m/60)}h ${o.m%60}m by car · ${o.c||0} attractions nearby${o.x?" · expressway":""}</span><button class="d-b del" data-arm="${j}">✕ Remove route</button></h4>
 <label>Name</label><input type="text" data-f="n" data-o="${j}" value="${esc(o.n)}">
 <div class="row"><div><label>Scenery</label>${sel5(o.s,"s",j)}</div><div><label>Road condition</label>${selRoad(o.rd||"","rd",j,true)}</div></div>
 <label>Why go (optional, replaces the automatic text)</label><textarea data-f="g" data-o="${j}">${esc(o.g||"")}</textarea><label>Watch out (optional)</label><textarea data-f="w" data-o="${j}">${esc(o.w||"")}</textarea>
 <label style="margin-top:12px"><input type="checkbox" data-f="rv" data-o="${j}"${o.rv?" checked":""}> I checked this route (removes “estimated”)</label></div>`).join("")}`;autoChk()}
function autoChk(){const L=RAUTO.r[RV.ak],el=$("rchk");if(!L||!el)return;const c=DC.checkAuto(L);el.className="d-check "+(c.E.length?"err":c.W.length?"warn":"ok");el.innerHTML=c.E.length?"<b>Fix before saving:</b><ul>"+c.E.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul>":c.W.length?"<b>Not all checked yet:</b> "+c.W.length+" route(s) still “estimated”":"✓ All routes checked"}
function stopEdit(){const s=STOPS[RV.si];if(!s){$("r_ed").innerHTML="";return}
 $("r_ed").innerHTML=`<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><h2 style="margin:0;flex:1">Stop on the way</h2><a class="d-b" target="_blank" href="https://www.google.com/maps/search/?api=1&query=${esc(s.la)},${esc(s.lo)}">Check on map ↗</a><button class="d-b del" data-sdel="1">Delete stop</button></div><div id="rchk" class="d-check"></div>
 <div class="row"><div style="flex:2 1 260px"><label>Name</label><input type="text" data-f="n" value="${esc(s.n)}"></div><div><label>Type</label><select data-f="t">${DC.ST_TYPES.map(x=>`<option${x===s.t?" selected":""}>${x}</option>`).join("")}</select></div></div>
 <div class="row"><div><label>Latitude</label><input type="number" step="any" data-f="la" data-t="num" value="${esc(s.la)}"></div><div><label>Longitude</label><input type="number" step="any" data-f="lo" data-t="num" value="${esc(s.lo)}"></div><div><label>Visit time (minutes)</label><input type="number" min="5" max="600" data-f="m" data-t="int" value="${esc(s.m)}"></div></div>
 <label>Short tip</label><input type="text" data-f="note" value="${esc(s.note)}">`;stopChk()}
function stopChk(){const el=$("rchk");if(!el||!STOPS[RV.si])return;const c=DC.checkStop(DR,RV.si);el.className="d-check "+(c.E.length?"err":c.W.length?"warn":"ok");el.innerHTML=c.E.length?"<b>Fix before saving:</b><ul>"+c.E.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul>":c.W.length?c.W.join("; "):"✓ Everything looks good"}
function parseVia(o,v){o._via=v;const L=v.split("\n").map(x=>x.trim()).filter(Boolean),pts=L.map(x=>x.split(/[\s,;]+/).filter(Boolean).map(Number));
 if(pts.every(p=>p.length===2&&p.every(Number.isFinite)&&DC.inSL(p[0],p[1]))){o.via=pts;o._viaBad=false}else o._viaBad=true}
function onREdit(e){const t=e.target,f=t.dataset&&t.dataset.f;if(!f)return;const v=t.type==="checkbox"?t.checked:t.value;
 if(RV.sub==="pop"){const r=ROUTES[RV.pi];if(!r)return;
  if(t.dataset.o===undefined){r[f]=v}else{const k=+t.dataset.o,o=r.opts[k];
   if(f==="mult-preset"){if(v!==""){o.mult=+v;const n=document.querySelector('[data-f="mult"][data-o="'+k+'"]');if(n)n.value=v}}
   else if(f==="via")parseVia(o,v);else if(t.dataset.t==="num")o[f]=v===""?NaN:Number(v);else if(f==="scenic")o.scenic=+v;else o[f]=v;
   const pv=$("op"+k);if(pv)pv.innerHTML=optPrev(o);const vn=$("vn"+k);if(vn)vn.textContent="Path: "+r.a+" → "+viaNames(o)+" → "+r.b}
  markR(false);popChk();rList()}
 else if(RV.sub==="auto"){const o=(RAUTO.r[RV.ak]||[])[+t.dataset.o];if(!o)return;
  if(f==="s")o.s=+v;else if(f==="rv")v?o.rv=1:delete o.rv;else if(f==="rd"||f==="g"||f==="w")v?o[f]=v:delete o[f];else o[f]=v;markR(true);autoChk();rList()}
 else{const s=STOPS[RV.si];if(!s)return;s[f]=t.dataset.t==="num"?(v===""?NaN:Number(v)):t.dataset.t==="int"?(v===""?NaN:parseInt(v,10)):v;markR(false);stopChk();rList()}}
function onRClick(e){const b=e.target.closest("button");if(!b)return;
 if(RV.sub==="pop"){const r=ROUTES[RV.pi];
  if(b.dataset.rdel&&r&&confirm("Delete the route pair “"+r.a+" → "+r.b+"”?")){ROUTES.splice(RV.pi,1);RV.pi=-1;$("r_ed").innerHTML="<p style='color:var(--mu)'>Deleted. Save to apply.</p>";markR(false);rList();return}
  if(!r)return;
  if(b.dataset.rmv){const k=+b.dataset.o,a=b.dataset.rmv;if(a==="del"){if(!confirm("Remove option "+(k+1)+"?"))return;r.opts.splice(k,1)}else if(a==="up"&&k>0)[r.opts[k-1],r.opts[k]]=[r.opts[k],r.opts[k-1]];else if(a==="dn"&&k<r.opts.length-1)[r.opts[k+1],r.opts[k]]=[r.opts[k],r.opts[k+1]];markR(false);popEdit();rList();return}
  if(b.dataset.addopt){const tr=b.dataset.addopt==="train",id=DC.slug(tr?"train":"road")+"-"+(r.opts.length+1);r.opts.push(tr?{id,mode:"train",name:"Scenic train",hrs:"",scenic:5,good:"",watch:""}:{id,name:"New route",km:50,mult:.8,road:"fair",scenic:3,via:[],good:"",watch:""});markR(false);popEdit();rList();return}
  if(b.dataset.addbtn!==undefined){const k=+b.dataset.addbtn,inp=document.querySelector('[data-addpt="'+k+'"]'),tw=TW.find(x=>x[0].toLowerCase()===String(inp&&inp.value||"").trim().toLowerCase());
   if(!tw){say("Choose a town from the suggestions to add it to the road path.","warn");return}const o=r.opts[k];o.via=[...(o.via||[]),[tw[1],tw[2]]];o._via=undefined;markR(false);popEdit()}}
 else if(RV.sub==="auto"){const L=RAUTO.r[RV.ak];if(!L)return;
  if(b.dataset.allrev){L.forEach(o=>o.rv=1);markR(true);autoEdit();rList()}
  if(b.dataset.adel&&confirm("Delete these saved routes? They will be fetched again the next time you run the update.")){delete RAUTO.r[RV.ak];RV.ak=null;$("r_ed").innerHTML="<p style='color:var(--mu)'>Deleted. Save to apply.</p>";markR(true);rList()}
  if(b.dataset.arm!==undefined&&confirm("Remove this route?")){L.splice(+b.dataset.arm,1);markR(true);autoEdit();rList()}}
 else if(b.dataset.sdel&&confirm("Delete this stop?")){STOPS.splice(RV.si,1);RV.si=-1;$("r_ed").innerHTML="<p style='color:var(--mu)'>Deleted. Save to apply.</p>";markR(false);rList()}}
$("r_ed").addEventListener("input",onREdit);$("r_ed").addEventListener("change",e=>{if(e.target.tagName==="SELECT"||e.target.type==="checkbox")onREdit(e)});$("r_ed").addEventListener("click",onRClick);
$("rlist").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.pi!==undefined){RV.pi=+b.dataset.pi;popEdit()}else if(b.dataset.ak!==undefined){RV.ak=b.dataset.ak;autoEdit()}else if(b.dataset.si!==undefined){RV.si=+b.dataset.si;stopEdit()}rList()});
$("rnew").onclick=()=>{if(RV.sub==="pop"){ROUTES.push({a:"",b:"",opts:[{id:"main",name:"Main road",km:50,mult:.8,road:"fair",scenic:3,via:[],good:"",watch:""}]});RV.pi=ROUTES.length-1;markR(false);popEdit()}
 else if(RV.sub==="stops"){STOPS.push({n:"New stop",t:"Nature",la:7.5,lo:80.7,m:30,note:""});RV.si=STOPS.length-1;markR(false);stopEdit()}else say("Saved real routes are created by update-site.html. Here you can only check and correct them.","warn");rList()};
