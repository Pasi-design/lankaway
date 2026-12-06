/* LankaWay dashboard: Places editor (local, no server). Uses data/places.js and js/dash-core.js */
const $=id=>document.getElementById(id),esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const D={P,PC,PD,HAUTO},TY=DC.TY,RC={good:["#16a34a","Good road"],fair:["#f59e0b","Fair – some rough patches"],rough:["#dc2626","Rough – drive carefully"]};
const KIND={card:{w:1000,h:420,t:"Card image",hint:"wide strip on place cards"},hero:{w:1920,h:800,t:"Hero image",hint:"big banner on the place page"}};
let sel=-1,dirty=false,HND=null;const PEND={},PREV={},SRC={};
function say(t,c){const m=$("msg");m.className="d-msg "+(c||"");m.innerHTML=t||"";m.hidden=!t}
function mark(){dirty=true;$("bsave").textContent="💾 Save all changes ●"}
const src=p=>p?(PREV[p]||p):"";
/* ---------- folder access (Chrome / Edge) ---------- */
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open("lankaway-dash",1);r.onupgradeneeded=()=>r.result.createObjectStore("kv");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function kv(mode,k,v){const db=await idb();return new Promise((ok,no)=>{const s=db.transaction("kv",mode==="get"?"readonly":"readwrite").objectStore("kv"),q=mode==="get"?s.get(k):s.put(v,k);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})}
async function dirAt(root,path,create){let d=root;for(const s of path.split("/").filter(Boolean))d=await d.getDirectoryHandle(s,{create});return d}
async function writeFile(path,data){const a=path.split("/"),n=a.pop(),d=await dirAt(HND,a.join("/"),true),w=await(await d.getFileHandle(n,{create:true})).createWritable();await w.write(data);await w.close()}
async function readText(path){const a=path.split("/"),n=a.pop();return(await(await dirAt(HND,a.join("/"),false)).getFileHandle(n)).getFile().then(f=>f.text())}
async function prune(){const d=await dirAt(HND,"backups",false),n=[];for await(const[k,v]of d.entries())if(v.kind==="file")n.push(k);n.sort();while(n.length>60)await d.removeEntry(n.shift())}
function showConn(){$("conn").className="d-cn"+(HND?" ok":"");$("conn").textContent=HND?"✓ Connected: "+HND.name:"Not connected (Save will download files)"}
async function connect(forceNew){
 if(!window.showDirectoryPicker){say("This browser can't save into a folder. Use Chrome or Edge on a computer. Until then, Save downloads the files for you to copy.","warn");return}
 try{let h=null;if(!forceNew){try{h=await kv("get","dir");if(h&&(await h.requestPermission({mode:"readwrite"}))!=="granted")h=null}catch(e){h=null}}
  if(!h)h=await showDirectoryPicker({mode:"readwrite"});
  await(await h.getDirectoryHandle("data")).getFileHandle("places.js");
  HND=h;try{await kv("put","dir",h)}catch(e){}showConn();say("Connected to “"+esc(h.name)+"”. Saving now writes straight into this folder.","ok")}
 catch(e){if(e&&e.name==="AbortError")return;say("That doesn't look like your site folder (data/places.js not found). Choose the unzipped <b>lankaway</b> folder.","err")}}
async function dl(name,blob){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();await new Promise(r=>setTimeout(r,300))}
/* ---------- list ---------- */
function drawList(){const q=$("lq").value.trim().toLowerCase(),L={error:"Fix",review:"Review",note:"✓ ⚠",ok:"✓"};
 $("plist").innerHTML=D.P.map((p,i)=>({p,i})).filter(x=>!q||String(x.p.n).toLowerCase().includes(q)).map(({p,i})=>{const s=DC.status(p,DC.check(D,i));
  return`<button class="li ${i===sel?"on":""}" data-i="${i}"><span>${esc(p.e)} ${esc(p.n||"(no name)")}</span><span class="bd ${s}">${L[s]}</span></button>`}).join("")||"<p class='d-hint'>No places match.</p>"}
/* ---------- editor ---------- */
function selectPlace(i){sel=i;const p=D.P[i],c=D.PC[i],d=D.PD[i],o=(a,v)=>a.map(x=>`<option${x===v?" selected":""}>${x}</option>`).join("");
 const imgBox=k=>`<div class="d-img"><div class="d-lab" style="margin-top:0">${KIND[k].t} <small>(${KIND[k].hint})</small></div><div id="pv_${k}" class="d-prev ${k}"></div><input type="file" accept="image/*" data-f="${k}"><label class="d-sm">Focus: slide to choose which part of a tall photo stays visible<input type="range" min="0" max="100" value="${SRC[k+p.id]?SRC[k+p.id].fy:50}" data-fy="${k}"></label><button class="d-b" data-rm="${k}">Remove ${k} image</button><div class="d-hint" id="pi_${k}"></div></div>`;
 $("ed").innerHTML=`<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><h2 style="margin:0;flex:1">Edit place</h2><a class="d-b" target="_blank" href="index.html#place-${esc(p.id)}">Open on site ↗</a><button class="d-b del" data-del="1">Delete place</button></div>
 <div id="chk" class="d-check"></div>
 <div class="row"><div><label>Name</label><input type="text" data-k="n" value="${esc(p.n)}"></div><div><label>ID (used in the link)${p._new?"":" 🔒"}</label><input type="text" data-k="id" value="${esc(p.id)}"${p._new?"":" disabled"}></div></div>
 <div class="row"><div><label>Type</label><select data-k="t">${o(Object.keys(TY),p.t)}</select></div><div><label>Emoji</label><input type="text" data-k="e" value="${esc(p.e)}"></div><div><label>Card colour</label><input type="color" data-k="bg" value="${esc(/^#[0-9a-f]{6}$/i.test(p.bg)?p.bg:"#10b981")}" style="height:40px;width:100%"></div></div>
 <div class="row"><div><label>Trip length (days)</label><input type="number" min="1" max="30" data-k="days" value="${esc(p.days)}"></div><div><label>Road condition</label><select data-k="rd">${o(DC.ROADS,p.rd)}</select></div><div><label>Best months</label><input type="text" data-k="best" value="${esc(p.best)}"></div></div>
 <label>Road note</label><input type="text" data-k="rn" value="${esc(p.rn)}">
 <label>Description</label><textarea data-k="desc">${esc(d[0])}</textarea>
 <label>Highlights (one per line)</label><textarea data-k="hl">${esc((d[1]||[]).join("\n"))}</textarea>
 <div class="row"><div><label>Latitude</label><input type="number" step="any" data-k="lat" value="${esc(c[0])}"></div><div><label>Longitude</label><input type="number" step="any" data-k="lng" value="${esc(c[1])}"></div><div style="display:flex;align-items:flex-end"><a class="d-b" target="_blank" href="https://www.google.com/maps/search/?api=1&query=${esc(c[0])},${esc(c[1])}">Check on map ↗</a></div></div>
 <label>Images (upload your own, they are resized automatically)</label><div class="d-imgs">${imgBox("card")}${imgBox("hero")}</div>
 <label>Online photo link (optional, used if you have no card/hero image)</label><input type="text" data-k="img" value="${esc(p.img||"")}">
 <label style="margin-top:16px"><input type="checkbox" data-k="reviewed"${p.reviewed?" checked":""}> I have checked this place (clears the “Review” badge)</label>
 <h3>Preview</h3><div class="d-pv"><div id="pv_c"></div><div id="pv_h"></div></div>`;
 drawImgs();drawPrev();drawCheck();drawList()}
function drawImgs(){const p=D.P[sel];if(!p)return;for(const k of["card","hero"]){const v=$("pv_"+k),n=$("pi_"+k);if(!v)continue;v.innerHTML=p[k]?`<img src="${esc(src(p[k]))}" alt="">`:"No image yet";n.textContent=p[k]?(PEND[p[k]]?"New (not saved yet): ":"")+p[k]:"Nothing uploaded"}}
function drawPrev(){const p=D.P[sel];if(!p||!$("pv_c"))return;const ci=src(p.card||p.img),hi=src(p.hero||p.card||p.img),r=RC[p.rd]||RC.fair;
 $("pv_c").innerHTML=`<article class="card"><div class="top" style="background:${ci?`linear-gradient(rgba(0,0,0,.1),rgba(0,0,0,.1)),url('${esc(ci)}') center/cover,`:""}linear-gradient(135deg,${esc(p.bg)}55,${esc(p.bg)}22)">${ci?"":esc(p.e)}</div><div class="body"><h3>${esc(p.n)}</h3><div class="tags"><span class="tag">${esc(p.t)}</span><span class="tag">${esc(p.days)} day trip</span><span class="tag">Best: ${esc(p.best)}</span></div><div class="road"><span class="dot" style="background:${r[0]}"></span><b>${r[1]}</b><br><span style="color:var(--mu)">${esc(p.rn)}</span></div></div></article>`;
 $("pv_h").innerHTML=`<div class="ph" style="background:${hi?`linear-gradient(rgba(0,0,0,.3),rgba(0,0,0,.6)),url('${esc(hi)}') center/cover,`:""}linear-gradient(135deg,${esc(p.bg)},#0b2b25)">${hi?"":`<span>${esc(p.e)}</span>`}<h1>${esc(p.n)}</h1></div>`}
function drawCheck(){const p=D.P[sel];if(!p||!$("chk"))return;const r=DC.check(D,sel),el=$("chk");
 if(r.E.length){el.className="d-check err";el.innerHTML="<b>Fix before saving:</b><ul>"+r.E.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul>"+(r.W.length?"<small>Also: "+r.W.map(esc).join("; ")+"</small>":"")}
 else if(r.W.length){el.className="d-check warn";el.innerHTML="<b>Looks valid.</b> To double-check:<ul>"+r.W.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul>"}
 else{el.className="d-check ok";el.innerHTML="✓ Everything looks good"}}
function onFormInput(e){const t=e.target,k=t.dataset&&t.dataset.k;if(!k||sel<0)return;const p=D.P[sel],v=t.type==="checkbox"?t.checked:t.value;
 switch(k){
  case"n":{const old=p.n;p.n=v;if(old!==v&&D.HAUTO[old]!==undefined&&D.HAUTO[v]===undefined){D.HAUTO[v]=D.HAUTO[old];delete D.HAUTO[old]}if(p._new){p.id=DC.uid(D.P,v,p);const f=document.querySelector('[data-k="id"]');if(f)f.value=p.id}break}
  case"id":if(p._new)p.id=v.trim();break;
  case"t":{const old=TY[p.t];p.t=v;if(old&&p.e===old[0]){p.e=TY[v][0];const f=document.querySelector('[data-k="e"]');if(f)f.value=p.e}if(old&&p.bg===old[1]){p.bg=TY[v][1];const f=document.querySelector('[data-k="bg"]');if(f)f.value=p.bg}break}
  case"days":p.days=v===""?NaN:Number(v);break;
  case"desc":D.PD[sel][0]=v;break;
  case"hl":D.PD[sel][1]=v.split("\n").map(x=>x.trim()).filter(Boolean);break;
  case"lat":D.PC[sel][0]=v===""?NaN:Number(v);break;
  case"lng":D.PC[sel][1]=v===""?NaN:Number(v);break;
  case"img":v.trim()?p.img=v.trim():delete p.img;break;
  case"reviewed":v?p.reviewed=true:delete p.reviewed;break;
  default:p[k]=v}
 mark();drawPrev();drawCheck();drawList()}
function cropBlob(img,w,h,fy){const c=document.createElement("canvas");c.width=w;c.height=h;const s=Math.max(w/img.width,h/img.height),sw=w/s,sh=h/s;c.getContext("2d").drawImage(img,(img.width-sw)/2,(img.height-sh)*fy/100,sw,sh,0,0,w,h);return new Promise(r=>c.toBlob(r,"image/jpeg",.85))}
async function setImage(k,img,fy,keep){const p=D.P[sel],K=KIND[k];if(!keep||!p[k]||!PEND[p[k]]){if(p[k])delete PEND[p[k]];p[k]=`images/places/${p.id}-${k}-${Date.now().toString(36)}.jpg`}
 const b=await cropBlob(img,K.w,K.h,fy);PEND[p[k]]=b;PREV[p[k]]=URL.createObjectURL(b);SRC[k+p.id]={img,fy};mark();drawImgs();drawPrev();drawCheck();drawList()}
async function onFile(e){const t=e.target,k=t.dataset.f;if(!k||!t.files||!t.files[0]||sel<0)return;const f=t.files[0];
 if(!/^image\//.test(f.type)){say("Please choose an image file (JPG, PNG or WebP).","err");return}
 const img=new Image();img.onload=()=>{if(img.width<KIND[k].w*0.6)say("This picture is small ("+img.width+"×"+img.height+") and may look blurry. Aim for at least "+KIND[k].w+" pixels wide.","warn");else say("");setImage(k,img,50,false)};img.onerror=()=>say("Could not read that image.","err");img.src=URL.createObjectURL(f)}
function onClick(e){const b=e.target.closest("button,[data-i]");if(!b)return;
 if(b.dataset.i!==undefined&&b.classList.contains("li")){selectPlace(+b.dataset.i);return}
 if(b.dataset.rm&&sel>=0){const p=D.P[sel],k=b.dataset.rm;if(p[k]){delete PEND[p[k]];delete p[k];delete SRC[k+p.id];mark();drawImgs();drawPrev();drawCheck();drawList()}}
 if(b.dataset.del&&sel>=0){const p=D.P[sel];if(confirm("Delete “"+p.n+"”? Links to this place will stop working. (Your last saved backup stays in the backups folder.)")){D.P.splice(sel,1);D.PC.splice(sel,1);D.PD.splice(sel,1);delete D.HAUTO[p.n];sel=-1;mark();$("ed").innerHTML="<p style='color:var(--mu)'>Place deleted. Save to apply.</p>";drawList()}}}
function onRange(e){const t=e.target,k=t.dataset&&t.dataset.fy;if(!k||sel<0)return;const s=SRC[k+D.P[sel].id];if(s)setImage(k,s.img,+t.value,true)}
function newPlace(){D.P.push({id:DC.uid(D.P,"new place"),n:"New place",e:TY.Culture[0],t:"Culture",days:1,rd:"fair",rn:DC.DEFAULT_NOTE,best:"Dec–Apr",bg:TY.Culture[1],_new:true});D.PC.push([7.5,80.7]);D.PD.push(["",[]]);mark();selectPlace(D.P.length-1)}
/* ---------- checks and save ---------- */
function allResults(){return D.P.map((p,i)=>({p,i,r:DC.check(D,i)}))}
function showReport(){const R=allResults(),m=DC.integrity(D),errs=R.filter(x=>x.r.E.length),warn=R.filter(x=>!x.r.E.length&&x.r.W.length),ok=R.length-errs.length-warn.length;
 $("report").hidden=false;$("report").innerHTML=`<h2 style="margin:0">Check everything</h2><p>${R.length} places · ${errs.length} with errors · ${warn.length} to double-check · ${ok} perfect</p>`+
 (m.length?"<h3>Data problems</h3><ul>"+m.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul>":"")+
 (errs.length?"<h3>Errors (must fix)</h3>"+errs.map(x=>`<p><b>${esc(x.p.n)}</b><ul>${x.r.E.map(y=>"<li>"+esc(y)+"</li>").join("")}</ul></p>`).join(""):"")+
 (warn.length?"<h3>To double-check</h3>"+warn.map(x=>`<p><b>${esc(x.p.n)}</b>: ${x.r.W.map(esc).join("; ")}</p>`).join(""):"");$("report").innerHTML+=routesReportHTML()+blogReportHTML();$("report").scrollIntoView&&$("report").scrollIntoView();return{errs,m}}
async function saveAll(){const R=showReport(),RR=routesCheck(),BB=blogCheck();if(R.errs.length||R.m.length||RR.errs||BB.errs){say("Fix the problems listed below first, then save again.","err");return}
 const stamp=new Date().toISOString().replace(/[-:T]/g,"").slice(0,14),files=Object.keys(PEND),out=[];
 if(dirty)out.push({path:"data/places.js",text:DC.serialize(D)});routesFiles().forEach(f=>out.push(f));blogFiles().forEach(f=>out.push(f));
 if(!out.length){say("Nothing to save: no changes.","warn");return}
 try{if(HND){for(const f of out){try{const n=f.path.split("/").pop().replace(".js","");await writeFile("backups/"+n+"-"+stamp+".js",await readText(f.path))}catch(e){}}try{await prune()}catch(e){}
   for(const f of files)await writeFile(f,PEND[f]);for(const f of out)await writeFile(f.path,f.text);
   say(`✅ Saved ${out.length} data file(s) and ${files.length} image(s). Backups of the old files are in <b>backups/</b>. Now upload your site.`,"ok")}
  else{for(const f of files)await dl(f.split("/").pop(),PEND[f]);for(const f of out)await dl(f.path.split("/").pop(),new Blob([f.text],{type:"text/javascript"}));
   say(`Downloaded ${out.map(f=>"<b>"+f.path.split("/").pop()+"</b>").join(", ")} and ${files.length} image(s). Put each data file in the <b>data</b> folder and the images in <b>images/places</b> or <b>images/blog</b>. Tip: press “Connect site folder” to skip this.`,"ok")}
  files.forEach(f=>delete PEND[f]);D.P.forEach(p=>delete p._new);dirty=false;routesSaved();blogSaved();$("bsave").textContent="💾 Save all changes";drawList();if(sel>=0)selectPlace(sel)}
 catch(e){say("Could not save: "+esc(e.message),"err")}}
/* ---------- start ---------- */
D.P.forEach(p=>{if(!p.id){p.id=DC.uid(D.P,p.n,p);dirty=true}});
$("bconn").onclick=()=>connect(false);$("bsave").onclick=saveAll;$("bchk").onclick=showReport;$("bnew").onclick=newPlace;$("lq").oninput=drawList;
const ed=$("ed");ed.addEventListener("input",onFormInput);ed.addEventListener("change",e=>{if(e.target.dataset&&e.target.dataset.f)onFile(e);else if(e.target.type==="select-one"||e.target.type==="checkbox")onFormInput(e)});
ed.addEventListener("input",onRange);ed.addEventListener("click",onClick);$("plist").addEventListener("click",onClick);
window.addEventListener("beforeunload",e=>{if(dirty||dirtyR||dirtyA||dirtyB){e.preventDefault();e.returnValue=""}});
drawList();showConn();
(async()=>{try{const h=await kv("get","dir");if(h&&(await h.queryPermission({mode:"readwrite"}))==="granted"){HND=h;showConn()}else if(h)say("Click “Connect site folder” once to allow saving into your folder again.","warn")}catch(e){}})();
