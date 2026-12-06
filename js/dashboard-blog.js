/* LankaWay dashboard: Blog editor. Uses global B (data/blog.js). Images are resized in the browser. */
const BD={B},BV={i:-1};let dirtyB=false;const BSRC={};
const LBL={p:"¶ Paragraph",h:"🔠 Heading",img:"🖼️ Image",list:"• List",quote:"❝ Quote",tip:"💡 Tip box"};
const today=()=>new Date().toISOString().slice(0,10);
function markB(){dirtyB=true;$("bsave").textContent="💾 Save all changes ●"}
function blogSaved(){dirtyB=false;B.forEach(p=>delete p._new)}
function blogCheck(){let errs=0;B.forEach((p,i)=>errs+=DC.checkPost(BD,i).E.length);return{errs}}
function blogFiles(){return dirtyB?[{path:"data/blog.js",text:DC.serializeBlog(B)}]:[]}
function blogReportHTML(){const L=[];let w=0,drafts=0;B.forEach((p,i)=>{const c=DC.checkPost(BD,i);w+=c.W.length;if(p.status==="draft")drafts++;if(c.E.length)L.push(`<p><b>Post: ${esc(p.title||"(no title)")}</b><ul>${c.E.map(x=>"<li>"+esc(x)+"</li>").join("")}</ul></p>`)});
 return`<h3>Blog</h3><p>${B.length} posts · ${B.length-drafts} published · ${drafts} drafts</p>`+(L.length?"<h3>Blog errors (must fix)</h3>"+L.join(""):"<p>✓ No blog errors.</p>")+(w?`<p class="d-hint">${w} small suggestions are shown inside each post.</p>`:"")}
/* same text rules as the website: **bold** and [text](#page or https://link) */
const inlD=s=>esc(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\[([^\]]+)\]\((#[\w-]+|https?:\/\/[^)\s]+)\)/g,(m,t,u)=>`<a href="${u}" style="color:var(--ac);font-weight:700">${t}</a>`);
function blocksD(b){return(b||[]).map(x=>{switch(x.t){case"h":return`<h2>${inlD(x.x)}</h2>`;case"p":return`<p>${inlD(x.x)}</p>`;
 case"img":return x.src?`<figure style="margin:22px 0"><img src="${esc(src(x.src))}" alt="" style="width:100%;border-radius:14px">${x.cap?`<figcaption class="cmp" style="text-align:center">${inlD(x.cap)}</figcaption>`:""}</figure>`:"";
 case"list":return`<ul>${(x.items||[]).map(i=>`<li>${inlD(i)}</li>`).join("")}</ul>`;
 case"quote":return`<blockquote style="border-left:4px solid var(--ac);margin:22px 0;padding:4px 16px;color:var(--mu)">${inlD(x.x)}${x.by?`<div class="cmp">— ${esc(x.by)}</div>`:""}</blockquote>`;case"tip":return`<div class="tip">${inlD(x.x)}</div>`}return""}).join("")}
const bdate=d=>{const x=new Date(d);return isNaN(x)?String(d||""):x.toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})};
const words=p=>(p.blocks||[]).reduce((n,b)=>n+String(b.x||"").split(/\s+/).filter(Boolean).length+(b.items||[]).join(" ").split(/\s+/).filter(Boolean).length,0);
/* ---------- list ---------- */
function bList(){const q=$("bq").value.trim().toLowerCase();
 $("blist").innerHTML=B.map((p,i)=>({p,i})).filter(x=>!q||String(x.p.title).toLowerCase().includes(q)).map(({p,i})=>{const c=DC.checkPost(BD,i);
  return`<button class="li ${i===BV.i?"on":""}" data-bi="${i}"><span>${esc(p.e||"📝")} ${esc(p.title||"(no title)")}</span><span class="bd ${c.E.length?"error":p.status==="draft"?"review":"ok"}">${c.E.length?"Fix":p.status==="draft"?"Draft":"Live"}</span></button>`}).join("")||"<p class='d-hint'>No posts yet.</p>"}
$("bq").oninput=bList;
/* ---------- editor ---------- */
const bimgBox=(k,t,h)=>`<div class="d-img"><div class="d-lab" style="margin-top:0">${t} <small>(${h})</small></div><div id="bpv_${k}" class="d-prev ${k==="cover"?"card":"hero"}"></div><input type="file" accept="image/*" data-bimg="${k}"><label class="d-sm">Focus: choose which part of a tall photo stays visible<input type="range" min="0" max="100" value="50" data-bfy="${k}"></label><button class="d-b" data-brm="${k}">Remove ${k} image</button><div class="d-hint" id="bpi_${k}"></div></div>`;
function blockHTML(b,k){const hd=`<h4><span>${LBL[b.t]||b.t}</span><button class="d-b" data-ba="up" data-bk="${k}">↑</button><button class="d-b" data-ba="dn" data-bk="${k}">↓</button><button class="d-b del" data-ba="del" data-bk="${k}">✕</button></h4>`;let f="";
 if(b.t==="p"||b.t==="tip")f=`<textarea data-bk="${k}" data-bf="x" style="min-height:90px">${esc(b.x)}</textarea>`;
 else if(b.t==="h")f=`<input type="text" data-bk="${k}" data-bf="x" value="${esc(b.x)}">`;
 else if(b.t==="quote")f=`<textarea data-bk="${k}" data-bf="x">${esc(b.x)}</textarea><label>Who said it (optional)</label><input type="text" data-bk="${k}" data-bf="by" value="${esc(b.by||"")}">`;
 else if(b.t==="list")f=`<textarea data-bk="${k}" data-bf="items" style="min-height:90px" placeholder="One item per line">${esc((b.items||[]).join("\n"))}</textarea>`;
 else if(b.t==="img")f=`<div class="d-prev" id="bimg${k}" style="max-width:420px;aspect-ratio:auto;min-height:60px">${b.src?`<img src="${esc(src(b.src))}" alt="" style="height:auto">`:"No image yet"}</div><input type="file" accept="image/*" data-bimg="${k}"><label>Caption (optional)</label><input type="text" data-bk="${k}" data-bf="cap" value="${esc(b.cap||"")}"><div class="d-hint">${esc(b.src||"")}</div>`;
 return`<div class="d-opt">${hd}${f}</div>`}
function postEdit(){const p=B[BV.i];if(!p){$("b_ed").innerHTML="";return}const bg=(p.bg||"#10b981,#0b6e8a").split(",");
 $("b_ed").innerHTML=`<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><h2 style="margin:0;flex:1">Edit post</h2><a class="d-b" target="_blank" href="index.html#${esc(p.id)}">Open on site ↗</a><button class="d-b del" data-bdel="1">Delete post</button></div><div id="bchk" class="d-check"></div>
 <div class="row"><div style="flex:3 1 300px"><label>Title</label><input type="text" data-pf="title" value="${esc(p.title)}"></div><div><label>Status</label><select data-pf="status"><option value="draft"${p.status==="draft"?" selected":""}>Draft (hidden)</option><option value="published"${p.status==="published"?" selected":""}>Published</option></select></div></div>
 <label>Subtitle</label><input type="text" data-pf="sub" value="${esc(p.sub||"")}">
 <div class="row"><div><label>Category</label><input type="text" list="bcats" data-pf="cat" value="${esc(p.cat||"")}"><datalist id="bcats">${[...new Set(B.map(x=>x.cat).filter(Boolean))].map(c=>`<option value="${esc(c)}">`).join("")}</datalist></div><div><label>Date</label><input type="date" data-pf="date" value="${esc(p.date)}"></div><div><label>Read time</label><div style="display:flex;gap:6px"><input type="text" data-pf="read" value="${esc(p.read||"")}"><button class="d-b" data-bauto="1">Auto</button></div></div></div>
 <div class="row"><div><label>Emoji</label><input type="text" data-pf="e" value="${esc(p.e||"")}"></div><div><label>Colour 1</label><input type="color" data-pf="bg1" value="${esc(bg[0])}" style="height:40px;width:100%"></div><div><label>Colour 2</label><input type="color" data-pf="bg2" value="${esc(bg[1]||bg[0])}" style="height:40px;width:100%"></div><div><label>ID (link) ${p._new?"":"🔒"}</label><input type="text" data-pf="id" value="${esc(p.id)}"${p._new?"":" disabled"}></div></div>
 <label>Short summary <small id="bsc" style="text-transform:none;font-weight:400"></small></label><textarea data-pf="summary" style="min-height:60px">${esc(p.summary||"")}</textarea>
 <label>Images</label><div class="d-imgs">${bimgBox("cover","Cover image","small picture on the blog card")}${bimgBox("hero","Hero image","big banner on the post page")}</div>
 <h3 style="margin-bottom:0">Content</h3><p class="d-hint" style="margin-top:2px">Use <b>**bold**</b> and <b>[link text](#finder)</b> inside text. Move blocks with ↑ ↓.</p>
 <div id="bblocks">${(p.blocks||[]).map(blockHTML).join("")}</div>
 <div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0">${Object.keys(LBL).map(t=>`<button class="d-b" data-badd="${t}">＋ ${LBL[t]}</button>`).join("")}</div>
 <h3>Preview</h3><div class="d-pv"><div id="bpc"></div><div></div></div><div id="bpp" style="margin-top:10px;border:1px solid var(--bd);border-radius:14px;overflow:hidden;background:var(--bg)"></div>`;
 bImgs();bPrev();bChk()}
function bImgs(){const p=B[BV.i];if(!p)return;for(const k of["cover","hero"]){const v=$("bpv_"+k),n=$("bpi_"+k);if(!v)continue;v.innerHTML=p[k]?`<img src="${esc(src(p[k]))}" alt="">`:"No image yet";n.textContent=p[k]?(PEND[p[k]]?"New (not saved yet): ":"")+p[k]:"Nothing uploaded"}}
function bPrev(){const p=B[BV.i];if(!p||!$("bpc"))return;const c=(p.bg||"#10b981,#0b6e8a").split(","),cv=src(p.cover||p.hero),hv=src(p.hero),g=`linear-gradient(135deg,${esc(c[0])},${esc(c[1]||c[0])})`;
 $("bpc").innerHTML=`<a class="card bc"><div class="top" style="background:${cv?`url('${esc(cv)}') center/cover,`:""}${g}">${cv?"":esc(p.e||"📝")}</div><div class="body"><div class="meta">${esc([bdate(p.date),p.read&&p.read+" read"].filter(Boolean).join(" · "))}</div><h3>${esc(p.title)}</h3><p>${esc(p.summary||"")}</p><b style="color:var(--ac);margin-top:auto">Read more →</b></div></a>`;
 $("bpp").innerHTML=`<div class="ph" style="height:200px;background:${hv?`linear-gradient(rgba(0,0,0,.3),rgba(0,0,0,.6)),url('${esc(hv)}') center/cover,`:""}${g}">${hv?"":`<span>${esc(p.e||"📝")}</span>`}<h1 style="font-size:24px">${esc(p.title)}</h1></div><article class="post" style="padding:16px 20px"><div class="meta">${esc([bdate(p.date),p.read&&p.read+" read",p.cat].filter(Boolean).join(" · "))}</div>${p.sub?`<p style="font-size:19px;color:var(--mu)">${inlD(p.sub)}</p>`:""}${blocksD(p.blocks)}</article>`;
 const sc=$("bsc");if(sc)sc.textContent=" ("+(p.summary||"").length+" characters, under 160 is best)"}
function bChk(){const p=B[BV.i],el=$("bchk");if(!p||!el)return;const c=DC.checkPost(BD,BV.i);
 if(c.E.length){el.className="d-check err";el.innerHTML="<b>Fix before saving:</b><ul>"+c.E.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul>"}
 else if(c.W.length){el.className="d-check warn";el.innerHTML="<b>Looks valid.</b> Suggestions:<ul>"+c.W.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul>"}else{el.className="d-check ok";el.innerHTML="✓ Everything looks good"}}
function onBInput(e){const t=e.target,p=B[BV.i];if(!p)return;const v=t.type==="checkbox"?t.checked:t.value;
 if(t.dataset.bk!==undefined&&t.dataset.bf){const b=p.blocks[+t.dataset.bk],f=t.dataset.bf;if(!b)return;if(f==="items")b.items=v.split("\n").map(x=>x.trim()).filter(Boolean);else b[f]=v}
 else if(t.dataset.pf){const f=t.dataset.pf;
  if(f==="title"){p.title=v;if(p._new){p.id="blog-"+DC.slug(v).replace(/^blog-/,"");let b=p.id,n=2;while(B.some(q=>q!==p&&q.id===p.id))p.id=b+"-"+n++;const idf=document.querySelector('[data-pf="id"]');if(idf)idf.value=p.id}}
  else if(f==="id"){if(p._new)p.id=v.trim()}
  else if(f==="bg1"||f==="bg2"){const c=(p.bg||"#10b981,#0b6e8a").split(",");c[f==="bg1"?0:1]=v;p.bg=c[0]+","+(c[1]||c[0])}
  else p[f]=v}
 else return;markB();bPrev();bChk();bList()}
async function onBFile(e){const t=e.target,p=B[BV.i];if(!p||!t.files||!t.files[0])return;const f=t.files[0];
 if(!/^image\//.test(f.type)){say("Please choose an image file (JPG, PNG or WebP).","err");return}
 const img=new Image();img.onload=async()=>{const k=t.dataset.bimg,ver=Date.now().toString(36)+Math.floor(Math.random()*36).toString(36);
  if(k==="cover"||k==="hero"){const W=k==="cover"?{w:1000,h:500}:{w:1920,h:800};if(img.width<W.w*.6)say("This picture is small ("+img.width+"×"+img.height+") and may look blurry.","warn");else say("");
   if(p[k]&&PEND[p[k]])delete PEND[p[k]];p[k]=`images/blog/${p.id}-${k}-${ver}.jpg`;const bl=await cropBlob(img,W.w,W.h,50);PEND[p[k]]=bl;PREV[p[k]]=URL.createObjectURL(bl);BSRC[k]={img,W,path:p[k]};bImgs()}
  else{const b=p.blocks[+k];if(!b)return;if(b.src&&PEND[b.src])delete PEND[b.src];const w=Math.min(1400,img.width),h=Math.round(img.height*w/img.width),c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(img,0,0,w,h);
   const bl=await new Promise(r=>c.toBlob(r,"image/jpeg",.85));b.src=`images/blog/${p.id}-${ver}.jpg`;PEND[b.src]=bl;PREV[b.src]=URL.createObjectURL(bl);postEdit()}
  markB();bPrev();bChk();bList()};img.onerror=()=>say("Could not read that image.","err");img.src=URL.createObjectURL(f)}
async function onBRange(e){const k=e.target.dataset&&e.target.dataset.bfy,s=k&&BSRC[k];if(!s)return;const p=B[BV.i];if(!p||p[k]!==s.path)return;const bl=await cropBlob(s.img,s.W.w,s.W.h,+e.target.value);PEND[s.path]=bl;PREV[s.path]=URL.createObjectURL(bl);markB();bImgs();bPrev()}
function onBClick(e){const b=e.target.closest("button");if(!b)return;const p=B[BV.i],d=b.dataset;if(!p)return;
 if(d.bdel&&confirm("Delete “"+p.title+"”? (Your last saved backup stays in the backups folder.)")){B.splice(BV.i,1);BV.i=-1;$("b_ed").innerHTML="<p style='color:var(--mu)'>Post deleted. Save to apply.</p>";markB();bList();return}
 if(d.bauto){p.read=Math.max(1,Math.round(words(p)/200))+" min";document.querySelector('[data-pf="read"]').value=p.read;markB();bPrev();bChk();return}
 if(d.brm){const k=d.brm;if(p[k]){delete PEND[p[k]];delete p[k];delete BSRC[k];markB();bImgs();bPrev();bChk()}return}
 if(d.badd){const t=d.badd;p.blocks=p.blocks||[];p.blocks.push(t==="list"?{t,items:[]}:t==="img"?{t,src:"",cap:""}:t==="quote"?{t,x:"",by:""}:{t,x:""});markB();postEdit();bList();return}
 if(d.ba){const k=+d.bk,a=d.ba,L=p.blocks;if(a==="del"){if(!confirm("Remove this block?"))return;const x=L.splice(k,1)[0];if(x&&x.src)delete PEND[x.src]}else if(a==="up"&&k>0)[L[k-1],L[k]]=[L[k],L[k-1]];else if(a==="dn"&&k<L.length-1)[L[k+1],L[k]]=[L[k],L[k+1]];markB();postEdit();bList()}}
const be=$("b_ed");be.addEventListener("input",e=>{onBInput(e);onBRange(e)});be.addEventListener("change",e=>{if(e.target.dataset.bimg!==undefined)onBFile(e);else if(e.target.tagName==="SELECT")onBInput(e)});be.addEventListener("click",onBClick);
$("blist").addEventListener("click",e=>{const b=e.target.closest("button");if(b&&b.dataset.bi!==undefined){BV.i=+b.dataset.bi;postEdit();bList()}});
$("bpnew").onclick=()=>{const c=["#10b981","#0b6e8a"];B.unshift({id:"blog-new-post",title:"New post",sub:"",cat:"",date:today(),read:"",e:"📝",bg:c.join(","),cover:"",hero:"",summary:"",status:"draft",blocks:[{t:"p",x:""}],_new:true});
 let n=2;while(B.some((q,j)=>j>0&&q.id===B[0].id))B[0].id="blog-new-post-"+n++;BV.i=0;markB();postEdit();bList()};
