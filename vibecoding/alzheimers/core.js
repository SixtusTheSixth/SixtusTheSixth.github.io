{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ST=window.ALZ={scene:'brain',mode:'intro',ch:0,bview:'lateral',year:-12,braak:3,amyF:.45,cut:'reset',cutT:0,agg:0,layers:30,phos:2,seed:0,lk:'kinase',tx:'lec',sleep:false,dock:0,offt:0,ctr:30,fire:0,auto:false,tof:false,errs:true,ewin:false,petReset:0,explore:false,sync:[],beatT:0};
ST.onSync=f=>ST.sync.push(f);

/* ---------- beats ---------- */
const beats=$$('main > section.ttl, main > .beat');
const chapters=$$('main > section.ttl');
let cur=null;
function chOf(el){let c=0;chapters.forEach((s,i)=>{if(s.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING||s===el)c=i});return c}
beats.forEach(b=>{b._ch=chOf(b)});
function activate(b){
  if(b===cur)return;cur=b;
  ST.scene=b.dataset.scene||ST.scene;ST.mode=b.dataset.mode||ST.mode;
  if(b.dataset.set){try{const o=JSON.parse(b.dataset.set);for(const k in o){if(k==='cut'){ST.cut=o[k];ST.cutT=performance.now()}else if(k==='dock'){ST.dock=o[k]?performance.now():0}else ST[k]=o[k]}}catch(e){}}
  ST.beatT=performance.now();
  if(ST.ch!==b._ch){ST.ch=b._ch;window.AU&&AU.chord(ST.ch)}
  const c=chapters[b._ch];$('#now').textContent=c?c.dataset.ch:'';
  $$('#mlist a').forEach((a,i)=>a.toggleAttribute('aria-current',i===b._ch));
  ST.sync.forEach(f=>{try{f()}catch(e){}});
  if(c&&c.id)try{history.replaceState(null,'','#'+c.id)}catch(e){}
}
function pick(){
  const line=innerHeight*(innerWidth>=900?.55:.7);let best=beats[0];
  for(const b of beats){const r=b.getBoundingClientRect();if(r.top<line)best=b}
  activate(best);
  const h=document.documentElement;$('#prog').style.width=(h.scrollTop/(h.scrollHeight-innerHeight)*100)+'%';
}
let tk=false;addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(()=>{tk=false;pick()})}},{passive:true});
addEventListener('resize',pick);
ST.start=()=>{const h=location.hash.slice(1);const t=h&&document.getElementById(h);if(t)t.scrollIntoView();pick()};
pick();

/* ---------- menu, explore ---------- */
$('#mlist').innerHTML=chapters.map((s,i)=>`<li><a href="#${s.id}"><small>${i===0?'Start':i===chapters.length-1?'End':'Chapter '+i}</small>${s.dataset.ch}</a></li>`).join('');
const menu=$('#menu'),mb=$('#mbtn'),notes=$('#notes'),nbox=$('#nbox');
const closeMenu=()=>{menu.classList.remove('on');mb.setAttribute('aria-expanded','false')};
mb.addEventListener('click',()=>{const on=!menu.classList.contains('on');menu.classList.toggle('on',on);mb.setAttribute('aria-expanded',on);if(on)$('#mx').focus()});
$('#mx').addEventListener('click',closeMenu);
menu.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
let lastBtn=null;
const closeNotes=()=>{notes.classList.remove('on');document.body.style.overflow='';hideTip();if(lastBtn)lastBtn.focus()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-notes]');if(!b)return;const t=document.getElementById(b.dataset.notes);if(!t)return;lastBtn=b;nbox.innerHTML='';nbox.appendChild(t.content.cloneNode(true));notes.classList.add('on');notes.scrollTop=0;document.body.style.overflow='hidden';ST.fillNotes&&ST.fillNotes(nbox);ST.glossaryInit(nbox);$('#nx').focus()});
$('#nx').addEventListener('click',closeNotes);
notes.addEventListener('click',e=>{if(e.target===notes)closeNotes()});
addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();if(notes.classList.contains('on'))closeNotes();if(ST.explore)$('#exp').click()}});
/* glossary */
const GL={protein:['Protein','A molecule made of a chain of amino acids (building blocks) that folds into a precise shape to do a job: building structures, carrying signals, speeding up chemical reactions.'],
enzyme:['Enzyme','A protein that carries out a chemical job, such as cutting another protein or adding a chemical tag. Names often end in "-ase".'],
entorhinal:['Entorhinal cortex','A patch of cortex on the inner underside of the temporal lobe. It relays information into the hippocampus, and is where tau tangles usually appear first.'],
dmn:['Default mode network','A set of highly connected brain hubs (including the precuneus, posterior cingulate and medial frontal cortex) that are most active when the mind wanders or recalls memories. Amyloid plaques gather here first.'],
trem2:['TREM2','A sensor protein on the surface of microglia. It helps them detect fatty debris and plaques and switch into a protective, plaque-wrapping mode. Rare variants that weaken it raise Alzheimer\'s risk two- to threefold.'],
apoe:['APOE (apolipoprotein E)','A protein that carries fats and cholesterol between brain cells, made mainly by astrocytes. Its ε4 version is the strongest genetic risk factor for common, late-onset Alzheimer\'s.'],
caa:['Cerebral amyloid angiopathy (CAA)','Amyloid beta deposited in the walls of brain blood vessels. Common in Alzheimer\'s; it makes vessels fragile and is why anti-amyloid drugs can cause ARIA.'],
lrp1:['LRP1','A receptor protein on cell surfaces that grabs certain molecules and pulls them in or across barriers. It helps move amyloid beta out of the brain and helps neurons take up tau seeds.'],
ltp:['Long-term potentiation (LTP)','The strengthening of a synapse each time it is used together with its partner. It\'s the cell-level process thought to underlie learning and memory.'],
antibody:['Antibody','A Y-shaped immune protein that latches onto one specific target. Antibody drugs (names ending in "-mab", for monoclonal antibody) are made in the lab to grab a chosen target and flag it for the immune system.'],
notch:['Notch','A signaling protein that tells cells, such as skin and gut cells, when to renew and what to become. γ-secretase must cut it to pass the signal on, so blocking γ-secretase disrupts it.'],
kinase:['Kinase','An enzyme that attaches phosphate tags to other proteins, switching their behavior on or off.'],
phosphatase:['Phosphatase','An enzyme that removes phosphate tags, undoing a kinase\'s work.'],
gsk3:['GSK-3β','Glycogen synthase kinase 3 beta: a kinase that adds phosphates to tau (among many other proteins). Overactive in Alzheimer\'s. Lithium partly blocks it.'],
cdk5:['CDK5','Cyclin-dependent kinase 5: a kinase important for brain development that becomes overactive in stressed neurons and adds phosphates to tau.'],
pp2a:['PP2A','Protein phosphatase 2A: the main enzyme that removes phosphates from tau. Less active in Alzheimer\'s brains.'],
aso:['Antisense oligonucleotide','A short, custom-made strand of genetic material that sticks to one specific messenger RNA and causes it to be destroyed, so less of that protein is made.'],
reelin:['Reelin','A large signaling protein that guides brain wiring in development and, in adults, sends signals through the same receptors APOE uses. One effect is calming GSK-3β, which reduces tau phosphorylation.'],
pet:['PET scan','Positron emission tomography: a scan that detects where an injected radioactive tracer has collected in the body by catching the gamma rays it produces.'],
mni:['MNI space','A standard 3D coordinate system for the human brain from the Montreal Neurological Institute, based on averaging many MRI scans. Individual brains are warped to fit it so they can be compared.'],
aria:['ARIA','Amyloid-related imaging abnormalities: swelling (ARIA-E) or tiny bleeds (ARIA-H) seen on MRI in people taking anti-amyloid antibodies. Usually silent; occasionally serious.']};
const tip=$('#tip');let tipOn=null;
function showTip(el){const d=GL[el.dataset.g];if(!d)return;tip.innerHTML='<b>'+d[0]+'</b>'+d[1];tip.style.opacity=1;const r=el.getBoundingClientRect();const w=Math.min(300,innerWidth-24);tip.style.maxWidth=w+'px';const tw=tip.offsetWidth,th=tip.offsetHeight;let x=Math.max(12,Math.min(innerWidth-tw-12,r.left+r.width/2-tw/2));let y=r.top-th-8;if(y<60)y=r.bottom+8;tip.style.left=x+'px';tip.style.top=y+'px';tipOn=el}
function hideTip(){tip.style.opacity=0;tipOn=null}
document.querySelectorAll('.g').forEach(g=>{g.tabIndex=0;g.setAttribute('role','button')});
document.addEventListener('mouseover',e=>{const g=e.target.closest('.g');if(g)showTip(g)});
document.addEventListener('mouseout',e=>{const g=e.target.closest('.g');if(g)hideTip()});
document.addEventListener('focusin',e=>{const g=e.target.closest&&e.target.closest('.g');if(g)showTip(g)});
document.addEventListener('focusout',e=>{if(e.target.closest&&e.target.closest('.g'))hideTip()});
document.addEventListener('click',e=>{const g=e.target.closest('.g');if(g){e.preventDefault();tipOn===g?hideTip():showTip(g)}else if(tipOn)hideTip()});
addEventListener('scroll',()=>{if(tipOn)hideTip()},{passive:true});
ST.glossaryInit=box=>box.querySelectorAll('.g').forEach(g=>{g.tabIndex=0;g.setAttribute('role','button')});
$('#exp').addEventListener('click',e=>{ST.explore=!ST.explore;document.body.classList.toggle('explore',ST.explore);e.currentTarget.setAttribute('aria-pressed',ST.explore);e.currentTarget.textContent=ST.explore?'Done':'Explore'});

/* ---------- generative soundtrack ---------- */
const CH=[[38,50,57,60,64,69],[36,48,55,59,62,67],[41,53,57,60,64,67],[38,50,53,57,62,65],[43,55,58,62,65,70],[45,57,60,64,67,71],[40,52,55,59,62,66],[41,53,56,60,63,67],[36,48,55,58,62,67],[42,54,57,61,64,69],[45,57,61,64,68,71],[38,50,55,57,62,64],[43,55,59,62,66,69],[38,50,57,60,64,69]];
const mf=n=>440*Math.pow(2,(n-69)/12);
const AU=window.AU={on:false,ctx:null,voices:[],chord(i){if(!this.ctx)return;const c=CH[i%CH.length],t=this.ctx.currentTime;this.cur=c;this.voices.forEach((v,k)=>{const f=mf(c[k%c.length]);v.o1.frequency.setTargetAtTime(f,t,1.2);v.o2.frequency.setTargetAtTime(f*1.004,t,1.2)});this.sub.frequency.setTargetAtTime(mf(c[0]-12),t,1.5)},
 ping(f){if(!this.on||!this.ctx)return;const now=this.ctx.currentTime;if(now-(this.lp||0)<.09)return;this.lp=now;this.note(f||mf(this.cur[3]+24),.05,.6)},
 note(f,g,d){const c=this.ctx,t=c.currentTime,o=c.createOscillator(),o2=c.createOscillator(),e=c.createGain();o.type='sine';o2.type='triangle';o.frequency.value=f;o2.frequency.value=f*2;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.01);e.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(e);o2.connect(e);e.connect(this.rev);e.connect(this.dry);o.start(t);o2.start(t);o.stop(t+d+.1);o2.stop(t+d+.1)}};
function startAudio(){
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;
  const c=AU.ctx=new C();const m=AU.master=c.createGain();m.gain.value=0;m.connect(c.destination);
  const comp=c.createDynamicsCompressor();comp.connect(m);
  AU.dry=c.createGain();AU.dry.gain.value=.5;AU.dry.connect(comp);
  const rv=c.createConvolver(),len=c.sampleRate*4.5,ir=c.createBuffer(2,len,c.sampleRate);
  for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}
  rv.buffer=ir;const rg=c.createGain();rg.gain.value=.9;rv.connect(rg);rg.connect(comp);AU.rev=rv;
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700;lp.Q.value=.7;const pg=c.createGain();pg.gain.value=.055;lp.connect(pg);pg.connect(rv);pg.connect(AU.dry);
  const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=.05;lg.gain.value=380;lfo.connect(lg);lg.connect(lp.frequency);lfo.start();
  AU.cur=CH[ST.ch%CH.length];
  for(let k=0;k<6;k++){const o1=c.createOscillator(),o2=c.createOscillator(),g=c.createGain();o1.type='sawtooth';o2.type='sawtooth';const f=mf(AU.cur[k]);o1.frequency.value=f;o2.frequency.value=f*1.004;g.gain.value=k===0?.5:.32;
    const tr=c.createOscillator(),tg=c.createGain();tr.frequency.value=.07+k*.023;tg.gain.value=.18;tr.connect(tg);tg.connect(g.gain);tr.start();
    o1.connect(g);o2.connect(g);g.connect(lp);o1.start();o2.start();AU.voices.push({o1,o2})}
  const sub=AU.sub=c.createOscillator(),sg=c.createGain();sub.type='sine';sub.frequency.value=mf(AU.cur[0]-12);sg.gain.value=.09;sub.connect(sg);sg.connect(comp);sub.start();
  const loop=()=>{if(AU.on){const n=AU.cur[1+Math.floor(Math.random()*5)]+12*(1+Math.floor(Math.random()*2));AU.note(mf(n),.045,4.5)}setTimeout(loop,1800+Math.random()*3200)};loop();
  return true}
let want=true;try{if(localStorage.getItem('alz-sound')==='off')want=false}catch(e){}
function setSound(on){want=on;try{localStorage.setItem('alz-sound',on?'on':'off')}catch(e){}$('#snd').setAttribute('aria-pressed',on);$('#sndw').setAttribute('opacity',on?1:.35);
  if(on&&!AU.ctx&&!startAudio())return;if(!AU.ctx)return;AU.on=on;const t=AU.ctx.currentTime;if(AU.ctx.state==='suspended')AU.ctx.resume();AU.master.gain.cancelScheduledValues(t);AU.master.gain.setTargetAtTime(on?.8:0,t,on?1.2:.3)}
$('#snd').setAttribute('aria-pressed',want);$('#sndw').setAttribute('opacity',want?1:.35);
$('#snd').addEventListener('click',()=>setSound(!(AU.ctx&&AU.on)));
ST.wantSound=()=>want;
const kick=e=>{if(e&&e.target&&e.target.closest&&e.target.closest('#snd'))return;if(want&&!(AU.ctx&&AU.on))setSound(true);removeEventListener('pointerdown',kick);removeEventListener('keydown',kick)};
addEventListener('pointerdown',kick);addEventListener('keydown',kick);
ST.startSound=()=>{if(want)setSound(true)};
}
