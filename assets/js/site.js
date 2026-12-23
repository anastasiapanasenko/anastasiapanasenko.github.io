(function(){
  var C=window.SITE_CONFIG||{links:{},media:{}};
  var root=document.body.getAttribute('data-root')||'';
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function url(p){return /^(https?:|mailto:|tel:)/.test(p)?p:root+p}
  /* ---- links ---- */
  document.querySelectorAll('[data-link]').forEach(function(a){
    var v=C.links[a.getAttribute('data-link')];
    if(v){a.setAttribute('href',url(v));if(/^mailto:/.test(v)){a.removeAttribute('target');a.removeAttribute('rel')}}
    else{a.removeAttribute('href');a.setAttribute('aria-disabled','true');a.classList.add('disabled');a.setAttribute('title','Ссылка ещё не подключена')}
  });
  /* ---- ticker ---- */
  function initTicker(t){
    var tr=t.querySelector('.tr'),ul=tr.querySelector('ul');if(!ul)return;
    tr.querySelectorAll('ul[data-clone]').forEach(function(x){x.remove()});
    var w=ul.getBoundingClientRect().width;if(!w)return;
    var need=Math.max(2,Math.ceil((window.innerWidth*2)/w)+1),i;
    for(i=1;i<need;i++){var c=ul.cloneNode(true);c.setAttribute('data-clone','');c.setAttribute('aria-hidden','true');tr.appendChild(c)}
    tr.style.setProperty('--shift',w+'px');tr.style.setProperty('--dur',Math.round(w/60)+'s');
  }
  function tickers(){document.querySelectorAll('.ticker').forEach(initTicker)}
  tickers();window.addEventListener('resize',debounce(tickers,150));
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(tickers);
  window.addEventListener('load',tickers);
  function debounce(f,ms){var t;return function(){clearTimeout(t);t=setTimeout(f,ms)}}
  /* ---- ползунки: белая подложка едет под активный пункт ---- */
  var sliders=[];
  function slider(box,sel){
    var th=document.createElement('i');th.className='thumb';th.setAttribute('aria-hidden','true');box.insertBefore(th,box.firstChild);box.classList.add('slide');
    var ready=false;
    function move(){
      var on=box.querySelector(sel);if(!on||!on.offsetWidth)return;
      if(!ready)th.style.transition='none';
      th.style.width=on.offsetWidth+'px';th.style.height=on.offsetHeight+'px';th.style.transform='translate('+on.offsetLeft+'px,'+on.offsetTop+'px)';
      if(!ready){void th.offsetWidth;th.style.transition='';ready=true}
    }
    sliders.push(move);move();return move;
  }
  function moveSliders(){sliders.forEach(function(f){f()})}
  window.addEventListener('resize',moveSliders);window.addEventListener('load',moveSliders);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(moveSliders);
  /* пока страница едет к разделу по клику, ползунок сразу стоит на нём и не прыгает по промежуточным */
  var lock=0,since=0,hasEnd='onscrollend' in window;
  function hold(){since=Date.now();lock=since+(hasEnd?4000:1200)}
  window.addEventListener('scrollend',function(){if(Date.now()-since>250)lock=0});
  ['wheel','touchstart','keydown'].forEach(function(e){window.addEventListener(e,function(){lock=0},{passive:true})});
  /* ---- language ---- */
  var LANG='ru',ATTRS=['alt','aria-label','title','placeholder'];
  document.querySelectorAll('.lang').forEach(function(x){slider(x,'[aria-pressed=true]')});
  function setLang(l,first){
    var I=window.I18N||{},dict=l==='en'?(I.en||{}):null,page=document.body.getAttribute('data-page');LANG=l;
    /* запоминаем, что было вверху экрана, чтобы после смены длины текстов остаться на том же месте */
    var keep=null,top=0;
    if(!first&&window.scrollY>10){var els=document.querySelectorAll('main [data-i18n]');for(var i=0;i<els.length;i++){var r=els[i].getBoundingClientRect();if(r.height&&!els[i].closest('.ticker')&&r.top>=0){keep=els[i];top=r.top;break}}}
    document.documentElement.lang=l;
    document.querySelectorAll('[data-lang]').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-lang')===l?'true':'false')});
    document.querySelectorAll('.ticker ul[data-clone]').forEach(function(x){x.remove()});
    document.querySelectorAll('[data-i18n]').forEach(function(el){
      if(el._orig==null)el._orig=el.innerHTML;
      var v=dict&&dict[el.getAttribute('data-i18n')];el.innerHTML=v!=null&&v!==false?v:el._orig;
    });
    ATTRS.forEach(function(a){document.querySelectorAll('['+a+']').forEach(function(el){
      var o=el._attrs||(el._attrs={});if(o[a]==null)o[a]=el.getAttribute(a);
      el.setAttribute(a,(dict&&I.attrs&&I.attrs[o[a]])||o[a]);
    })});
    var meta=document.querySelector('meta[name=description]'),d=document._orig||(document._orig={t:document.title,m:meta&&meta.content}),pg=dict&&I.page&&I.page[page];
    document.title=pg?pg.title:d.t;if(meta)meta.content=pg?pg.desc:d.m;
    document.querySelectorAll('[data-link=cv]').forEach(function(x){var v=(l==='en'&&C.links.cvEn)||C.links.cv;if(v)x.setAttribute('href',url(v))});
    tickers();moveSliders();moveInd();
    if(keep)window.scrollBy({top:keep.getBoundingClientRect().top-top,behavior:'instant'});
    window.dispatchEvent(new Event('resize'));
    if(!first)try{localStorage.setItem('lang',l)}catch(e){}
  }
  document.querySelectorAll('[data-lang]').forEach(function(b){b.addEventListener('click',function(){var l=b.getAttribute('data-lang');if(l!==LANG)setLang(l)})});
  /* ---- nav indicator (mobile pill) + scroll spy ---- */
  var spyLinks=[].slice.call(document.querySelectorAll('[data-nav]'));
  var pill=document.querySelector('.pill'),ind=pill&&pill.querySelector('.ind');
  function moveInd(){
    if(!pill||!ind)return;var on=pill.querySelector('a.on');if(!on)return;
    ind.style.width=on.offsetWidth+'px';ind.style.transform='translateX('+on.offsetLeft+'px)';
  }
  function setActive(name){
    spyLinks.forEach(function(a){var m=a.getAttribute('data-nav')===name;a.classList.toggle('on',m);if(m)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
    moveInd();
  }
  if(document.body.getAttribute('data-page')==='main'){
    var secs=['expertise','projects','contacts'].map(function(id){return document.getElementById(id)});
    function spy(){
      if(Date.now()<lock)return;
      var y=window.scrollY,vh=window.innerHeight,dh=document.documentElement.scrollHeight,cur='expertise';
      if(y<(secs[0].offsetTop-vh*0.35))cur='expertise';
      else{
        var line=y+vh*0.4;cur='expertise';
        secs.forEach(function(s){if(s.getBoundingClientRect().top+y<=line)cur=s.id});
      }
      if(y+vh>=dh-4)cur='contacts';
      setActive(cur);
    }
    spyLinks.forEach(function(a){a.addEventListener('click',function(){hold();setActive(a.getAttribute('data-nav'))})});
    var raf;window.addEventListener('scroll',function(){cancelAnimationFrame(raf);raf=requestAnimationFrame(spy)},{passive:true});
    window.addEventListener('resize',debounce(function(){spy();moveInd()},100));
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){spy();moveInd()});
    spy();setTimeout(moveInd,50);window.addEventListener('load',function(){spy();moveInd()});
  }
  /* ---- case tabs spy ---- */
  var tabs=[].slice.call(document.querySelectorAll('.tabs a'));
  if(tabs.length){
    var tsecs=tabs.map(function(a){return document.getElementById(a.getAttribute('href').slice(1))});
    var mv=slider(document.querySelector('.tabs'),'.on');
    tabs.forEach(function(a){a.addEventListener('click',function(){hold();tabs.forEach(function(x){x.classList.toggle('on',x===a)});mv()})});
    function tspy(){if(Date.now()<lock)return;var y=window.scrollY+window.innerHeight*0.35,cur=0;tsecs.forEach(function(s,i){if(s&&s.getBoundingClientRect().top+window.scrollY<=y)cur=i});
      if(window.scrollY<tsecs[0].getBoundingClientRect().top+window.scrollY-window.innerHeight*0.5)cur=0;
      tabs.forEach(function(a,i){a.classList.toggle('on',i===cur)});mv()}
    window.addEventListener('scroll',function(){requestAnimationFrame(tspy)},{passive:true});tspy();
  }
  /* ---- carousels ---- */
  document.querySelectorAll('.arrows[data-for]').forEach(function(ar){
    var sc=document.getElementById(ar.getAttribute('data-for')),btns=ar.querySelectorAll('button');if(!sc)return;
    function step(d){var it=sc.children[0],w=it?it.getBoundingClientRect().width+8:sc.clientWidth;sc.scrollBy({left:d*w,behavior:reduce?'auto':'smooth'})}
    function upd(){ar.hidden=sc.scrollWidth<=sc.clientWidth+1;btns[0].disabled=sc.scrollLeft<4;btns[1].disabled=sc.scrollLeft+sc.clientWidth>=sc.scrollWidth-4}
    btns.forEach(function(b){b.addEventListener('click',function(){step(+b.getAttribute('data-dir'))})});
    sc.addEventListener('scroll',upd,{passive:true});window.addEventListener('resize',upd);upd();
    sc.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){step(1);e.preventDefault()}if(e.key==='ArrowLeft'){step(-1);e.preventDefault()}});
  });
  /* ---- videos: lazy source, play in view ---- */
  var vids=[].slice.call(document.querySelectorAll('video[data-media]'));
  var vio='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){
    var v=e.target;
    if(e.isIntersecting){
      if(!v.getAttribute('src')){var s=C.media[v.getAttribute('data-media')];if(!s){return}v.src=url(s);v.setAttribute('src',url(s))}
      var p=v.play();if(p&&p.catch)p.catch(function(){});
    }else if(v.getAttribute('src')){v.pause()}
  })},{rootMargin:'150px'}):null;
  vids.forEach(function(v){
    var k=v.getAttribute('data-media');
    if(!C.media[k]){v.style.display='none';return}
    if(v.hasAttribute('data-eager')&&!reduce){
      var pic=v.parentElement.querySelector('picture,img');if(pic)pic.style.visibility='hidden';
      v.src=url(C.media[k]);var pp=v.play();if(pp&&pp.catch)pp.catch(function(){});return;
    }
    if(v.hasAttribute('poster')){if(!reduce&&vio)vio.observe(v);return}
    v.style.opacity='0';v.addEventListener('playing',function(){v.style.opacity='1'});
    v.style.transition='opacity .3s';
    if(reduce){v.style.display='none';return}
    vio&&vio.observe(v);
  });
  /* media-bound iframe (Lations site demo) */
  document.querySelectorAll('iframe[data-src-key]').forEach(function(f){
    var s=C.links[f.getAttribute('data-src-key')];if(!s)return;
    function load(){if(!f.getAttribute('src'))f.setAttribute('src',url(s)+'#embed')}
    if('IntersectionObserver' in window){new IntersectionObserver(function(es,o){if(es[0].isIntersecting){load();o.disconnect()}},{rootMargin:'300px'}).observe(f)}else load();
  });
  /* окно с лендингом: масштаб, при котором сайт шириной 1400 занимает всю ширину окна */
  document.querySelectorAll('.sview').forEach(function(b){
    function fit(){if(b.clientWidth)b.style.setProperty('--k',b.clientWidth/1400)}
    fit();if('ResizeObserver' in window)new ResizeObserver(fit).observe(b);else window.addEventListener('resize',fit);
  });
  /* ---- Lations preview auto-scroll (main page) ---- */
  var pv=document.querySelector('[data-scroll-preview]');
  if(pv){
    var src=C.media.lationsPreviewImage;if(src)pv.src=url(src);
    function startPV(){
      if(reduce)return;var box=pv.parentElement,ih=pv.getBoundingClientRect().height,bh=box.clientHeight;
      if(!ih||ih<=bh)return;var D=ih-bh,n=Math.max(2,Math.round(D/(bh*0.8))),mv=1300,hd=1900,back=2200,tot=hd+n*(mv+hd)+back,fr=[],t=0,E='cubic-bezier(.45,0,.2,1)';
      function add(y,e){fr.push({transform:'translateY('+(-y)+'px)',offset:t/tot,easing:e||'linear'})}
      add(0,E);t=hd;add(0,E);
      for(var i=1;i<=n;i++){t+=mv;add(D*i/n,'linear');t+=hd;add(D*i/n,E)}
      t+=back;add(0,'linear');fr[fr.length-1].offset=1;
      var a=pv.animate(fr,{duration:tot,iterations:Infinity});
      if('IntersectionObserver' in window)new IntersectionObserver(function(es){es.forEach(function(e){e.isIntersecting?a.play():a.pause()})}).observe(box);
    }
    if(pv.complete)startPV();else pv.addEventListener('load',startPV);
    window.addEventListener('resize',debounce(function(){pv.getAnimations().forEach(function(x){x.cancel()});startPV()},200));
  }
  /* язык: ?lang=en в ссылке важнее сохранённого выбора, по умолчанию русский */
  var want=(/[?&]lang=(en|ru)\b/.exec(location.search)||[])[1];
  if(want){try{localStorage.setItem('lang',want)}catch(e){}}else{try{want=localStorage.getItem('lang')}catch(e){}}
  if(want==='en')setLang('en',true);
})();
