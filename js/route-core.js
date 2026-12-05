/* Route helpers (no page code): shape simplifying, scenery estimate, naming. Used by update-site.html. */
const RCORE=(()=>{
 const kx=la=>Math.cos(la*Math.PI/180)*111.32;
 const proj=(p,la0,lo0)=>[(p[1]-lo0)*kx(la0),(p[0]-la0)*110.57];
 function dSeg(q,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy,t=L2?Math.max(0,Math.min(1,((q[0]-a[0])*dx+(q[1]-a[1])*dy)/L2)):0;return{d:Math.hypot(q[0]-(a[0]+t*dx),q[1]-(a[1]+t*dy)),t,L:Math.sqrt(L2)}}
 function simplify(ll,maxN){const la0=ll[0][0],lo0=ll[0][1],P2=ll.map(p=>proj(p,la0,lo0));let tol=.15,idx;
  do{const keep=new Set([0,P2.length-1]),st=[[0,P2.length-1]];while(st.length){const[i,j]=st.pop();let md=0,mi=-1;for(let k=i+1;k<j;k++){const d=dSeg(P2[k],P2[i],P2[j]).d;if(d>md){md=d;mi=k}}if(md>tol&&mi>0){keep.add(mi);st.push([i,mi],[mi,j])}}idx=[...keep].sort((a,b)=>a-b);tol*=1.6}while(idx.length>maxN);
  return idx.map(i=>[+ll[i][0].toFixed(3),+ll[i][1].toFixed(3)])}
 function onLine(ll,p){const la0=ll[0][0],lo0=ll[0][1],q=proj(p,la0,lo0);let best=1e9,pos=0,cum=0;
  for(let i=1;i<ll.length;i++){const a=proj(ll[i-1],la0,lo0),b=proj(ll[i],la0,lo0),r=dSeg(q,a,b);if(r.d<best){best=r.d;pos=cum+r.t*r.L}cum+=r.L}return{d:best,pos,total:cum}}
 function sample(ll,stepKm){const la0=ll[0][0],lo0=ll[0][1],out=[ll[0]];let carry=0;
  for(let i=1;i<ll.length;i++){const a=proj(ll[i-1],la0,lo0),b=proj(ll[i],la0,lo0),L=Math.hypot(b[0]-a[0],b[1]-a[1]);let s=stepKm-carry;while(s<=L){const t=s/L;out.push([ll[i-1][0]+(ll[i][0]-ll[i-1][0])*t,ll[i-1][1]+(ll[i][1]-ll[i-1][1])*t]);s+=stepKm}carry=L-(s-stepKm)}return out}
 const hav=(a,b)=>{const r=Math.PI/180,x=Math.sin((b[0]-a[0])*r/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin((b[1]-a[1])*r/2)**2;return 12742*Math.asin(Math.sqrt(x))};
 const hill=p=>p[0]>6.6&&p[0]<7.4&&p[1]>80.45&&p[1]<81.1;
 const W={Culture:.7,Beach:1.5};
 /* scenery 1-5 from attractions near the road, hill-country share and number of busy towns */
 function scenic(ll,ctx){const A=ll[0],B=ll[ll.length-1];let w=0;(ctx.attr||[]).forEach(s=>{if(hav(A,[s.la,s.lo])>3&&hav(B,[s.la,s.lo])>3&&onLine(ll,[s.la,s.lo]).d<=3)w+=s.w});
  const sm=sample(ll,2),hf=sm.length?sm.filter(hill).length/sm.length:0;let tn=0;(ctx.towns||[]).forEach(t=>{if(hav(A,[t[1],t[2]])>6&&hav(B,[t[1],t[2]])>6&&onLine(ll,[t[1],t[2]]).d<=1.5)tn++});
  const raw=.55*Math.min(1,w/5)+.35*Math.min(1,hf/.6)+.10*(1-Math.min(1,tn/8));return{s:Math.max(1,Math.min(5,Math.round(1+4*raw))),hf:+hf.toFixed(2),n:Math.round(w)}}
 function viaTowns(ll,towns){const A=ll[0],B=ll[ll.length-1],c=[];towns.forEach(t=>{const p=[t[1],t[2]];if(hav(A,p)<12||hav(B,p)<12)return;const o=onLine(ll,p);if(o.d<=3)c.push({n:t[0],pos:o.pos})});c.sort((a,b)=>a.pos-b.pos);
  if(c.length<=3)return c.map(x=>x.n);return[0,Math.round((c.length-1)/2),c.length-1].map(i=>c[i].n)}
 /* turn one OSRM route into a small saved entry */
 function build(r,ctx){const ll=r.geometry.coordinates.map(c=>[c[1],c[0]]),pts=simplify(ll,24),km=Math.round(r.distance/1000),min=Math.round(r.duration/60),sc=scenic(pts,ctx),via=viaTowns(pts,ctx.towns||[]);
  const refs={};let ex=0,tot=0;((r.legs&&r.legs[0]&&r.legs[0].steps)||[]).forEach(s=>{tot+=s.distance;const ref=(s.ref||"").split(";")[0];if(ref)refs[ref]=(refs[ref]||0)+s.distance;if(/^E\d/.test(ref))ex+=s.distance});
  const ref=Object.keys(refs).filter(x=>/^[AE]\d/.test(x)).sort((a,b)=>refs[b]-refs[a])[0],expressway=tot&&ex/tot>.5;
  const sp=km/(Math.max(min,1)/60),mult=+Math.max(.5,Math.min(1.7,sp/45*(1-.25*sc.hf))).toFixed(2);
  return{n:(via.length?"Via "+via.join(", "):"Direct road")+(ref?" ("+ref+")":""),k:km,m:min,p:pts,s:sc.s,h:sc.hf,c:sc.n,x:expressway?1:0,u:mult}}
 const api={simplify,onLine,sample,scenic,viaTowns,build,hav};if(typeof module!=="undefined")module.exports=api;return api})();
