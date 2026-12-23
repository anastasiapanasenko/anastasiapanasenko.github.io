/* Lations: общая система символов. Один размер клетки на весь лендинг: приходит от страницы (#cell=8), шрифт всегда 1.62 клетки, строка всегда 2 клетки. */
(function(){
  var S=window.SYM={RAMP:" .:-=+*#%@",FIELD:[".",".",".",".","·","·",":","+","×","-"]};
  S.opt=function(name,def){var m=new RegExp("[#&]"+name+"=([^&]+)").exec(location.hash);return m?(isNaN(+m[1])?m[1]:+m[1]):def;};
  S.hh=function(a,b,s){var h=(Math.imul(a,374761393)+Math.imul(b,668265263)+Math.imul(s||0,1442695041))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296;};
  S.clamp=function(v,a,b){return Math.max(a,Math.min(b,v));};
  S.smooth=function(e0,e1,v){var x=S.clamp((v-e0)/(e1-e0),0,1);return x*x*(3-2*x);};
  S.dpr=function(){return Math.min(S.opt("dpr",window.devicePixelRatio||1),2);};   // в маленьком окне на главной хватает 1
  S.reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  S.mono=function(cw){return '500 '+(cw*1.62)+'px "Martian Mono", ui-monospace, monospace';};
  var B58="123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz",B32="qpzry9x8gf2tvdw0s3jn54khce6mua7l",HEX="0123456789abcdef";
  function rnd(set,n){var o="";while(n--)o+=set[(Math.random()*set.length)|0];return o;}
  var F=[function(){return "bc1q"+rnd(B32,38);},function(){return "0x"+rnd(HEX,40);},function(){return "T"+rnd(B58,33);},function(){return rnd(B58,44);},function(){return "ltc1q"+rnd(B32,38);},function(){return "UQ"+rnd(B58,46);}],fi=0;
  S.addr=function(){return F[fi++%F.length]();};           // случайные строки в формате адресов, не настоящие кошельки

  /* монета с гранью: лицо, толстый обод, кольцо, ребро уходит вправо вниз. cx, cy, R в пикселях */
  S.coin=function(e,cx,cy,R){
    var out=[],cw=e.cw,ch=e.ch,ex=R*.19,ey=R*.17,e2=ex*ex+ey*ey;
    for(var r=Math.floor((cy-R)/ch)-1;r<=(cy+R+ey)/ch+1;r++)for(var c=Math.floor((cx-R)/cw)-1;c<=(cx+R+ex)/cw+1;c++){
      var x=(c+.5)*cw-cx,y=(r+.5)*ch-cy,d=Math.hypot(x,y)||1,nx=x/d,ny=y/d,half=.5*(Math.abs(nx)*cw+Math.abs(ny)*ch),a=Math.atan2(y,x),L=0,rim=false;
      var lit=-nx*.75-ny*.66;                                // 1 слева сверху
      if(d<=R){
        var edge=2*cw*Math.abs(nx)+ch*.6*Math.abs(ny);
        if(d>R-edge&&lit>-.12)L=2;
        else if(d>R*.79){rim=true;L=lit>-.5?9:lit>-.8?8:7;}
        else if(Math.abs(d-R*.68)<half)L=6;
        else if(Math.abs(d-R*.565)<half*1.35&&a>-2.95&&a<-1.95)L=4;
        else if(d<R*.6&&S.hh(r,c,31)<.05)L=2;
      }else{
        var pe=x*ex+y*ey,D=pe*pe-e2*(d*d-R*R);if(D<0||pe<=0)continue;
        var t=(pe-Math.sqrt(D))/e2;if(t<0||t>1)continue;
        var reed=Math.floor(a*R/(cw*2.2))%2===0;             // насечка на ребре
        L=t<.22?7:t<.48?(reed?7:6):t<.72?(reed?6:4):t<.88?(reed?4:5):(reed?5:3);
      }
      if(L)out.push({r:r,c:c,L:L,rim:rim,a:a});
    }
    return out;
  };

  /* запуск: build(env) при каждом изменении размера, draw(ctx, env, t, dt) в кадре */
  S.start=function(cv,build,draw){
    var g=cv.getContext("2d"),e={},vis=true,last=0,still=S.reduce||S.opt("t",null)!==null,raf=0;
    function setup(){
      var dpr=S.dpr();e.W=cv.clientWidth;e.H=cv.clientHeight;if(!e.W||!e.H)return;
      e.cw=S.opt("cell",8);e.ch=e.cw*2;
      cv.width=Math.round(e.W*dpr);cv.height=Math.round(e.H*dpr);g.setTransform(dpr,0,0,dpr,0,0);
      e.mono=S.mono(e.cw);g.font=e.mono;g.textAlign="center";g.textBaseline="middle";
      e.at=function(ch,c,r){g.fillText(ch,(c+.5)*e.cw,(r+.5)*e.ch);};
      build(e,g);g.font=e.mono;g.textAlign="center";g.textBaseline="middle";if(still)paint(S.opt("t",3.6)*1000);
    }
    function paint(n){var dt=last?Math.min(.05,(n-last)/1000):0;last=n;if(!e.W)return;g.clearRect(0,0,e.W,e.H);draw(g,e,n/1000,dt);}
    function loop(n){paint(n);raf=vis?requestAnimationFrame(loop):0;}
    if(!still&&"IntersectionObserver" in window)new IntersectionObserver(function(es){vis=es[es.length-1].isIntersecting;if(vis&&!raf&&e.go)raf=requestAnimationFrame(loop);}).observe(cv);
    window.addEventListener("resize",setup);window.addEventListener("hashchange",setup);
    var f=document.fonts;(f?Promise.all([f.load('500 13px "Martian Mono"',"%₿"),f.load('500 20px Onest',"Aa")]).catch(function(){}).then(function(){return f.ready;}):Promise.resolve()).then(function(){setup();e.go=true;if(!still)raf=requestAnimationFrame(loop);});
  };
})();
