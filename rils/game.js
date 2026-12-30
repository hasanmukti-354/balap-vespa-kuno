/* ---------- lintasan ---------- */
let segs=[],TL=0,ents=[],T,bg=[];
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function build(i){
 T=TRACKS[i];const r=rnd(T.seed);segs=[];ents=[];let y=0;
 const add=(n,c,dy)=>{const y0=y,n3=n/3;for(let k=0;k<n;k++){const e=k<n3?k/n3:k>n-n3?(n-k)/n3:1;segs.push({c:c*e*e*(3-2*e),y:y0+dy*(1-Math.cos(Math.PI*k/n))/2,o:[],e:[]})}y+=dy};
 add(90,0,0);let last=1;
 for(let k=0;k<11;k++){const s=r()<.7?-last:last;last=s;add(70+r()*60|0,s*(1.6+r()*2.9)*T.curve*(k%3==2?.5:1),(k%2?-1:1)*(600+r()*1900)*T.hill);if(r()<.5)add(30+r()*30|0,0,0)}
 add(110,0,-y);add(40,0,0);
 TL=segs.length*SEG;
 segs[PZ/SEG|0].o.push(['gapura',0]);
 let bendera=0; // urutan ganjil merah putih, genap T-RIDE
 segs.forEach((s,n)=>{
  if(T.night?n%7==0:n%5==0){for(const d of[-1,1]){if(T.sea&&d<0&&r()<.75)continue;let p=T.props[r()*T.props.length|0];if(p==='umbul'&&++bendera%2===0)p='tride';s.o.push([p,d*({gedung:2.3,warung:1.75,teh:1.65,tride:1.45}[p]||1.35)+d*r()*({umbul:.1,tride:.1,lampu:0}[p]??1.1)])}}
  if(Math.abs(s.c)>2.4&&n%9==0)s.o.push([s.c>0?'panahR':'panahL',s.c>0?-1.25:1.25]);
 });
 for(let n=110;n<segs.length-60;n+=34+r()*22|0){const q=r();ents.push({t:q<.42?'lubang':'oli',z:n*SEG,x:r()*1.5-.75,v:0})}
 for(let k=0,q=LEVELS[lv].traffic;k<q;k++){const a=r()<.55;ents.push({t:a?'angkot':'becak',z:(130+k*(segs.length-200)/q)*SEG,x:[-.6,0,.6][r()*3|0],v:a?5200+r()*900:2500})}
 // latar: 2 lapis yang bisa diulang
 const W=1600,tile=(f)=>mk(W,300,f);
 bg=[tile(x=>{const v=(a,w,h)=>{for(const o of[-W,0,W]){P(x,`M${a-w+o} 300 C${a-w*.35+o} 270 ${a-30+o} ${310-h} ${a-16+o} ${300-h} Q${a+o} ${308-h} ${a+16+o} ${300-h} C${a+30+o} ${310-h} ${a+w*.35+o} 270 ${a+w+o} 300Z`,T.far);P(x,`M${a+16+o} ${300-h} C${a+30+o} ${310-h} ${a+w*.35+o} 270 ${a+w+o} 300 H${a+40+o} Q${a+34+o} ${340-h} ${a+4+o} ${306-h}Z`,'#0000001c')}};v(380,420,215);v(860,330,140);v(1290,420,185)}),
  tile(x=>{if(T.night){const q=rnd(5);for(let a=0;a<W;){const w=40+q()*60|0,h=40+q()*80|0;R(x,a,300-h,w+1,h,0,T.mid);if(q()<.3)P(x,`M${a} ${300-h} L${a+w/2} ${270-h} L${a+w} ${300-h}Z`,T.mid);for(let k=0;k<5;k++)if(q()<.6)R(x,a+6+q()*(w-14),310-h+q()*(h-20),5,8,0,'#ffcf6e');a+=w}}
   else{x.fillStyle=T.mid;x.beginPath();x.moveTo(0,300);for(let a=0;a<=W;a+=8){const u=a/W*Math.PI*2;x.lineTo(a,250-26*Math.sin(u*3)-15*Math.sin(u*7+1)-(T.sea?-30:8*Math.sin(u*16)))}x.lineTo(W,300);x.fill()}})];
}

/* ---------- keadaan ---------- */
let sc=store.get('sc',0)%3||0,tr=store.get('tr',0)%3||0,lv=[0,1,2].includes(store.get('lv',1))?store.get('lv',1):1,mode='menu',W=0,H=0,DPR=1,U=0,SY=0,HZ=0;
let me,riv=[],time=0,cd=0,bgx=0,shake=0,done=[],msgT=0,prev=0,acc=0,tick=0;
const key={left:0,right:0,up:0,down:0,boost:0};
const mod=(a,b)=>((a%b)+b)%b,seg=z=>segs[mod(Math.floor(z/SEG),segs.length)];
const fmt=t=>`${t/60|0}:${(t%60).toFixed(2).padStart(5,'0')}`;
function reset(){
 me={d:0,x:.45,v:0,oil:40,hit:0,lean:0,lap0:0,bestLap:0,lap:1,boost:0};time=0;done=[];bgx=0;
 riv=RIVALS.map((r,i)=>({r,d:260+i*230,x:i%2?.4:-.4,tx:i%2?.4:-.4,v:0,pace:(10150+i*230)*LEVELS[lv].pace,ph:i*1.7}));
 for(const e of ents)e.off=0;
}
const say=(t,s=1.1)=>{$('msg').textContent=t;msgT=s};

function step(dt){
 tick+=dt;
 if(mode==='menu'){me.d+=5200*dt;me.v=5200;bgx+=seg(me.d).c*5200*dt*.000022;moveTraffic(dt);return}
 if(mode==='count'){const b=Math.ceil(cd);cd-=dt;const n=Math.ceil(cd);if(n!==b){if(n>0){say(n);beep(440,.15)}else{say('Gaspol!');beep(880,.4);mode='race'}}return}
 if(mode!=='race'&&mode!=='after')return;
 if(mode==='race')time+=dt;
 const K=SCOOTS[sc],s=seg(me.d),pct=me.v/K.top,auto=touch&&!key.down;
 const st=mode==='race'?key.right-key.left:0;
 me.boost=key.boost&&me.oil>0&&mode==='race'&&me.v>1500;
 const top=me.boost?K.top*1.24:K.top;
 if(mode==='after')me.v=Math.max(0,me.v-4200*dt);
 else if(key.down)me.v-=9500*dt;
 else if(key.up||auto||me.boost)me.v+=(me.boost?2.1:1)*K.acc*(1.12-me.v/top)*dt*(me.v<top?1.25:0);
 else me.v-=2600*dt;
 if(me.v>top)me.v-=3000*dt;
 if(me.boost)me.oil=Math.max(0,me.oil-26*dt);
 if(Math.abs(me.x)>1.02&&me.v>3600)me.v-=8500*dt;
 me.v=Math.max(0,me.v);
 me.x+=st*K.grip*1.75*Math.min(1,pct*1.6)*dt-s.c*.42*pct*pct*dt;
 me.x=Math.max(-1.7,Math.min(1.7,me.x));
 me.lean+=((st*.24+s.c*.018*pct)-me.lean)*Math.min(1,9*dt);
 const od=me.d;me.d+=me.v*dt;bgx+=s.c*me.v*dt*.000022;me.hit=Math.max(0,me.hit-dt);shake=Math.max(0,shake-dt*2.4);
 // putaran
 const lap=Math.floor(me.d/TL)+1;
 if(lap>me.lap&&mode==='race'){const t=time-me.lap0;me.lap0=time;if(!me.bestLap||t<me.bestLap)me.bestLap=t;me.lap=lap;
  if(lap>LAPS)finish();else{say(lap===LAPS?'Putaran terakhir!':'Putaran '+lap);beep(660,.25)}}
 // lawan
 for(const r of riv){const c=Math.abs(seg(r.d).c),gap=r.d-me.d;
  let v=r.pace*(1-c*.017)*(1+.02*Math.sin(tick*.5+r.ph))*(gap>7000?.955:gap<-7000?1.035:1);
  for(const e of ents)if(e.v){const a=mod(e.z-r.d,TL);if(a<2600&&Math.abs(e.x-r.x)<.42)r.tx=e.x>0?e.x-.62:e.x+.62}
  for(const q of riv)if(q!==r&&q.d>r.d&&q.d-r.d<700&&Math.abs(q.x-r.x)<.22)r.tx=r.x+(r.x>q.x||r.x<-.6?.3:-.3);
  r.tx=Math.max(-.8,Math.min(.8,r.tx));r.x+=Math.max(-.7,Math.min(.7,(r.tx-r.x)*2))*dt;
  r.v+=(v-r.v)*Math.min(1,dt*.95);r.d+=r.v*dt;
  if(!r.t&&r.d>=TL*LAPS){r.t=time;done.push(r)}
  if(mode==='race'&&!me.hit&&Math.abs(r.d-me.d)<190&&Math.abs(r.x-me.x)<.19){const side=me.x>r.x?1:-1;me.x+=side*.09;r.tx=r.x-side*.3;if(r.d>me.d)me.v=Math.min(me.v,r.v*.93);me.hit=.35;shake=.4;noise(.1,900)}
 }
 moveTraffic(dt);
 if(mode==='race')for(const e of ents){
  const a=mod(e.z-od+400,TL)-400,b=a-(me.v-e.v)*dt;
  if(e.off>time||a<-60||b>70)continue;const dx=Math.abs(e.x-me.x);
  if(e.t==='oli'){if(dx<.24){e.off=time+14;me.oil=Math.min(100,me.oil+30);beep(990,.09);beep(1480,.16,.08)}}
  else if(e.t==='lubang'){if(dx<.24&&!me.hit){me.v*=.7;me.hit=.7;shake=.7;noise(.2,300)}}
  else if(dx<(e.t==='angkot'?.33:.27)){me.v=Math.min(me.v,e.v*.55);me.x+=(me.x>e.x?1:-1)*.12;if(!me.hit){shake=1;noise(.35,500);say(e.t==='angkot'?'Awas angkot!':'Permisi, Pak!',.9)}me.hit=.8}
 }
}
function moveTraffic(dt){for(const e of ents)if(e.v)e.z=mod(e.z+e.v*dt,TL)}
// rekor Normal memakai kunci lama supaya rekor yang sudah ada tetap terbaca
const recKey=()=>TRACKS[tr].n+(lv===1?'':'-'+LEVELS[lv].n);
const place=()=>1+riv.filter(r=>r.d>me.d).length;
function finish(){
 const p=done.length+1;me.t=time;mode='after';
 const k=recKey(),nm=`${TRACKS[tr].n} (${LEVELS[lv].n})`,b=store.get('best',{}),rec=!b[k]||time<b[k];if(rec){b[k]=time;store.set('best',b)}
 run={sirkuit:TRACKS[tr].n,tingkat:LEVELS[lv].n,skuter:SCOOTS[sc].n,waktu:Math.round(time*100)/100};
 say(p===1?'Juara!':'Finis ke-'+p,3);[523,659,784,1046].forEach((f,i)=>beep(f,.22,i*.14));
 const rest=riv.filter(r=>!r.t).sort((a,b)=>b.d-a.d).map(r=>[r.r[0],time+(TL*LAPS-r.d)/r.pace]);
 const list=[...done.map(r=>[r.r[0],r.t]),['Kamu',time],...rest];
 setTimeout(()=>{if(mode!=='after')return;mode='end';$('endT').textContent=p===1?'Juara satu!':p<4?'Naik podium!':'Finis ke-'+p;
  $('endP').textContent=`Waktu ${fmt(time)}, putaran tercepat ${fmt(me.bestLap)}.${rec?' Rekor baru di '+nm+'!':' Rekormu '+fmt(b[k])+'.'}`;
  $('rank').innerHTML=list.map((r,i)=>`<li class="${r[0]==='Kamu'?'me':''}"><span>${i+1}. ${r[0]}</span><span>${fmt(r[1])}</span></li>`).join('');
  $('send').hidden=false;$('sendB').disabled=false;$('sendM').textContent='';$('nama').value=store.get('nama','');
  $('hud').hidden=true;$('end').hidden=false;$('again').focus()},2200);
}

/* ---------- gambar ---------- */
function size(){DPR=Math.min(devicePixelRatio||1,2);W=$('g').clientWidth;H=$('g').clientHeight;cv.width=W*DPR;cv.height=H*DPR;U=Math.min(Math.max(W/2,H*.5),H*.95);HZ=H*.42;SY=H*.5}
new ResizeObserver(size).observe($('g'));
const quad=(c,x1,y1,w1,x2,y2,w2)=>{g.fillStyle=c;g.beginPath();g.moveTo(x1-w1,y1);g.lineTo(x2-w2,y2);g.lineTo(x2+w2,y2);g.lineTo(x1+w1,y1);g.fill()};
function draw(){
 g.setTransform(DPR,0,0,DPR,0,0);
 const sh=calm?0:shake*7,N=segs.length,cam=me.d-PZ,ci=Math.floor(cam/SEG),off=cam-ci*SEG;
 const ps=seg(me.d),pn=seg(me.d+SEG),pf=mod(me.d,SEG)/SEG,py=ps.y+(pn.y-ps.y)*pf,cy=py+CAMH;
 const sky=g.createLinearGradient(0,0,0,HZ*1.1);sky.addColorStop(0,T.sky[0]);sky.addColorStop(1,T.sky[1]);g.fillStyle=sky;g.fillRect(0,0,W,H);
 if(T.night){const q=rnd(9);g.fillStyle='#fff6df';for(let i=0;i<70;i++)g.fillRect(q()*W,q()*HZ*.7,1.6,1.6)}
 const sr=H*.085,sx=W*T.sun[1],syy=HZ*T.sun[2];g.globalAlpha=.25;E(g,sx,syy,sr*1.6,sr*1.6,T.sun[0]);g.globalAlpha=1;E(g,sx,syy,sr,sr,T.sun[0]);
 const slope=(seg(cam+SEG*40).y-py)*.008;
 bg.forEach((im,i)=>{const h=H*(i?.2:.34),w=1600*h/300*(i?1.25:1),o=mod(bgx*(i?420:200),w),y=HZ+Math.max(-30,Math.min(40,-slope))*(i?.8:.4)-h+H*.02;for(let a=-o;a<W;a+=w)g.drawImage(im,a,y,w+1,h)});
 g.fillStyle=T.land[0];g.fillRect(0,HZ+H*.015,W,H);
 if(T.sea){g.fillStyle=T.sea[0];g.fillRect(0,HZ+H*.015,W/2,H)}
 g.save();g.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);
 let x=0,dx=-seg(cam).c*(off/SEG),maxy=H+20;const pj=[];
 const proj=(wx,wy,z)=>{const k=DEP/Math.max(z,40);return[W/2+k*(wx-me.x*ROAD)*U,Math.round(HZ-k*(wy-cy)*SY),k*ROAD*U,k]};
 for(let n=0;n<=DRAW;n++){const s=segs[mod(ci+n,N)];pj.push([...proj(x,s.y,n*SEG-off),0,s]);x+=dx;dx+=s.c}
 for(let n=0;n<DRAW;n++){
  const a=pj[n],b=pj[n+1];a[4]=maxy;
  if((n+1)*SEG-off<60||b[1]>=maxy||b[1]>=a[1])continue;
  const i=mod(ci+n,N),k=(i/4|0)%2,y1=Math.min(a[1],H+400),y2=b[1];
  g.fillStyle=T.land[k];g.fillRect(-20,y2,W+40,Math.min(a[1],maxy)-y2+1);
  if(T.sea){g.fillStyle=T.sea[k];g.beginPath();g.moveTo(-20,y2);g.lineTo(b[0]-b[2]*1.9,y2);g.lineTo(a[0]-a[2]*1.9,a[1]+1);g.lineTo(-20,a[1]+1);g.fill()}
  quad(k?'#f4efe0':'#24272b',a[0],a[1]+1,a[2]*1.11,b[0],y2,b[2]*1.11);
  quad(T.road[k],a[0],a[1]+1,a[2],b[0],y2,b[2]);
  if(i>=4&&i<6){for(let q=0;q<12;q++){g.fillStyle=(q+i)%2?'#fff':'#1d2b33';const l=q/6-1,m=(q+1)/6-1;g.beginPath();g.moveTo(a[0]+a[2]*l,a[1]+1);g.lineTo(b[0]+b[2]*l,y2);g.lineTo(b[0]+b[2]*m,y2);g.lineTo(a[0]+a[2]*m,a[1]+1);g.fill()}}
  else if(k)for(const l of[-.33,.33])quad('#f4efe0',a[0]+a[2]*l,a[1],a[2]*.016,b[0]+b[2]*l,y2,b[2]*.016);
  const f=n/DRAW;if(f>.3){g.globalAlpha=Math.min(.9,(f-.3)*1.15);g.fillStyle=T.fog;g.fillRect(-20,y2,W+40,Math.min(a[1],maxy)-y2+1);g.globalAlpha=1}
  maxy=Math.min(maxy,y2);
 }
 // objek bergerak ke segmennya
 const live=new Map(),put=(z,im,x,w)=>{const rel=z-ci*SEG,n=Math.floor(rel/SEG);if(n<1||n>=DRAW)return;(live.get(n)||live.set(n,[]).get(n)).push({f:rel/SEG-n,im,x,w})};
 for(const e of ents)if(!(e.off>time))put(ci*SEG+mod(e.z-ci*SEG,TL),S[e.t],e.x,SIZE[e.t]);
 if(mode!=='menu')for(const r of riv)put(r.d,r.r.spr,r.x,290);
 const sp=(im,X,Y,k,w,clip,al)=>{const pw=w*k*U,ph=pw*im.height/im.width;let t=Y-ph;if(X+pw/2<0||X-pw/2>W||t>=clip||pw<1.5)return;const vis=Math.min(1,(clip-t)/ph);g.globalAlpha=al;g.drawImage(im,0,0,im.width,im.height*vis,X-pw/2,t,pw,ph*vis);g.globalAlpha=1};
 let meDone=mode==='menu';const pnn=Math.floor(me.d/SEG)-ci;
 for(let n=DRAW-1;n>=1;n--){
  const a=pj[n],b=pj[n+1],al=Math.min(1,(DRAW-n)/28);
  const fl=(live.get(n)||[]).sort((p,q)=>q.f-p.f);
  for(const o of a[5].o)if(n*SEG-off>260||o[0]!=='gapura')sp(S[o[0]],a[0]+a[2]*o[1],a[1],a[3],SIZE[o[0]],a[4],al*(n*SEG-off<500?.75:1));
  for(const o of fl){const z=1/((1-o.f)/(1/a[3])+0||1);const k=1/((1/a[3])*(1-o.f)+(1/b[3])*o.f),q=(k-a[3])/((b[3]-a[3])||1);if(!meDone&&n===pnn&&o.f<pf){player();meDone=true}sp(o.im,a[0]+(b[0]-a[0])*q+k*ROAD*U*o.x,a[1]+(b[1]-a[1])*q,k,o.w,a[4]+2,al)}
  if(!meDone&&n===pnn){player();meDone=true}
 }
 g.restore();
 if(me.boost&&!calm){g.strokeStyle='#fff6df66';g.lineWidth=2;g.beginPath();for(let i=0;i<22;i++){const a=Math.random()*6.28,r=Math.max(W,H)*(.36+Math.random()*.15);g.moveTo(W/2+Math.cos(a)*r,HZ+Math.sin(a)*r);g.lineTo(W/2+Math.cos(a)*r*1.4,HZ+Math.sin(a)*r*1.4)}g.stroke()}
}
let puffs=[];
function player(){
 const w=290*(DEP/PZ)*U,h=w*1.8,Y=HZ+SY,bob=me.v>100&&!calm?Math.sin(tick*38)*1.2:0,rough=Math.abs(me.x)>1.02&&me.v>1500&&!calm?(Math.random()-.5)*7:0;
 if(mode==='race'&&me.v>200&&Math.random()<(me.boost?.9:.3))puffs.push({x:W/2+w*.25,y:Y-h*.1,r:w*.05,a:.5,b:me.boost});
 for(const p of puffs){p.x+=.8-me.lean*6;p.y+=.6;p.r+=w*.012;p.a-=.022;if(p.a>0){g.globalAlpha=p.a;E(g,p.x,p.y,p.r,p.r,p.b?'#ffd98a':'#eef0ee');g.globalAlpha=1}}
 puffs=puffs.filter(p=>p.a>0);
 if(T.night){g.globalAlpha=.16;P(g,`M${W/2-w*.2} ${Y-h*.3} L${W/2-w*1.3} ${HZ+SY*.18} H${W/2+w*1.3} L${W/2+w*.2} ${Y-h*.3}Z`,'#ffe9a0');g.globalAlpha=1}
 g.save();g.translate(W/2,Y+bob+rough);g.rotate(me.lean+(me.hit>.4&&!calm?Math.sin(tick*50)*.05:0));g.drawImage(mySpr[key.down&&mode==='race'?1:0],-w/2,-h*.98,w,h);g.restore();
}

/* ---------- papan skor ---------- */
let run=null,ask=0,back=null;
let db=null;try{db=supabase.createClient(LAYANAN.url,LAYANAN.kunci_anon)}catch{}
// skor disimpan dalam perseratus detik; satu nama hanya tampil sekali dengan waktu terbaiknya
const cek=e=>{if(e)throw e.code==='DATA_PENUH'?'Penyimpanan aplikasi ini sedang penuh. Coba lagi nanti.':'Papan skor sedang tidak bisa dibuka. Coba lagi sebentar.'};
const lama=p=>Promise.race([p,new Promise((_,x)=>setTimeout(x,25000))]).catch(()=>({error:{}}));
async function best(t,l){if(!db)cek({});const{data,error}=await lama(db.from('skor').select('nama,skuter,waktu').eq('sirkuit',t).eq('tingkat',l).order('waktu').order('dibuat').limit(200));cek(error);
 const ada=new Set();return data.filter(r=>{const k=r.nama.toLowerCase();return!ada.has(k)&&ada.add(k)}).slice(0,10).map(r=>({...r,waktu:r.waktu/100}))}
async function kirim(r){if(!db)cek({});cek((await lama(db.from('skor').insert({...r,waktu:Math.round(r.waktu*100)}))).error)}
function rows(list,who){
 $('bR').replaceChildren(...list.map((r,i)=>{const li=document.createElement('li'),a=document.createElement('span'),k=document.createElement('small'),b=document.createElement('span');
  a.textContent=`${i+1}. ${r.nama} `;k.textContent=r.skuter;a.append(k);b.textContent=fmt(+r.waktu||0);li.append(a,b);if(who&&String(r.nama).toLowerCase()===who.toLowerCase())li.className='me';return li}));
 $('bM').textContent=list.length?(who&&!list.some(r=>String(r.nama).toLowerCase()===who.toLowerCase())?'Skormu tersimpan, tapi belum masuk 10 besar.':''):'Belum ada skor. Jadilah yang pertama!';
}
async function load(baru){const id=++ask;$('bR').replaceChildren();$('bM').textContent='Memuat skor...';
 try{const list=await best($('bT').value,$('bL').value);if(id===ask){rows(list,store.get('nama',''));if(list.length&&baru!==true)$('bM').textContent=''}}catch(e){if(id===ask)$('bM').textContent=e}}
function board(t,l){back=document.activeElement;$('bT').value=t;$('bL').value=l;$('board').hidden=false;$('bX').focus()}
const shut=()=>{ask++;$('board').hidden=true;back?.focus()};
for(const[id,a]of[['bT',TRACKS],['bL',LEVELS]]){$(id).replaceChildren(...a.map(x=>new Option(x.n,x.n)));$(id).onchange=load}
$('openB').hidden=false;$('openB').onclick=()=>{board(TRACKS[tr].n,LEVELS[lv].n);load()};$('bX').onclick=shut;
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('board').hidden)shut()});
$('send').onsubmit=async e=>{e.preventDefault();if(!run||$('sendB').disabled)return;const mine=run,nama=$('nama').value.replace(/\s+/g,' ').trim().slice(0,16);if(!nama)return;
 $('sendB').disabled=true;$('sendM').textContent='Mengirim...';store.set('nama',nama);
 try{await kirim({...mine,nama});if(run!==mine)return;$('sendM').textContent='Skor terkirim.';if(mode==='end'){board(mine.sirkuit,mine.tingkat);load(true)}}
 catch(m){if(run===mine){$('sendM').textContent=m;$('sendB').disabled=false}}};

/* ---------- hud ---------- */
$('ticks').innerHTML=Array.from({length:13},(_,i)=>{const a=(-120+i*20)*Math.PI/180,r=i%2?56:51;return`<line x1="${80+Math.sin(a)*62}" y1="${80-Math.cos(a)*62}" x2="${80+Math.sin(a)*r}" y2="${80-Math.cos(a)*r}" stroke="#1d2b33" stroke-width="3"/>`}).join('');
function hud(dt){
 if(msgT>0&&(msgT-=dt)<=0)$('msg').textContent='';
 const p=mode==='after'?done.filter(r=>r.t<=me.t).length+1:place();
 $('pos').innerHTML=`${p}<small>/${riv.length+1}</small>`;
 $('info').innerHTML=`<b>${fmt(time)}</b>Putaran ${Math.min(me.lap,LAPS)} dari ${LAPS}, ${LEVELS[lv].n}`;
 const k=me.v/12000*TOPKMH;$('kmh').textContent=Math.round(k);$('needle').setAttribute('transform',`rotate(${-120+Math.min(k,120)*2} 80 80)`);
 $('oil').lastElementChild.style.setProperty('--v',me.oil+'%');
 const m=$('map');if(!m.children.length)m.innerHTML=[...RIVALS.map(r=>`<i style="background:${r[1]}"></i>`),'<i id="mm" style="background:#fff;width:20px;height:20px;top:-7px;margin-left:-10px"></i>'].join('');
 [...riv,me].forEach((r,i)=>m.children[i].style.left=Math.min(100,r.d/TL/LAPS*100)+'%');
}

/* ---------- suara ---------- */
let A,eng,eg,out,mute=store.get('mute',false);
function audio(){if(A){A.resume();return}try{A=new AudioContext();out=A.createGain();out.gain.value=mute?0:.5;out.connect(A.destination);
 eg=A.createGain();eg.gain.value=0;const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=900;eng=[A.createOscillator(),A.createOscillator()];eng[0].type='sawtooth';eng[1].type='square';eng.forEach(o=>{o.frequency.value=30;o.connect(f);o.start()});f.connect(eg);eg.connect(out)}catch{A=null}}
function beep(f,d,w=0,t='triangle',v=.4){if(!A)return;const o=A.createOscillator(),q=A.createGain(),s=A.currentTime+w;o.type=t;o.frequency.value=f;q.gain.setValueAtTime(v,s);q.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(q);q.connect(out);o.start(s);o.stop(s+d)}
function noise(d,f){if(!A)return;const b=A.createBuffer(1,A.sampleRate*d,A.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(1-i/x.length);const s=A.createBufferSource(),q=A.createBiquadFilter();q.type='lowpass';q.frequency.value=f;s.buffer=b;s.connect(q);q.connect(out);s.start()}
function engine(){if(!A)return;const on=mode==='race'||mode==='count'||mode==='after',G=[0,.28,.52,.76,1.4],p=me.v/12000,i=Math.max(0,G.findIndex(v=>p<v)-1),r=(p-G[i])/(G[i+1]-G[i]),f=(on?34+i*9+r*62:30)*(me.boost?1.15:1);eng[0].frequency.setTargetAtTime(f,A.currentTime,.04);eng[1].frequency.setTargetAtTime(f/2,A.currentTime,.04);eg.gain.setTargetAtTime(on?.13:0,A.currentTime,.06)}
const horn=()=>{beep(392,.13,0,'square',.16);beep(392,.28,.18,'square',.16);for(const e of ents)if(e.v&&mod(e.z-me.d,TL)<5000&&Math.abs(e.x-me.x)<.5)e.x=Math.max(-.75,Math.min(.75,e.x+(e.x>me.x?.18:-.18)))};
const sndT=()=>{$('snd').textContent='Suara: '+(mute?'mati':'nyala');if(out)out.gain.value=mute?0:.5};

/* ---------- kontrol ---------- */
let touch=matchMedia('(pointer:coarse)').matches;const setT=()=>$('g').classList.toggle('tch',touch);setT();
const KM={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'boost'};
addEventListener('keydown',e=>{if(mode==='menu'&&e.key==='Enter'&&e.target===document.body){start();return}if(mode==='menu'||mode==='end')return;const k=KM[e.code];if(k&&mode!=='pause'){key[k]=1;if(touch){touch=false;setT()}e.preventDefault()}if(e.repeat)return;if(e.code==='KeyH')horn();if(e.code==='KeyP'||e.code==='Escape')pause()});
addEventListener('keyup',e=>{const k=KM[e.code];if(k){key[k]=0;if(mode==='race')e.preventDefault()}});
const clear=()=>{for(const k in key)key[k]=0};
addEventListener('blur',clear);
document.addEventListener('visibilitychange',()=>{if(A)document.hidden?A.suspend():A.resume();if(document.hidden&&(mode==='race'||mode==='count'))pause()});
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!touch){touch=true;setT()}});
for(const b of document.querySelectorAll('#touch button')){const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);key[k]=1});for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>key[k]=0)}
$('g').addEventListener('contextmenu',e=>e.preventDefault());
let was;function pause(){if(mode==='pause'){mode=was;$('pause').hidden=true}else if(mode==='race'||mode==='count'){was=mode;mode='pause';clear();$('pause').hidden=false;$('resume').focus()}}
function start(){audio();build(tr);reset();clear();mode='count';cd=3.6;msgT=0;$('msg').textContent='';for(const i of['menu','end','pause'])$(i).hidden=true;$('hud').hidden=false;document.activeElement?.blur()}
function menu(){mode='menu';build(tr);reset();me.x=0;clear();$('menu').hidden=false;for(const i of['hud','end','pause'])$(i).hidden=true;opts()}
function opts(){
 $('scoots').innerHTML=SCOOTS.map((s,i)=>`<button data-i="${i}" aria-pressed="${i===sc}">${s.n}<small>${s.y}</small></button>`).join('');
 $('tracks').innerHTML=TRACKS.map((s,i)=>`<button data-i="${i}" aria-pressed="${i===tr}">${s.n}<small>${s.d}</small></button>`).join('');
 const k=SCOOTS[sc];$('stats').innerHTML=[['Laju',(k.top-10900)/16],['Tarikan',(k.acc-2500)/15],['Lincah',(k.grip-.85)*245]].map(a=>`<div>${a[0]}<i style="--v:${a[1]|0}%"></i></div>`).join('');
 $('levels').innerHTML=LEVELS.map((s,i)=>`<button data-i="${i}" aria-pressed="${i===lv}">${s.n}<small>${s.d}</small></button>`).join('');
 const b=store.get('best',{})[recKey()],nm=`${TRACKS[tr].n} (${LEVELS[lv].n})`;$('best').textContent=b?`Rekormu di ${nm}: ${fmt(b)}`:`Belum ada rekor di ${nm}.`;
 document.documentElement.style.setProperty('--body',k.c);paintMe();
}
$('wheels').innerHTML=[100,338].map(x=>`<circle cx="${x}" cy="236" r="39" fill="#22292d"/><circle cx="${x}" cy="236" r="27" fill="#f4efe0"/><circle cx="${x}" cy="236" r="19" fill="#aab3b5"/><circle cx="${x}" cy="236" r="7" fill="#22292d"/>`).join('');
$('scoots').onclick=e=>{const b=e.target.closest('button');if(b){sc=+b.dataset.i;store.set('sc',sc);opts();$('scoots').children[sc].focus()}};
$('tracks').onclick=e=>{const b=e.target.closest('button');if(b){tr=+b.dataset.i;store.set('tr',tr);menu();$('tracks').children[tr].focus()}};
$('levels').onclick=e=>{const b=e.target.closest('button');if(b){lv=+b.dataset.i;store.set('lv',lv);menu();$('levels').children[lv].focus()}};
$('start').onclick=$('again').onclick=start;$('resume').onclick=$('pz').onclick=()=>{pause()};$('quit1').onclick=$('quit2').onclick=menu;
$('snd').onclick=()=>{mute=!mute;store.set('mute',mute);sndT();$('snd').blur()};sndT();

size();menu();
document.fonts?.load('52px Shrikhand').then(()=>{const x=S.gapura.getContext('2d');R(x,92,84,716,60,0,'#fff6df');x.fillStyle='#1d2b33';x.fillText('Balap Skuter Kuno',450,138)}).catch(()=>{});
function loop(t){const dt=Math.min(.05,(t-prev)/1000||0);prev=t;acc+=dt;while(acc>=1/60){step(1/60);acc-=1/60}draw();if(!$('hud').hidden&&mode!=='pause')hud(dt);engine();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
window.balap={get s(){return{mode,time,me,riv,ents,TL,place:place(),seg:seg(me.d+1500).c}},key,step};
