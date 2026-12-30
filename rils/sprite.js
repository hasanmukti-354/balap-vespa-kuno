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
 warung:mk(340,240,x=>{R(x,24,92,292,146,3,'#e9cf93');R(x,24,92,292,26,0,'#0003');R(x,44,120,150,62,2,'#3b2a24');for(let i=0;i<7;i++)R(x,50+i*20,150-(i%3)*7,13,32+(i%3)*7,4,['#d9402b','#ffc53d','#2e8b80'][i%3]);R(x,36,182,168,14,2,'#7d4b2b');R(x,222,120,74,118,2,'#2e7f86');P(x,'M0 94 L34 38 H306 L340 94Z','#b8472d');for(let i=0;i<9;i++)L(x,`M${52+i*30} 40 L${22+i*37} 92`,'#8d301c',4);R(x,60,6,220,44,5,'#fff6df');x.fillStyle='#d9402b';x.font='700 27px Arial';x.textAlign='center';x.fillText('archakra.net',170,37)}),
 bensin:mk(150,170,x=>{R(x,8,62,134,8,2,'#7d4b2b');R(x,14,62,9,106,2,'#5c3620');R(x,127,62,9,106,2,'#5c3620');R(x,8,116,134,8,2,'#7d4b2b');for(let i=0;i<4;i++)for(const y of[28,82])R(x,24+i*28,y,18,34,6,i%2?'#4fa3c4':'#e8b93b'),R(x,29+i*28,y-7,8,9,2,'#fff6df');R(x,30,132,90,30,3,'#d9402b');x.fillStyle='#fff';x.font='700 19px Arial';x.textAlign='center';x.fillText('CAMPUR',75,154)}),
 umbul:mk(120,360,x=>{L(x,'M20 356 V20 Q24 4 60 12','#c9a25a',7);P(x,'M24 22 Q96 22 82 80 Q64 120 92 170 Q98 230 66 280 Q50 300 26 312Z','#d9402b');P(x,'M24 22 Q60 22 50 84 Q36 130 54 180 Q58 240 26 312Z','#fff6df')}),
 tride:mk(230,360,x=>tride(x)),
 lampu:mk(160,360,x=>{const r=x.createRadialGradient(80,58,4,80,58,76);r.addColorStop(0,'#ffe9a0');r.addColorStop(.3,'#ffd36b88');r.addColorStop(1,'#ffd36b00');x.fillStyle=r;x.fillRect(0,0,160,140);R(x,75,80,10,276,3,'#1b1730');R(x,62,336,36,22,4,'#1b1730');P(x,'M60 34 H100 L92 84 H68Z','#ffe9a0');P(x,'M54 36 L80 14 L106 36Z','#1b1730')}),
 gedung:mk(420,420,x=>{R(x,10,90,400,330,0,'#c9a98a');R(x,290,90,120,330,0,'#0002');P(x,'M0 96 L70 20 H350 L420 96Z','#8a3b3a');R(x,150,30,120,70,4,'#c9a98a');E(x,210,66,22,22,'#fff0c4');L(x,'M210 66 V52 M210 66 H220','#2a1f4d',4);for(let r=0;r<2;r++)for(let i=0;i<5;i++){const a=36+i*74,b=130+r*140;R(x,a,b,48,96,[24,24,0,0],(i*3+r)%4?'#ffd36b':'#3a2b52');L(x,`M${a+24} ${b} V${b+96} M${a} ${b+44} H${a+48}`,'#6b4a48',5)}R(x,10,238,400,12,0,'#ecd2b0');R(x,105,222,210,44,5,'#fff6df');x.fillStyle='#d9402b';x.font='700 31px Arial';x.textAlign='center';x.fillText('archakra.net',210,254)}),
 panahL:mk(150,190,x=>sign(x,1)),panahR:mk(150,190,x=>sign(x,0)),
 angkot:mk(300,280,x=>{E(x,150,268,140,10,'#0005');R(x,34,214,44,58,8,'#20262a');R(x,222,214,44,58,8,'#20262a');P(x,'M22 236 L28 74 Q32 26 72 24 H228 Q268 26 272 74 L278 236Z','#2c86b0');P(x,'M22 236 L25 152 H275 L278 236Z','#f3b53a');P(x,'M48 118 L54 62 Q56 46 72 46 H228 Q244 46 246 62 L252 118Z','#233843');P(x,'M60 110 L66 62 H120 L96 110Z','#ffffff33');R(x,88,2,124,26,5,'#fff6df');x.fillStyle='#d9402b';x.textAlign='center';x.font='700 19px Arial';x.fillText('ANGKOT 08',150,22);R(x,30,166,28,38,5,'#d9402b');R(x,242,166,28,38,5,'#d9402b');R(x,102,172,96,30,3,'#1b1f22');x.fillStyle='#fff';x.font='700 18px Arial';x.fillText('B 1974 VK',150,193);x.fillStyle='#fff';x.font='italic 700 20px Georgia';x.fillText('doa ibu',150,142);R(x,18,224,264,16,6,'#c9ced0')}),
 becak:mk(260,270,x=>{E(x,130,260,110,9,'#0005');for(const a of[40,220]){x.strokeStyle='#20262a';x.lineWidth=9;x.beginPath();x.ellipse(a,206,13,50,0,0,7);x.stroke()}P(x,'M36 206 V84 Q40 26 130 24 Q220 26 224 84 V206Z','#c5392c');P(x,'M56 126 V88 Q62 48 130 46 Q198 48 204 88 V126Z','#2e7f86');R(x,36,150,188,14,0,'#ffc53d');x.fillStyle='#fff6df';x.font='700 26px Georgia';x.textAlign='center';x.fillText('BECAK',130,196);R(x,121,204,18,56,8,'#20262a');R(x,104,118,52,56,12,'#e9e2cc');E(x,130,98,22,22,'#a56b47');P(x,'M84 98 L130 60 L176 98Z','#d8b36a')}),
 lubang:mk(220,50,x=>{E(x,110,25,108,24,'#8b8580');E(x,110,26,98,20,'#2b2628');E(x,122,31,70,11,'#4d6d78')}),
 oli:mk(90,130,x=>{E(x,45,66,44,62,'#ffe58a66');R(x,35,8,20,24,4,'#d9402b');P(x,'M18 44 Q20 28 36 28 H54 Q70 28 72 44 V116 Q72 124 64 124 H26 Q18 124 18 116Z','#ffc53d');R(x,18,60,54,36,0,'#fff6df');x.fillStyle='#d9402b';x.font='700 22px Arial';x.textAlign='center';x.fillText('OLI',45,86);L(x,'M27 42 V54','#fffc',5)}),
 gapura:mk(900,420,x=>{for(const a of[6,804]){R(x,a,60,90,360,4,'#b8472d');R(x,a+12,100,66,290,2,'#d8694a');for(let i=0;i<4;i++)R(x,a-4,46+i*92,98,14,3,'#fff6df');P(x,`M${a+4} 50 L${a+45} 0 L${a+86} 50Z`,'#8d301c')}R(x,90,70,720,96,0,'#fff6df');R(x,90,70,720,12,0,'#d9402b');for(let i=0;i<36;i++)R(x,90+i*20,i%2?146:156,20,10,0,'#1d2b33');x.fillStyle='#1d2b33';x.font='400 52px Shrikhand,Georgia';x.textAlign='center';x.fillText('Balap Skuter Kuno',450,138)})
};
// bendera T-RIDE: polos merah hitam dulu, lalu gambarnya dipasang begitu selesai dimuat
function tride(x,im){
 x.clearRect(0,0,230,360);L(x,'M20 356 V12','#c9a25a',7);E(x,20,9,7,7,'#ffc53d');
 const kain=new Path2D('M24 20 C76 4 128 40 222 20 V216 C128 236 76 200 24 216Z');x.save();x.clip(kain);
 x.fillStyle='#14090b';x.fillRect(24,0,200,240);if(im)x.drawImage(im,19,16,206,206);else R(x,24,96,200,44,0,'#c8202f');
 const l=x.createLinearGradient(24,0,222,0);[['#fff3',0],['#0000',.25],['#0005',.5],['#fff2',.74],['#0003',1]].forEach(([c,p])=>l.addColorStop(p,c));x.fillStyle=l;x.fillRect(24,0,200,240);x.restore();
}
const logo=new Image();logo.onload=()=>tride(S.tride.getContext('2d'),logo);logo.onerror=()=>{logo.onerror=null;logo.src='https://cdn.jsdelivr.net/gh/hasanmukti-354/balap-vespa-kuno@main/t-ride.webp'};logo.src='https://raw.githubusercontent.com/hasanmukti-354/balap-vespa-kuno/main/t-ride.webp';
function sign(x,l){R(x,68,100,14,90,2,'#5b6266');R(x,8,8,134,100,8,'#1d2b33');P(x,l?'M100 20 L52 58 L100 96 H72 L26 58 L72 20Z M128 20 L96 46 V70 L128 96':'M50 20 L98 58 L50 96 H78 L124 58 L78 20Z','#ffc53d')}
const SIZE={pohon:900,teh:900,palem:1000,warung:1300,bensin:480,umbul:420,tride:720,lampu:560,gedung:2300,panahL:460,panahR:460,angkot:620,becak:460,lubang:420,oli:190,gapura:3500};
for(const r of RIVALS)r.spr=mk(200,360,x=>scooter(x,r[1],r[2],r[2]==='#fff'||r[2]==='#f4f0e2'?'#2e7f86':'#f4f0e2','B '+(1950+RIVALS.indexOf(r)*4)));
let mySpr=[];
const paintMe=()=>mySpr=[0,1].map(b=>mk(400,720,x=>{x.scale(2,2);scooter(x,SCOOTS[sc].c,'#fff6df','#e9e2cc','B '+SCOOTS[sc].y,b)}));
