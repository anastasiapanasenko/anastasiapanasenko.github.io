(function(){
var box=document.querySelector('.hero-anim');if(!box)return;
var cv=box.querySelector('canvas'),ctx=cv.getContext('2d');
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var W,H,dpr,P=[],run=false,raf;
function size(){dpr=Math.min(window.devicePixelRatio||1,2);W=box.clientWidth;H=box.clientHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);}
function inLogo(x,y){return x>W*.30&&x<W*.70&&y>H*.28&&y<H*.66;}
function place(p,now,first){
 var x,y,k=0;do{x=Math.random()*W;y=Math.random()*H;k++;}while(inLogo(x,y)&&k<30);
 p.x=x;p.y=y;
 var r=Math.random();p.t=r<.38?0:r<.62?1:r<.8?2:3;           // + × − •
 p.s=5+Math.random()*8;p.peak=.35+Math.random()*.65;
 p.dur=3200+Math.random()*4800;
 p.t0=first?now-Math.random()*p.dur:now+Math.random()*1200;
}
function mk(){var n=Math.round(W*H/5200);P=[];for(var i=0;i<n;i++){var p={};place(p,performance.now(),true);P.push(p);}}
function glyph(p,a){
 ctx.strokeStyle=ctx.fillStyle='rgba(255,255,255,'+a.toFixed(3)+')';ctx.lineWidth=1.5;ctx.lineCap='round';
 var x=p.x,y=p.y,s=p.s/2;ctx.beginPath();
 if(p.t===0){ctx.moveTo(x-s,y);ctx.lineTo(x+s,y);ctx.moveTo(x,y-s);ctx.lineTo(x,y+s);ctx.stroke();}
 else if(p.t===1){var q=s*.72;ctx.moveTo(x-q,y-q);ctx.lineTo(x+q,y+q);ctx.moveTo(x+q,y-q);ctx.lineTo(x-q,y+q);ctx.stroke();}
 else if(p.t===2){ctx.moveTo(x-s,y);ctx.lineTo(x+s,y);ctx.stroke();}
 else{ctx.arc(x,y,1.7,0,6.283);ctx.fill();}
}
function draw(now){
 ctx.clearRect(0,0,W,H);
 for(var i=0;i<P.length;i++){var p=P[i],u=(now-p.t0)/p.dur;
  if(u>=1){place(p,now,false);continue;}
  if(u<0)continue;
  var a=Math.sin(Math.PI*u);a=a*a*p.peak;      // плавно появляется и исчезает
  if(a>.01)glyph(p,a);
 }
}
function step(now){if(!run)return;draw(now);raf=requestAnimationFrame(step);}
function start(){if(run||reduce)return;run=true;raf=requestAnimationFrame(step);}
function stop(){run=false;cancelAnimationFrame(raf);}
size();mk();draw(performance.now());
var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){size();mk();draw(performance.now());},150);});
if('IntersectionObserver' in window){new IntersectionObserver(function(e){e[0].isIntersecting?start():stop();}).observe(box);}else start();
})();
