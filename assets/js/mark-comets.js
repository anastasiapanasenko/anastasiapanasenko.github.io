/* Знак Lations из символов: улетает кометами вверх-влево и прилетает обратно (цикл 9,5 с).
   Рисуется на прозрачном canvas под любой размер плашки, фон берётся из CSS плашки. */
(function(){
  var box=document.querySelector('[data-mark-comets]');if(!box)return;
  var cv=box.querySelector('canvas'),g=cv.getContext('2d');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DUR=9.5,TRAIL=6,TDT=.028,POOL='0123456789abcdefABCDEFxT#%-:.';
  var C=.79864,S=.60181; // наклон линий знака
  var BARS=[[144.583,72.218],[101.366,79.720],[106.067,123.330]],BL=90,BW=17;
  function h(a,b){var x=(a*374761393+b*668265263)|0;x=Math.imul(x^(x>>>13),1274126177);return((x^(x>>>16))>>>0)/4294967296}
  function cl(v){return v<0?0:v>1?1:v}
  // точка в координатах линии: u вдоль (BL = голова), v поперёк
  function loc(b,x,y){var dx=x-b[0],dy=y-b[1];return[-C*dx-S*dy,-S*dx+C*dy]}
  function inside(u,v){var r=BW/2,c=u<r?r:u>BL-r?BL-r:u;return(u-c)*(u-c)+(v-r)*(v-r)<=r*r}
  var bb=(function(){var a=1e9,b=1e9,c=-1e9,d=-1e9;for(var y=0;y<160;y++)for(var x=0;x<170;x++)for(var i=0;i<3;i++){var q=loc(BARS[i],x,y);if(inside(q[0],q[1])){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}}return[a,b,c+1,d+1]})();
  var W=0,H=0,dpr=1,P=[],atlas,cell,D=0;
  function build(){
    var r=box.getBoundingClientRect();if(!r.width)return;
    dpr=Math.min(2,window.devicePixelRatio||1);W=r.width;H=r.height;
    cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
    var bw=bb[2]-bb[0],bh=bb[3]-bb[1],k=Math.min(W*.78/bw,H*.76/bh);
    var ox=W/2-(bb[0]+bb[2])/2*k,oy=H/2-(bb[1]+bb[3])/2*k;
    var fs=Math.max(5,bh*k*.021),cw=fs*.72,ch=fs*1.02;P=[];
    for(var j=0,y=ch/2;y<H;y+=ch,j++)for(var i=0,x=cw/2;x<W;x+=cw,i++){
      for(var n=0;n<3;n++){var q=loc(BARS[n],(x-ox)/k,(y-oy)/k);if(!inside(q[0],q[1]))continue;
        var s=1-q[0]/BL,band=Math.floor(q[1]/BW*7)+n*20,id=j*997+i;
        P.push({x:x,y:y,a:.34+.6*Math.pow(1-s,1.2),id:id,per:.35+h(id,8)*1.3,ph:h(id,9),
          out:2.1+s*.95+h(band,3)*.55+h(id,4)*.12, inn:4.75+s*.75+h(band,5)*.5+h(id,6)*.12});break}
    }
    D=Math.min(W/C,H/S)+fs*14;cell=Math.ceil(fs*1.5*dpr);
    atlas=document.createElement('canvas');atlas.width=cell*POOL.length;atlas.height=cell;
    var o=atlas.getContext('2d');o.font='500 '+fs*dpr+'px "Martian Mono",monospace';o.fillStyle='#fff';o.textAlign='center';o.textBaseline='middle';
    for(i=0;i<POOL.length;i++)o.fillText(POOL[i],cell*(i+.5),cell/2);
  }
  // сдвиг вдоль оси знака: >0 вверх-влево, <0 вниз-вправо
  function off(p,t){
    if(t<p.out)return 0;
    if(t<p.inn){var e=cl((t-p.out)/1.15);return D*e*e}
    var f=1-cl((t-p.inn)/1.45);return-D*f*f*f}
  function put(ix,x,y,a){if(x<-20||y<-20||x>W+20||y>H+20)return;g.globalAlpha=a;g.drawImage(atlas,ix*cell,0,cell,cell,x*dpr-cell/2,y*dpr-cell/2,cell,cell)}
  function frame(t){
    g.clearRect(0,0,cv.width,cv.height);
    var N=POOL.length,DASH=N-3;
    for(var i=0;i<P.length;i++){var p=P[i],d=off(p,t);
      if(d>=D)continue;
      var mov=Math.abs(d)>.5;
      if(mov)for(var k=TRAIL;k>0;k--){var q=off(p,Math.max(0,t-k*TDT));if(d<0&&q>0)continue;if(Math.abs(q-d)<1.5)continue;
        var f=1-k/(TRAIL+1);put(DASH+(f>.66?0:f>.33?1:2),p.x-C*q,p.y-S*q,.6*f*p.a)}
      var slot=Math.floor((t+p.ph*p.per)/p.per);
      put(Math.floor(h(p.id,slot*31+5)*(N-3)),p.x-C*d,p.y-S*d,mov?Math.min(1,p.a+.15):p.a*(.82+.18*Math.sin(t*4*Math.PI/DUR*3-(p.x+p.y)*.05)));
    }
    g.globalAlpha=1}
  var raf=0,t0=0,seen=false;
  function loop(n){frame(((n-t0)/1000)%DUR);raf=requestAnimationFrame(loop)}
  function start(){if(raf||reduce||!seen)return;t0=performance.now();raf=requestAnimationFrame(loop)}
  function stop(){cancelAnimationFrame(raf);raf=0}
  function init(){build();frame(0);
    new ResizeObserver(function(){var r=box.getBoundingClientRect();if(Math.abs(r.width-W)<.5&&Math.abs(r.height-H)<.5)return;build();if(!raf)frame(0)}).observe(box);
    new IntersectionObserver(function(e){seen=e[e.length-1].isIntersecting;seen?start():stop()}).observe(box)}
  window.__markFrame=function(t){stop();frame(t)};
  (document.fonts?document.fonts.load('500 12px "Martian Mono"'):Promise.resolve()).then(init,init);
})();
