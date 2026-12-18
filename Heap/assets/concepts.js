/* Concept visualizers: heapify, build, check, ops, shape, explore. One file shared by all concept pages. */

const MIN=(x,y)=>x<y,MAX=(x,y)=>x>y;
const sw=(a,i,j)=>{[a[i],a[j]]=[a[j],a[i]]};
const S=(a,n,hl,s,m,k)=>({a:a.slice(0,n),hl:hl||[],s:s||[],k:k||[],m});
function down(a,i,n,lt,st){for(;;){const l=2*i+1,r=l+1;let b=i;
 st.push(S(a,n,[i,l<n?l:i,r<n?r:i],[],`Compare ${a[i]} with its children`+(l<n?` (${a[l]}${r<n?', '+a[r]:''})`:' (none: it is a leaf)')));
 if(l<n&&lt(a[l],a[b]))b=l;if(r<n&&lt(a[r],a[b]))b=r;
 if(b==i){st.push(S(a,n,[],[],`${a[i]} already fits here → stop`,[i]));return}
 sw(a,i,b);st.push(S(a,n,[],[i,b],`Swap: ${a[i]} moves up, ${a[b]} sinks down`));i=b}}
function up(a,i,lt,st){const n=a.length;while(i>0){const p=(i-1)>>1;
 st.push(S(a,n,[i,p],[],`Compare ${a[i]} with parent ${a[p]}`));
 if(lt(a[i],a[p])){sw(a,i,p);st.push(S(a,n,[],[i,p],`${a[p]} is better than its parent → swap up`));i=p}
 else{st.push(S(a,n,[],[],`Parent is fine → stop`,[i]));return}}
 st.push(S(a,n,[],[],`Reached the root → stop`,[0]))}
const GEN={
 heapify(a,lt){const st=[S(a,a.length,[0],[],`Start: only the root may be wrong. Sift it down.`)];down(a,0,a.length,lt,st);return st},
 build(a,lt){const n=a.length,st=[S(a,n,[],[],`Start at last parent, index ${(n>>1)-1}, go back to 0`)];
  for(let i=(n>>1)-1;i>=0;i--){st.push(S(a,n,[i],[],`Heapify index ${i} (value ${a[i]})`));down(a,i,n,lt,st)}
  st.push(S(a,n,[],[],`Done. Heap built in place.`,a.map((_,i)=>i)));return st},
 check(a,lt){const n=a.length,st=[S(a,n,[],[],`Check each parent against its children`)];
  for(let i=0;i<n>>1;i++)for(const c of[2*i+1,2*i+2]){if(c>=n)continue;
   st.push(S(a,n,[i,c],[],`Parent ${a[i]} vs child ${a[c]}`));
   if(lt(a[c],a[i])){st.push(S(a,n,[],[i,c],`${a[c]} is ${lt===MAX?'bigger':'smaller'} than parent ${a[i]} → NOT a ${lt===MAX?'max':'min'} heap (False)`));return st}}
  st.push(S(a,n,[],[],`No violation → valid heap (True)`,a.map((_,i)=>i)));return st},
 shape(a){const st=[S(a,a.length,[],[],`Read the tree level by level, left to right → that is the array.`)];
  const f=a.indexOf(null);
  if(f>=0){const j=a.findIndex((v,i)=>i>f&&v!==null);
   if(j>=0){st.push(S(a,a.length,[f],[j],`Gap at index ${f} but index ${j} has a node → NOT almost complete. A heap array cannot have holes.`));return st}
   a=a.slice(0,f)}
  const n=a.length,h=Math.floor(Math.log2(n)),all=a.map((_,i)=>i),fl=n>>1,path=[];
  for(let i=0;i<n;i=2*i+1)path.push(i);
  st.push(S(a,n,all.slice(0,fl),[],fl?`Internal nodes (have at least one child): indices 0 … ${fl-1}, that is 0 … n//2 − 1`:`Only one node: no internal nodes`));
  st.push(S(a,n,[],[],`Leaf nodes (no children): indices ${fl} … ${n-1}, that is n//2 … n−1. Count = ${n-fl}`,all.slice(fl)));
  st.push(S(a,n,[],path,`Height = edges from root to the deepest leaf = ${h} (orange path). floor(log2 ${n}) = ${h}. Levels = ${h+1}`));
  st.push(S(a,n,[],[],((n+1)&n)==0?`All ${h+1} levels are full → "complete" in the textbook sense (perfect). Nodes = 2^${h+1} − 1 = ${n}`:`Last level is partly filled, left to right → almost complete. A valid heap shape.`,all));
  return st}};
function viz(el){
 const mode=el.dataset.m,lt=mode=='max'?MAX:MIN,kind=el.dataset.k,ops=kind=='ops';
 let base=el.dataset.a.split(',').map(Number),st=[S(base,base.length,[],[],ops?'Pick a value and press Push or Pop.':'Press Run, then ▶.')],k=0,tm=null;
 el.innerHTML=`<div class=ctl>${ops?'<input class=v placeholder=value><button class=push>Push</button><button class=pop>Pop</button>':`<input class=arr value="${base}"><button class=run>Run</button>`}<button class="g pv">◀</button><button class="g nx">▶</button><button class="g au">Auto</button></div><svg viewBox="0 0 560 250"></svg><div class=cells></div><div class=msg></div>`;
 const $=q=>el.querySelector(q);
 function draw(){const s=st[k],n=s.a.length,cls=i=>s.s.includes(i)?'s':s.k.includes(i)?'k':s.hl.includes(i)?'h':'';let g='';
  const P=i=>{const L=Math.floor(Math.log2(i+1)),x=(i-(2**L-1)+.5)/2**L*560;return[x,28+L*58]};
  for(let i=1;i<n;i++){if(s.a[i]===null||s.a[(i-1)>>1]===null)continue;const[a,b]=P(i),[c,d]=P((i-1)>>1);g+=`<line class=e x1=${c} y1=${d} x2=${a} y2=${b}></line>`}
  for(let i=0;i<n;i++){const[x,y]=P(i);if(s.a[i]===null){g+=`<circle class="n z" cx=${x} cy=${y} r=20></circle><text class=ix x=${x} y=${y+4}>empty ${i}</text>`;continue}g+=`<circle class="n ${cls(i)}" cx=${x} cy=${y} r=20></circle><text class=t x=${x} y=${y+5}>${s.a[i]}</text><text class=ix x=${x+26} y=${y-14}>${i}</text>`}
  $('svg').innerHTML=g;
  $('.cells').innerHTML=s.a.map((v,i)=>`<div class="cell ${cls(i)}"><small>${i}</small>${v===null?'–':v}</div>`).join('')||'<i>empty</i>';
  $('.msg').textContent=`Step ${k+1}/${st.length}: ${s.m}`}
 function go(list){clearInterval(tm);st=list;k=0;draw()}
 function auto(){clearInterval(tm);tm=setInterval(()=>{if(k<st.length-1){k++;draw()}else clearInterval(tm)},850)}
 $('.nx').onclick=()=>{if(k<st.length-1){k++;draw()}};$('.pv').onclick=()=>{if(k>0){k--;draw()}};$('.au').onclick=()=>{k=0;draw();auto()};
 if(ops){
  $('.push').onclick=()=>{const v=parseInt($('.v').value);if(isNaN(v)||base.length>=15)return;const a=base.slice();a.push(v);
   const l=[S(a,a.length,[a.length-1],[],`Add ${v} at the end (next free spot)`)];up(a,a.length-1,lt,l);base=a.slice();go(l);$('.v').value='';auto()};
  $('.pop').onclick=()=>{if(!base.length)return;const a=base.slice(),n=a.length,top=a[0];
   const l=[S(a,n,[0,n-1],[],`Answer is the root: ${top}. Swap root with last item`)];sw(a,0,n-1);
   l.push(S(a,n-1,[0],[],`Remove ${top} from the end (popped!). Now sift the new root down`));down(a,0,n-1,lt,l);base=a.slice(0,n-1);go(l);auto()};
 }else{
  const run=()=>{const a=$('.arr').value.split(',').map(s=>(kind=='shape'&&s.trim().toLowerCase()=='x')?null:parseInt(s)).filter(x=>x===null||!isNaN(x)).slice(0,15);if(a.length)go(GEN[kind](a,lt))};
  $('.run').onclick=run;run()}
 draw()}
function explore(el){
 let a=el.dataset.a.split(',').map(Number),sel=0;
 el.innerHTML=`<div class=ctl><input class=arr value="${a}"><button class=run>Run</button></div><svg viewBox="0 0 560 250"></svg><div class=msg></div>`;
 const $=q=>el.querySelector(q);
 const P=i=>{const L=Math.floor(Math.log2(i+1));return[(i-(2**L-1)+.5)/2**L*560,28+L*58]};
 function draw(){const n=a.length,p=sel?(sel-1)>>1:-1,l=2*sel+1,r=l+1;let g='';
  for(let i=1;i<n;i++){const[x,y]=P(i),[c,d]=P((i-1)>>1);g+=`<line class=e x1=${c} y1=${d} x2=${x} y2=${y}></line>`}
  for(let i=0;i<n;i++){const[x,y]=P(i),c=i==sel?'h':i==p?'s':(i==l||i==r)?'k':'';
   g+=`<g data-i=${i}><circle class="n ${c}" cx=${x} cy=${y} r=20></circle><text class=t x=${x} y=${y+5}>${a[i]}</text><text class=ix x=${x+26} y=${y-14}>${i}</text></g>`}
  $('svg').innerHTML=g;
  const dep=Math.floor(Math.log2(sel+1)),H=Math.floor(Math.log2(n));let hh=0;for(let c=l;c<n;c=2*c+1)hh++;
  const kids=[l,r].filter(c=>c<n),sib=sel?(sel%2?sel+1:sel-1):-1,
   type=n==1?'root and leaf':sel==0?'root (internal)':kids.length?'internal':'leaf';
  $('.msg').innerHTML=`Node <b>${a[sel]}</b> (index ${sel}) is <b>${type}</b>.<br>Parent: ${sel?a[p]+' (index '+p+')':'none'} · Children: ${kids.length?kids.map(c=>a[c]).join(', '):'none'} · Sibling: ${sib>=0&&sib<n?a[sib]:'none'}<br>Depth = <b>${dep}</b> (edges down from root) · Height of this node = <b>${hh}</b> (edges down to deepest leaf)<br>Whole tree: n = ${n}, edges = ${n-1}, height = ${H}, levels = ${H+1}, internal = ${n>>1}, leaves = ${n-(n>>1)}`}
 $('svg').onclick=e=>{const g=e.target.closest('[data-i]');if(g){sel=+g.dataset.i;draw()}};
 $('.run').onclick=()=>{const b=$('.arr').value.split(',').map(s=>parseInt(s)).filter(x=>!isNaN(x)).slice(0,15);if(b.length){a=b;sel=0;draw()}};
 draw()}
document.querySelectorAll('.viz').forEach(el=>el.dataset.k=='explore'?explore(el):viz(el));
