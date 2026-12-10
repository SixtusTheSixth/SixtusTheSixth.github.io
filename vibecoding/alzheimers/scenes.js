{
const ST=window.ALZ,T=window.THREE;
const lmsg=document.getElementById('lmsg'),lbar=document.getElementById('lbar'),load=document.getElementById('load');
const hideLoad=()=>{if(!load.parentNode)return;load.style.opacity=0;setTimeout(()=>load.remove(),900);ST.start&&ST.start()};
const doneLoad=()=>{const b=document.getElementById('begin');b.classList.add('on');lmsg.textContent=lmsg.textContent==='Ready'?'Ready.':lmsg.textContent;b.focus();b.addEventListener('click',()=>{ST.startSound&&ST.startSound();hideLoad()})};
if(!T){lmsg.textContent='3D could not load in this browser; the text still works.';setTimeout(doneLoad,1500)}
else{
const getJSON=async(url,from,to)=>{const r=await fetch(url);const tot=+r.headers.get('content-length')||2.7e6;const rd=r.body&&r.body.getReader?r.body.getReader():null;if(!rd)return r.json();let got=0,ch=[];for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);got+=value.length;lbar.style.width=(from+(to-from)*Math.min(1,got/tot))+'%'}const u=new Uint8Array(got);let o=0;for(const c of ch){u.set(c,o);o+=c.length}return JSON.parse(new TextDecoder().decode(u))};
Promise.all([getJSON('/vibecoding/alzheimers/data/brain.json',0,90),fetch('/vibecoding/alzheimers/data/fibrils.json').then(r=>r.json())]).then(([B,F])=>{lbar.style.width='100%';lmsg.textContent='Ready';try{init(B,F)}catch(e){console.error(e);lmsg.textContent='3D error: '+e.message}setTimeout(doneLoad,300)}).catch(e=>{console.error(e);lmsg.textContent='Could not load the 3D data. The text still works.';setTimeout(doneLoad,1500)});
}

function init(B,F){
const cv=document.getElementById('gl'),stage=document.getElementById('stage'),labs=document.getElementById('labs'),ov=document.getElementById('ov'),fade=document.getElementById('fade');
const R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
const mob=matchMedia('(pointer:coarse)').matches||innerWidth<700;
R.setPixelRatio(Math.min(devicePixelRatio,mob?1.5:2));R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.95;R.outputEncoding=T.sRGBEncoding;R.setClearColor(0x050409,1);
const cam=new T.PerspectiveCamera(38,1,.05,300);ST._cam=cam;
const ctl=new T.OrbitControls(cam,cv);ctl.enableDamping=true;ctl.dampingFactor=.08;ctl.enablePan=false;ctl.enableZoom=false;ctl.rotateSpeed=.55;ctl.autoRotateSpeed=.5;
let comp=null,bloom=null;
if(T.EffectComposer&&T.UnrealBloomPass){comp=new T.EffectComposer(R);comp.addPass(new T.RenderPass(new T.Scene(),cam));bloom=new T.UnrealBloomPass(new T.Vector2(256,256),.6,.5,.32);comp.addPass(bloom)}
const V=(x,y,z)=>new T.Vector3(x,y,z),col=h=>new T.Color(h),D=new T.Object3D();
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
let sd=11;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,gauss=()=>{let u=0;while(!u)u=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(6.283*rnd())};
const mat=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:col(c),roughness:.45,metalness:.05},o));
const glow=(c,i=1)=>mat(c,{emissive:col(c).multiplyScalar(i)});
const sph=(r,m,seg=20)=>new T.Mesh(new T.SphereGeometry(r,seg,Math.max(8,seg*.6|0)),m);
function inst(geo,m,n,c){const im=new T.InstancedMesh(geo,m,n);for(let i=0;i<n;i++)im.setColorAt(i,col(c||'#ffffff'));im.instanceMatrix.setUsage(T.DynamicDrawUsage);im.frustumCulled=false;return im}
function put(im,i,p,s=1,q){D.position.copy(p);D.scale.setScalar(s);if(q)D.quaternion.copy(q);else D.quaternion.set(0,0,0,1);D.updateMatrix();im.setMatrixAt(i,D.matrix)}
const HID=V(0,-999,0);
const dotTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
function scene(fog=.035,bl=.5){const s=new T.Scene();s.userData.bloom=bl;s.background=col('#050409');s.fog=new T.FogExp2(0x050409,fog);s.add(new T.HemisphereLight(0xd8ceff,0x120e1c,.42));const d=new T.DirectionalLight(0xfff4e8,.8);d.position.set(5,8,6);s.add(d);const d2=new T.DirectionalLight(0x7a6bff,.4);d2.position.set(-6,-2,-5);s.add(d2);
  const n=500,p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=(rnd()-.5)*30;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const dust=new T.Points(g,new T.PointsMaterial({size:.06,map:dotTex,color:0x8f84c8,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending}));s.add(dust);s.userData.dust=dust;return s}
function tube(pts,r,m,seg=64,rad=10){const cu=new T.CatmullRomCurve3(pts);const me=new T.Mesh(new T.TubeGeometry(cu,seg,r,rad,false),m);me.userData.curve=cu;return me}
function antibody(m){const g=new T.Group(),c=new T.CylinderGeometry(.03,.03,.24,6),a=new T.Mesh(c,m);a.position.y=-.12;g.add(a);for(const s of[-1,1]){const b=new T.Mesh(c,m);b.rotation.z=s*.7;b.position.set(s*.08,.09,0);g.add(b)}return g}
const SC={};

/* ======================= BRAIN ======================= */
(function(){
const s=scene(.02,.55),g=new T.Group();s.add(g);
const b64=(str,Ty)=>{const bin=atob(str),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Ty(u.buffer)};
const pos=b64(B.pos,Int16Array),lobe=b64(B.lobe,Uint8Array),stg=b64(B.stage,Uint8Array),amy=b64(B.amy,Uint8Array),mes=b64(B.mes,Uint8Array),cur=b64(B.curv,Uint8Array);
const n=B.n,SCL=.02,CEN=V(0,-18,15);
const toW=(x,y,z)=>V((x-CEN.x)*SCL,(z-CEN.z)*SCL,-(y-CEN.y)*SCL);
const vert=`attribute vec3 color;attribute float glow;attribute float curv;varying vec3 vC;varying float vG,vK;varying vec3 vN,vV;void main(){vC=color;vG=glow;vK=curv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`;
const frag=`uniform float uO;varying vec3 vC;varying float vG,vK;varying vec3 vN,vV;void main(){vec3 n=normalize(vN);float f=pow(1.-abs(dot(n,normalize(vV))),1.8);float d=max(dot(n,normalize(vec3(.35,.6,.7))),0.);float sh=.65+.7*vK;vec3 c=vC*(.045+.14*d+.36*f)*sh+vC*vG*.8;gl_FragColor=vec4(c*uO,1.);}`;
const hem=[];
for(const h of[0,1]){
  const geo=new T.BufferGeometry(),P=new Float32Array(n*3),off=h*n,sx=h?1.5:-1.5;
  for(let i=0;i<n;i++){const j=(off+i)*3,w=toW(pos[j]/100+sx,pos[j+1]/100,pos[j+2]/100);P[i*3]=w.x;P[i*3+1]=w.y;P[i*3+2]=w.z}
  geo.setAttribute('position',new T.BufferAttribute(P,3));geo.setIndex(new T.BufferAttribute(b64(h?B.idxR:B.idxL,Uint16Array),1));geo.computeVertexNormals();
  const C=new Float32Array(n*3),G=new Float32Array(n),K=new Float32Array(n);for(let i=0;i<n;i++)K[i]=Math.max(0,Math.min(1,(cur[off+i]-128)/120+.5));
  geo.setAttribute('color',new T.BufferAttribute(C,3));geo.setAttribute('glow',new T.BufferAttribute(G,1));geo.setAttribute('curv',new T.BufferAttribute(K,1));
  const m=new T.ShaderMaterial({uniforms:{uO:{value:1}},vertexShader:vert,fragmentShader:frag,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const me=new T.Mesh(geo,m);me.renderOrder=2;g.add(me);
  const oc=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x050409,transparent:true,opacity:.42,depthWrite:false}));oc.renderOrder=2;g.add(oc);
  hem.push({me,oc,geo,off,C,G,o:1,cx:h?.75:-.75});
}
const vpos=i=>{const h=i<n?0:1,k=(i-h*n)*3,a=hem[h].geo.attributes.position.array;return V(a[k],a[k+1],a[k+2])};
const vnorm=i=>{const h=i<n?0:1,k=(i-h*n)*3,a=hem[h].geo.attributes.normal.array;return V(a[k],a[k+1],a[k+2])};
/* subcortical, modeled at MNI coordinates */
const subM=c=>mat(c,{emissive:col(c).multiplyScalar(.1),transparent:true,opacity:.8,roughness:.6});
const hips=[],amyg=[];
for(const sx of[-1,1]){
  const pts=[[24,-10,-19],[28,-19,-15],[31,-28,-10],[29,-36,-4],[22,-40,4]].map(p=>toW(sx*p[0]+sx*1.5,p[1],p[2]));
  const cu=new T.CatmullRomCurve3(pts),geo=new T.TubeGeometry(cu,48,.11,12,false),pa=geo.attributes.position;
  for(let i=0;i<pa.count;i++){const seg=Math.floor(i/13)/48,c=cu.getPointAt(Math.min(1,seg)),k=1.25-.75*seg,p=V(pa.getX(i),pa.getY(i),pa.getZ(i));p.sub(c).multiplyScalar(k).add(c);pa.setXYZ(i,p.x,p.y,p.z)}
  geo.computeVertexNormals();const hm=new T.Mesh(geo,subM('#b9a8ff'));g.add(hm);hips.push(hm);
  const am=sph(.13,subM('#e06cb0'));am.scale.set(1,.9,1.1);am.position.copy(toW(sx*23.5,-4,-18));g.add(am);amyg.push(am)}
const cbG=new T.SphereGeometry(1,96,64);{const p=cbG.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ang=Math.atan2(y,z),k=1+.035*Math.sin(ang*34)+.02*Math.sin(x*9);p.setXYZ(i,x*.98*k,y*.42*k,z*.5*k)}cbG.computeVertexNormals()}
const cbC=new Float32Array(cbG.attributes.position.count*3),cbGl=new Float32Array(cbG.attributes.position.count),cbK=new Float32Array(cbGl.length).fill(.5);cbG.setAttribute('color',new T.BufferAttribute(cbC,3));cbG.setAttribute('glow',new T.BufferAttribute(cbGl,1));cbG.setAttribute('curv',new T.BufferAttribute(cbK,1));
const cb=new T.Mesh(cbG,new T.ShaderMaterial({uniforms:{uO:{value:1}},vertexShader:vert,fragmentShader:frag,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));cb.position.copy(toW(0,-64,-34));cb.renderOrder=2;g.add(cb);
const bstem=tube([toW(0,-22,-6),toW(0,-30,-30),toW(0,-38,-58)],.2,new T.ShaderMaterial({uniforms:{uO:{value:.8}},vertexShader:`varying vec3 vN,vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`,fragmentShader:`uniform float uO;varying vec3 vN,vV;void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.8);gl_FragColor=vec4(vec3(.45,.4,.6)*(.03+.4*f)*uO,1.);}`,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));g.add(bstem);
/* plaques */
const PN=6000,pp=new Float32Array(PN*3),pc=new Float32Array(PN*3),pth=new Float32Array(PN),pv=new Uint32Array(PN);
for(let i=0;i<PN;i++){let v;do{v=Math.floor(rnd()*2*n)}while(mes[v]===0);pv[i]=v;const p=vpos(v).add(vnorm(v).multiplyScalar(.012));pp.set([p.x,p.y,p.z],i*3);pth[i]=amy[v]/255}
const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('color',new T.BufferAttribute(pc,3));
const plq=new T.Points(pg,new T.PointsMaterial({size:.05,map:dotTex,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));plq.renderOrder=3;g.add(plq);
const LC=[col('#8f7cf0'),col('#6ba6e8'),col('#d08be8'),col('#5fc3c0'),col('#e06cb0'),col('#f0a0c8'),col('#2a2438')];
const MC=[col('#2a2438'),col('#e06cb0'),col('#8f7cf0'),col('#5fa8e8'),col('#ffb23e')];
const TAU=col('#3fe0a8'),BASE=col('#5c5488'),AMY=col('#ff5a5f');
const heat=v=>{v=Math.max(0,Math.min(1,v));return new T.Color(Math.min(1,v*2.2),Math.max(0,Math.min(1,v*2.2-.75)),Math.max(0,v*3-2.1))};
function P(m){const sg=x=>1/(1+Math.exp(-x));
  switch(m){case'intro':case'lobes':return{show:'lobes'};
  case'both':return{show:'path',tau:3.6,amy:.75};
  case'arc':{const y=ST.year;return{show:'path',tau:Math.max(0,1+5*sg((y+2)/3.2)-(y<-16?.8:0)),amy:sg((y+17)/3.2)}}
  case'mtl':return{show:'mtl'};
  case'braak':return{show:'path',tau:ST.braak,amy:0};
  case'amyloid':return{show:'path',tau:0,amy:ST.amyF};
  case'cortex':return{show:'cortex'};
  case'pet':{const c=ST.ctr;return{show:'pet',tau:c<18?.4+c/18*2:c<40?2.4+(c-18)/22*1.1:c<70?3.5+(c-40)/30*1.5:5+(c-70)/40}}
  case'typical':return{show:'path',tau:5.2,amy:1};case'christchurch':return{show:'path',tau:1.8,amy:1};case'colbos':return{show:'path',tau:3.2,amy:1,spare:1};case'part':return{show:'path',tau:3,amy:0};
  default:return{show:'lobes'}}}
let key='';
function recolor(m){const p=P(m),k=JSON.stringify(p);if(k===key)return;key=k;
  for(const H of hem){const{C,G,off}=H;for(let i=0;i<n;i++){const v=off+i,st=stg[v]/30;let c,gl=0;
    if(mes[v]===0){c=LC[6];}
    else if(p.show==='lobes'){c=LC[lobe[v]]}
    else if(p.show==='cortex'){c=MC[mes[v]]}
    else if(p.show==='mtl'){const e=st<1.6?1:st<2.8?.6:0;c=e?TAU.clone().lerp(col('#b9a8ff'),st<1.6?0:.5):BASE;gl=e*.3}
    else if(p.show==='pet'){let x=sm(st-.9,st+.3,p.tau)*(1-.3*sm(1,6,st));c=BASE.clone().multiplyScalar(.8).lerp(heat(.3+x*.7),Math.min(1,x*1.4));gl=x*.3}
    else{let x=sm(st-.9,st+.35,p.tau);if(p.spare&&st<1.6)x*=.1;c=BASE.clone().lerp(TAU,x*.7);gl=x*.2}
    C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b;G[i]=gl}
    H.geo.attributes.color.needsUpdate=true;H.geo.attributes.glow.needsUpdate=true}
  const a=p.amy||0;for(let i=0;i<PN;i++){const v=(a>pth[i]?1:a>pth[i]-.05?.35:0)*1.4;pc[i*3]=AMY.r*v;pc[i*3+1]=AMY.g*v;pc[i*3+2]=AMY.b*v}pg.attributes.color.needsUpdate=true;
  const ht=p.show==='path'?sm(1.4,2.4,p.tau):p.show==='pet'?sm(1.4,2.6,p.tau):p.show==='mtl'?.6:0;
  for(const h of hips){const c=(p.show==='pet'?heat(.2+ht*.6):col('#7d6ec8').lerp(TAU,ht)).multiplyScalar(p.show==='pet'?.4:.55);h.material.color.copy(c);h.material.emissive.copy(c).multiplyScalar(.15+ht*.35)}
  for(const a2 of amyg){const x=p.show==='path'?sm(2.5,3.5,p.tau):0;const c=col('#b05090').lerp(TAU,x).multiplyScalar(.55);a2.material.color.copy(c);a2.material.emissive.copy(c).multiplyScalar(.15+x*.35)}
  const cc=p.show==='pet'?col('#3a6aff'):col('#6a5f86');for(let i=0;i<cbC.length/3;i++){cbC[i*3]=cc.r;cbC[i*3+1]=cc.g;cbC[i*3+2]=cc.b;cbGl[i]=p.show==='pet'?.12:0}cbG.attributes.color.needsUpdate=true;cbG.attributes.glow.needsUpdate=true}
const A=B.anchors,an=k=>({p:vpos(A[k]).add(vnorm(A[k]).multiplyScalar(.02)),n:vnorm(A[k])});
const hipA=()=>hips[0].userData.c||(hips[0].userData.c=(()=>{hips[0].geometry.computeBoundingBox();const c=V(0,0,0);hips[0].geometry.boundingBox.getCenter(c);return c})());
const views={lateral:{p:V(-6.4,1.1,-1.6),t:V(0,-.1,0)},medial:{p:V(6.6,.7,-.4),t:V(-.3,-.05,0)},ventral:{p:V(-2.6,-6.2,-.6),t:V(-.3,-.25,0)},top:{p:V(-.3,7,1.2),t:V(0,0,0)}};
SC.brain={s,
 view:m=>{const v=m==='intro'?'lateral':ST.bview;return views[v]||views.lateral},viewKey:m=>m==='intro'?'intro':ST.bview,
 auto:m=>m==='intro'||m==='lobes'&&ST.bview==='lateral'&&false,
 update(t,dt,m){recolor(m);const hideR=ST.bview==='medial'&&m!=='intro';hem[1].o+=((hideR?.03:1)-hem[1].o)*.08;hem[1].me.material.uniforms.uO.value=hem[1].o;
   g.updateMatrixWorld();const dist=h=>V(h.cx,0,0).applyMatrix4(g.matrixWorld).distanceTo(cam.position);const near=dist(hem[0])<dist(hem[1])?0:1,far=1-near;
   hem[far].me.renderOrder=1;hem[far].oc.visible=false;hem[near].oc.visible=true;hem[near].oc.renderOrder=2;hem[near].me.renderOrder=3;hem[1].oc.material.opacity=.42*hem[1].o;cb.renderOrder=1;plq.renderOrder=4;
   if(m==='intro')g.rotation.y=t*.12;else g.rotation.y+=(0-g.rotation.y)*.06;
   plq.material.size=mob?.06:.05},
 labels(m){const L0=this._labels(m);g.updateMatrixWorld();return L0.map(o=>({...o,p:o.p.clone().applyMatrix4(g.matrixWorld),n:o.n?o.n.clone().applyQuaternion(g.quaternion):null}))},
 _labels(m){const L=[],a=(k,t,c)=>{const o=an(k);L.push({t,p:o.p,n:o.n,c})};
   const hip=()=>L.push({t:'Hippocampus',p:hipA().clone(),c:'#b9a8ff'});
   if(m==='intro'||m==='lobes'){if(ST.bview==='lateral'||m==='intro'){a('Frontal','Frontal lobe','#8f7cf0');a('Parietal','Parietal lobe','#6ba6e8');a('Temporal','Temporal lobe','#d08be8');a('Occipital','Occipital lobe','#5fc3c0');L.push({t:'Cerebellum',p:cb.position.clone().add(V(-.6,-.2,0)),c:'#aaa3bb'})}else{a('Cingulate','Cingulate (limbic)','#e06cb0');a('Precuneus','Precuneus');hip()}}
   else if(m==='both'){a('Precuneus','Amyloid plaques','#ff5a5f');a('Inferior temporal','Tau tangles','#3fe0a8')}
   else if(m==='arc'){a('Entorhinal cortex','Tau starts here','#3fe0a8');a('Prefrontal','Plaques','#ff5a5f');if(ST.year>-6)a('Inferior temporal','Tau spreading','#3fe0a8')}
   else if(m==='mtl'){a('Entorhinal cortex','Entorhinal cortex','#3fe0a8');a('Parahippocampal','Parahippocampal gyrus');hip();L.push({t:'Amygdala',p:amyg[0].position.clone(),c:'#e06cb0'})}
   else if(m==='braak'){const b=ST.braak;a('Entorhinal cortex','I · Entorhinal','#3fe0a8');if(ST.bview!=='ventral'||b>=2)hip();if(b>=2.6)a('Inferior temporal','III · Inferior temporal','#3fe0a8');if(b>=3.6&&ST.bview==='medial')a('Cingulate','IV · Cingulate','#3fe0a8');if(b>=4.6)a('Prefrontal','V · Association cortex','#3fe0a8');if(b>=5.6)a('Motor strip','VI · Primary motor','#ffb23e');if(b>=5.6&&ST.bview!=='lateral')a('Primary visual','VI · Primary visual','#ffb23e')}
   else if(m==='amyloid'){if(ST.bview==='medial'){a('Precuneus','Precuneus (early)','#ff5a5f');a('Cingulate','Cingulate')}else{a('Prefrontal','Prefrontal (early)','#ff5a5f');a('Parietal','Parietal')}if(ST.amyF>.7)a('Entorhinal cortex','Medial temporal (later)')}
   else if(m==='cortex'){const b=(k,t,s,c)=>{const o=an(k);L.push({t,s,p:o.p,n:o.n,c})};b('Motor strip','Motor strip','primary','#ffb23e');b('Primary visual','Visual cortex','primary','#ffb23e');b('Prefrontal','Prefrontal cortex','heteromodal association','#8f7cf0');b('Insula','Insula','paralimbic','#e06cb0');b('Occipital','Visual association','unimodal association','#5fa8e8')}
   else if(m==='pet'){a('Inferior temporal','Tau signal','#ffb23e');a('Entorhinal cortex','Entorhinal');L.push({t:'Reference region',s:'cerebellar grey',p:cb.position.clone().add(V(-.7,-.25,.1)),c:'#6a9aff'})}
   else{a('Entorhinal cortex','Entorhinal','#3fe0a8');a('Inferior temporal','Inferior temporal');a('Precuneus','Plaques','#ff5a5f')}
   return L},
 cap:m=>({intro:'Population-average cortex (Conte69, MNI space), rendered see-through.',lobes:'Colors: the four lobes and limbic cortex. Grey-violet: cerebellum and brainstem.',both:'Red: amyloid plaques. Green: tau tangles.',arc:'Plaques and tangles follow the year slider.',mtl:'Medial temporal lobe from below: entorhinal cortex, hippocampus and amygdala.',braak:'Green: where tangles are at this Braak stage.',amyloid:'Plaques appear in default-mode hubs first.',cortex:'Mesulam classes on the real surface: orange primary, purple heteromodal, blue unimodal, pink paralimbic.',pet:'A tau PET-style heat map; the cerebellum is the reference region.',typical:'Heavy amyloid, widespread tau.',christchurch:'Heavy amyloid, tau held back.',colbos:'Heavy amyloid, entorhinal cortex spared.',part:'No amyloid; tau stays medial temporal.'}[m]||'')};
})();

/* ======================= FIBRIL GEOMETRY (real Cα traces) ======================= */
const FS=.04;
function fibril(key,sc){const d=F[key],pts=d.ca.map(p=>V(p[0]*sc,p[2]*sc,-p[1]*sc));const mz=pts.reduce((a,p)=>a+p.y,0)/pts.length;pts.forEach(p=>p.y-=mz);return{pts,seq:d.seq,res:d.res,pdb:d.pdb}}
const TAUF=fibril('tau',FS),ABF=fibril('abeta',FS);
const cls=ch=>'KR'.includes(ch)?'#4a7aff':'DE'.includes(ch)?'#ff4a50':'VILFYCMWA'.includes(ch)?'#2fb886':'#7a7398';
function layerQ(l,tw){return new T.Quaternion().setFromAxisAngle(V(0,1,0),l*tw)}
function buildStack(f,ML,opt={}){const g=new T.Group(),NR=f.pts.length,cu=new T.CatmullRomCurve3(f.pts);
  const tg=new T.TubeGeometry(cu,NR*4,.04,8,false),tm=new T.InstancedMesh(tg,mat(opt.tube||'#9a90c8',{emissive:col(opt.tube||'#9a90c8').multiplyScalar(.1)}),ML*2);tm.frustumCulled=false;
  const rm=inst(new T.SphereGeometry(.05,10,8),mat('#ffffff',{roughness:.5}),ML*2*NR);for(let i=0;i<ML*2*NR;i++)rm.setColorAt(i,col(cls(f.seq[i%NR])));
  g.add(tm,rm);const rl=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.12,blending:T.AdditiveBlending,depthWrite:false}));g.add(rl);
  const S=opt.rise||4.75*FS,TW=opt.tw||-.0175,shift=opt.shift||0;
  const tf=(l,q)=>{const m=new T.Matrix4();const qq=layerQ(l,TW);if(q===1)qq.multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),Math.PI));m.compose(V(0,l*S+(q?shift:0),0),qq,V(1,1,1));return m};
  g.userData={set(nL,both,rungs){const kk=nL+'|'+both+'|'+rungs;if(this._k===kk)return;this._k=kk;for(let l=0;l<ML;l++)for(let q=0;q<2;q++){const k=l*2+q,on=l<nL&&(q===0||both),m=tf(l,q);if(on)tm.setMatrixAt(k,m);else{D.position.copy(HID);D.scale.setScalar(1e-4);D.quaternion.set(0,0,0,1);D.updateMatrix();tm.setMatrixAt(k,D.matrix)}
      for(let i=0;i<NR;i++){const p=f.pts[i].clone().applyMatrix4(m);put(rm,k*NR+i,on?p:HID,on?1:1e-4)}}
    tm.instanceMatrix.needsUpdate=true;rm.instanceMatrix.needsUpdate=true;
    const pts=[];if(rungs)for(let l=0;l<nL-1;l++)for(let q=0;q<(both?2:1);q++){const a=tf(l,q),b=tf(l+1,q);for(let i=0;i<NR;i+=4)pts.push(f.pts[i].clone().applyMatrix4(a),f.pts[i].clone().applyMatrix4(b))}rl.geometry.setFromPoints(pts);rl.visible=!!rungs},
   pos(l,q,i){return f.pts[i].clone().applyMatrix4(tf(l,q))},S};
  return g}

/* ======================= AMYLOID (APP) ======================= */
(function(){
const s=scene(.03,.4);const mem=new T.Group();s.add(mem);
const GN=18,HN=GN*GN*2,heads=inst(new T.SphereGeometry(.11,10,8),mat('#ffffff',{roughness:.5}),HN);let k=0;
for(const yy of[.48,-.48])for(let i=0;i<GN;i++)for(let j=0;j<GN;j++){const p=V(-2.7+i*.3+(j%2)*.15,yy+(rnd()-.5)*.03,-2.7+j*.3);put(heads,k,p);heads.setColorAt(k,col(yy>0?'#3a6ab8':'#2c5296'));k++}
mem.add(heads);
const tl=[];for(let i=0;i<HN;i+=2){const m=new T.Matrix4();heads.getMatrixAt(i,m);const p=V().setFromMatrixPosition(m);const dir=p.y>0?-1:1;tl.push(p.clone().add(V(0,dir*.1,0)),p.clone().add(V((rnd()-.5)*.05,dir*.42,(rnd()-.5)*.05)))}
mem.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(tl),new T.LineBasicMaterial({color:0xffd98a,transparent:true,opacity:.25})));
/* APP: schematic domains + Aβ residues */
const app=new T.Group();s.add(app);
const E1=new T.Group(),E2=new T.Group();
for(let i=0;i<26;i++){const b=sph(.15,mat('#c58be0',{roughness:.6}),12);b.position.set(gauss()*.32,gauss()*.32,gauss()*.32);E1.add(b)}E1.position.set(-.5,4.4,0);
for(let i=0;i<22;i++){const b=sph(.15,mat('#a98be0',{roughness:.6}),12);b.position.set(gauss()*.28,gauss()*.42,gauss()*.28);E2.add(b)}E2.position.set(.35,3.3,.1);
const ecto=new T.Group();ecto.add(E1,E2);ecto.add(tube([V(-.3,4.0,0),V(.1,3.8,.05),V(.3,3.6,.1)],.05,mat('#c58be0')));ecto.add(tube([V(.3,2.95,.1),V(.15,2.75,0),V(.05,2.6,0)],.05,mat('#c58be0')));app.add(ecto);
const AB=42,abY=i=>2.5-i*.07,abB=[];
for(let i=0;i<AB;i++){const b=sph(.07,glow('#ff5a5f',.35),12);b.position.set(.03*Math.sin(i*1.7),abY(i),.03*Math.cos(i*1.7));app.add(b);abB.push(b)}
const tmRest=tube([V(0,abY(41)-.05,0),V(0,-.45,0)],.06,mat('#c58be0'));app.add(tmRest);
const aicd=new T.Group();aicd.add(tube([V(0,-.5,0),V(.2,-.8,.1),V(-.1,-1.15,.2),V(.15,-1.45,0)],.06,mat('#8f7cf0')));app.add(aicd);
const scis=(c)=>{const g=new T.Group();const m=glow(c,.4);const a=new T.Mesh(new T.ConeGeometry(.09,.5,12),m);a.rotation.z=Math.PI/2+.35;a.position.x=.22;const b=a.clone();b.rotation.z=Math.PI/2-.35;g.add(a,b);return g};
const alpha=scis('#3fe0a8');alpha.position.set(.32,abY(16),0);app.add(alpha);
const beta=scis('#ffb23e');beta.position.set(.32,abY(0)+.04,0);app.add(beta);
const gam=new T.Group();for(let q=0;q<4;q++){const b=sph(.2,mat('#e06cb0',{transparent:true,opacity:.8,emissive:col('#3a0a2a')}),14);b.position.set(.48+Math.cos(q*1.57)*.17,abY(38)+Math.sin(q*1.57)*.1,Math.sin(q*1.57)*.18);gam.add(b)}app.add(gam);
const drug=sph(.1,glow('#ffe14d',.8),14);drug.position.set(.52,abY(0)+.04,0);app.add(drug);
const xs=new T.Group();{const m=glow('#ff3030',.9);for(const r of[.785,-.785]){const c=new T.Mesh(new T.BoxGeometry(.5,.06,.06),m);c.rotation.z=r;xs.add(c)}}xs.position.set(.95,abY(0)+.04,0);app.add(xs);
/* aggregation particles */
const AN=300,ag=inst(new T.SphereGeometry(.07,10,8),glow('#ff5a5f',.45),AN);s.add(ag);
const st=[[],[],[],[],[]];
for(let i=0;i<AN;i++){st[0].push(V((rnd()-.5)*7,1.5+(rnd()-.5)*4,(rnd()-.5)*4));
  const oc=Math.floor(i/8),oo=V(((oc*37)%11)/11*6-3,.2+((oc*13)%7)/7*3.4,((oc*29)%9)/9*3-1.5);st[1].push(oo.clone().add(V(gauss()*.13,gauss()*.13,gauss()*.13)));
  const pc=Math.floor(i/25),pi=i%25,pa=pc*1.7,pcen=V(((pc*41)%13)/13*6-3,.4+((pc*7)%5)/5*3,((pc*23)%7)/7*3-1.5);st[2].push(pcen.clone().add(V(Math.cos(pa)*(pi-12)*.1,Math.sin(pi*.45)*.18,Math.sin(pa)*(pi-12)*.1)));
  const fc=Math.floor(i/75),fi=i%75,pf=fi%2,fk=Math.floor(fi/2);st[3].push(V(-3+fk*.16,.6+fc*.75+Math.cos(fk*.3+pf*Math.PI)*.12,-1+fc*.5+Math.sin(fk*.3+pf*Math.PI)*.12));
  const ray=Math.floor(i/12),ri=i%12,d=V(Math.sin(ray*2.4)*Math.cos(ray*1.1),Math.cos(ray*2.4),Math.sin(ray*2.4)*Math.sin(ray*1.1)).normalize();st[4].push(V(0,1.8,0).add(d.multiplyScalar(.12+ri*.12+(ri>8?rnd()*.1:0))))}
/* real Aβ42 filament */
const abStack=buildStack(ABF,40,{tube:'#c07a80',shift:0});abStack.position.set(0,-1.6,0);s.add(abStack);
let cutState={a:-1,b:-1,g:-1},lastT=-1,fibOn=false;
SC.amyloid={s,
 view:m=>m==='fibril'?{p:V(9.5,5.5,9.5),t:V(0,1.9,0)}:m==='agg'?{p:V(0,2.2,9.4),t:V(0,1.6,0)}:{p:V(6.2,2.6,8.6),t:V(0,2.1,0)},viewKey:m=>m==='drug'?'app':m,auto:m=>m==='fibril',
 update(t,dt,m){
  if(ST.cutT!==lastT){lastT=ST.cutT;const c=ST.cut;if(c==='reset'||c==='blocked')cutState={a:-1,b:-1,g:-1};else if(c==='alpha')cutState={a:t,b:-1,g:-1};else if(c==='beta')cutState={a:-1,b:t,g:-1};else if(c==='gamma'){if(cutState.b<0)cutState.b=t-1.5;cutState.g=t+.2;cutState.a=-1}}
  const memOn=m==='app'||m==='drug';mem.visible=memOn;app.visible=memOn;ag.visible=m==='agg';fibOn=m==='fibril';abStack.visible=fibOn;
  if(memOn){const C=cutState,ext=C.a>=0?16:C.b>=0?0:-1,ct=C.a>=0?C.a:C.b,e=ext>=0?ease((t-ct)/2):0;
    ecto.position.set(-1.8*e,2.6*e,-.6*e);ecto.rotation.z=e*.5;
    const eg=C.g>=0?ease((t-C.g)/2.2):0;
    abB.forEach((b,i)=>{let p=V(.03*Math.sin(i*1.7),abY(i),.03*Math.cos(i*1.7));if(ext>=0&&i<ext)p.add(V(-1.8*e,2.6*e,-.6*e));if(eg>0&&i>=Math.max(ext,0)&&i<40){p.add(V(1.5*eg,1.1*eg+.12*Math.sin(t*2+i*.3)*eg,.9*eg))}b.position.copy(p)});
    aicd.position.set(-.5*eg,-1*eg,.3*eg);
    alpha.visible=ST.cut==='alpha'||ST.cut==='reset';beta.visible=ST.cut!=='alpha';
    const fl=(o,on)=>o.traverse(x=>{if(x.material&&x.material.emissive)x.material.emissive.copy(x.material.color).multiplyScalar(on?1.2:.3)});
    fl(alpha,C.a>=0&&t-C.a<1.2);fl(beta,C.b>=0&&t-C.b<1.2);fl(gam,C.g>=0&&t-C.g<1.2&&t>C.g);
    const blk=ST.cut==='blocked';drug.visible=blk;xs.visible=blk;if(blk){drug.position.x=.52+.03*Math.sin(t*4);xs.rotation.y=t}}
  if(m==='agg'){const a=Math.min(3.999,ST.agg===4?3.999:ST.agg),i0=Math.floor(a),f=ease(a-i0);const tgt=ST.agg;this._a=(this._a??tgt)+(tgt-(this._a??tgt))*.07;const aa=Math.min(3.999,this._a),j0=Math.floor(aa),ff=ease(aa-j0);
    for(let i=0;i<AN;i++){const p=st[j0][i].clone().lerp(st[j0+1][i],ff);if(aa<1.2)p.add(V(Math.sin(t+i)*.06,Math.cos(t*1.3+i)*.06,0));put(ag,i,p)}ag.instanceMatrix.needsUpdate=true;ag.rotation.y=aa>3.5?t*.15:0}
  if(fibOn){abStack.userData.set(36,true,true);abStack.rotation.y=t*.15}
  s.userData.dust.rotation.y=t*.01},
 labels(m){if(m==='app'||m==='drug'){const L=[{t:'APP',s:'outer part (shape simplified)',p:V(-.5,4.7,0),c:'#c58be0'},{t:'Amyloid beta segment',s:'42 red beads',p:abB[8].position.clone(),c:'#ff5a5f'},{t:'Cell membrane',p:V(-3,.5,2.6),c:'#6aa8ff'},{t:'Inside the cell',p:V(-2.6,-1.5,2.2)}];
   if(m==='drug')L.push({t:'BACE inhibitor',s:'blocks β-secretase',p:drug.position.clone(),c:'#ffe14d'});
   else{if(ST.cut==='alpha'||ST.cut==='reset')L.push({t:'α-secretase',p:alpha.position.clone().add(V(.4,0,0)),c:'#3fe0a8'});if(ST.cut!=='alpha')L.push({t:'β-secretase (BACE1)',p:beta.position.clone().add(V(.4,0,0)),c:'#ffb23e'});L.push({t:'γ-secretase',s:'presenilin core',p:gam.position.clone().add(V(.7,abY(38),0)),c:'#e06cb0'})}
   return L}
  if(m==='fibril'){const p=abStack.userData.pos(30,0,25).applyMatrix4(abStack.matrixWorld);return[{t:'One Aβ42 molecule per layer',s:'PDB 7Q4B, residues 9–42',p:p,c:'#ff8a8d'},{t:'Second protofilament',p:abStack.userData.pos(10,1,5).applyMatrix4(abStack.matrixWorld)}]}
  if(m==='agg'){const L=[];const a=ST.agg;L.push({t:['Monomers','Oligomers','Protofibrils','Fibrils','Plaque core'][Math.round(a)],p:a>=3.5?V(0,1.8,0):st[Math.min(4,Math.round(a))][40].clone(),c:'#ff5a5f'});return L}
  return[]},
 cap:m=>m==='fibril'?'Real Cα backbone of Aβ42 Type I filaments (PDB 7Q4B), stacked 4.75 Å apart. Colors: blue +, red −, green hydrophobic.':m==='agg'?'Aβ molecules (red) assembling.':m==='drug'?'A BACE inhibitor (yellow) jams β-secretase: no cut, less Aβ, but worse cognition in trials.':ST.cut==='gamma'?'β then γ: Aβ is released into the fluid outside the cell; the AICD tail drops into the cytoplasm.':ST.cut==='beta'?'β-secretase releases the outer domains.':ST.cut==='alpha'?'α-secretase cuts inside Aβ: no Aβ can form.':'APP and its Aβ segment (red) in the membrane. Domains are schematic.'};
})();

/* ======================= FOLD ======================= */
(function(){
const s=scene(.025,.35);
const tauS=buildStack(TAUF,44,{tube:'#9a90c8',rise:4.75*FS,shift:2.4*FS}),abS=buildStack(ABF,24,{tube:'#c07a80'});s.add(tauS,abS);
const NR=TAUF.pts.length;
/* sequence string */
const seqG=new T.Group(),seqB=[];for(let i=0;i<NR;i++){const b=sph(.09,glow(cls(TAUF.seq[i]),.25),12);const a=i/(NR-1);b.position.set(-2.9+a*5.8,.45*Math.sin(a*Math.PI*2.2),0);seqG.add(b);seqB.push(b)}
seqG.add(tube(seqB.map(b=>b.position.clone()),.03,mat('#e8e2ff'),200));s.add(seqG);
/* secondary: parallel β-sheet + α-helix with real spacings (3.3 Å/res, 4.8 Å between strands; helix 1.5 Å rise, 100°/res, r 2.3 Å) */
const secG=new T.Group();const SS=.12;
for(let k=0;k<3;k++){const pts=[];for(let i=0;i<9;i++)pts.push(V(-2.4+i*3.3*SS,(i%2?.9:-.9)*SS*.6,-1+k*4.8*SS*2.2));secG.add(tube(pts,.035,mat('#3fe0a8'),60));pts.forEach(p=>{const b=sph(.07,glow('#3fe0a8',.2),10);b.position.copy(p);secG.add(b)});
  if(k<2)for(let i=0;i<9;i+=2){const l=new T.Line(new T.BufferGeometry().setFromPoints([pts[i].clone().add(V(0,0,.08)),pts[i].clone().add(V(0,0,4.8*SS*2.2-.08))]),new T.LineDashedMaterial({color:0xffffff,dashSize:.05,gapSize:.04,transparent:true,opacity:.8}));l.computeLineDistances();secG.add(l)}}
{const pts=[];for(let i=0;i<22;i++){const a=i*100*Math.PI/180;pts.push(V(-1.6+i*1.5*SS*1.6,Math.cos(a)*2.3*SS*1.6,1.6+Math.sin(a)*2.3*SS*1.6))}secG.add(tube(pts,.035,mat('#c58be0'),120));pts.forEach(p=>{const b=sph(.07,glow('#c58be0',.2),10);b.position.copy(p);secG.add(b)})}
s.add(secG);
/* fuzzy coat */
const FZ=26,FL=44*2*2,fz=inst(new T.SphereGeometry(.035,6,5),mat('#9a92b8',{transparent:true,opacity:.45,depthWrite:false}),FL*FZ);s.add(fz);
const fzw=[];for(let k=0;k<FL;k++){let p=V(0,0,0);const arr=[];for(let j=0;j<FZ;j++){p=p.clone().add(V(gauss()*.09,gauss()*.05,gauss()*.09));arr.push(p)}fzw.push(arr)}
/* tracers */
const TN=32,tr=inst(new T.CylinderGeometry(.2,.2,.05,6),glow('#ffb23e',1.6),TN+30);s.add(tr);
const trS=[...Array(TN+30)].map(()=>V((rnd()-.5)*9,(rnd()-.2)*8,(rnd()-.5)*9));
const cav=TAUF.pts.reduce((a,p)=>a.add(p),V(0,0,0)).multiplyScalar(1/NR);
const nm=sph(.55,mat('#3a2a20',{roughness:.9}),24);nm.position.set(3.4,1,2);s.add(nm);
let nL=30;
SC.fold={s,
 view:m=>({seq:{p:V(0,1.2,10.5),t:V(0,0,0)},sec:{p:V(1.2,3.2,4.4),t:V(0,0,.2)},layer:{p:V(0,8.5,.01),t:V(0,0,0)},stack:{p:V(10,6,10),t:V(0,2.8,0)},phf:{p:V(12.5,7.5,12.5),t:V(0,4,0)},fuzzy:{p:V(12.5,7.5,12.5),t:V(0,4,0)},compare:{p:V(0,8.5,12),t:V(0,2,0)},tracer:{p:V(11,7,11),t:V(0,3.2,0)}}[m]||{p:V(0,2,8),t:V(0,0,0)}),
 viewKey:m=>m,auto:m=>m==='phf'||m==='fuzzy'||m==='compare'||m==='tracer',
 update(t,dt,m){
  seqG.visible=m==='seq';secG.visible=m==='sec';
  const taOn=['layer','stack','phf','fuzzy','compare','tracer'].includes(m);tauS.visible=taOn;abS.visible=m==='compare';
  if(m==='seq')seqG.rotation.y=Math.sin(t*.3)*.25;
  if(taOn){const L=m==='layer'?1:m==='stack'?ST.layers:m==='compare'?24:m==='tracer'?32:44;nL+=(L-nL)*.12;const both=m!=='layer'&&m!=='stack';tauS.userData.set(Math.round(nL),both,m!=='layer');tauS.position.x=m==='compare'?-2.3:0;
    if(m==='layer')tauS.rotation.y=0;}
  if(m==='compare'){abS.userData.set(24,true,true);abS.position.set(2.6,0,0)}
  const fOn=m==='fuzzy';let z=0;
  for(let k=0;k<FL;k++){const l=k>>2,q=(k>>1)&1,e=k&1;const on=fOn&&l<44;const a=on?tauS.userData.pos(l,q,e?NR-1:0):null;for(let j=0;j<FZ;j++){if(on){const w=fzw[k][j];put(fz,z,a.clone().add(V(w.x+Math.sin(t*2+j+l)*.04,w.y,w.z)))}else put(fz,z,HID,1e-4);z++}}fz.instanceMatrix.needsUpdate=true;
  const trOn=m==='tracer';tr.visible=trOn;nm.visible=trOn&&ST.offt;
  if(trOn){const d=ST.dock?(performance.now()-ST.dock)/1000:-1;for(let i=0;i<TN+30;i++){let p,sc=1;
    if(i<TN){const tgt=cav.clone().applyQuaternion(layerQ(i,-.0175)).add(V(0,i*tauS.userData.S,0));const e=d<0?0:ease((d-i*.05)/1.5);p=trS[i].clone().lerp(tgt,e);if(e<1)p.y+=Math.sin(t*2+i)*.06}
    else if(i<TN+16){p=trS[i].clone();p.y+=Math.sin(t+i)*.2;sc=d<0?1:Math.max(.001,1-d/3)}
    else{if(ST.offt){const dd=V(Math.sin(i*2.1),Math.cos(i*1.3),Math.sin(i*.7)).normalize();p=nm.position.clone().add(dd.multiplyScalar(.6))}else{p=HID;sc=1e-4}}
    put(tr,i,p,sc)}tr.instanceMatrix.needsUpdate=true}},
 labels(m){const w=(p)=>p.clone().applyMatrix4(tauS.matrixWorld);
  if(m==='seq')return[{t:'VQIVYK',s:'residues 306–311',p:seqB[2].position.clone(),c:'#3fe0a8'},{t:'PGGG turn',s:'332–335',p:seqB[27].position.clone()},{t:'Residue 378',p:seqB[NR-1].position.clone()}];
  if(m==='sec')return[{t:'β-sheet',s:'strands H-bonded (dashes)',p:V(-1,.2,-.2),c:'#3fe0a8'},{t:'α-helix',s:'3.6 residues per turn',p:V(.5,.5,1.6),c:'#c58be0'}];
  if(m==='layer')return[{t:'VQIVYK starts the core',p:w(tauS.userData.pos(0,0,2)),c:'#3fe0a8'},{t:'PGGG turn',p:w(tauS.userData.pos(0,0,27))},{t:'Residue 378',p:w(tauS.userData.pos(0,0,NR-1))}];
  if(m==='stack')return[{t:'4.75 Å per layer',s:'hydrogen-bond rungs (white)',p:w(tauS.userData.pos(Math.round(nL*.6),0,40)),c:'#fff'},{t:'One tau molecule',s:'PDB 5O3L, residues 306–378',p:w(tauS.userData.pos(2,0,10)),c:'#e8e2ff'}];
  if(m==='phf'||m==='fuzzy')return[{t:'Protofilament 1',p:w(tauS.userData.pos(30,0,15))},{t:'Protofilament 2',p:w(tauS.userData.pos(12,1,15))}].concat(m==='fuzzy'?[{t:'Fuzzy coat',s:'disordered ends',p:w(tauS.userData.pos(20,0,0)).add(V(.3,0,.3)),c:'#9a92b8'}]:[]);
  if(m==='compare')return[{t:'Tau',s:'5O3L',p:w(tauS.userData.pos(23,0,20)),c:'#e8e2ff'},{t:'Aβ42',s:'7Q4B',p:abS.userData.pos(23,0,15).applyMatrix4(abS.matrixWorld),c:'#ffb0b3'}];
  if(m==='tracer'){const L=[{t:'Tracer molecules',s:'one per layer (schematic site)',p:w(cav.clone().applyQuaternion(layerQ(30,-.0175)).add(V(0,30*tauS.userData.S,0))),c:'#ffb23e'}];if(ST.offt)L.push({t:'Off-target',s:'e.g. neuromelanin',p:nm.position.clone(),c:'#c8a080'});return L}
  return[]},
 cap:m=>({seq:'Tau 306–378. Blue +, red −, green hydrophobic, white other.',sec:'Idealized geometry: 3.3 Å per residue in a strand, 4.8 Å between strands; helix rise 1.5 Å.',layer:'Real Cα backbone of one tau layer (PDB 5O3L), looking down the filament axis.',stack:'Identical layers stacked 4.75 Å apart. Rung lines join the same residue in neighboring layers.',phf:'Paired helical filament: two protofilaments related by symmetry, slowly twisting (twist rate approximate).',fuzzy:'Floppy tails of each molecule surround the ordered core.',compare:'Both cross-β; different folds.',tracer:ST.dock?'Tracers dock along the groove; unbound tracer fades as it washes out.':'Tracer molecules in circulation.'}[m]||'')};
})();

/* ======================= TAU / MICROTUBULE ======================= */
(function(){
const s=scene(.03,.35);const NM=.11;
const PF=13,MON=26,RAD=11.2*NM,mt=new T.Group();s.add(mt);
const tub=inst(new T.SphereGeometry(1,16,12),mat('#ffffff',{roughness:.4}),PF*MON),tails=inst(new T.SphereGeometry(.05,6,5),glow('#ff5a5f',.6),PF*MON);mt.add(tub,tails);
const mpos=(pf,i)=>{const a=pf/PF*6.283,x=(i*4.05+pf*12.15/PF-MON*2)*NM;return V(x,Math.cos(a)*RAD,Math.sin(a)*RAD)};
let k=0;for(let pf=0;pf<PF;pf++)for(let i=0;i<MON;i++){const p=mpos(pf,i),a=pf/PF*6.283;D.position.copy(p);D.scale.set(2.0*NM,2.25*NM,2.25*NM);D.quaternion.setFromAxisAngle(V(1,0,0),a);D.updateMatrix();tub.setMatrixAt(k,D.matrix);
  const isA=(i+(pf===0?0:0))%2===0;tub.setColorAt(k,col(isA?'#433d68':'#736a9e'));put(tails,k,V(p.x,Math.cos(a)*(RAD+.32),Math.sin(a)*(RAD+.32)));k++}
/* tau molecules: repeats along one protofilament ridge, projection domain outward */
const NTAU=7,MB=24,PJ=30,tauB=inst(new T.SphereGeometry(.06,10,8),glow('#3fe0a8',.45),NTAU*(MB+PJ)),ph=inst(new T.SphereGeometry(.07,10,8),glow('#ffd23e',.9),NTAU*12);s.add(tauB,ph);
const taus=[];for(let c=0;c<NTAU;c++){const pf=(c*2+1)%PF,i0=3+c*3,a=pf/PF*6.283;const mb=[];for(let j=0;j<MB;j++){const x=mpos(pf,i0).x+j*.66*NM;mb.push(V(x,Math.cos(a+.06*Math.sin(j))*(RAD+.42),Math.sin(a+.06*Math.sin(j))*(RAD+.42)))}
  const pj=[];let p=mb[0].clone(),dir=V(0,Math.cos(a),Math.sin(a));for(let j=0;j<PJ;j++){p=p.clone().add(dir.clone().multiplyScalar(.12)).add(V(gauss()*.07,gauss()*.07,gauss()*.07));pj.push(p)}
  taus.push({mb,pj,thr:5+c*.8,dr:V(gauss()*.8,2.4+rnd(),gauss()*.8),w:[...Array(MB+PJ)].map(()=>V(gauss(),gauss(),gauss()).multiplyScalar(.22))})}
/* growing filament with the real AD fold (Å->nm scale x2 for visibility) */
const FIB=V(0,3.6,0),fs=.011,ML=18;const fold=TAUF.pts.map(p=>p.clone().multiplyScalar(fs/FS*1.0));
const fibB=inst(new T.SphereGeometry(.035,8,6),glow('#9af5d3',.4),ML*fold.length);s.add(fibB);
const lay=(l,i)=>fold[i].clone().applyQuaternion(layerQ(l,-.0175)).add(FIB).add(V(0,l*4.75*fs,0));
const AbN=10,abs=[];for(let i=0;i<AbN;i++){const a=antibody(glow('#ffe14d',.5));a.scale.setScalar(1.3);s.add(a);abs.push(a)}
SC.tau={s,view:m=>({p:V(1.5,3.8,13),t:V(0,1.5,0)}),viewKey:()=>'mt',auto:()=>false,
 update(t,dt,m){mt.rotation.x=t*.05;tails.visible=true;
  const P=ST.phos,seeded=ST.seed>0;let z=0,zp=0,free=0;
  const R=new T.Quaternion().setFromAxisAngle(V(1,0,0),t*.05);
  for(let c=0;c<NTAU;c++){const T0=taus[c],d=sm(T0.thr,T0.thr+1.5,P);const join=seeded?sm(T0.thr+.4,T0.thr+2.2,P):0;if(d>.5)free++;
    const all=T0.mb.concat(T0.pj);
    for(let j=0;j<all.length;j++){let p=all[j].clone().applyQuaternion(R);const fp=p.clone().add(T0.dr.clone().multiplyScalar(d)).add(T0.w[j].clone().multiplyScalar(d*(1+.3*Math.sin(t*2+j))));
      let q=fp;if(join>0&&j<fold.length){const li=6+c;q=fp.lerp(lay(li,Math.min(fold.length-1,j*3%fold.length)),join)}
      put(tauB,z++,q)}
    const np=Math.round(Math.min(12,P*(.7+.05*c)));for(let q=0;q<12;q++){if(q<np){const j=MB+(q*7+c)%PJ;let p=all[j].clone().applyQuaternion(R);p.add(T0.dr.clone().multiplyScalar(d)).add(T0.w[j].clone().multiplyScalar(d));put(ph,zp++,p.add(V(0,.08,.05)))}else put(ph,zp++,HID,1e-4)}}
  tauB.instanceMatrix.needsUpdate=true;ph.instanceMatrix.needsUpdate=true;
  const nl=seeded?6+Math.round(NTAU*sm(6,11,P)):0;let f=0;for(let l=0;l<ML;l++)for(let i=0;i<fold.length;i++)put(fibB,f++,l<nl?lay(l,i):HID,l<nl?1:1e-4);fibB.instanceMatrix.needsUpdate=true;
  abs.forEach((a,i)=>{a.visible=m==='drug';if(m==='drug'){const c=taus[i%NTAU];const tg=c.pj[10].clone().applyQuaternion(R).add(c.dr.clone().multiplyScalar(sm(c.thr,c.thr+1.5,P)));const st=V(-6+i,6,2);const e=ease(((t*.25+i*.1)%1)*1.6);a.position.copy(st.lerp(tg,e));a.rotation.set(t+i,i,0)}})},
 labels(m){const R=new T.Quaternion().setFromAxisAngle(V(1,0,0),ST._t*.05||0);const L=[{t:'Microtubule',s:'13 protofilaments, 25 nm',p:V(-4,-1.2,1),c:'#c9c2e6'},{t:'Tau repeats',s:'along one protofilament',p:taus[1].mb[12].clone().applyQuaternion(R),c:'#3fe0a8'},{t:'Projection domain',p:taus[3].pj[20].clone().applyQuaternion(R),c:'#3fe0a8'}];
  if(ST.phos>4)L.push({t:'Phosphates',s:'−2 charge each',p:taus[0].pj[18].clone().applyQuaternion(R).add(taus[0].dr.clone().multiplyScalar(sm(taus[0].thr,taus[0].thr+1.5,ST.phos))),c:'#ffd23e'});
  else L.push({t:'Tubulin tails (−)',p:V(3.5,RAD+.3,0),c:'#ff5a5f'});
  if(ST.seed>0)L.push({t:'Growing filament',s:'real AD fold (5O3L)',p:FIB.clone().add(V(.4,.6,0)),c:'#9af5d3'});
  if(m==='drug')L.push({t:'Anti-tau antibodies',p:abs[0].position.clone(),c:'#ffe14d'});
  return L},
 cap:m=>m==='drug'?'Anti-tau antibodies (yellow) bind free tau; GSK-3 inhibitors would keep phosphates (yellow dots) low; antisense drugs mean fewer tau molecules to begin with.':ST.seed>0?'Free tau joins the seed\'s fold layer by layer.':ST.phos<4?'Tau held on by charge; tubulin α (darker) and β (lighter) dimers.':ST.phos<9?'Phosphates loosen tau; some molecules drift off.':'Hyperphosphorylated tau floats free.'};
})();

/* ======================= CELL ======================= */
(function(){
const s=scene(.04,.28);
const somaP=V(-3.3,.7,0),soma=sph(.6,glow('#7d6ec8',.12),32);soma.position.copy(somaP);s.add(soma);
const nuc=sph(.28,mat('#6a5aa8',{transparent:true,opacity:.6}),20);nuc.position.copy(somaP);s.add(nuc);soma.material.transparent=true;soma.material.opacity=.55;soma.material.depthWrite=false;
for(let k=0;k<7;k++){const a=k/7*6.283+.3,b=(rnd()-.5);const p0=somaP.clone();s.add(tube([p0,p0.clone().add(V(Math.cos(a)*.9,Math.sin(a)*.9,b*.5)),p0.clone().add(V(Math.cos(a)*1.7,Math.sin(a)*1.7,b)),p0.clone().add(V(Math.cos(a+.3)*2.4,Math.sin(a+.3)*2.3,b*1.3))],.05,mat('#6a5eb0'),40,8))}
const axC=new T.CatmullRomCurve3([V(-2.75,.55,0),V(-1,.95,.3),V(1,.25,-.2),V(3.1,.35,0)]);
s.add(new T.Mesh(new T.TubeGeometry(axC,80,.16,14,false),mat('#b9a8ff',{transparent:true,opacity:.18,depthWrite:false})));
for(let k=0;k<5;k++){const a=k/5*6.283,o=V(0,Math.cos(a)*.07,Math.sin(a)*.07);s.add(new T.Line(new T.BufferGeometry().setFromPoints(axC.getPoints(60).map(p=>p.clone().add(o))),new T.LineBasicMaterial({color:0xd7cfff,transparent:true,opacity:.7})))}
const TCN=5*46,tcoat=inst(new T.CylinderGeometry(.014,.014,.06,6),mat('#2fb886',{emissive:col('#1a7a58')}),TCN);s.add(tcoat);
{let q=0;for(let k=0;k<5;k++){const a=k/5*6.283;for(let j=0;j<46;j++){const u=.04+j*.02,p=axC.getPointAt(u),tg=axC.getTangentAt(u);const o=V(0,Math.cos(a)*.085,Math.sin(a)*.085);const qq=new T.Quaternion().setFromUnitVectors(V(0,1,0),tg);put(tcoat,q++,p.add(o),1,qq)}}tcoat.instanceMatrix.needsUpdate=true}
const ves=inst(new T.SphereGeometry(.045,10,8),glow('#ffffff',.5),24);s.add(ves);
const tangle=new T.Group();for(let k=0;k<14;k++){const pts=[];for(let j=0;j<6;j++)pts.push(somaP.clone().add(V(-.15+j*.07+gauss()*.03,-.25+j*.09,(k-7)*.02+gauss()*.03)));tangle.add(tube(pts,.012,glow('#3fe0a8',.9),16,5))}s.add(tangle);
const bout=sph(.28,glow('#7d6ec8',.15),24);bout.position.set(3.35,.35,0);s.add(bout);
const postC=[V(3.95,-1.6,.5),V(3.8,-.2,.2),V(3.85,.9,-.2),V(4.15,2.2,-.5)];const post=tube(postC,.13,mat('#5e52a8'),40);s.add(post);const pc=post.userData.curve;
const plq=new T.Group();plq.position.set(.6,-1.35,1.1);s.add(plq);
const core=sph(.32,glow('#ff5a5f',.55),24);plq.add(core);
const fibs=[];for(let k=0;k<60;k++){const d=V(gauss(),gauss(),gauss()).normalize();const l=new T.Line(new T.BufferGeometry().setFromPoints([d.clone().multiplyScalar(.25),d.clone().multiplyScalar(.6+rnd()*.4)]),new T.LineBasicMaterial({color:0xff7a7e,transparent:true,opacity:.75,blending:T.AdditiveBlending}));plq.add(l);fibs.push(l)}
const dys=[];for(let k=0;k<9;k++){const b=sph(.09+rnd()*.05,mat('#8f7cf0'),12);b.position.copy(V(gauss(),gauss()*.6,gauss()).normalize().multiplyScalar(.95));plq.add(b);dys.push(b)}
const micro=new T.Group();micro.position.set(1.8,-.85,1.6);s.add(micro);const mb=sph(.2,glow('#ffcf8a',.25),16);micro.add(mb);
for(let k=0;k<9;k++){const e=k<4?plq.position.clone().sub(micro.position).multiplyScalar(.55+k*.05).add(V(gauss()*.15,gauss()*.15,gauss()*.15)):V(gauss(),gauss(),gauss()).normalize().multiplyScalar(.7);micro.add(tube([V(0,0,0),e.clone().multiplyScalar(.5).add(V(gauss()*.08,gauss()*.08,0)),e],.025,mat('#ffcf8a'),12,5))}
const astro=new T.Group();astro.position.set(-1.3,-1.55,-.7);s.add(astro);astro.add(sph(.18,glow('#6aa8ff',.3),16));
for(let k=0;k<10;k++){const a=k/10*6.283;const e=k<4?V(-.6+k*.45,-.72,.7):V(Math.cos(a)*.7,Math.sin(a)*.6+.2,(rnd()-.5)*.6);astro.add(tube([V(0,0,0),e.clone().multiplyScalar(.5).add(V(0,.1,0)),e],.025,mat('#6aa8ff'),12,5))}
const vC=new T.CatmullRomCurve3([V(-7,-2.6,0),V(-2,-2.55,.2),V(2,-2.65,-.1),V(7,-2.6,0)]);
s.add(new T.Mesh(new T.TubeGeometry(vC,100,.42,24,false),mat('#8b2c3a',{transparent:true,opacity:.5,depthWrite:false,emissive:col('#2a0508')})));
const rbc=inst(new T.TorusGeometry(.09,.045,8,16),mat('#c0303a'),30);s.add(rbc);
const rings=[];for(let k=0;k<7;k++){const u=.2+k*.09,p=vC.getPointAt(u),tg=vC.getTangentAt(u);const r=new T.Mesh(new T.TorusGeometry(.44,.05,8,40),glow('#ff5a5f',.4));r.position.copy(p);r.lookAt(p.clone().add(tg));s.add(r);rings.push(r)}
const flow=inst(new T.SphereGeometry(.04,8,6),glow('#9fd3ff',.6),60);s.add(flow);const fl=[...Array(60)].map(()=>({u:rnd(),a:rnd()*6.283}));
const rel=inst(new T.SphereGeometry(.04,8,6),glow('#ff5a5f',.6),24);s.add(rel);
const seeds=inst(new T.SphereGeometry(.05,8,6),glow('#3fe0a8',.8),16);s.add(seeds);
const tauIn=inst(new T.SphereGeometry(.035,8,6),glow('#3fe0a8',.6),16);s.add(tauIn);
const abIn=inst(new T.SphereGeometry(.035,8,6),glow('#ff5a5f',.6),14);s.add(abIn);
const tags=inst(new T.SphereGeometry(.035,8,6),glow('#ffe14d',.8),10);s.add(tags);
const ed=inst(new T.SphereGeometry(.06,8,6),mat('#6ab8ff',{transparent:true,opacity:.4,depthWrite:false,emissive:col('#1a4a7a')}),70);s.add(ed);const edp=[...Array(70)].map(()=>({u:.2+Math.floor(rnd()*7)*.09,d:V(gauss(),Math.abs(gauss())+.3,gauss()).normalize(),r:rnd()}));
const mbl=inst(new T.SphereGeometry(.055,8,6),mat('#5a0008',{emissive:col('#300')}),10);s.add(mbl);
/* treatment props */
const AbM=glow('#ffe14d',.55),Ys=[];for(let i=0;i<22;i++){const y=antibody(AbM);s.add(y);Ys.push(y)}
const pf=[];for(let i=0;i<8;i++){const g=new T.Group();for(let j=0;j<7;j++){const b=sph(.045,glow('#ff5a5f',.6),8);b.position.set(j*.07,Math.sin(j)*.04,0);g.add(b)}g.userData.home=V(-1+i*.55,1.6+Math.sin(i)*.5,1.2+Math.cos(i)*.6);s.add(g);pf.push(g)}
const mrna=[];for(let i=0;i<7;i++){const pts=[];for(let j=0;j<8;j++)pts.push(somaP.clone().add(V(-.3+j*.08,.25*Math.sin(j+i)-.1+i*.05,(i-3)*.07)));const m=tube(pts,.012,glow('#ff9ad5',.8),20,5);s.add(m);mrna.push(m)}
const aso=inst(new T.SphereGeometry(.03,8,6),glow('#c58bff',.9),20);s.add(aso);
const li=inst(new T.SphereGeometry(.025,8,6),glow('#ffffff',.9),30);s.add(li);
const hspg=new T.Group();for(let i=0;i<9;i++){const p=pc.getPointAt(.15+i*.08);for(let k=0;k<3;k++){const d=V(-1,gauss()*.4,gauss()*.4).normalize();hspg.add(new T.Line(new T.BufferGeometry().setFromPoints([p.clone().add(V(-.12,0,0)),p.clone().add(V(-.12,0,0)).add(d.multiplyScalar(.25))]),new T.LineBasicMaterial({color:0x9fe0ff})))}}s.add(hspg);
const apoe=inst(new T.SphereGeometry(.07,10,8),glow('#6aa8ff',.6),9);s.add(apoe);
const ach=inst(new T.SphereGeometry(.03,8,6),glow('#fff2a8',.9),40);s.add(ach);const ache=inst(new T.SphereGeometry(.06,8,6),glow('#ff9a3a',.5),5);s.add(ache);
const H=(im,n)=>{for(let i=0;i<n;i++)put(im,i,HID,1e-4);im.instanceMatrix.needsUpdate=true};
const views={base:{p:V(.6,1.3,9),t:V(.2,-.5,0)},neuron:{p:V(-1.6,1.9,6.6),t:V(-1.2,.6,0)},synapse:{p:V(3,1.3,4.6),t:V(3.4,.2,0)},plaque:{p:V(1.6,-.1,5.4),t:V(.9,-1.1,1.1)},vessel:{p:V(-.6,-.9,5.6),t:V(-.6,-2.2,0)},link:{p:V(.6,1.3,9),t:V(.2,-.5,0)}};
const txv={lec:{p:V(1.6,2.6,7),t:V(.9,1.4,1.1)},don:{p:V(1.6,-.3,4),t:V(.9,-1.1,1.1)},aria:{p:V(.5,-.9,6.4),t:V(.3,-2.2,0)},tau:{p:V(3.4,1,3.6),t:V(3.5,.3,0)},aso:{p:V(-2.9,1.5,4.4),t:V(-3.2,.7,0)},gsk:{p:V(-2.9,1.5,4.4),t:V(-3.2,.7,0)},apoe:{p:V(3,.6,4.8),t:V(3.5,.2,0)},ache:{p:V(3.2,1.1,4.2),t:V(3.55,.3,0)},map:{p:V(.6,1.3,9.4),t:V(.2,-.5,0)}};
let pls=1;
SC.cell={s,view:m=>m==='tx'?txv[ST.tx]||txv.map:views[m]||views.base,viewKey:m=>m==='tx'?'tx'+ST.tx:m,auto:()=>false,
 update(t,dt,m){const lk=m==='link'?ST.lk:null,tx=m==='tx'?ST.tx:null,map=tx==='map';
  for(let i=0;i<24;i++){const u=((i/24)+t*.06)%1;put(ves,i,axC.getPointAt(u).add(V(0,Math.sin(i)*.06,Math.cos(i)*.06)))}ves.instanceMatrix.needsUpdate=true;
  const sp=ST.sleep?.16:.045,nf=ST.sleep&&m==='vessel'?60:25;for(let i=0;i<60;i++){if(i>=nf){put(flow,i,HID,1e-4);continue}const f=fl[i],u=(f.u+t*sp)%1;put(flow,i,vC.getPointAt(u).add(V(0,Math.cos(f.a)*.5,Math.sin(f.a)*.5)))}flow.instanceMatrix.needsUpdate=true;
  for(let i=0;i<30;i++){const u=((i/30)+t*.04)%1;put(rbc,i,vC.getPointAt(u).add(V(0,Math.sin(i*2)*.2,Math.cos(i*3)*.2)),1,new T.Quaternion().setFromEuler(new T.Euler(i,t+i,0)))}rbc.instanceMatrix.needsUpdate=true;
  const relN=tx==='ache'?0:24;for(let i=0;i<24;i++){if(i>=relN){put(rel,i,HID,1e-4);continue}const ph=((i/24)+t*.12)%1,d=V(Math.sin(i*2.3),Math.cos(i*1.7)-.6,Math.sin(i*3.1)).normalize();put(rel,i,bout.position.clone().add(V(.3,0,0)).add(d.multiplyScalar(ph*2.2)),ph<.9?1:1-(ph-.9)*10)}rel.instanceMatrix.needsUpdate=true;
  const gl=lk==='micro'||m==='plaque'||tx==='don'||tx==='lec';mb.material.emissive.copy(col('#ffcf8a')).multiplyScalar(gl?.4+.35*Math.sin(t*4):.25);
  soma.material.emissive.copy(col(lk==='kinase'||tx==='gsk'?'#ff5ab0':'#7d6ec8')).multiplyScalar(lk==='kinase'?.35+.25*Math.sin(t*5):.12);
  tangle.visible=m==='link'||m==='neuron'||tx==='gsk'||tx==='aso';
  for(let i=0;i<16;i++){const on=lk==='kinase'||lk==='compete'||tx==='gsk'||tx==='aso';if(!on){put(tauIn,i,HID,1e-4);continue}
    if(lk==='compete'){const u=(i/16)*.8+.1;put(tauIn,i,axC.getPointAt(u).add(V(0,.08+.12*(Math.sin(t*1.5+i)*.5+.5),0)))}else{const show=tx==='aso'?(i<16*(1-.7*sm(0,1,Math.sin(t*.5)*.5+.5))):true;put(tauIn,i,show?somaP.clone().add(V(Math.sin(i*2.1+t)*.4,Math.cos(i*1.3+t)*.4,Math.sin(i*.7)*.4)):HID,show?1:1e-4)}}tauIn.instanceMatrix.needsUpdate=true;
  if(tx==='gsk'){const k=Math.sin(t*.6)*.5+.5;tauIn.material.emissive.copy(col('#ff5ab0').lerp(col('#3fe0a8'),k)).multiplyScalar(.6);tauIn.material.color.copy(col('#ff5ab0').lerp(col('#3fe0a8'),k))}else{tauIn.material.color.set('#3fe0a8');tauIn.material.emissive.set('#3fe0a8').multiplyScalar(.6)}
  for(let i=0;i<14;i++){if(lk==='compete'){put(abIn,i,axC.getPointAt((i/14)*.8+.1).add(V(0,-.05,.06*Math.sin(i))))}else put(abIn,i,HID,1e-4)}abIn.instanceMatrix.needsUpdate=true;
  dys.forEach((b,i)=>{const on=lk==='niche';b.scale.setScalar(on?1.4+.2*Math.sin(t*3+i):1);b.material.color.set(on?'#3fe0a8':'#8f7cf0');b.material.emissive.set(on?'#0d5a40':'#000')});
  for(let i=0;i<16;i++){const on=lk==='niche'||lk==='hyper'||tx==='tau'||tx==='apoe';if(!on){put(seeds,i,HID,1e-4);continue}const src=lk==='niche'?plq.position.clone().add(dys[i%9].position):bout.position.clone();const ph=((i/16)+t*.15)%1;const tgt=lk==='niche'?pc.getPointAt(.3+.4*(i%5)/5):pc.getPointAt(.45);let p=src.clone().lerp(tgt,ph),sc=1;
    if(tx==='tau'&&i%2===0&&ph>.45){p=src.clone().lerp(tgt,.45);sc=Math.max(1e-4,1-(ph-.45)*3)}if(tx==='apoe'&&ph>.8){sc=Math.max(1e-4,1-(ph-.8)*8)}put(seeds,i,p,sc)}seeds.instanceMatrix.needsUpdate=true;
  for(let i=0;i<10;i++){if(lk==='micro')put(tags,i,pc.getPointAt(.35+i*.025).add(V(-.16,0,0)));else put(tags,i,HID,1e-4)}tags.instanceMatrix.needsUpdate=true;
  const dShr=tx==='don'?1-.45*sm(0,1,(t*.12)%1):1;pls+=(dShr-pls)*.05;core.scale.setScalar(pls*(lk==='micro'?1-.06*(1+Math.sin(t*2)):1));fibs.forEach(f=>f.scale.setScalar(pls));
  const ariaOn=tx==='aria';rings.forEach((r,i)=>r.material.emissive.copy(col('#ff5a5f')).multiplyScalar(ariaOn?.5+.4*Math.sin(t*3+i):.4));
  for(let i=0;i<70;i++){if(ariaOn){const e=edp[i],ph=(e.r+t*.08)%1;put(ed,i,vC.getPointAt(e.u).add(e.d.clone().multiplyScalar(.45+ph*1.1)),1+ph)}else put(ed,i,HID,1e-4)}ed.instanceMatrix.needsUpdate=true;
  for(let i=0;i<10;i++){if(ariaOn)put(mbl,i,vC.getPointAt(.2+(i%7)*.09).add(V(Math.sin(i*3)*.55,.55+.1*(i%3),Math.cos(i*3)*.55)));else put(mbl,i,HID,1e-4)}mbl.instanceMatrix.needsUpdate=true;
  /* antibodies */
  Ys.forEach((y,i)=>{y.visible=false});
  const showY=(i,p,r)=>{const y=Ys[i];y.visible=true;y.position.copy(p);y.rotation.set(r,r*1.3,0)};
  if(tx==='lec'||map){pf.forEach((g,i)=>{g.visible=true;const ph=((t*.08+i*.13)%1);const home=g.userData.home;const toM=micro.position.clone().add(V(0,.2,0));const p=ph<.55?home.clone().add(V(Math.sin(t+i)*.1,Math.cos(t*.7+i)*.1,0)):home.clone().lerp(toM,ease((ph-.55)/.45));g.position.copy(p);g.scale.setScalar(ph>.95?Math.max(.01,1-(ph-.95)*20):1);if(i<8)showY(i,p.clone().add(V(.25,.12,0)),t*.3+i)})}else pf.forEach(g=>g.visible=false);
  if(tx==='don'||map){for(let i=0;i<10;i++){const d=V(Math.sin(i*2.4)*Math.cos(i),Math.cos(i*2.4),Math.sin(i*2.4)*Math.sin(i)).normalize();showY(8+i,plq.position.clone().add(d.multiplyScalar(.36*pls+.1)),i)}}
  if(ariaOn){for(let i=0;i<14;i++){const r=rings[i%7];showY(i,r.position.clone().add(V(0,Math.cos(i)*.5,Math.sin(i)*.5)),t+i)}}
  if(tx==='tau'||map){for(let i=0;i<4;i++)showY(18+i,bout.position.clone().lerp(pc.getPointAt(.45),.45).add(V(0,(i-1.5)*.12,.1)),t+i)}
  if(tx==='apoe'){for(let i=0;i<4;i++)showY(18+i,pc.getPointAt(.25+i*.15).add(V(-.55,0,.1)),t*.5+i)}
  for(let i=0;i<9;i++){if(tx==='apoe'||map){const ph=((t*.15+i/9)%1);const tgt=pc.getPointAt(.15+(i%9)*.08).add(V(-.35,0,0));const st=tgt.clone().add(V(-1.4,(i-4)*.12,.3));put(apoe,i,ph<.6?st.clone().lerp(tgt,ph/.6):tgt.clone().lerp(st,(ph-.6)/.4))}else put(apoe,i,HID,1e-4)}apoe.instanceMatrix.needsUpdate=true;
  mrna.forEach((m2,i)=>{m2.visible=tx==='aso';if(tx==='aso'){const k=sm(0,1,Math.sin(t*.5)*.5+.5);m2.scale.setScalar(1);m2.material.opacity=1;m2.visible=i>=Math.round(7*k)}});
  for(let i=0;i<20;i++){if(tx==='aso'){const m2=mrna[i%7];put(aso,i,m2.visible?somaP.clone().add(V(-.3+(i%8)*.08,.25*Math.sin(i%8+(i%7))-.1+(i%7)*.05,((i%7)-3)*.07+.03)):HID)}else put(aso,i,HID,1e-4)}aso.instanceMatrix.needsUpdate=true;
  for(let i=0;i<30;i++){if(tx==='gsk'||map&&i<6)put(li,i,somaP.clone().add(V(Math.sin(i*1.3+t*.7)*.5,Math.cos(i*2.1+t*.5)*.5,Math.sin(i*.9)*.45)));else put(li,i,HID,1e-4)}li.instanceMatrix.needsUpdate=true;
  hspg.visible=tx==='apoe';
  const inhib=Math.sin(t*.4)>0;for(let i=0;i<40;i++){if(tx==='ache'){const ph=((i/40)+t*.3)%1;const life=inhib?1:.55;const p=bout.position.clone().add(V(.25+ph*.35,(i%7-3)*.06,(i%5-2)*.06));put(ach,i,ph<life?p:HID,ph<life?1:1e-4)}else put(ach,i,HID,1e-4)}ach.instanceMatrix.needsUpdate=true;
  for(let i=0;i<5;i++){if(tx==='ache')put(ache,i,bout.position.clone().add(V(.55,(i-2)*.12,.05)),inhib?.6:1);else put(ache,i,HID,1e-4)}ache.instanceMatrix.needsUpdate=true;
  ST._inhib=inhib},
 labels(m){const lk=m==='link'?ST.lk:null,tx=m==='tx'?ST.tx:null;
  if(m==='base'||m==='link'&&!lk)return[{t:'Neuron',s:'cell body + branches',p:somaP.clone().add(V(0,.6,0)),c:'#b9a8ff'},{t:'Axon',s:'output cable',p:axC.getPointAt(.55),c:'#d7cfff'},{t:'Plaque',s:'amyloid, between cells',p:plq.position.clone(),c:'#ff5a5f'},{t:'Microglia',s:'immune cell',p:micro.position.clone(),c:'#ffcf8a'},{t:'Astrocyte',s:'support cell',p:astro.position.clone(),c:'#6aa8ff'},{t:'Capillary',s:'tiny blood vessel',p:vC.getPointAt(.12).add(V(0,.4,0)),c:'#e05060'}];
  if(m==='neuron')return[{t:'Tangle',s:'tau bundle in the cell body',p:somaP.clone().add(V(0,-.1,0)),c:'#3fe0a8'},{t:'Microtubule tracks',s:'pale lines inside the axon',p:axC.getPointAt(.42).add(V(0,.07,0)),c:'#d7cfff'},{t:'Tau',s:'green coating on the tracks',p:axC.getPointAt(.3).add(V(0,-.085,0)),c:'#3fe0a8'},{t:'Cargo vesicles',s:'white dots',p:axC.getPointAt(.68),c:'#ffffff'},{t:'Dendrites',s:'input branches',p:somaP.clone().add(V(-1.4,1.4,0))}];
  if(m==='synapse')return[{t:'Axon terminal',p:bout.position.clone(),c:'#b9a8ff'},{t:'Aβ released',p:bout.position.clone().add(V(.8,-.5,.3)),c:'#ff5a5f'},{t:'Next neuron\'s dendrite',p:pc.getPointAt(.7),c:'#8f7cf0'}];
  if(m==='plaque')return[{t:'Amyloid core',p:plq.position.clone(),c:'#ff5a5f'},{t:'Microglia',p:micro.position.clone(),c:'#ffcf8a'},{t:'Damaged neurites',p:plq.position.clone().add(dys[2].position),c:'#8f7cf0'}];
  if(m==='vessel')return[{t:'Astrocyte',s:'end-feet on the vessel',p:astro.position.clone(),c:'#6aa8ff'},{t:'CAA',s:'amyloid in the vessel wall',p:rings[3].position.clone().add(V(0,.45,0)),c:'#ff5a5f'},{t:'Fluid draining out',p:vC.getPointAt(.75).add(V(0,.5,0)),c:'#9fd3ff'}];
  if(lk){const L={kinase:[{t:'Kinases active',s:'tau phosphorylated',p:somaP.clone(),c:'#ff5ab0'}],hyper:[{t:'Tau seeds released',p:bout.position.clone(),c:'#3fe0a8'}],niche:[{t:'Tau-filled neurites',p:plq.position.clone().add(dys[1].position),c:'#3fe0a8'},{t:'Plaque',p:plq.position.clone(),c:'#ff5a5f'}],micro:[{t:'Complement tags',p:pc.getPointAt(.4).add(V(-.2,0,0)),c:'#ffe14d'},{t:'Microglia',p:micro.position.clone(),c:'#ffcf8a'}],compete:[{t:'Aβ inside the axon',p:axC.getPointAt(.5),c:'#ff5a5f'},{t:'Tau displaced',p:axC.getPointAt(.3).add(V(0,.2,0)),c:'#3fe0a8'}]}[lk];return L.concat([{t:'Tangle',p:somaP.clone().add(V(0,-.2,0)),c:'#3fe0a8'}])}
  if(tx==='map')return[{t:'Lecanemab',s:'protofibrils',p:pf[2].position.clone(),c:'#ffe14d'},{t:'Donanemab',s:'plaque',p:plq.position.clone(),c:'#ffe14d'},{t:'Lithium · GSK-3',p:somaP.clone(),c:'#fff'},{t:'Anti-tau antibodies',p:Ys[18].position.clone(),c:'#ffe14d'},{t:'7C11 · APOE',p:pc.getPointAt(.3),c:'#6aa8ff'},{t:'BACE inhibitors',s:'at the synapse (failed)',p:bout.position.clone(),c:'#ff5a5f'}];
  if(tx){const L={lec:[{t:'Lecanemab',s:'binds protofibrils',p:Ys[1].position.clone(),c:'#ffe14d'},{t:'Protofibril',p:pf[3].position.clone(),c:'#ff5a5f'},{t:'Microglia engulf',p:micro.position.clone(),c:'#ffcf8a'}],don:[{t:'Donanemab',s:'coats plaque',p:Ys[9].position.clone(),c:'#ffe14d'},{t:'Plaque shrinking',p:plq.position.clone().add(V(0,-.4,0)),c:'#ff5a5f'},{t:'Microglia',p:micro.position.clone(),c:'#ffcf8a'}],aria:[{t:'Antibodies on vessel amyloid',p:rings[2].position.clone().add(V(0,.5,0)),c:'#ffe14d'},{t:'ARIA-E: fluid',p:vC.getPointAt(.5).add(V(0,1.1,0)),c:'#6ab8ff'},{t:'ARIA-H: microbleeds',p:vC.getPointAt(.38).add(V(0,.6,.5)),c:'#c0303a'}],tau:[{t:'Anti-tau antibodies',p:Ys[19].position.clone(),c:'#ffe14d'},{t:'Tau seeds',p:pc.getPointAt(.45),c:'#3fe0a8'}],aso:[{t:'Tau mRNA',p:somaP.clone().add(V(.2,.15,0)),c:'#ff9ad5'},{t:'Antisense drug',s:'BIIB080',p:somaP.clone().add(V(-.25,-.05,.2)),c:'#c58bff'}],gsk:[{t:'Lithium',s:'inhibits GSK-3β',p:somaP.clone().add(V(.45,.3,0)),c:'#fff'},{t:'Tau less phosphorylated',p:somaP.clone().add(V(-.3,-.3,0)),c:'#3fe0a8'}],apoe:[{t:'Heparan sulfate',s:'on the neuron surface',p:pc.getPointAt(.4).add(V(-.25,0,0)),c:'#9fe0ff'},{t:'APOE',p:V(2.6,0,.3),c:'#6aa8ff'},{t:'7C11 antibody',p:Ys[19].position.clone(),c:'#ffe14d'}],ache:[{t:ST._inhib?'With donepezil':'Without inhibitor',s:'acetylcholine (yellow dots)',p:bout.position.clone().add(V(.45,.2,0)),c:'#fff2a8'},{t:'Cholinesterase',p:bout.position.clone().add(V(.55,-.25,.05)),c:'#ff9a3a'}]}[tx];return L||[]}
  return[]},
 cap:m=>{if(m==='tx')return{lec:'Antibodies tag protofibrils; microglia carry them off.',don:'Antibodies coat the plaque; microglia clear it and it shrinks.',aria:'ARIA: antibodies inflame vessel walls; fluid (blue) and blood (dark red) leak.',tau:'Antibodies intercept tau seeds between neurons; some still get through.',aso:'Antisense drug binds tau mRNA; less tau is made.',gsk:'Lithium dampens GSK-3β; tau shifts from phosphorylated (pink) to normal (green).',apoe:'7C11 blocks APOE from docking on heparan sulfate; tau seed uptake falls.',ache:ST._inhib?'Inhibitor on: acetylcholine lingers longer in the synapse.':'Inhibitor off: the enzyme clears acetylcholine quickly.',map:'Every drug at its target.'}[ST.tx]||'';
  if(m==='link')return'Amyloid–tau mechanism in the tissue.';if(m==='vessel'&&ST.sleep)return'Deep sleep: fluid drains faster along the vessel.';return'Tissue scale, schematic: neuron, synapse, plaque, glia and a capillary with red blood cells.'}};
})();

/* ======================= PET ======================= */
(function(){
const s=scene(.02,.75);const RR=4.2,ND=72;
const ring=new T.Group();s.add(ring);
const det=inst(new T.BoxGeometry(.36,.3,1.2),mat('#1d3a4c',{roughness:.3,metalness:.3,emissive:col('#000')}),ND);ring.add(det);const fla=new Float32Array(ND);
for(let i=0;i<ND;i++){const a=i/ND*6.283;D.position.set(Math.cos(a)*RR,Math.sin(a)*RR,0);D.rotation.set(0,0,a);D.scale.setScalar(1);D.updateMatrix();det.setMatrixAt(i,D.matrix)}
const ho=new T.LineLoop(new T.BufferGeometry().setFromPoints([...Array(80)].map((_,i)=>V(Math.cos(i/80*6.283)*1.6,Math.sin(i/80*6.283)*1.9,0))),new T.LineBasicMaterial({color:0xb9a8ff,transparent:true,opacity:.6}));ring.add(ho);
const hd=new T.Mesh(new T.CircleGeometry(1,64),new T.MeshBasicMaterial({color:0xb9a8ff,transparent:true,opacity:.07,side:T.DoubleSide,depthWrite:false}));hd.scale.set(1.6,1.9,1);ring.add(hd);
const MAXL=4000,lp=new Float32Array(MAXL*6),lc=new Float32Array(MAXL*6);let nl=0;const lg=new T.BufferGeometry();lg.setAttribute('position',new T.BufferAttribute(lp,3));lg.setAttribute('color',new T.BufferAttribute(lc,3));lg.setDrawRange(0,0);
ring.add(new T.LineSegments(lg,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.3,blending:T.AdditiveBlending,depthWrite:false})));
const AN=8,ani=[],phot=inst(new T.SphereGeometry(.07,8,6),new T.MeshBasicMaterial({color:0xfff0b0}),AN*2),fl=inst(new T.SphereGeometry(.2,12,8),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9}),AN);ring.add(phot,fl);
const pw=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xffb23e}));ring.add(pw);
const src=()=>{const r=rnd();if(r<.42){const sx=rnd()<.5?-.6:.6;return[sx+gauss()*.16,-.45+gauss()*.2]}if(r<.8){const a=rnd()*6.283,k=.82+gauss()*.05;return[Math.cos(a)*1.45*k,Math.sin(a)*1.75*k]}for(;;){const x=(rnd()*2-1)*1.6,y=(rnd()*2-1)*1.9;if((x/1.6)**2+(y/1.9)**2<1)return[x,y]}};
const hit=(p,d)=>{const b=p[0]*d[0]+p[1]*d[1],c=p[0]**2+p[1]**2-RR*RR,t=-b+Math.sqrt(b*b-c);return[p[0]+d[0]*t,p[1]+d[1]*t]};
const di=q=>((Math.round(Math.atan2(q[1],q[0])/6.283*ND)%ND)+ND)%ND,inH=(x,y)=>(x/1.6)**2+(y/1.9)**2<1;
const addL=(a,b,c)=>{if(nl>=MAXL)return;lp.set([a[0],a[1],0,b[0],b[1],0],nl*6);lc.set([c.r,c.g,c.b,c.r,c.g,c.b],nl*6);nl++;lg.setDrawRange(0,nl*2);lg.attributes.position.needsUpdate=true;lg.attributes.color.needsUpdate=true};
const CT=col('#cfc6ff'),CS=col('#ffb23e'),CR=col('#ff5a5f');let clock=0;
function ev(anim){const sp=src(),pos=[sp[0]+gauss()*.05,sp[1]+gauss()*.05],th=rnd()*6.283,d1=[Math.cos(th),Math.sin(th)],d2=[-d1[0],-d1[1]];let h1=hit(pos,d1),h2=hit(pos,d2),type='t',kink=null;
  if(ST.errs&&rnd()<.3){const u=rnd()*.8,sc=[pos[0]+d1[0]*u*1.6,pos[1]+d1[1]*u*1.6];if(inH(sc[0],sc[1])){const an=(rnd()<.5?1:-1)*(.35+rnd()*1.2),nd=[d1[0]*Math.cos(an)-d1[1]*Math.sin(an),d1[0]*Math.sin(an)+d1[1]*Math.cos(an)];h1=hit(sc,nd);kink=sc;type=ST.ewin&&rnd()<.8?'x':'s'}}
  let tp=null;if(ST.tof&&type!=='x'){const L=Math.hypot(h2[0]-h1[0],h2[1]-h1[1]),ux=(h2[0]-h1[0])/L,uy=(h2[1]-h1[1])/L;let b=pos;if(type==='s'){const pr=(pos[0]-h1[0])*ux+(pos[1]-h1[1])*uy;b=[h1[0]+ux*pr,h1[1]+uy*pr]}const e=gauss()*.2;tp=[b[0]+ux*e,b[1]+uy*e]}
  if(type!=='x')addL(h1,h2,type==='t'?CT:CS);ST.onLOR&&ST.onLOR(h1,h2,type,tp);fla[di(h1)]=1;fla[di(h2)]=1;if(anim&&window.AU)AU.ping();
  if(ST.errs&&rnd()<.12){const a=rnd()*6.283,b=rnd()*6.283,q1=[Math.cos(a)*RR,Math.sin(a)*RR],q2=[Math.cos(b)*RR,Math.sin(b)*RR];addL(q1,q2,CR);ST.onLOR&&ST.onLOR(q1,q2,'r',ST.tof?[(q1[0]+q2[0])/2+gauss()*.5,(q1[1]+q2[1])/2+gauss()*.5]:null)}
  if(anim&&ani.length<AN){const w=[[sp[0],sp[1]]];for(let k=0;k<5;k++){const l=w[w.length-1];w.push([l[0]+gauss()*.05,l[1]+gauss()*.05])}w.push(pos);ani.push({t0:clock,pos,h1,h2,kink,w})}}
/* micro world: nucleus, positron, annihilation */
const micro=new T.Group();s.add(micro);
const nucG=new T.Group();micro.add(nucG);const nuc=[];for(let i=0;i<18;i++){const p=V(gauss(),gauss(),gauss()).normalize().multiplyScalar(Math.cbrt(rnd())*.55);const b=sph(.2,glow(i<9?'#ff5a5f':'#6aa8ff',.25),16);b.position.copy(p);nucG.add(b);nuc.push(b)}
const shell=sph(1.9,new T.MeshBasicMaterial({color:0x6a5aa8,transparent:true,opacity:.025,depthWrite:false}),32);micro.add(shell);
const pos=sph(.12,glow('#ffb23e',2.2),16);micro.add(pos);const neu=sph(.05,glow('#ffffff',1.5),8);micro.add(neu);const ele=sph(.11,glow('#6aa8ff',2),16);micro.add(ele);
const trailG=new T.BufferGeometry(),trail=new T.Line(trailG,new T.LineBasicMaterial({color:0xffb23e,transparent:true,opacity:.9}));micro.add(trail);
const sparks=inst(new T.SphereGeometry(.04,8,6),glow('#9fd3ff',1.5),40);micro.add(sparks);
const flash=sph(.5,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0}),24);micro.add(flash);
const g1=sph(.1,glow('#fff0b0',2.5),12),g2=g1.clone();micro.add(g1,g2);
const guide=(a,b,c)=>{const l=new T.Line(new T.BufferGeometry().setFromPoints([a,b]),new T.LineDashedMaterial({color:c,dashSize:.12,gapSize:.1,transparent:true,opacity:.45}));l.computeLineDistances();micro.add(l);return l};
const PD=V(4.5,1.2,.6),NUD=V(-3,2.5,-1),EA=V(-2.6,.5,0),EB=V(2.6,-.5,0),GD=V(3.4,.75,0);
const gPos=guide(V(0,0,0),PD,0xffb23e),gNeu=guide(V(0,0,0),NUD,0xffffff),gA=guide(EA,V(0,0,0),0xffb23e),gB=guide(EB,V(0,0,0),0x6aa8ff),gG1=guide(V(0,0,0),GD.clone().multiplyScalar(2),0xfff0b0),gG2=guide(V(0,0,0),GD.clone().multiplyScalar(-2),0xfff0b0);
const zig=[];{let p=V(0,0,0),d=V(1,.2,0).normalize(),L=.7;for(let i=0;i<34;i++){zig.push(p.clone());d=d.clone().add(V(gauss()*.5,gauss()*.5,gauss()*.3)).normalize();p=p.clone().add(d.clone().multiplyScalar(L));L*=.93}}
let lastR=0;
SC.pet={s,view:m=>m==='ring'?{p:V(0,-2.8,14.5),t:V(0,-.1,0)}:m==='decay2'?{p:V(1.8,1.5,7.5),t:V(2,.4,0)}:m==='annih'?{p:V(0,.6,9.5),t:V(0,0,0)}:{p:V(1,.9,8.5),t:V(.6,.5,0)},viewKey:m=>m,auto:()=>false,
 update(t,dt,m){clock=t;const isR=m==='ring';ring.visible=isR;micro.visible=!isR;
  if(isR){if(ST.petReset!==lastR){lastR=ST.petReset;nl=0;lg.setDrawRange(0,0)}let n=Math.min(ST.fire,400);if(n>0){ST.fire-=n;for(let i=0;i<n;i++)ev(i<3)}if(ST.auto){this._a=(this._a||0)+dt*40;while(this._a>=1){this._a--;ev(rnd()<.12)}}
    for(let i=0;i<ND;i++){fla[i]*=.9;det.setColorAt(i,col('#1d3a4c').lerp(col('#fff0b0'),Math.min(1,fla[i])))}det.instanceColor.needsUpdate=true;
    const pwp=[];for(let i=0;i<AN;i++){const a=ani[i];if(!a){put(phot,i*2,HID,1e-4);put(phot,i*2+1,HID,1e-4);put(fl,i,HID,1e-4);continue}const e=t-a.t0,wk=Math.min(1,e/.35);
      for(let k=0;k<a.w.length-1;k++)if(k/(a.w.length-1)<wk)pwp.push(V(a.w[k][0],a.w[k][1],.05),V(a.w[k+1][0],a.w[k+1][1],.05));
      const f=(e-.35)/.45;put(fl,i,V(a.pos[0],a.pos[1],.05),f>0&&f<.4?1-f*2:1e-4);
      if(f>0&&f<1){const g=ease(f),p2=[a.pos[0]+(a.h2[0]-a.pos[0])*g,a.pos[1]+(a.h2[1]-a.pos[1])*g];let p1;if(a.kink){const l1=Math.hypot(a.kink[0]-a.pos[0],a.kink[1]-a.pos[1]),l2=Math.hypot(a.h1[0]-a.kink[0],a.h1[1]-a.kink[1]),dd=g*(l1+l2);p1=dd<l1?[a.pos[0]+(a.kink[0]-a.pos[0])*dd/l1,a.pos[1]+(a.kink[1]-a.pos[1])*dd/l1]:[a.kink[0]+(a.h1[0]-a.kink[0])*(dd-l1)/l2,a.kink[1]+(a.h1[1]-a.kink[1])*(dd-l1)/l2]}else p1=[a.pos[0]+(a.h1[0]-a.pos[0])*g,a.pos[1]+(a.h1[1]-a.pos[1])*g];put(phot,i*2,V(p1[0],p1[1],.05));put(phot,i*2+1,V(p2[0],p2[1],.05))}else{put(phot,i*2,HID,1e-4);put(phot,i*2+1,HID,1e-4)}
      if(e>1.2)ani.splice(i,1)}phot.instanceMatrix.needsUpdate=true;fl.instanceMatrix.needsUpdate=true;pw.geometry.setFromPoints(pwp);return}
  /* micro modes */
  nucG.visible=m==='decay';shell.visible=m==='decay';nucG.rotation.y=t*.3;nucG.rotation.x=t*.2;
  pos.visible=neu.visible=ele.visible=g1.visible=g2.visible=trail.visible=false;flash.material.opacity=0;H(sparks,40);
  if(m==='decay'){const c=(t%4)/4;nuc.forEach((b,i)=>b.scale.setScalar(1));const k=nuc[2];k.material.color.set(c<.3?'#ff5a5f':'#6aa8ff');k.material.emissive.copy(k.material.color).multiplyScalar(c>.25&&c<.4?2:.25);
    if(c>.3){const e=(c-.3)/.7;pos.visible=true;neu.visible=true;pos.position.copy(PD.clone().multiplyScalar(e));neu.position.copy(NUD.clone().multiplyScalar(e))}}
  if(m==='decay2'){const c=(t%5)/5,n=Math.max(2,Math.floor(c*1.2*zig.length));const pts=zig.slice(0,Math.min(zig.length,n));trail.visible=true;trailG.setFromPoints(pts);pos.visible=true;pos.position.copy(pts[pts.length-1]);for(let i=0;i<Math.min(40,pts.length);i++){const p=pts[i],age=(n-i)*.03;put(sparks,i,p.clone().add(V(Math.sin(i*7),Math.cos(i*5),Math.sin(i*3)).multiplyScalar(age*.8)),Math.max(1e-4,1-age))}sparks.instanceMatrix.needsUpdate=true}
  gPos.visible=gNeu.visible=m==='decay';gA.visible=gB.visible=gG1.visible=gG2.visible=m==='annih';
  if(m==='annih'){const c=(t%8)/8;if(c<.55){const e=c/.55;const near=sm(.7,1,e);pos.visible=ele.visible=true;const a=e*9,r=.35*near;pos.position.copy(EA.clone().multiplyScalar(1-e)).add(V(Math.cos(a)*r,Math.sin(a)*r,0));ele.position.copy(EB.clone().multiplyScalar(1-e)).add(V(-Math.cos(a)*r,-Math.sin(a)*r,0))}else{const e=(c-.55)/.45;flash.material.opacity=Math.max(0,1-e*5);flash.scale.setScalar(1+e*3);g1.visible=g2.visible=true;g1.position.copy(GD.clone().multiplyScalar(e*2));g2.position.copy(GD.clone().multiplyScalar(-e*2))}}
  },
 labels(m){if(m==='ring')return[{t:'Detector ring',s:'LYSO scintillation crystals',p:V(0,RR+.7,0),c:'#9fd3ff'},{t:'Head with tracer',p:V(1.2,1.6,0),c:'#b9a8ff'},{t:'Lines of response',p:V(2.2,-2.4,0),c:'#cfc6ff'}];
  if(m==='decay')return[{t:'F-18 nucleus',s:'9 protons (red), 9 neutrons (blue)',p:V(-.3,.5,0),c:'#ff8a8d'},{t:'Positron (antimatter electron)',s:'path shown dashed',p:PD.clone().multiplyScalar(.6),c:'#ffb23e'},{t:'Neutrino',s:'escapes, undetected',p:NUD.clone().multiplyScalar(.6),c:'#fff'}];
  if(m==='decay2')return[{t:'Positron path',s:'about 0.6 mm in tissue',p:zig[8],c:'#ffb23e'},{t:'Knocked electrons',s:'ionizing collisions',p:zig[4].clone().add(V(0,.4,0)),c:'#9fd3ff'}];
  if(m==='annih')return g1.visible?[{t:'Gamma ray, 511 keV',p:GD.clone().multiplyScalar(.95),c:'#fff0b0'},{t:'Gamma ray, 511 keV',s:'opposite direction',p:GD.clone().multiplyScalar(-.95),c:'#fff0b0'}]:[{t:'Positron',s:'antimatter',p:EA.clone().multiplyScalar(.75),c:'#ffb23e'},{t:'Electron',s:'ordinary matter',p:EB.clone().multiplyScalar(.75),c:'#6aa8ff'}];
  return[]},
 cap:m=>({decay:'Schematic, not to scale: a nucleus is ~10⁻¹⁴ m across.',decay2:'Path drawn magnified; the positron is nearly stopped after about 0.6 mm.',annih:'Mass becomes light: E = mc² = 511 keV per particle.',ring:'Orange lines: scattered photons. Red: random coincidences.'}[m]||'')};
function H(im,n){for(let i=0;i<n;i++)put(im,i,HID,1e-4);im.instanceMatrix.needsUpdate=true}
})();

/* ======================= LOOP, LABELS, CAMERA ======================= */
let cur=null,curKey=null,tw=null,last=performance.now(),t0=last,fading=0,pending=null;
const desk=()=>innerWidth>=900;
function size(){const w=stage.clientWidth,h=stage.clientHeight;R.setSize(w,h,false);if(comp){comp.setSize(w,h);bloom.resolution.set(w*(mob?.35:.5),h*(mob?.35:.5))}cam.aspect=w/h;offset();cam.updateProjectionMatrix();if(cur&&SC[cur]&&curKey!==null)goView(SC[cur].view(ST.mode),true)}
const cardL=()=>{if(!desk()||ST.explore)return 0;const c=document.querySelector('.card');const w=c?c.getBoundingClientRect().width:440;return Math.max(16,innerWidth*.03)+w+24};
function offset(){const w=stage.clientWidth,h=stage.clientHeight;if(ST.explore){cam.clearViewOffset();return}if(desk())cam.setViewOffset(w,h,-cardL()/2,0,w,h);else cam.setViewOffset(w,h,0,-22,w,h)}
const fitK=()=>{const W=stage.clientWidth,H=stage.clientHeight;if(ST.explore)return 1;if(desk()){const av=(W-cardL())/H;return Math.max(1,.98/av)}return Math.max(.95,1.05/(W/H))};
new ResizeObserver(size).observe(stage);
function goView(v,inst){const p=v.p.clone(),tg=v.t.clone();p.sub(tg).multiplyScalar(fitK()).add(tg);if(inst){cam.position.copy(p);ctl.target.copy(tg);tw=null}else tw={a:cam.position.clone(),b:p,ta:ctl.target.clone(),tb:tg,t:0}}
/* labels */
const pool=[];const getEl=i=>{if(!pool[i]){const d=document.createElement('div');labs.appendChild(d);pool[i]=d}return pool[i]};
function drawLabels(list){const W=stage.clientWidth,Hh=stage.clientHeight,dk=desk()&&!ST.explore,out=[];const tmp=V(0,0,0);
  for(const l of list){tmp.copy(l.p).project(cam);if(tmp.z>1||Math.abs(tmp.x)>1.02||Math.abs(tmp.y)>1.02)continue;let vis=1;if(l.n){const dir=cam.position.clone().sub(l.p).normalize();if(l.n.dot(dir)<-.05)vis=.45}out.push({l,sx:(tmp.x+1)/2*W,sy:(1-tmp.y)/2*Hh,vis})}
  const L0=cardL(),cx=dk?(L0+W)/2:W*.5,off=dk?56:34;out.forEach(o=>{o.side=o.sx<cx?-1:1;o.ly=o.sy-(dk?26:20)});
  out.sort((a,b)=>a.ly-b.ly);for(let i=1;i<out.length;i++)for(let j=0;j<i;j++)if(out[j].side===out[i].side&&Math.abs(out[i].ly-out[j].ly)<38)out[i].ly=out[j].ly+38;
  const top=dk?64:58,bot=dk?Hh-40:Hh-6;
  let svg='';out.forEach((o,i)=>{const e=getEl(i);const txt=o.l.t+(o.l.s?'<i>'+o.l.s+'</i>':'');if(e._h!==txt){e.innerHTML=txt;e._h=txt}e.style.display='';e.style.borderColor=o.l.c||'rgba(255,255,255,.2)';
    const w=e.offsetWidth,h=e.offsetHeight;let lx=o.side<0?o.sx-off-w:o.sx+off;const minX=dk?L0+8:8;lx=Math.max(minX,Math.min(W-w-8,lx));let ly=Math.max(top,Math.min(bot-h,o.ly-h/2));
    e.style.transform=`translate(${lx|0}px,${ly|0}px)`;e.style.left='0';e.style.top='0';e.style.opacity=o.vis;
    const ex=lx+(o.sx<lx?0:w),ey=ly+h/2;const c=o.l.c||'#ffffff';svg+=`<path d="M${o.sx|0},${o.sy|0}L${((o.sx+ex)/2)|0},${ey|0}L${ex|0},${ey|0}" fill="none" stroke="${c}" stroke-opacity="${.75*o.vis}" stroke-width="1.2"/><circle cx="${o.sx|0}" cy="${o.sy|0}" r="3.5" fill="${c}" fill-opacity="${o.vis}"/><circle cx="${o.sx|0}" cy="${o.sy|0}" r="7" fill="none" stroke="${c}" stroke-opacity="${.4*o.vis}"/>`});
  for(let i=out.length;i<pool.length;i++)pool[i].style.display='none';ov.innerHTML=svg}
let exp=null;
function frame(now){requestAnimationFrame(frame);if(document.hidden)return;
  const dt=Math.min(.05,(now-last)/1000);last=now;const t=(now-t0)/1000;ST._t=t;
  if(ST.scene!==cur&&!pending){if(cur===null){cur=ST.scene;curKey=null}else{pending=ST.scene;fade.style.opacity=1;setTimeout(()=>{cur=pending;pending=null;curKey=null;fade.style.opacity=0},360)}}
  const S=SC[cur];if(!S)return;const m=ST.mode;
  if(exp!==ST.explore){exp=ST.explore;ctl.enableZoom=exp;ctl.enablePan=false;cv.style.pointerEvents=(exp||!mob)?'auto':'none';offset();cam.updateProjectionMatrix();curKey=curKey?curKey+'~':curKey}
  const vk=cur+'|'+(S.viewKey?S.viewKey(m):m);if(vk!==curKey){const inst=curKey===null;curKey=vk;goView(S.view(m),inst)}
  if(tw){if(!tw.sa){tw.sa=new T.Spherical().setFromVector3(tw.a.clone().sub(tw.ta));tw.sb=new T.Spherical().setFromVector3(tw.b.clone().sub(tw.tb));let d=tw.sb.theta-tw.sa.theta;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;tw.dth=d}
    tw.t=Math.min(1,tw.t+dt/1.8);const e=ease(tw.t);ctl.target.lerpVectors(tw.ta,tw.tb,e);const sp=new T.Spherical(tw.sa.radius+(tw.sb.radius-tw.sa.radius)*e,tw.sa.phi+(tw.sb.phi-tw.sa.phi)*e,tw.sa.theta+tw.dth*e);sp.radius*=1+.12*Math.sin(Math.PI*e);cam.position.setFromSpherical(sp).add(ctl.target);if(tw.t>=1)tw=null}
  ctl.autoRotate=!!S.auto(m)&&!tw&&!ST.explore;ctl.update();
  S.update(t,dt,m);if(S.s.userData.dust)S.s.userData.dust.rotation.y=t*.01;
  const base=cam.position.clone();if(!ST.explore&&!tw){cam.position.x+=Math.sin(t*.21)*.05;cam.position.y+=Math.sin(t*.17)*.04}
  cam.updateMatrixWorld();S.s.updateMatrixWorld();
  if(comp){comp.passes[0].scene=S.s;bloom.strength+=((S.s.userData.bloom||.5)-bloom.strength)*.1;comp.render()}else R.render(S.s,cam);
  drawLabels(S.labels(m)||[]);cam.position.copy(base);
}
size();requestAnimationFrame(frame);
}
}
