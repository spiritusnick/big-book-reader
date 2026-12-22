{
const $=i=>document.getElementById(i),h=(t,p={},...k)=>{const e=document.createElement(t);for(const a in p){if(a=='on')for(const v in p.on)e.addEventListener(v,p.on[v]);else if(a in e&&a!='list')e[a]=p[a];else e.setAttribute(a,p[a])}e.append(...k.flat().filter(x=>x!=null));return e};
let BOOK,TR,GD,PAGES={},LEAF=[],pg=null,sec=0,trail=0,hop=0,step=1,tab='live',who='me',size=20;
/* ---------- saved things: newest write wins, on this device and in the private database ---------- */
const S=new Map();let col=null,synced=false;const busy={},again={};
const lsk='bigbook-v1';
const loadLocal=()=>{try{for(const [k,o] of JSON.parse(localStorage.getItem(lsk)||'[]'))S.set(k,o)}catch(e){}};
const saveLocal=()=>{try{localStorage.setItem(lsk,JSON.stringify([...S]))}catch(e){}};
const push=()=>{};
const put=(k,v)=>{S.set(k,{v,t:Date.now()});saveLocal();push(k)};
const del=k=>{S.set(k,{v:null,t:Date.now(),d:true});saveLocal();push(k)};
const get=(k,d)=>{const o=S.get(k);return o&&!o.d?o.v:d};
const all=pre=>[...S].filter(([k,o])=>k.startsWith(pre)&&!o.d).map(([k,o])=>({k,...o.v}));
const editing=()=>{const a=document.activeElement;return a&&/TEXTAREA|INPUT|SELECT/.test(a.tagName)};
const status=()=>{const e=$('sync');if(e)e.textContent='Your notes stay on this device. Nobody else can see them. Copy a backup from My notes now and then.'};
let tt;const toast=m=>{$('toast').textContent=m;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,3200)};
/* ---------- trails ---------- */
function hops(t){const o=[];t.stops.forEach((s,si)=>{const g=[];for(const x of s.x){const l=g[g.length-1],y=l&&l[l.length-1];if(l&&y[0]==x[0]&&x[1]-y[1]<=1&&x[1]>=y[1])l.push(x);else g.push([x])}
  g.forEach((x,i)=>o.push({s:s.s,l:s.l+(g.length>1?` (${i+1} of ${g.length})`:''),n:i==g.length-1?s.n:[],x,pg:pageAt(x[0]),si}))});return o}
function pageAt([s,p,a]){const b=BOOK[s];let r=null;for(let i=p;i>=0&&r==null;i--)for(const [o,n] of b.p[i].m)if(i<p||o<=a)r=n;return r==null?(b.pp||''):r}
const plab=p=>p===''?'':'p. '+p;
const slab=s=>typeof s=='number'?'Step '+s:s;
const T=()=>TR[trail];
/* ---------- drawing the page ---------- */
function draw(keep){
  const b=BOOK[sec],m=$('book'),y=m.scrollTop,H=T().hops,f=document.createDocumentFragment();
  if(pg==null||pg==b.p[0].m[0][1])f.append(h('p',{className:'kind'},b.kind+(b.pp?', pages '+b.pp:'')),h('h1',{},b.title));else f.append(h('p',{className:'kind run'},b.title));
  const byP={},lab={},aft={},rng=p=>{if(pg==null)return [0,p.t.length];let a=-1,z=p.t.length;for(let j=0;j<p.m.length;j++)if(p.m[j][1]==pg){a=p.m[j][0];z=j+1<p.m.length?p.m[j+1][0]:z}return a<0?null:[a,z]};
  H.forEach((o,i)=>{o.x.forEach((x,j)=>{if(x[0]==sec)(byP[x[1]]||=[]).push({a:x[2],b:x[3],h:i})});if(o.x[0][0]==sec)(lab[o.x[0][1]]||=[]).push(i);const z=o.x[o.x.length-1];if(z[0]==sec&&i==hop)aft[z[1]]=i});
  for(const n of all('n_'))if(n.s==b.id)n.x.forEach(x=>(byP[x[0]]||=[]).push({a:x[1],b:x[2],n}));
  let cont=false;
  b.p.forEach((p,i)=>{
    const R=rng(p);if(!R)return;const [lo,hi]=R;
    if(p.tb){f.append(h('table',{},p.tb.map((r,j)=>h('tr',{},r.map(c=>h(j?'td':'th',{},c))))));return}
    if(!p.t)return;
    (lab[i]||[]).filter(q=>H[q].x[0][2]>=lo&&H[q].x[0][2]<hi).forEach(q=>f.append(h('div',{className:'lab'+(q==hop?' on':''),on:{click:()=>go(q,1)}},H[q].l,h('span',{},slab(H[q].s)))));
    const e=h('p',{className:'t'+(p.v?' v':'')+(i==0&&lo==0&&/^[A-Z]/.test(p.t)?' drop':'')});e.dataset.i=i;e.dataset.lo=lo;e.dataset.hi=hi;
    const sp=byP[i]||[],cut=new Set([lo,hi]);sp.forEach(x=>[x.a,x.b].forEach(v=>{if(v>lo&&v<hi)cut.add(v)}));
    const c=[...cut].sort((a,b)=>a-b);
    for(let k=0;k<c.length-1;k++){
      const a=c[k],z=c[k+1];
      const on=sp.filter(x=>x.a<=a&&x.b>=z),tx=document.createTextNode(p.t.slice(a,z));if(on.some(x=>x.h==hop&&x.b>hi))cont=true;
      if(!on.length){e.append(tx);continue}
      const hs=on.filter(x=>x.h!=null),ns=on.filter(x=>x.n),mk=h('mark',{className:[hs.some(x=>x.h==hop)?'cur':'',ns.length?'me':'',ns.some(x=>x.n.note)?'note':''].join(' ').trim()},tx);
      if(hs.length)mk.dataset.h=hs.map(x=>x.h).join(' ');
      mk.addEventListener('click',()=>{if(String(getSelection()))return;if(ns.length)noteDlg(ns[ns.length-1].n);else go(hs.find(x=>x.h!=hop)?.h??hop,1)});e.append(mk)}
    f.append(e);
    if(aft[i]!=null&&H[hop].x[H[hop].x.length-1][3]<=hi&&H[hop].x[H[hop].x.length-1][3]>lo){cont=false;const o=H[hop],nx=H[hop+1],d=h('div',{className:'after'});
      if(o.n.length>1)d.append(h('ul',{},o.n.map(x=>h('li',{},x))));else if(o.n.length)d.append(h('p',{},o.n[0]));
      d.append(nx?h('button',{className:'go',on:{click:next}},`Next: ${plab(nx.pg)}, ${nx.l}`):h('p',{},'That is the end of this trail.'));f.append(d)}
  });
  if(pg!=null&&b.f[pg])f.append(h('p',{className:'fn'},'* '+b.f[pg]));
  const hx=H[hop].x,lz=hx[hx.length-1],more=pg!=null&&hx[0][0]==sec&&pageAt(hx[0])<=pg&&pageAt([lz[0],lz[1],lz[3]-1])>pg;
  if(more||cont)f.append(h('div',{className:'after'},h('button',{className:'go',on:{click:()=>turn(1)}},'This passage continues on p. '+(pg+1))));
  const L=leafAt(),P=LEAF[L-1],N=LEAF[L+1],nm=x=>x.pg==null?BOOK[x.sec].title:'Page '+x.pg;
  f.append(h('nav',{className:'turn','aria-label':'Turn the page'},P?h('button',{id:'pgPrev',on:{click:()=>turn(-1)}},nm(P)):h('span'),h('b',{},pg==null?'':String(pg)),N?h('button',{id:'pgNext',on:{click:()=>turn(1)}},nm(N)):h('span')));
  m.replaceChildren(f);if(keep)m.scrollTop=y;bar();where()
}
function bar(){const H=T().hops,o=H[hop],n=H[hop+1];$('tName').textContent=`${T().name}, ${hop+1} of ${H.length}`;$('tStop').textContent=`${slab(o.s)}: ${o.l}`;$('bPrev').disabled=hop==0;$('bNext').disabled=!n;$('bNext').textContent=n?(typeof n.pg=='number'?'Next, p. '+n.pg:'Next'):'Done'}
function where(){$('where').textContent=BOOK[sec].title;$('wherep').textContent=pg==null?(BOOK[sec].pp||''):'p. '+pg}
const leafAt=()=>LEAF.findIndex(x=>x.sec==sec&&x.pg===pg);
function turn(d){const x=LEAF[leafAt()+d];if(!x)return;sec=x.sec;pg=x.pg;draw();$('book').scrollTop=0;keepPlace()}
const keepPlace=()=>put('pos',{sec,pg});
const setLoc=(s,p,o)=>{sec=s;const v=pageAt([s,p,o]);pg=typeof v=='number'?v:null};
const top=(e,off=110)=>{if(e){const m=$('book');m.scrollTop+=e.getBoundingClientRect().top-m.getBoundingClientRect().top-off}};
function openSec(i){sec=i;pg=LEAF.find(x=>x.sec==i).pg;draw();$('book').scrollTop=0;keepPlace()}
function goPage(p){p=+p;if(!PAGES[p]&&PAGES[p]!==0){toast('Pages 1 to 164 are here.');return}sec=PAGES[p];pg=p;draw();$('book').scrollTop=0;closeSide();keepPlace()}
function go(i,stay){const H=T().hops;if(i<0||i>=H.length)return;hop=i;const o=H[i],was=sec+'/'+pg;setLoc(o.x[0][0],o.x[0][1],o.x[0][2]);draw(was==sec+'/'+pg);
  const m=$('book').querySelector('mark.cur');if(!stay)top(m,120);
  put('at_'+who+'_'+T().id,{hop});if(typeof o.s=='number')step=o.s;side();where()}
const next=()=>go(hop+1),prev=()=>go(hop-1);
/* ---------- side panel ---------- */
function linked(t){const o=[];let l=0;for(const m of t.matchAll(/\d+/g)){const n=+m[0];if(!/\(pp?\. [^)]*$|\bpp?\. (\d+[^.]{0,8})?$/.test(t.slice(0,m.index))||n<1||n>164)continue;o.push(t.slice(l,m.index),h('button',{className:'lnk',on:{click:()=>goPage(n)}},m[0]));l=m.index+m[0].length}o.push(t.slice(l));return o}
const people=()=>all('w_').sort((a,b)=>a.name.localeCompare(b.name));
function side(){const e=$('side'),y=e.scrollTop,g=GD.find(x=>x.s==step),f=document.createDocumentFragment();
  f.append(h('button',{className:'sideX',on:{click:closeSide}},'Close'),h('h2',{},tab=='notes'?'My notes':`Step ${step}: ${g.t}`));
  const st=h('div',{className:'steps'},GD.map(x=>h('button',{'aria-pressed':String(x.s==step),'aria-label':'Step '+x.s,on:{click:()=>{step=x.s;if(tab=='notes')tab='live';side()}}},String(x.s))));f.append(st);
  f.append(h('div',{className:'tabs',role:'tablist'},[['live','Live it'],['spon','With a sponsee'],['notes','My notes']].map(([k,n])=>h('button',{role:'tab','aria-selected':String(tab==k),on:{click:()=>{tab=k;side()}}},n))));
  if(tab=='notes')notesTab(f);else guideTab(f,g);
  e.replaceChildren(f);e.scrollTop=y;st.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'});status()}
function guideTab(f,g){
  const k=`g_${step}_${tab}`,li=get(k,null)?.t??g[tab];
  if(tab=='spon'){const ps=people(),s=h('select',{id:'whoSel','aria-label':'Working with',on:{change:ev=>setWho(ev.target.value)}},h('option',{value:'me'},'Just me'),ps.map(p=>h('option',{value:p.k},p.name)),h('option',{value:'+'},'Add someone…'));s.value=who;f.append(h('label',{className:'hint',htmlFor:'whoSel'},'Working with'),s);
    if(who!='me')f.append(h('p',{className:'hint'},'Each person keeps their own place on every trail.'))}
  const box=h('div'),show=()=>box.replaceChildren(h('ul',{className:'g'},li.map(x=>h('li',{},linked(x)))),h('div',{className:'row'},h('button',{className:'btn',on:{click:edit}},'Edit this list'),S.get(k)&&!S.get(k).d?h('button',{className:'btn',on:{click:()=>{del(k);side()}}},'Put back the original'):null));
  const edit=()=>{const a=h('textarea',{id:'gEdit',value:li.join('\n\n'),rows:12});box.replaceChildren(a,h('div',{className:'row'},h('button',{className:'btn',on:{click:side}},'Cancel'),h('button',{className:'go',on:{click:()=>{put(k,{t:a.value.split(/\n+/).map(x=>x.trim()).filter(Boolean)});side()}}},'Save')));a.focus()};
  show();f.append(box);
  const nk=`j_${tab=='spon'?who:'live'}_${step}`,nm=tab=='spon'?(who=='me'?'My notes on sponsoring this step':'Notes on '+(get(who,{}).name||'')+', Step '+step):'What this looks like in my life';
  const a=h('textarea',{id:'jot',value:get(nk,{}).t||'',placeholder:'Write here. It saves as you type.'});let z;const sv=()=>{clearTimeout(z);if((get(nk,{}).t||'')!=a.value)put(nk,{t:a.value})};a.addEventListener('input',()=>{clearTimeout(z);z=setTimeout(sv,700)});a.addEventListener('blur',sv);
  f.append(h('h3',{},h('label',{htmlFor:'jot'},nm)),a);
  if(tab=='spon'&&who!='me'){const dk=`d_${who}_${step}`,on=!!get(dk,null)?.y;f.append(h('div',{className:'row'},h('button',{className:on?'btn':'go',on:{click:()=>{on?del(dk):put(dk,{y:1});side()}}},on?'Finished. Mark as not finished':'Mark Step '+step+' finished'),h('button',{className:'btn',on:{click:()=>askDel()}},'Remove this person')));
    const dn=GD.filter(x=>get(`d_${who}_${x.s}`,null)).map(x=>x.s);f.append(h('p',{className:'hint'},dn.length?'Finished so far: Step '+dn.join(', '):'No steps marked finished yet.'))}
  const i=T().hops.findIndex(o=>o.s==step);if(i>=0)f.append(h('div',{className:'row'},h('button',{className:'go',on:{click:()=>{go(i);closeSide()}}},`Start Step ${step} on this trail`)));
  f.append(h('p',{className:'hint'},'These suggestions were written for this app. They are not from the book. Change them to match how you were taught.'),h('p',{className:'hint',id:'sync'}))}
function askDel(){dlg('Remove '+get(who,{}).name+'?',h('p',{},'This removes their place on each trail and your notes about them.'),h('div',{className:'row'},h('button',{className:'btn',on:{click:()=>$('dlg').close()}},'Keep'),h('button',{className:'go',on:{click:()=>{for(const [k,o] of [...S])if(!o.d&&(k==who||k.startsWith(`j_${who}_`)||k.startsWith(`d_${who}_`)||k.startsWith(`at_${who}_`)))del(k);$('dlg').close();setWho('me')}}},'Remove')))}
function setWho(v){if(v=='+'){const i=h('input',{id:'wName',maxLength:40,placeholder:'First name or initials'}),ok=()=>{const n=i.value.trim();if(!n)return;const k='w_'+Date.now().toString(36);put(k,{name:n});$('dlg').close();setWho(k)};i.addEventListener('keydown',e=>{if(e.key=='Enter')ok()});dlg('Add someone',h('label',{htmlFor:'wName'},'First name or initials is enough.'),i,h('div',{className:'row'},h('button',{className:'go',on:{click:ok}},'Add')));$('dlg').addEventListener('close',()=>side(),{once:true});i.focus();return}
  who=v;put('who',{who});hop=Math.min(get('at_'+who+'_'+T().id,{hop:0}).hop,T().hops.length-1);const nw=!get('at_'+who+'_'+T().id,null);setLoc(...T().hops[hop].x[0]);if(typeof T().hops[hop].s=='number')step=T().hops[hop].s;else if(nw)step=1;draw();top($('book').querySelector('mark.cur'),120);side();toast(v=='me'?'Back to your own place.':nw?'Starting '+get(v).name+' at the beginning.':'Picked up where you and '+get(v).name+' left off.')}
function notesTab(f){const L=all('n_').sort((a,b)=>BOOK.findIndex(z=>z.id==a.s)-BOOK.findIndex(z=>z.id==b.s)||a.x[0][0]-b.x[0][0]||a.x[0][1]-b.x[0][1]);
  if(!L.length)f.append(h('p',{},'Select any words in the book to highlight them or add a note. They collect here in page order.'));
  L.forEach(n=>f.append(h('div',{className:'item'},h('button',{className:'lnk',on:{click:()=>jump(n)}},BOOK.find(z=>z.id==n.s).title+(n.pg?', p. '+n.pg:'')),h('q',{},n.q.length>160?n.q.slice(0,160)+'…':n.q),n.note?h('p',{},n.note):null,h('button',{className:'lnk',on:{click:()=>noteDlg(n)}},n.note?'Edit':'Add a note'))));
  f.append(h('h3',{},'Backup'),h('div',{className:'row'},h('button',{className:'btn',on:{click:async()=>{try{await navigator.clipboard.writeText(JSON.stringify([...S]));toast('Backup copied. Paste it somewhere safe.')}catch(e){toast("Copying was blocked here.")}}}},'Copy a backup'),h('button',{className:'btn',on:{click:restore}},'Restore a backup')),h('p',{className:'hint',id:'sync'}))}
function restore(){const a=h('textarea',{id:'rst',rows:8});dlg('Restore a backup',h('p',{},'Paste a backup. Newer notes you already have are kept.'),a,h('div',{className:'row'},h('button',{className:'go',on:{click:()=>{try{let c=0;for(const [k,o] of JSON.parse(a.value))if(/^[\w]+$/.test(k)&&(!S.get(k)||o.t>S.get(k).t)){S.set(k,o);push(k);c++}saveLocal();$('dlg').close();draw(true);side();toast(c+' items restored.')}catch(e){toast("That doesn't look like a backup.")}}}},'Restore')))}
function jump(n){setLoc(BOOK.findIndex(z=>z.id==n.s),n.x[0][0],n.x[0][1]);draw();top($('book').querySelector(`p[data-i="${n.x[0][0]}"]`),60);closeSide()}
const closeSide=()=>$('side').classList.remove('open');
/* ---------- dialogs ---------- */
function dlg(t,...k){$('dT').textContent=t;$('dB').replaceChildren(...k.filter(Boolean));if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0}
function noteDlg(n){const a=h('textarea',{id:'nT',value:n.note||'',placeholder:'Your note'});dlg('Your note',h('q',{},n.q.slice(0,300)),h('div',{className:'row'}),a,h('div',{className:'row'},h('button',{className:'btn',on:{click:()=>{del(n.k);$('dlg').close();draw(true);side();toast('Removed.')}}},'Remove highlight'),h('button',{className:'go',on:{click:()=>{const {k,...v}=n;put(k,{...v,note:a.value.trim()});$('dlg').close();draw(true);side()}}},'Save')));a.focus()}
function toc(){dlg('Contents',h('div',{className:'list'},BOOK.map((b,i)=>h('button',{'aria-current':String(i==sec),on:{click:()=>{$('dlg').close();openSec(i)}}},h('span',{},b.title),h('span',{},b.pp||String(b.p[0].m[0][1]))))))}
function trailDlg(){const H=T().hops,box=h('div',{className:'list'});let g=null;H.forEach((o,i)=>{if(o.s!==g){g=o.s;box.append(h('h3',{},slab(g)+(typeof g=='number'?': '+GD[g-1].t:'')))}box.append(h('button',{'aria-current':String(i==hop),on:{click:()=>{$('dlg').close();go(i)}}},h('span',{},o.l),h('span',{},plab(o.pg))))});
  dlg('Choose a trail',h('div',{className:'pick'},TR.map((t,i)=>h('button',{'aria-pressed':String(i==trail),on:{click:()=>{setTrail(i);trailDlg()}}},t.name,h('small',{},t.by)))),box)}
function setTrail(i,quiet){trail=i;hop=Math.min(get('at_'+who+'_'+T().id,{hop:0}).hop,T().hops.length-1);if(!quiet){put('trail',{id:T().id});go(hop)}}
function findDlg(){const i=h('input',{id:'q',type:'search',placeholder:'Words, or a page number',autocomplete:'off'}),r=h('div',{className:'list'});
  const N=s=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/[“”]/g,'"');
  const run=()=>{const q=N(i.value.trim());r.replaceChildren();if(/^\d+$/.test(q)){if(PAGES[q]!=null)r.append(h('button',{on:{click:()=>{$('dlg').close();goPage(q)}}},'Go to page '+q));return}if(q.length<3)return;let c=0;
    BOOK.forEach((b,s)=>b.p.forEach((p,k)=>{const t=N(p.t);let a=t.indexOf(q);while(a>=0){c++;if(c<=60){const at=a;r.append(h('button',{className:'res',on:{click:()=>{$('dlg').close();setLoc(s,k,at);draw();const e=$('book').querySelector(`p[data-i="${k}"]`);flash(e,at-(e?+e.dataset.lo:0),q.length);top($('book').querySelector('.flash')||e,140)}}},h('small',{},b.title+(b.pp?'':', p. '+pageAt([s,k,at]))),h('div',{},(at>50?'…':'')+p.t.slice(Math.max(0,at-50),at),h('b',{},p.t.slice(at,at+q.length)),p.t.slice(at+q.length,at+q.length+80)+'…')))}a=t.indexOf(q,a+q.length)}}));
    r.prepend(h('p',{className:'hint'},c?(c==1?'1 place':c+' places')+(c>60?', showing the first 60':''):'Nothing found. Try fewer words.'))};
  i.addEventListener('input',run);i.addEventListener('keydown',e=>{if(e.key=='Enter'&&r.querySelector('button'))r.querySelector('button').click()});dlg('Search the book',i,r);i.focus()}
function flash(e,a,n){if(!e)return;const w=document.createTreeWalker(e,4,{acceptNode:x=>x.parentNode.className=='pg'?2:1});let o=0,x;const R=[];while(x=w.nextNode()){const l=x.data.length,s=Math.max(a-o,0),z=Math.min(a+n-o,l);if(s<z&&z>0&&s<l)R.push([x,s,z]);o+=l}for(const [x,s,z] of R){const g=document.createRange();g.setStart(x,s);g.setEnd(x,z);g.surroundContents(h('mark',{className:'flash'}))}}
function aa(){const f=[16,18,20,22,25,29];dlg('Text size',h('div',{className:'row'},f.map(n=>h('button',{className:n==size?'go':'btn',style:`font-size:${n}px`,on:{click:()=>{size=n;fs();put('size',{size});aa()}}},'Aa'))),h('p',{className:'hint'},'Light or dark follows your device.'))}
const fs=()=>document.documentElement.style.setProperty('--fs',size+'px');
/* ---------- selecting words ---------- */
let pick=null;
function sel(){const s=getSelection();pick=null;if(!s.rangeCount||s.isCollapsed||!$('book').contains(s.anchorNode)){$('sel').hidden=true;return}
  const r=s.getRangeAt(0),x=[];let q=[];
  for(const e of $('book').querySelectorAll('p.t')){if(!r.intersectsNode(e))continue;const off=(n,o)=>{const g=document.createRange();g.setStart(e,0);g.setEnd(n,o);const d=g.cloneContents();d.querySelectorAll('.pg').forEach(z=>z.remove());return d.textContent.length};
    const i=+e.dataset.i,t=BOOK[sec].p[i].t,lo=+e.dataset.lo,hi=+e.dataset.hi;let a=e.contains(r.startContainer)?lo+off(r.startContainer,r.startOffset):lo,b=e.contains(r.endContainer)?lo+off(r.endContainer,r.endOffset):hi;while(a<b&&/\s/.test(t[a]))a++;while(b>a&&/\s/.test(t[b-1]))b--;if(b>a){x.push([i,a,b]);q.push(t.slice(a,b))}}
  if(x.length){pick={s:BOOK[sec].id,x,q:q.join(' '),pg:(p=>typeof p=='number'?p:'')(pageAt([sec,x[0][0],x[0][1]]))};$('sel').hidden=false}else $('sel').hidden=true}
function keepPick(note){if(!pick)return;const k='n_'+Date.now().toString(36);put(k,{...pick,note:''});const n={k,...get(k)};getSelection().removeAllRanges();$('sel').hidden=true;draw(true);side();if(note)noteDlg(n)}
document.addEventListener('selectionchange',()=>{clearTimeout(sel.t);sel.t=setTimeout(sel,120)});
for(const b of ['sHi','sNote','sCopy'])$(b).addEventListener('pointerdown',e=>e.preventDefault());
$('sHi').onclick=()=>keepPick();$('sNote').onclick=()=>keepPick(1);$('sCopy').onclick=async()=>{if(!pick)return;try{await navigator.clipboard.writeText(`“${pick.q}”${pick.pg?' (Big Book, p. '+pick.pg+')':''}`);toast('Copied.')}catch(e){toast('Copying was blocked here.')}};
/* ---------- controls ---------- */
$('bToc').onclick=toc;$('bFind').onclick=findDlg;$('bAa').onclick=aa;$('bTrail').onclick=trailDlg;$('bNext').onclick=next;$('bPrev').onclick=prev;$('bGuide').onclick=()=>$('side').classList.toggle('open');$('dX').onclick=()=>$('dlg').close();
$('dlg').addEventListener('click',e=>{if(e.target==$('dlg'))$('dlg').close()});
$('fPage').addEventListener('submit',e=>{e.preventDefault();const v=$('iPage').value.trim();$('iPage').blur();$('iPage').value='';if(/^\d+$/.test(v))goPage(v);else if(/^x/i.test(v))openSec(1);else toast('Type a page number, 1 to 164.')});
let tx0=null;$('book').addEventListener('touchstart',e=>{tx0=e.touches.length==1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});$('book').addEventListener('touchend',e=>{if(!tx0||!getSelection().isCollapsed)return;const dx=e.changedTouches[0].clientX-tx0[0],dy=e.changedTouches[0].clientY-tx0[1];tx0=null;if(Math.abs(dx)>70&&Math.abs(dx)>2.5*Math.abs(dy))turn(dx<0?1:-1)},{passive:true});
document.addEventListener('keydown',e=>{if(editing()||$('dlg').open||e.metaKey||e.ctrlKey||e.altKey)return;if(e.key=='ArrowRight')turn(1);else if(e.key=='ArrowLeft')turn(-1);else if(e.key=='n')next();else if(e.key=='b')prev();else if(e.key=='/'){e.preventDefault();findDlg()}else if(e.key=='Escape')closeSide()});
addEventListener('hashchange',()=>{const m=/^#p-(\d+)$/.exec(location.hash);if(m)goPage(m[1])});
if('serviceWorker' in navigator)navigator.serviceWorker.register('/bigbook/sw.js',{scope:'/bigbook'}).catch(()=>{});
/* ---------- open ---------- */
Promise.all(['book.json','trails.json','guides.json'].map(u=>fetch('/bigbook/'+u).then(r=>{if(!r.ok)throw u;return r.json()}))).then(([b,t,g])=>{
  BOOK=b;TR=t;GD=g;b.forEach((s,i)=>s.p.forEach(p=>p.m.forEach(([o,n])=>{PAGES[n]??=i})));b.forEach((s,i)=>{s.p.forEach(p=>p.m.forEach(x=>{while(x[0]>0&&/[A-Za-z’]/.test(p.t[x[0]-1]||'')&&/[A-Za-z’]/.test(p.t[x[0]]||''))x[0]--}));const q=[...new Set(s.p.flatMap(p=>p.m.map(x=>x[1])))].sort((a,b)=>a-b);if(q.length)q.forEach(n=>LEAF.push({sec:i,pg:n}));else LEAF.push({sec:i,pg:null})});TR.forEach(t=>t.hops=hops(t));
  loadLocal();size=get('size',{size:20}).size;fs();who=get('who',{who:'me'}).who;if(who!='me'&&!get(who))who='me';
  setTrail(Math.max(0,TR.findIndex(t=>t.id==get('trail',{}).id)),1);
  go(hop);const m=/^#p-(\d+)$/.exec(location.hash);if(m)goPage(m[1]);
  $('book').focus({preventScroll:true})
}).catch(e=>{console.error(e);$('book').textContent='The book could not load. Check your connection and reload the page.'});
}
