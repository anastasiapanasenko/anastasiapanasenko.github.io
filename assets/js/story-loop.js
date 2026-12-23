/* Lations story loop: исходник Анастасии, логотип -> знак -> символы -> комета -> монета -> логотип (15 с) */
(()=>{
const cv=document.querySelector('[data-story-loop]');if(!cv)return;
const W=1144,H=720;               // 2x of 572x360
cv.width=W;cv.height=H;
const g=cv.getContext('2d');
const INK='#202A61';
const LOGO={"w": 562.26, "h": 136.91, "paths": [{"m": [-0.7986354471879551, -0.6018149731379694, -0.6018149731379694, 0.7986354471879551, 144.58328384713968, 72.21781009435654], "d": "M0.00 8.50C0.00 3.81 3.81 0.00 8.50 0.00L81.50 0.00C86.19 0.00 90.00 3.81 90.00 8.50L90.00 8.50C90.00 13.19 86.19 17.00 81.50 17.00L8.50 17.00C3.81 17.00 0.00 13.19 0.00 8.50L0.00 8.50Z", "g": "g0"}, {"m": [-0.7986354471879551, -0.6018149731379694, -0.6018149731379694, 0.7986354471879551, 101.36613613920053, 79.71969610452652], "d": "M0.00 8.50C0.00 3.81 3.81 0.00 8.50 0.00L81.50 0.00C86.19 0.00 90.00 3.81 90.00 8.50L90.00 8.50C90.00 13.19 86.19 17.00 81.50 17.00L8.50 17.00C3.81 17.00 0.00 13.19 0.00 8.50L0.00 8.50Z", "g": "g1"}, {"m": [-0.7986354471879551, -0.6018149731379694, -0.6018149731379694, 0.7986354471879551, 106.06711982695413, 123.33048633076771], "d": "M0.00 8.50C0.00 3.81 3.81 0.00 8.50 0.00L81.50 0.00C86.19 0.00 90.00 3.81 90.00 8.50L90.00 8.50C90.00 13.19 86.19 17.00 81.50 17.00L8.50 17.00C3.81 17.00 0.00 13.19 0.00 8.50L0.00 8.50Z", "g": "g2"}, {"m": [1.0, 0.0, 0.0, 1.0, 508.6722717285156, 55.96141242980957], "d": "M27.59 68.90C22.31 68.90 17.60 67.98 13.46 66.13C9.42 64.28 6.20 61.73 3.83 58.47C1.45 55.22 0.18 51.52 0.00 47.39L13.60 47.39C13.86 50.20 15.22 52.53 17.69 54.38C20.24 56.14 23.58 57.02 27.72 57.02C31.24 57.02 34.10 56.36 36.30 55.04C38.50 53.63 39.60 51.65 39.60 49.10C39.60 46.37 38.37 44.39 35.90 43.16C33.53 41.84 29.83 40.61 24.81 39.47C19.98 38.32 16.02 37.13 12.94 35.90C9.94 34.67 7.35 32.73 5.15 30.09C2.95 27.37 1.85 23.72 1.85 19.14C1.85 15.53 2.95 12.28 5.15 9.37C7.35 6.47 10.34 4.18 14.12 2.51C18.00 0.84 22.26 0.00 26.93 0.00C31.33 0.00 35.42 0.92 39.20 2.77C42.99 4.53 46.02 7.00 48.31 10.16C50.60 13.33 51.83 16.90 52.01 20.86L38.41 20.86C38.23 18.22 37.00 16.06 34.71 14.39C32.51 12.72 29.70 11.88 26.27 11.88C23.19 11.88 20.64 12.54 18.61 13.86C16.68 15.09 15.71 16.81 15.71 19.01C15.71 20.86 16.32 22.35 17.56 23.50C18.88 24.55 20.46 25.43 22.31 26.13C24.15 26.75 26.84 27.50 30.36 28.38C35.29 29.52 39.29 30.71 42.37 31.94C45.45 33.09 48.09 35.02 50.29 37.75C52.49 40.39 53.59 43.95 53.59 48.44C53.59 54.78 51.13 59.79 46.20 63.49C41.36 67.10 35.15 68.90 27.59 68.90Z", "g": null}, {"m": [1.0, 0.0, 0.0, 1.0, 435.9835205078125, 55.96141242980957], "d": "M33.53 0.00C38.72 0.00 43.34 1.28 47.39 3.83C51.52 6.29 54.73 9.72 57.02 14.12C59.31 18.44 60.45 23.28 60.45 28.64L60.45 67.45L46.73 67.45L46.73 30.36C46.73 25.08 45.27 20.86 42.37 17.69C39.55 14.43 35.68 12.80 30.75 12.80C25.91 12.80 21.87 14.43 18.61 17.69C15.36 20.94 13.73 25.17 13.73 30.36L13.73 67.45L0.00 67.45L0.00 1.45L13.33 1.45L13.33 9.24C15.97 6.25 19.01 3.96 22.44 2.38C25.87 0.79 29.57 0.00 33.53 0.00Z", "g": null}, {"m": [1.0, 0.0, 0.0, 1.0, 354.0775909423828, 55.96141242980957], "d": "M35.11 68.90C28.86 68.90 23.06 67.45 17.69 64.55C12.32 61.55 8.01 57.46 4.75 52.27C1.58 46.99 0.00 41.05 0.00 34.45C0.00 27.85 1.58 21.96 4.75 16.76C8.01 11.48 12.32 7.39 17.69 4.49C23.06 1.50 28.86 0.00 35.11 0.00C41.36 0.00 47.17 1.50 52.53 4.49C57.90 7.39 62.17 11.48 65.34 16.76C68.59 21.96 70.22 27.85 70.22 34.45C70.22 41.05 68.59 46.99 65.34 52.27C62.17 57.46 57.90 61.55 52.53 64.55C47.17 67.45 41.36 68.90 35.11 68.90ZM35.11 56.10C38.98 56.10 42.55 55.17 45.80 53.33C49.06 51.39 51.61 48.79 53.46 45.54C55.31 42.19 56.23 38.50 56.23 34.45C56.23 30.40 55.31 26.75 53.46 23.50C51.61 20.15 49.06 17.56 45.80 15.71C42.55 13.77 38.98 12.80 35.11 12.80C31.15 12.80 27.54 13.77 24.29 15.71C21.03 17.56 18.48 20.15 16.63 23.50C14.78 26.75 13.86 30.40 13.86 34.45C13.86 38.50 14.78 42.19 16.63 45.54C18.48 48.79 21.03 51.39 24.29 53.33C27.54 55.17 31.15 56.10 35.11 56.10Z", "g": null}, {"m": [1.0, 0.0, 0.0, 1.0, 327.94178771972656, 31.67537260055542], "d": "M14.52 91.74L0.79 91.74L0.79 25.74L14.52 25.74L14.52 91.74ZM15.05 13.99L0.00 13.99L0.00 0.00L15.05 0.00L15.05 13.99Z", "g": null}, {"m": [1.0, 0.0, 0.0, 1.0, 275.8041763305664, 39.98969745635986], "d": "M40.79 30.09L24.55 30.09L24.55 60.19C24.55 63.45 25.47 66.00 27.32 67.85C29.17 69.69 31.72 70.62 34.98 70.62L40.79 70.62L40.79 83.42L32.47 83.42C25.87 83.42 20.59 81.48 16.63 77.61C12.76 73.74 10.82 68.59 10.82 62.17L10.82 30.09L0.00 30.09L0.00 17.42L10.82 17.42L10.82 0.00L24.55 0.00L24.55 17.42L40.79 17.42L40.79 30.09Z", "g": null}, {"m": [1.0, 0.0, 0.0, 1.0, 194.74417304992676, 55.96141242980957], "d": "M56.10 1.45L69.43 1.45L69.43 67.45L56.10 67.45L56.10 59.00C50.38 65.60 42.81 68.90 33.39 68.90C27.59 68.90 22.09 67.41 16.90 64.41C11.79 61.42 7.70 57.33 4.62 52.14C1.54 46.86 0.00 40.96 0.00 34.45C0.00 27.94 1.54 22.09 4.62 16.90C7.70 11.62 11.79 7.48 16.90 4.49C22.09 1.50 27.59 0.00 33.39 0.00C42.81 0.00 50.38 3.30 56.10 9.90L56.10 1.45ZM35.11 56.10C39.07 56.10 42.68 55.17 45.93 53.33C49.19 51.39 51.74 48.79 53.59 45.54C55.44 42.19 56.36 38.50 56.36 34.45C56.36 30.40 55.44 26.75 53.59 23.50C51.74 20.15 49.19 17.56 45.93 15.71C42.68 13.77 39.07 12.80 35.11 12.80C31.15 12.80 27.54 13.77 24.29 15.71C21.03 17.56 18.48 20.15 16.63 23.50C14.78 26.75 13.86 30.40 13.86 34.45C13.86 38.50 14.78 42.19 16.63 45.54C18.48 48.79 21.03 51.39 24.29 53.33C27.54 55.17 31.15 56.10 35.11 56.10Z", "g": null}, {"m": [1.0, 0.0, 0.0, 1.0, 170.26196289063228, 28.374881825089687], "d": "M13.73 95.04L0.00 95.04L0.00 0.00L13.73 0.00L13.73 95.04Z", "g": null}], "grads": {"g0": [90.00000762939452, 8.500000953674318, -5.510911303798955e-15, 8.500000953674316], "g1": [90.00000762939452, 8.500000953674318, -5.510911303798955e-15, 8.500000953674316], "g2": [90.00000762939452, 8.500000953674318, -5.510911303798955e-15, 8.500000953674316]}};
const LATI=["........................................................................................", "........................................................................................", "........................................................................................", "........................................................................................", "........................................................................................", "........................................................................................", ".......................:-==+++++==-:....................................................", "...................:=*#@@@@@@@@@@@%%#*=:................................................", ".................-*%@@@@@@@@@@@@@@@@@@@%*-..............................................", "...............-#@@@@@@@@%==*@@@@@@@@@@@@@%+:...........................................", "..............+@@@@@@@@@@+..:%@@@@@@@@@@@@%%%*=:........................................", ".............*@@@@@@@@@@@@%#%@@@@@@@@@@@@@%%%%##+-......................................", "............+@@@@@@@@@@@@@@@@@@@@@@@@%%%%@@%%%###*+=:...................................", "...........:%@@@@@@@@@@@@@%*%@@@@@@%%%%%%%%%%%%##****+-.................................", "...........=@@@@@@@@@@@@%@@+#@@@@@@%%%%%%%%%%%%##******+=:..............................", "...........+@@@@%=--+@@@#**#@@@@@@@%%%%%%%%%%%%******++++++-:...........................", "...........=@@@@*...:%@@@@@@@@@@@@@@@%%%%%%%%%%-.:=++++++++++=-.........................", "...........:%@@@@#+*%@@@@@@@@@@@@@@@@@@@%%%%%%#.....:=+++++++++=-:......................", "............=%@@@@@@@@@@@@@%%%%%%@@@@@@@@%%%%%-.......:-=++++++===-.....................", ".............+%@@@@@@@@@@@%%%%%%%%%%@@@@%%%%##=:.........:-=+=====-.....................", "..............=%@@@@@@@@@@%%%%%%%%%%%%%%%%%##***=-..........:-===-......................", "...............:*%@@@@@@@@@%%%%%%%%%%%%%%###***++++-:...................................", ".................:+%@@%%%%%%%%%%%%%%%%%#=-=+*++++++++=-:................................", "....................-*%%%%%%%%%%%%%#*=:.....:=+++++++++=-:..............................", "......................:=*%########*=:.........:-=+++++=====-:...........................", ".........................:=*##*******+-:.........:-==========-:.........................", "............................-=*******+++=-..........:-=========--:......................", "..............................:-+**++++++++-:..........:-=====-----::...................", ".................................:-++++++++++=-:.........:--=---------:.................", "....................................:=++++++++==-:..........:-----------::..............", ".......................................-=++++======-:..........:-------:::::............", ".........................................:-==========-:..........:::-:::::::::..........", "............................................:-=========-............:::::::::::.........", "...............................................:-====---...............::::::::.........", ".................................................:----::..................:::...........", "........................................................................................", "........................................................................................", "........................................................................................", "........................................................................................", "........................................................................................", "........................................................................................"];
const DUR=15; // loops: logo -> mark -> symbols -> comet -> coin -> back to the logo
function h(a,b){let x=(a*374761393+b*668265263)|0;x=(x^(x>>>13))*1274126177|0;return ((x^(x>>>16))>>>0)/4294967296}
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const eOut=t=>1-Math.pow(1-t,3), eIn=t=>t*t*t;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const seg=(t,a,b)=>cl((t-a)/(b-a));
// ---------- logo paths ----------
const LP=LOGO.paths.map(p=>{const P=new Path2D();P.addPath(new Path2D(p.d),new DOMMatrix(p.m));return{P,g:p.g,m:p.m}});
// mark bbox in logo units (first three paths are the bars)
const MB={x0:36,y0:20,x1:121,y1:122};
(function(){const oc=new OffscreenCanvas(600,160),o=oc.getContext('2d');o.fillStyle='#fff';for(let i=0;i<3;i++)o.fill(LP[i].P);
 const d=o.getImageData(0,0,600,160).data;let x0=1e9,y0=1e9,x1=0,y1=0;for(let y=0;y<160;y++)for(let x=0;x<600;x++)if(d[(y*600+x)*4+3]>40){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 Object.assign(MB,{x0,y0,x1,y1})})();
// cameras: full logo -> zoomed mark
const s0=640/LOGO.w; // центр по видимым границам: слева и сверху в исходнике логотипа есть пустое поле
const CAM0={s:s0,tx:W/2-(MB.x0+LOGO.w)/2*s0,ty:H/2-(MB.y0+MB.y1)/2*s0};
const MH=500, s1=MH/(MB.y1-MB.y0);
const CAM1={s:s1,tx:W/2-(MB.x0+MB.x1)/2*s1,ty:H/2-(MB.y0+MB.y1)/2*s1};
function grad(ctx,p,alphaMul){const q=LOGO.grads[p.g];const G=ctx.createLinearGradient(q[0],q[1],q[2],q[3]);
  G.addColorStop(0,`rgba(255,255,255,${alphaMul})`);G.addColorStop(1,'rgba(255,255,255,0)');return G}
function drawLogo(cam,markA,wordA,wordShift){
  g.save();g.setTransform(cam.s,0,0,cam.s,cam.tx,cam.ty);
  for(let i=0;i<LP.length;i++){const p=LP[i];
    if(i<3){if(markA<=0)continue;g.save();const m=p.m;g.transform(m[0],m[1],m[2],m[3],m[4],m[5]);g.fillStyle=grad(g,p,markA);
      g.fill(new Path2D(LOGO.paths[i].d));g.restore()}
    else{if(wordA<=0)continue;g.save();g.translate(wordShift,0);g.fillStyle=`rgba(255,255,255,${wordA})`;g.fill(p.P);g.restore()}}
  g.restore()}
// ---------- particles: sample the zoomed mark ----------
const CW=10, CH=20, FS=CW*1.62; // same cell as the site's symbol comet
const P=[];
(function(){const oc=new OffscreenCanvas(W,H),o=oc.getContext('2d');o.setTransform(CAM1.s,0,0,CAM1.s,CAM1.tx,CAM1.ty);
 for(let i=0;i<3;i++){const p=LP[i];o.save();const m=p.m;o.transform(m[0],m[1],m[2],m[3],m[4],m[5]);o.fillStyle=grad(o,p,1);o.fill(new Path2D(LOGO.paths[i].d));o.restore()}
 // alpha of the official gradient; separate shape mask
 const A=o.getImageData(0,0,W,H).data;
 const o2=new OffscreenCanvas(W,H).getContext('2d');o2.setTransform(CAM1.s,0,0,CAM1.s,CAM1.tx,CAM1.ty);o2.fillStyle='#fff';for(let i=0;i<3;i++)o2.fill(LP[i].P);
 const S=o2.getImageData(0,0,W,H).data;
 const SW=CW*0.72,SH=CH*0.72; // finer grid while the symbols still draw the logo lines
 for(let y=SH/2;y<H;y+=SH)for(let x=SW/2;x<W;x+=SW){const k=((y|0)*W+(x|0))*4;if(S[k+3]>128)P.push({mx:x,my:y,ma:Math.max(0.16,A[k+3]/255)})}})();
const NB=P.length;
// ---------- target shapes ----------
function gridShape(test){const L=[];for(let y=CH/2;y<H;y+=CH)for(let x=CW/2;x<W;x+=CW){const r=test(x,y);if(r)L.push({x,y,a:r})}return L}
// mascot Lati from its density map
const LV=' .:-=+*#%@';const LR=LATI.length,LC=LATI[0].length;
let lr0=LR,lr1=0,lc0=LC,lc1=0;for(let r=0;r<LR;r++)for(let c=0;c<LC;c++)if(LV.indexOf(LATI[r][c])>=2){lr0=Math.min(lr0,r);lr1=Math.max(lr1,r);lc0=Math.min(lc0,c);lc1=Math.max(lc1,c)}
const MCW=8.6,MCH=17.2,LX=W/2-(lc0+lc1+1)/2*MCW,LY=H/2-(lr0+lr1+1)/2*MCH; // map cell; symbols sit on the bigger grid
const EYES=new Set(["9,26","9,27","9,28","10,26","10,27","10,28","15,17","15,18","15,19","15,20","16,17","16,18","16,19","16,20"]);
const lati=gridShape((x,y)=>{const c=Math.floor((x-LX)/MCW),r=Math.floor((y-LY)/MCH);if(c<0||r<0||c>=LC||r>=LR)return 0;
  if(EYES.has(r+','+c)||EYES.has(r+','+(c-1))||EYES.has(r+','+(c+1)))return 0;
  const v=LV.indexOf(LATI[r][c]);return v>=2?v/9:0});
// coin: rim, softer face, the mark embossed in the middle
const CR=230,CX=W/2,CY=H/2;
const markSmall=(()=>{const o=new OffscreenCanvas(W,H).getContext('2d');const s=190/(MB.y1-MB.y0);
  o.setTransform(s,0,0,s,CX-(MB.x0+MB.x1)/2*s,CY-(MB.y0+MB.y1)/2*s);o.fillStyle='#fff';for(let i=0;i<3;i++)o.fill(LP[i].P);return o.getImageData(0,0,W,H).data})();
const coin=gridShape((x,y)=>{const r=Math.hypot(x-CX,y-CY);if(r>CR)return 0;const lit=0.5+0.5*(-(x-CX)*0.7-(y-CY)*0.7)/r; // light from the upper left
  if(r>CR-32)return Math.round(6+3*lit)/9;if(r>CR-50)return 0;
  if(r>CR-68)return Math.round(3+3*lit)/9; // thin inner ring
  return h(x|0,y|0)<0.2?2/9:0});
// map N particles onto a target list (ordered so motion stays coherent)
function assign(list,key,name){const L=list.slice().sort((a,b)=>key(a)-key(b));const idx=P.map((p,i)=>i).sort((a,b)=>key({x:P[a].mx,y:P[a].my,i:a})-key({x:P[b].mx,y:P[b].my,i:b}));
  idx.forEach((pi,r)=>{const j=Math.floor(r*L.length/N);const t=L[j];const dup=r>0&&Math.floor((r-1)*L.length/N)===j;P[pi][name]={x:t.x,y:t.y,a:t.a,dup}})}
const DX=-0.7986,DY=-0.6018; // mark axis (towards upper left)
let N=Math.max(NB,lati.length,coin.length);
for(let i=NB;i<N;i++){const b=P[Math.floor(h(i,55)*NB)];P.push({mx:b.mx,my:b.my,ma:b.ma,extra:true})}

// banded match: the three lines map onto the comet's head and three tails (same direction), so they flow into one comet
(function(){const K=26,sa=q=>q.x*0.8+q.y*0.6,pa=q=>-q.x*0.6+q.y*0.8;
  const norm=(L,f)=>{let a=1e9,b=-1e9;L.forEach(q=>{const v=f(q);a=Math.min(a,v);b=Math.max(b,v)});return q=>(f(q)-a)/(b-a||1)};
  const pts=P.map((p,i)=>({x:p.mx,y:p.my,i}));const ps=norm(pts,sa),pp=norm(pts,pa),ts=norm(lati,sa),tp=norm(lati,pa);
  const bandsP=[...Array(K)].map(()=>[]),bandsT=[...Array(K)].map(()=>[]);
  pts.forEach(q=>bandsP[Math.min(K-1,Math.floor(ps(q)*K))].push(q));lati.forEach(q=>bandsT[Math.min(K-1,Math.floor(ts(q)*K))].push(q));
  // rebalance: walk both orders jointly so counts line up
  const PO=bandsP.flatMap(b=>b.sort((u,v)=>pp(u)-pp(v))), TO=[];
  bandsT.forEach(b=>TO.push(...b.sort((u,v)=>tp(u)-tp(v))));
  // every comet cell gets a symbol: reuse line symbols, clone where the band needs more, extra line symbols double up and fade
  const NP=[];
  for(let k=0;k<K;k++){const bp=bandsP[k].filter(q=>!P[q.i].extra),bt=bandsT[k];if(!bp.length)continue;
    const used=new Set();
    bt.forEach((t,r)=>{const q=bp[Math.floor(r*bp.length/bt.length)];const src=P[q.i];
      const np=used.has(q.i)?{mx:src.mx,my:src.my,ma:src.ma,extra:true}:src;used.add(q.i);
      np.L={x:t.x,y:t.y,a:t.a,dup:false};np.sN=ps(q);NP.push(np)});
    bp.forEach(q=>{if(!used.has(q.i)){const src=P[q.i];const t=bt.length?bt[Math.min(bt.length-1,Math.max(0,Math.floor(pp(q)*bt.length)))]:lati[0];src.L={x:t.x,y:t.y,a:t.a,dup:true};src.sN=ps(q);NP.push(src)}})}
  P.length=0;NP.forEach(p=>P.push(p));N=P.length;
})();
assign(coin,q=>Math.atan2(q.y-CY,q.x-CX),'C');
// per-particle timings (comet clusters along the bars)
P.forEach((p,i)=>{const u=cl(((p.mx-CAM1.tx)/CAM1.s-MB.x0)/(MB.x1-MB.x0)*0.6+(1-((p.my-CAM1.ty)/CAM1.s-MB.y0)/(MB.y1-MB.y0))*0.4);
  const blk=h(Math.floor(p.mx/44),Math.floor(p.my/44)*7+1);
  p.t1=3.35+(p.sN||0)*0.6+h(i,3)*0.08;               // leave the lines, heads first
  p.t2=p.t1+1.5;                                       // land in the comet
  p.t3=7.0+h(i,5)*0.35+(p.L.x/W)*0.35;                  // leave the mascot
  p.t4=p.t3+1.2+h(i,6)*0.2;                             // land in the coin
  p.t5=10.55+((Math.atan2(p.C.y-CY,p.C.x-CX)+Math.PI)/(2*Math.PI))*0.35+h(i,10)*0.1; p.t6=p.t5+1.4;
  p.arc=(h(i,7)-.5)*260; p.per=0.3+h(i,8)*1.2; p.ph=h(i,9);});
const POOL='0123456789abcdefABCDEFx';const RAMP=' .:-=+*#%@';
function bez(a,b,c,d,t){const s=1-t;return s*s*s*a+3*s*s*t*b+3*s*t*t*c+t*t*t*d}
// position of particle i at time t, plus a 'rest' brightness and visibility
function state(p,t){
  const ev=p.extra?0:1;
  if(t<p.t1)return[p.mx,p.my,p.ma,ev];
  if(t<p.t2){const e=ease(seg(t,p.t1,p.t2));
    // the whole group swoops forward (up-left) and back as one comet while the lines reshape
    const sw=Math.sin(Math.PI*e);const x=lerp(p.mx,p.L.x,e)+DX*120*sw+(-DY)*30*sw, y=lerp(p.my,p.L.y,e)+DY*120*sw+DX*30*sw+40*sw;
    return[x,y,lerp(p.ma,p.L.a,e),p.L.dup?(p.extra?0:1-e):(p.extra?seg(e,0.15,0.6):1)]}
  if(t<p.t3){const bob=Math.sin((t-5)*2.2)*6, drift=-(t-p.t2)*10;return[p.L.x+drift,p.L.y+bob,p.L.a,p.L.dup?0:1]}
  const x0=p.L.x-(p.t3-p.t2)*10,y0=p.L.y+Math.sin((p.t3-5)*2.2)*6;
  if(t<p.t4){const e=ease(seg(t,p.t3,p.t4));
    // swirl into the coin
    const r0=Math.hypot(x0-CX,y0-CY),a0=Math.atan2(y0-CY,x0-CX),r1=Math.hypot(p.C.x-CX,p.C.y-CY),a1=Math.atan2(p.C.y-CY,p.C.x-CX);
    let da=a1-a0;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;da-=2*Math.PI*0.5;
    const r=lerp(r0,r1,e)*(1+0.25*Math.sin(Math.PI*e)),a=a0+da*e;
    return[CX+Math.cos(a)*r,CY+Math.sin(a)*r,lerp(p.L.a,p.C.a,e),lerp(p.L.dup?0:1,p.C.dup?0:1,e)]}
  const cv=p.C.dup?0:1;
  if(t<p.t5)return[p.C.x,p.C.y,p.C.a,cv];
  if(t<p.t6){const e=ease(seg(t,p.t5,p.t6));const sw=Math.sin(Math.PI*e);
    // fly back as comets and settle into the logo lines
    return[lerp(p.C.x,p.mx,e)-DX*110*sw,lerp(p.C.y,p.my,e)-DY*110*sw-30*sw,lerp(p.C.a,p.ma,e),lerp(cv,p.extra?0:1,e)]}
  return[p.mx,p.my,p.ma,p.extra?0:1]}
function coinSpin(t){ // one turn of the finished coin
  const e=ease(seg(t,8.9,10.1));return Math.cos(e*2*Math.PI)}
const TRAIL=8,TDT=0.02;
function frame(T){const t=cl(T,0,DUR-1e-4);
  g.setTransform(1,0,0,1,0,0);g.fillStyle=INK;g.fillRect(0,0,W,H);
  // 1) full logo -> 2) zoom into the mark
  const z=t<12.5?ease(seg(t,1.3,2.7)):1-ease(seg(t,13.0,14.2));
  const cam={s:lerp(CAM0.s,CAM1.s,z),tx:lerp(CAM0.tx,CAM1.tx,z),ty:lerp(CAM0.ty,CAM1.ty,z)};
  const wordA=t<12.5?1-seg(t,1.3,2.0):seg(t,13.6,14.3), intro=1;
  // 3) the solid mark becomes symbols
  const toSym=ease(seg(t,2.5,3.4));
  const back=ease(seg(t,12.05,12.85));
  if(t<3.4)drawLogo(cam,1-toSym,wordA,seg(t,1.3,2.0)*40);
  if(t>12.0)drawLogo(cam,back,wordA,(1-seg(t,13.6,14.3))*40);
  if(toSym<=0||t>12.9)return;
  g.font=`500 ${FS}px "Martian Mono", monospace`;g.textAlign='center';g.textBaseline='middle';
  const spin=t>8.8&&t<10.2, sx=spin?coinSpin(t):1;
  for(let i=0;i<N;i++){const p=P[i];
    let [x,y,a,vis]=state(p,t);if(vis<=0.01)continue;
    const slot=Math.floor((t+p.ph*p.per)/p.per);
    const moving=(t>p.t1&&t<p.t2)||(t>p.t3&&t<p.t4)||(t>p.t5&&t<p.t6);
    let X=x;if(spin)X=CX+(x-CX)*sx;
    let glyph,A;
    if(moving){
      // a flying comet: an address symbol as the head, the site's '- : .' dust behind it
      glyph=POOL[Math.floor(h(i,slot*31+5)*POOL.length)];A=0.95;
      for(let k=TRAIL;k>=1;k--){const q=state(p,t-k*TDT);const qx=spin?CX+(q[0]-CX)*sx:q[0];
        if(Math.hypot(qx-X,q[1]-y)<2)continue;const kk=1-k/(TRAIL+1);
        g.fillStyle=`rgba(255,255,255,${0.7*kk*vis})`;g.fillText(kk>.66?'-':kk>.33?':':'.',qx,q[1])}
    }else{
      // at rest: density ramp like the site — level picks the glyph and its opacity
      let L=Math.round(a*9);
      const onMark=t<p.t1||t>=p.t6;
      if(onMark)L=Math.max(2,Math.round(p.ma*9));
      else if(L<8){const wave=Math.sin(x*0.08-t*7)*1.2;const fl=h(i,slot)<0.05?(h(i,slot+1)<.5?-1:1):0;L=Math.max(0,Math.min(9,Math.round(L+wave+fl)))}
      if(L<=1){if(L===0)continue;}
      glyph=RAMP[L];
      if(L===9)glyph=(h(i,77)*100<78)?'%':'@';
      A=L>=8?0.92:0.28+L*0.06;
      if(onMark){if(t<p.t1){const tr=2.45+(1-p.ma)*0.75+h(i,21)*0.12;A*=ease(seg(t,tr,tr+0.3))}else{const tr=12.05+p.ma*0.5+h(i,21)*0.1;A*=1-ease(seg(t,tr,tr+0.3))}}
    }
    g.fillStyle=`rgba(255,255,255,${cl(A*vis)})`;
    const gs=t<p.t1?0.72:t<p.t2?lerp(0.72,1,seg(t,p.t1,p.t1+0.5)):t>p.t5?lerp(1,0.72,seg(t,p.t6-0.5,p.t6)):1;
    if(spin){g.setTransform(Math.max(0.08,Math.abs(sx)),0,0,1,X,y);g.fillText(glyph,0,0);g.setTransform(1,0,0,1,0,0)}
    else{g.setTransform(gs,0,0,gs,X,y);g.fillText(glyph,0,0);g.setTransform(1,0,0,1,0,0)}
  }
}
window.__storyFrame=t=>{stop();frame(t)};
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let raf=0,t0=0,at=0; // вне экрана анимация стоит на паузе и продолжается с того же места
function loop(n){at=((n-t0)/1000)%DUR;frame(at);raf=requestAnimationFrame(loop)}
function stop(){cancelAnimationFrame(raf);raf=0}
function go(){frame(0);if(still)return;
  new IntersectionObserver(e=>{if(e[e.length-1].isIntersecting){if(!raf){t0=performance.now()-at*1000;raf=requestAnimationFrame(loop)}}else stop()}).observe(cv)}
document.fonts.load(`500 ${FS}px "Martian Mono"`).then(go,go);
})();
