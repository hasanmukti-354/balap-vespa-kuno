{
const $=id=>document.getElementById(id),cv=$('c'),g=cv.getContext('2d');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('skuter-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('skuter-'+k,JSON.stringify(v))}catch{}}};

/* ---------- data (ubah di sini untuk tuning) ---------- */
const SCOOTS=[
 {n:'Congo',y:1963,c:'#6fb9a8',top:11500,acc:3900,grip:1.22},
 {n:'Super',y:1974,c:'#e0673f',top:11900,acc:3500,grip:1.12},
 {n:'PX',y:1982,c:'#f0c24b',top:12400,acc:3100,grip:1.03}];
const TRACKS=[
 {n:'Puncak',d:'Kebun teh, pagi',seed:7,hill:1,curve:1,sky:['#4fb0c6','#fbe3a8'],sun:['#fff3c4',.3,.55],far:'#5d9fa6',mid:'#3d8573',land:['#5fa04a','#569543'],road:['#6a6c72','#64666c'],fog:'#d9e2b8',props:['teh','teh','teh','pohon','pohon','warung','umbul','bensin']},
 {n:'Pantura',d:'Tepi laut, sore',seed:21,hill:.35,curve:.8,sky:['#e2694f','#ffd58a'],sun:['#fff0b0',.62,.78],far:'#b65a5c',mid:'#8c4757',land:['#dfb46c','#d8ab62'],sea:['#2f8f98','#2b8791'],road:['#77696b','#706265'],fog:'#f7c186',props:['palem','palem','palem','warung','bensin','umbul']},
 {n:'Kota Tua',d:'Lampu jalan, malam',seed:42,hill:.3,curve:1.2,night:1,sky:['#2a1f4d','#a34a6e'],sun:['#fdf3d0',.74,.3],far:'#4d2f63',mid:'#38254f',land:['#54405f','#4e3a59'],road:['#453d55','#40384f'],fog:'#7f4169',props:['gedung','gedung','lampu','lampu','lampu','warung','umbul']}];
// pace: pengali laju lawan, traffic: jumlah angkot dan becak
const LEVELS=[
 {n:'Santai',d:'Buat pemula',pace:.91,traffic:8},
 {n:'Normal',d:'Seimbang',pace:1,traffic:13},
 {n:'Ngebut',d:'Lawan jagoan',pace:1.05,traffic:17}];
const RIVALS=[['Mang Ujang','#c5392c','#f4f0e2'],['Bu Tejo','#e58ab0','#6b2d73'],['Kang Asep','#3f77b5','#ffd23f'],['Bang Jali','#efe9d6','#222'],['Mbak Sri','#8c5fae','#ff8a5b'],['Pak RT','#5b7a3a','#fff'],['Cak Mad','#2e3d47','#e94f37']];
const LAPS=3,SEG=200,ROAD=1300,CAMH=1000,DEP=.84,PZ=840,DRAW=170,TOPKMH=95;

/* ---------- sprite ---------- */
const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const E=(x,a,b,rx,ry,f)=>{x.fillStyle=f;x.beginPath();x.ellipse(a,b,rx,ry,0,0,7);x.fill()};
const R=(x,a,b,w,h,r,f)=>{x.fillStyle=f;x.beginPath();x.roundRect(a,b,w,h,r);x.fill()};
const P=(x,d,f)=>{x.fillStyle=f;x.fill(new Path2D(d))};
const L=(x,d,s,w)=>{x.strokeStyle=s;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.stroke(new Path2D(d))};
function scooter(x,body,shirt,helm,plate,brake){ // 200x360, tampak belakang
 E(x,100,350,74,8,'#0005');
 R(x,87,270,26,82,11,'#20262a');R(x,95,278,4,68,2,'#4b5459');
 L(x,'M126 312 L150 322','#9aa3a6',9);
 // tameng kaki & kaki pengendara
 P(x,'M40 214 Q36 316 60 318 L140 318 Q164 316 160 214Z',body);P(x,'M40 214 Q36 316 60 318 L140 318 Q164 316 160 214Z','#0004');
 L(x,'M66 214 Q38 240 46 292','#34425c',22);L(x,'M134 214 Q162 240 154 292','#34425c',22);
 R(x,34,288,26,15,6,'#5a3423');R(x,140,288,26,15,6,'#5a3423');
 // bokong bulat
 P(x,'M100 204 C60 200 42 226 44 262 C46 292 66 306 86 300 L114 300 C134 306 154 292 156 262 C158 226 140 200 100 204Z',body);
 P(x,'M156 262 C158 226 140 200 112 203 C138 216 140 270 116 300 C134 306 154 292 156 262Z','#0002');
 L(x,'M56 254 C56 230 66 218 80 214','#ffffffb0',7);
 R(x,86,226,28,17,7,brake?'#ff4a2e':'#a92a1d');if(brake)E(x,100,234,24,17,'#ff5a3a66');
 R(x,74,262,52,23,3,'#1b1f22');x.fillStyle='#fff';x.font='700 15px Arial';x.textAlign='center';x.fillText(plate,100,279);
 R(x,54,302,92,6,3,'#c9ced0');
 // setang & spion
 L(x,'M26 154 L174 154','#c9ced0',8);L(x,'M34 150 L22 116 M166 150 L178 116','#c9ced0',4);
 E(x,20,110,14,14,'#c9ced0');E(x,20,110,10,10,'#dff0f2');E(x,180,110,14,14,'#c9ced0');E(x,180,110,10,10,'#dff0f2');
 // jok & badan
 R(x,60,190,80,24,11,'#6e351f');
 L(x,'M70 118 Q36 128 30 152 M130 118 Q164 128 170 152',shirt,21);
 E(x,29,154,9,8,'#b97c55');E(x,171,154,9,8,'#b97c55');
 P(x,'M62 108 Q100 90 138 108 L134 200 Q100 210 66 200Z',shirt);
 P(x,'M112 96 Q130 100 138 108 L134 200 Q122 206 110 206 Q124 150 112 96Z','#0002');
 L(x,'M100 104 V198','#0002',3);
 R(x,88,82,24,22,8,'#a56b47');
 // helm retro
 E(x,100,58,36,38,helm);P(x,'M64 62 Q100 78 136 62 L133 78 Q100 92 67 78Z','#6e351f');
 P(x,'M94 21 h12 V71 h-12Z','#d9402b');L(x,'M74 48 Q78 34 88 30','#fffc',6);
}
const S={
 pohon:mk(200,260,x=>{R(x,88,150,24,108,6,'#5c4330');E(x,100,95,88,72,'#2f6b3c');E(x,76,72,60,46,'#458a48');E(x,60,58,30,20,'#6aa957')}),
 teh:mk(260,90,x=>{for(const[a,b,c]of[[60,58,'#2e6d37'],[200,58,'#2e6d37'],[130,52,'#34783c']]){E(x,a,b,62,36,c);E(x,a-8,b-14,46,17,'#66a548')}R(x,4,72,252,18,6,'#26582e')}),
 palem:mk(260,360,x=>{L(x,'M140 356 Q118 210 134 92','#7d5638',18);L(x,'M133 350 Q112 210 129 96','#a97850',5);for(const d of['M132 92 Q70 20 8 88','M132 92 Q78 62 24 152','M132 92 Q150 10 238 48','M132 92 Q200 50 250 122','M132 92 Q190 90 214 172','M132 92 Q112 20 62 14'])L(x,d,'#23613f',19),L(x,d,'#4c9a53',6);E(x,122,104,13,13,'#8a4a22');E(x,146,106,13,13,'#a35c2c')}),
 warung:mk(340,240,x=>{R(x,24,92,292,146,3,'#e9cf93');R(x,24,92,292,26,0,'#0003');R(x,44,120,150,62,2,'#3b2a24');for(let i=0;i<7;i++)R(x,50+i*20,150-(i%3)*7,13,32+(i%3)*7,4,['#d9402b','#ffc53d','#2e8b80'][i%3]);R(x,36,182,168,14,2,'#7d4b2b');R(x,222,120,74,118,2,'#2e7f86');P(x,'M0 94 L34 38 H306 L340 94Z','#b8472d');for(let i=0;i<9;i++)L(x,`M${52+i*30} 40 L${22+i*37} 92`,'#8d301c',4);R(x,60,6,220,44,5,'#fff6df');x.fillStyle='#d9402b';x.font='700 25px Arial';x.textAlign='center';x.fillText('WARUNG KOPI',170,37)}),
 bensin:mk(150,170,x=>{R(x,8,62,134,8,2,'#7d4b2b');R(x,14,62,9,106,2,'#5c3620');R(x,127,62,9,106,2,'#5c3620');R(x,8,116,134,8,2,'#7d4b2b');for(let i=0;i<4;i++)for(const y of[28,82])R(x,24+i*28,y,18,34,6,i%2?'#4fa3c4':'#e8b93b'),R(x,29+i*28,y-7,8,9,2,'#fff6df');R(x,30,132,90,30,3,'#d9402b');x.fillStyle='#fff';x.font='700 19px Arial';x.textAlign='center';x.fillText('CAMPUR',75,154)}),
 umbul:mk(120,360,x=>{L(x,'M20 356 V20 Q24 4 60 12','#c9a25a',7);P(x,'M24 22 Q96 22 82 80 Q64 120 92 170 Q98 230 66 280 Q50 300 26 312Z','#d9402b');P(x,'M24 22 Q60 22 50 84 Q36 130 54 180 Q58 240 26 312Z','#fff6df')}),
 lampu:mk(160,360,x=>{const r=x.createRadialGradient(80,58,4,80,58,76);r.addColorStop(0,'#ffe9a0');r.addColorStop(.3,'#ffd36b88');r.addColorStop(1,'#ffd36b00');x.fillStyle=r;x.fillRect(0,0,160,140);R(x,75,80,10,276,3,'#1b1730');R(x,62,336,36,22,4,'#1b1730');P(x,'M60 34 H100 L92 84 H68Z','#ffe9a0');P(x,'M54 36 L80 14 L106 36Z','#1b1730')}),
 gedung:mk(420,420,x=>{R(x,10,90,400,330,0,'#c9a98a');R(x,290,90,120,330,0,'#0002');P(x,'M0 96 L70 20 H350 L420 96Z','#8a3b3a');R(x,150,30,120,70,4,'#c9a98a');E(x,210,66,22,22,'#fff0c4');L(x,'M210 66 V52 M210 66 H220','#2a1f4d',4);for(let r=0;r<2;r++)for(let i=0;i<5;i++){const a=36+i*74,b=130+r*140;R(x,a,b,48,96,[24,24,0,0],(i*3+r)%4?'#ffd36b':'#3a2b52');L(x,`M${a+24} ${b} V${b+96} M${a} ${b+44} H${a+48}`,'#6b4a48',5)}R(x,10,238,400,12,0,'#ecd2b0')}),
 panahL:mk(150,190,x=>sign(x,1)),panahR:mk(150,190,x=>sign(x,0)),
 angkot:mk(300,280,x=>{E(x,150,268,140,10,'#0005');R(x,34,214,44,58,8,'#20262a');R(x,222,214,44,58,8,'#20262a');P(x,'M22 236 L28 74 Q32 26 72 24 H228 Q268 26 272 74 L278 236Z','#2c86b0');P(x,'M22 236 L25 152 H275 L278 236Z','#f3b53a');P(x,'M48 118 L54 62 Q56 46 72 46 H228 Q244 46 246 62 L252 118Z','#233843');P(x,'M60 110 L66 62 H120 L96 110Z','#ffffff33');R(x,88,2,124,26,5,'#fff6df');x.fillStyle='#d9402b';x.textAlign='center';x.font='700 19px Arial';x.fillText('ANGKOT 08',150,22);R(x,30,166,28,38,5,'#d9402b');R(x,242,166,28,38,5,'#d9402b');R(x,102,172,96,30,3,'#1b1f22');x.fillStyle='#fff';x.font='700 18px Arial';x.fillText('B 1974 VK',150,193);x.fillStyle='#fff';x.font='italic 700 20px Georgia';x.fillText('doa ibu',150,142);R(x,18,224,264,16,6,'#c9ced0')}),
 becak:mk(260,270,x=>{E(x,130,260,110,9,'#0005');for(const a of[40,220]){x.strokeStyle='#20262a';x.lineWidth=9;x.beginPath();x.ellipse(a,206,13,50,0,0,7);x.stroke()}P(x,'M36 206 V84 Q40 26 130 24 Q220 26 224 84 V206Z','#c5392c');P(x,'M56 126 V88 Q62 48 130 46 Q198 48 204 88 V126Z','#2e7f86');R(x,36,150,188,14,0,'#ffc53d');x.fillStyle='#fff6df';x.font='700 26px Georgia';x.textAlign='center';x.fillText('BECAK',130,196);R(x,121,204,18,56,8,'#20262a');R(x,104,118,52,56,12,'#e9e2cc');E(x,130,98,22,22,'#a56b47');P(x,'M84 98 L130 60 L176 98Z','#d8b36a')}),
 lubang:mk(220,50,x=>{E(x,110,25,108,24,'#8b8580');E(x,110,26,98,20,'#2b2628');E(x,122,31,70,11,'#4d6d78')}),
 oli:mk(90,130,x=>{E(x,45,66,44,62,'#ffe58a66');R(x,35,8,20,24,4,'#d9402b');P(x,'M18 44 Q20 28 36 28 H54 Q70 28 72 44 V116 Q72 124 64 124 H26 Q18 124 18 116Z','#ffc53d');R(x,18,60,54,36,0,'#fff6df');x.fillStyle='#d9402b';x.font='700 22px Arial';x.textAlign='center';x.fillText('OLI',45,86);L(x,'M27 42 V54','#fffc',5)}),
 gapura:mk(900,420,x=>{for(const a of[6,804]){R(x,a,60,90,360,4,'#b8472d');R(x,a+12,100,66,290,2,'#d8694a');for(let i=0;i<4;i++)R(x,a-4,46+i*92,98,14,3,'#fff6df');P(x,`M${a+4} 50 L${a+45} 0 L${a+86} 50Z`,'#8d301c')}R(x,90,70,720,96,0,'#fff6df');R(x,90,70,720,12,0,'#d9402b');for(let i=0;i<36;i++)R(x,90+i*20,i%2?146:156,20,10,0,'#1d2b33');x.fillStyle='#1d2b33';x.font='400 52px Shrikhand,Georgia';x.textAlign='center';x.fillText('Balap Skuter Kuno',450,138)})
};
function sign(x,l){R(x,68,100,14,90,2,'#5b6266');R(x,8,8,134,100,8,'#1d2b33');P(x,l?'M100 20 L52 58 L100 96 H72 L26 58 L72 20Z M128 20 L96 46 V70 L128 96':'M50 20 L98 58 L50 96 H78 L124 58 L78 20Z','#ffc53d')}
const SIZE={pohon:900,teh:900,palem:1000,warung:1300,bensin:480,umbul:420,lampu:560,gedung:2300,panahL:460,panahR:460,angkot:620,becak:460,lubang:420,oli:190,gapura:3500};
for(const r of RIVALS)r.spr=mk(200,360,x=>scooter(x,r[1],r[2],r[2]==='#fff'||r[2]==='#f4f0e2'?'#2e7f86':'#f4f0e2','B '+(1950+RIVALS.indexOf(r)*4)));
let mySpr=[];
const paintMe=()=>mySpr=[0,1].map(b=>mk(400,720,x=>{x.scale(2,2);scooter(x,SCOOTS[sc].c,'#fff6df','#e9e2cc','B '+SCOOTS[sc].y,b)}));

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
 segs.forEach((s,n)=>{
  if(T.night?n%7==0:n%5==0){for(const d of[-1,1]){if(T.sea&&d<0&&r()<.75)continue;const p=T.props[r()*T.props.length|0];s.o.push([p,d*({gedung:2.3,warung:1.75,teh:1.65}[p]||1.35)+d*r()*({umbul:.1,lampu:0}[p]??1.1)])}}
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
}
