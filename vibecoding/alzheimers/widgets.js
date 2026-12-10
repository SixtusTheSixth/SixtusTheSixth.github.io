{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],ST=window.ALZ;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sig=x=>1/(1+Math.exp(-x)),roman=['0','I','II','III','IV','V','VI'];
function fig(id,draw){const s=$(id);if(!s)return()=>{};const f=()=>{const W=s.clientWidth,H=s.clientHeight;if(W>0&&H>0)draw(s,W,H)};new ResizeObserver(f).observe(s);return f}
const bind=(id,k,fmt,after)=>{const el=$(id),o=$(id+'o');el.addEventListener('input',()=>{ST[k]=+el.value;o.textContent=fmt(ST[k]);after&&after()});ST.onSync(()=>{el.value=ST[k];o.textContent=fmt(ST[k]);after&&after()})};

/* arc */
const curves=[{k:'Amyloid',c:'#ff5a5f',f:y=>sig((y+17)/3.2)},{k:'Tau',c:'#3fe0a8',f:y=>sig((y+3)/3)},{k:'Shrinkage',c:'#b9a8ff',f:y=>sig((y+.5)/3.4)},{k:'Memory loss',c:'#ffb23e',f:y=>sig((y-1.5)/3.2)}];
const drawArc=fig('#arcsvg',(s,W,H)=>{const m={l:8,r:W<420?8:78,t:10,b:24},w=W-m.l-m.r,h=H-m.t-m.b,X=y=>m.l+(y+25)/35*w,Y=v=>m.t+(1-v)*h;let g='';
  for(let y=-25;y<=10;y+=5){g+=`<line x1="${X(y)}" x2="${X(y)}" y1="${m.t}" y2="${m.t+h}" stroke="rgba(255,255,255,.08)"/>`;if(y%10===0||W>=420)g+=`<text x="${X(y)}" y="${H-6}" text-anchor="middle" fill="#aaa3bb">${y>0?'+'+y:y}</text>`}
  for(const c of curves){let d='';for(let y=-25;y<=10;y+=.5)d+=(d?'L':'M')+X(y).toFixed(1)+','+Y(c.f(y)).toFixed(1);g+=`<path d="${d}" fill="none" stroke="${c.c}" stroke-width="2.5"/>`;if(W>=420)g+=`<text x="${X(10)+6}" y="${Y(c.f(10))+4+({Tau:10,Shr:2,Mem:-9}[c.k.slice(0,3)]||0)}" fill="${c.c}">${c.k}</text>`}
  if(W<420)g+=curves.map((c,i)=>`<text x="${m.l+4}" y="${m.t+12+i*15}" fill="${c.c}">${c.k}</text>`).join('');
  g+=`<line x1="${X(ST.year)}" x2="${X(ST.year)}" y1="${m.t}" y2="${m.t+h}" stroke="#fff"/>`;for(const c of curves)g+=`<circle cx="${X(ST.year)}" cy="${Y(c.f(ST.year))}" r="4.5" fill="${c.c}"/>`;s.innerHTML=g});
function arcText(){const y=ST.year;let t;
  if(y<=-18)t='Amyloid is just beginning to build up. A tau scan would be negative, though a few tangles may already sit in the memory gateway. Nothing is noticeable.';
  else if(y<=-10)t='An amyloid scan is now clearly positive. Tau is still confined to the memory gateway and mostly too faint for a scan to see. Memory tests are normal. Researchers call this "preclinical" Alzheimer\'s: the disease is present, but no symptoms yet.';
  else if(y<=-3)t='Amyloid has nearly maxed out. Tau now shows up on scans in the temporal lobe and is spreading; the hippocampus starts to shrink. Careful testing may pick up subtle changes.';
  else if(y<=2)t='Tau reaches wider areas of cortex. Memory problems become measurable but daily life is still independent: mild cognitive impairment (MCI, explained in the next step).';
  else t='Tau covers most of the cortex, the brain has visibly shrunk, and the person needs help with daily life: dementia.';
  $('#arctext').textContent=t}
bind('#yr','year',y=>(y>0?'+':y<0?'−':'')+Math.abs(y),()=>{drawArc();arcText()});arcText();

bind('#braak','braak',v=>roman[Math.round(v)]);
bind('#amyF','amyF',v=>Math.round(v*100)+'%');
$$('[data-bv]').forEach(b=>b.addEventListener('click',()=>{ST.bview=b.dataset.bv}));
$('#sleep').addEventListener('click',e=>{ST.sleep=!ST.sleep;e.currentTarget.setAttribute('aria-pressed',ST.sleep)});
bind('#layers','layers',v=>v);
bind('#phos','phos',v=>v.toFixed(1));
bind('#ctr','ctr',v=>v);

/* APOE */
const apoe=[['ε2/ε3','0.6',.6,'#b9a8ff'],['ε3/ε3','1',1,'#aaa3bb'],['ε3/ε4','about 3',3,'#ff8a8d'],['ε4/ε4','8–12',10,'#ff5a5f']];
$('#apoe').innerHTML=apoe.map(a=>`<div style="display:grid;grid-template-columns:4.5em minmax(0,1fr) 5em;gap:10px;align-items:center;margin:5px 0"><span>${a[0]}</span><span style="height:12px;border-radius:6px;background:${a[3]};width:${a[2]*9}%"></span><span style="text-align:right;white-space:nowrap">${a[1]}</span></div>`).join('');

/* PET */
$('#fire1').addEventListener('click',()=>{ST.fire+=1});$('#fire100').addEventListener('click',()=>{ST.fire+=200});
const tg=(id,k)=>$(id).addEventListener('click',e=>{ST[k]=!ST[k];e.currentTarget.setAttribute('aria-pressed',ST[k])});tg('#auto','auto');tg('#tof','tof');tg('#errs','errs');tg('#ewin','ewin');
const N=96,img=new Float32Array(N*N),rc=$('#recon');let cnt={t:0,s:0,r:0,x:0};
$('#petreset').addEventListener('click',()=>{ST.petReset++;img.fill(0);cnt={t:0,s:0,r:0,x:0};drawRecon()});
const heat=v=>{v=Math.max(0,Math.min(1,v));return[Math.min(1,v*2.2)*255|0,Math.max(0,Math.min(1,v*2.2-.7))*255|0,Math.max(0,v*3-2)*255|0]};
function drawRecon(){const W=rc.clientWidth,H=rc.clientHeight;if(!W)return;if(rc.width!==W*2){rc.width=W*2;rc.height=H*2}const c=rc.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,rc.width,rc.height);
  const sz=Math.min(rc.width/2,rc.height)-12,id=c.createImageData(N,N);let mx=0;for(const v of img)mx=Math.max(mx,v);for(let i=0;i<N*N;i++)id.data.set([...heat(mx?img[i]/mx:0),255],i*4);
  const t=document.createElement('canvas');t.width=N;t.height=N;t.getContext('2d').putImageData(id,0,0);c.drawImage(t,rc.width/2+6,(rc.height-sz)/2,sz,sz);
  c.fillStyle='#aaa3bb';c.font='22px IBM Plex Sans, sans-serif';['Reconstruction →','',`True ${cnt.t}`,`Scattered ${cnt.s}`,`Random ${cnt.r}`,`Rejected ${cnt.x}`].forEach((l,i)=>c.fillText(l,12,34+i*30));
  const tot=cnt.t+cnt.s+cnt.r;$('#petstats').textContent=`${tot} lines recorded${tot?', '+Math.round(cnt.t/tot*100)+'% true':''}.${ST.tof?' Time-of-flight: each line deposits only near its timed point.':''}${ST.ewin?' Energy window rejects most scattered photons.':''}`}
new ResizeObserver(drawRecon).observe(rc);let dirty=false;
ST.onLOR=(p1,p2,type,tp)=>{if(type==='x'){cnt.x++;dirty=true;return}cnt[type]++;for(let i=0;i<=140;i++){const u=i/140,x=p1[0]+(p2[0]-p1[0])*u,y=p1[1]+(p2[1]-p1[1])*u;let w=1;if(tp){const d=Math.hypot(x-tp[0],y-tp[1]);w=Math.exp(-d*d/(2*.2))}const ix=Math.floor((x/4+.5)*N),iy=Math.floor((-y/4+.5)*N);if(ix>=0&&iy>=0&&ix<N&&iy<N)img[iy*N+ix]+=w}dirty=true};
setInterval(()=>{if(dirty){dirty=false;drawRecon()}},150);

fig('#cyc',(s,W,H)=>{const cx=Math.min(W*.28,H*.95),cy=H/2,R=Math.min(H*.4,W*.22);let d='',a=0,r=3;for(let i=0;i<500;i++){a+=.13;r+=R/500;d+=(d?'L':'M')+(cx+Math.cos(a)*r).toFixed(1)+','+(cy+Math.sin(a)*r).toFixed(1)}const tx=W-50;
  s.innerHTML=`<circle cx="${cx}" cy="${cy}" r="${R+6}" fill="#1c1830" stroke="#3c3656"/><path d="${d}" fill="none" stroke="#ffb23e" stroke-width="1.4"/><path d="M${cx+R},${cy}H${tx-26}" stroke="#ffb23e" stroke-width="3"/><rect x="${tx-26}" y="${cy-20}" width="52" height="40" rx="8" fill="#203a5a" stroke="#6aa8ff"/><text x="${tx}" y="${cy+36}" text-anchor="middle">¹⁸O water</text><text x="${(cx+R+tx)/2-10}" y="${cy-10}" text-anchor="middle" fill="#ffb23e">p⁺ ~16 MeV</text><text x="${tx}" y="${cy-28}" text-anchor="middle" fill="#ffb23e">¹⁸O(p,n)¹⁸F</text>`});
const drawHL=fig('#hlsvg',(s,W,H)=>{const T=+$('#iso').value,trip=+$('#trip').value,m={l:40,r:10,t:10,b:22},w=W-m.l-m.r,h=H-m.t-m.b,X=t=>m.l+t/240*w,Y=v=>m.t+(1-v)*h;let d='';for(let t=0;t<=240;t+=2)d+=(d?'L':'M')+X(t).toFixed(1)+','+Y(Math.pow(.5,t/T)).toFixed(1);const f=Math.pow(.5,trip/T);
  let g=`<path d="${d}" fill="none" stroke="#ffb23e" stroke-width="2.5"/>`;[0,.5,1].forEach(v=>g+=`<text x="${m.l-6}" y="${Y(v)+4}" text-anchor="end" fill="#aaa3bb">${v*100}%</text>`);[0,120,240].forEach(t=>g+=`<text x="${X(t)}" y="${H-5}" text-anchor="middle" fill="#aaa3bb">${t}${t===240?' min':''}</text>`);g+=`<circle cx="${X(trip)}" cy="${Y(f)}" r="5" fill="#fff"/>`;s.innerHTML=g;
  $('#hltext').textContent=`After ${trip} min, ${f<.001?'essentially none':(f*100).toFixed(f<.1?1:0)+'%'} is left. ${T<25?'Short-lived isotopes need a cyclotron in the same building.':'Long enough to drive doses to hospitals a couple of hours away.'}`});
$('#iso').addEventListener('change',drawHL);$('#trip').addEventListener('input',e=>{$('#tripo').textContent=e.target.value+' min';drawHL()});

/* CenTauR */
const TR={ftp:{n:'flortaucipir',a:.0135,b:1.06,max:2.6},mk:{n:'MK-6240',a:.034,b:.95,max:4.6},pi:{n:'PI-2620',a:.016,b:1,max:2.8},ro:{n:'RO948',a:.02,b:1.02,max:3.2}};
const drawCTR=fig('#ctrsvg',(s,W,H)=>{const k=$('#tracer').value,t=TR[k],v=+$('#suvr').value,ctr=(v-t.b)/t.a,X=c=>12+(Math.max(-10,Math.min(160,c))+10)/170*(W-24),y=H/2-6;
  s.innerHTML=`<rect x="12" y="${y-7}" width="${W-24}" height="14" rx="7" fill="#1c1830"/><rect x="${X(17.9)}" y="${y-7}" width="${W-12-X(17.9)}" height="14" rx="7" fill="#3fe0a8" opacity=".25"/>${[0,50,100,150].map(c=>`<text x="${X(c)}" y="${y+28}" text-anchor="middle" fill="#aaa3bb">${c}</text>`).join('')}<line x1="${X(17.9)}" x2="${X(17.9)}" y1="${y-13}" y2="${y+13}" stroke="#3fe0a8" stroke-width="2"/><circle cx="${X(ctr)}" cy="${y}" r="8" fill="#ffb23e" stroke="#0c0a16" stroke-width="3"/>`;
  $('#suvro').textContent=v.toFixed(2);$('#ctrtext').textContent=`${t.n} SUVR ${v.toFixed(2)} ≈ ${Math.round(ctr)} CTR, ${ctr>=17.9?'tau-positive':'below'} the 17.9 cut-point. Same brain on: ${Object.entries(TR).filter(([q])=>q!==k).map(([,o])=>o.n+' '+(o.a*ctr+o.b).toFixed(2)).join(', ')}.`});
$('#tracer').addEventListener('change',()=>{$('#suvr').max=TR[$('#tracer').value].max;drawCTR()});$('#suvr').addEventListener('input',drawCTR);

/* sim */
let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;const pts=[];for(let i=0;i<200;i++){const e4=rnd()<.35;pts.push({e4,a:Math.max(0,Math.min(120,(e4?20:0)+rnd()*100)),n:(rnd()+rnd()+rnd()-1.5)*9})}
const drawSim=fig('#simsvg',(s,W,H)=>{const k=+$('#eff').value,m={l:30,r:W<420?8:80,t:10,b:30},w=W-m.l-m.r,h=H-m.t-m.b,X=a=>m.l+a/120*w,Y=t=>m.t+(1-Math.max(0,Math.min(100,t))/100)*h,tau=p=>Math.max(0,(p.a-30)*(.45+(p.e4?k*.6:0)))+p.n+5;
  let g=[0,50,100].map(t=>`<text x="${m.l-5}" y="${Y(t)+4}" text-anchor="end" fill="#aaa3bb">${t}</text>`).join('')+`<text x="${m.l+w/2}" y="${H-6}" text-anchor="middle" fill="#aaa3bb">Amyloid (Centiloid) →</text><text x="${m.l+4}" y="${m.t+12}" fill="#aaa3bb">Tau (CTR)</text>`;
  for(const p of pts)g+=`<circle cx="${X(p.a).toFixed(1)}" cy="${Y(tau(p)).toFixed(1)}" r="3" fill="${p.e4?'#ff5a5f':'#b9a8ff'}" opacity=".8"/>`;
  for(const e of[0,1]){const sl=.45+(e?k*.6:0);g+=`<path d="M${X(0)},${Y(5)}L${X(30)},${Y(5)}L${X(120)},${Y(5+90*sl)}" fill="none" stroke="${e?'#ff5a5f':'#b9a8ff'}" stroke-width="2.5"/>`;g+=W>=420?`<text x="${X(120)+6}" y="${Y(5+90*sl)+4}" fill="${e?'#ff5a5f':'#b9a8ff'}">${e?'APOE4':'non-carriers'}</text>`:''}
  s.innerHTML=g;$('#effo').textContent=k.toFixed(2)});$('#eff').addEventListener('input',drawSim);

/* map */
const steps=[{id:'app',x:.14,y:.08,t:'APP processing',c:'#ff5a5f'},{id:'agg',x:.14,y:.3,t:'Aβ aggregation',c:'#ff5a5f'},{id:'plq',x:.14,y:.52,t:'Plaques + CAA',c:'#ff5a5f'},{id:'apoe',x:.5,y:.3,t:'APOE / HSPG',c:'#b9a8ff'},{id:'kin',x:.5,y:.52,t:'Tau phosphorylation',c:'#3fe0a8'},{id:'tau',x:.5,y:.74,t:'Tau production',c:'#3fe0a8'},{id:'seed',x:.86,y:.52,t:'Tau seeding',c:'#3fe0a8'},{id:'syn',x:.86,y:.74,t:'Synapse loss',c:'#ffb23e'},{id:'sym',x:.86,y:.94,t:'Symptoms',c:'#ffb23e'}];
const links=[['app','agg'],['agg','plq'],['agg','kin'],['apoe','agg'],['apoe','kin'],['kin','seed'],['tau','seed'],['plq','seed'],['seed','syn'],['syn','sym']];
const drugs=[{s:'app',t:'BACE / γ-secretase inhibitors',st:'failed',d:'Cut Aβ production but worsened cognition.'},{s:'agg',t:'Lecanemab',st:'approved',d:'Binds protofibrils. FDA 2023.'},{s:'plq',t:'Donanemab',st:'approved',d:'Binds plaque pyroglutamate Aβ. FDA 2024.'},{s:'agg',t:'Solanezumab',st:'failed',d:'Bound single Aβ molecules; no benefit.'},{s:'apoe',t:'7C11 / LX1001',st:'early',d:'Block APOE–HSPG (mice); APOE2 gene therapy (early trials).'},{s:'kin',t:'Lithium, tideglusib',st:'mixed',d:'GSK-3 inhibitors; tideglusib failed, lithium pilot inconclusive.'},{s:'tau',t:'BIIB080 antisense',st:'trial',d:'Lowers tau production; phase 2.'},{s:'seed',t:'Anti-tau antibodies',st:'mixed',d:'N-terminal failed; mid-domain in trials.'},{s:'syn',t:'Donepezil, memantine',st:'approved',d:'Symptomatic only.'}];
const stc={approved:'#3fe0a8',failed:'#ff5a5f',trial:'#ffb23e',early:'#b9a8ff',mixed:'#ffb23e'};
fig('#mapsvg',(s,W,H)=>{const P=id=>{const o=steps.find(x=>x.id===id);return[o.x*W,o.y*H*.92+10]},bw=Math.min(140,W*.29);
  let g='<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="#5a5370"/></marker></defs>';
  for(const[a,b]of links){const[x1,y1]=P(a),[x2,y2]=P(b),an=Math.atan2(y2-y1,x2-x1);g+=`<line x1="${x1+Math.cos(an)*16}" y1="${y1+Math.sin(an)*16}" x2="${x2-Math.cos(an)*22}" y2="${y2-Math.sin(an)*22}" stroke="#5a5370" stroke-width="2" marker-end="url(#ar)"/>`}
  for(const st of steps){const[x,y]=P(st.id);g+=`<rect x="${x-bw/2}" y="${y-14}" width="${bw}" height="28" rx="14" fill="#151227" stroke="${st.c}"/><text x="${x}" y="${y+5}" text-anchor="middle" style="font-size:${W<420?11:13}px">${st.t}</text>`}
  const by={};drugs.forEach((d,i)=>{by[d.s]=(by[d.s]||0)+1;const[x,y]=P(d.s),dx=(x>W*.7?-1:1)*(bw/2+12),dy=-20+by[d.s]*13;g+=`<g class="dr" data-i="${i}" tabindex="0" role="button" style="cursor:pointer"><circle cx="${x+dx}" cy="${y+dy}" r="8" fill="${stc[d.st]}" stroke="#0c0a16" stroke-width="2"/><circle cx="${x+dx}" cy="${y+dy}" r="20" fill="transparent"/></g>`});
  s.innerHTML=g;s.querySelectorAll('.dr').forEach(n=>{const f=()=>{const d=drugs[+n.dataset.i];$('#maptext').innerHTML=`<b>${esc(d.t)}</b> (${esc(d.st)}): ${esc(d.d)}`};n.addEventListener('click',f);n.addEventListener('keydown',e=>{if(e.key==='Enter')f()})})});
$('#maptext').innerHTML='Tap a dot. <span style="color:#3fe0a8">●</span> approved <span style="color:#ff5a5f">●</span> failed <span style="color:#ffb23e">●</span> trials/mixed <span style="color:#b9a8ff">●</span> early';
const tl=[[1906,'Alzheimer describes plaques and tangles'],[1963,'Tangles seen as paired helical filaments'],[1975,'Tau discovered'],[1984,'Aβ isolated (Glenner and Wong)'],[1986,'Tau shown to make up tangles'],[1991,'First APP mutation in familial AD'],[1992,'Amyloid cascade hypothesis'],[1993,'APOE4 risk found; tacrine approved'],[1995,'PSEN1 and PSEN2 found'],[1996,'Donepezil approved'],[2001,'Arctic mutation'],[2002,'First PiB amyloid PET'],[2004,'ADNI launches'],[2012,'Florbetapir approved'],[2017,'Cryo-EM tau structure'],[2019,'APOE3 Christchurch reported'],[2020,'Flortaucipir approved'],[2021,'Aducanumab (withdrawn 2024)'],[2023,'Lecanemab approved; COLBOS reported'],[2024,'Donanemab approved; criteria revised'],[2025,'First FDA-cleared blood test'],[2026,'Tauklarify approved; CenTauR equations']];
ST.fillNotes=box=>{const el=box.querySelector('#timeline');if(el)el.innerHTML=tl.map(([y,t])=>`<div style="display:grid;grid-template-columns:3.3em minmax(0,1fr);gap:10px;padding:4px 0;border-bottom:1px solid var(--line)"><b style="font-variant-numeric:tabular-nums;color:${y>=2020?'#3fe0a8':'#fff'}">${y}</b><span>${esc(t)}</span></div>`).join('');
}}
