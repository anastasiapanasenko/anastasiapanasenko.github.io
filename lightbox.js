(function(){
var imgs=[].slice.call(document.querySelectorAll('.pi img'));if(!imgs.length)return;
var ov=document.createElement('div');ov.className='lb';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.hidden=true;
ov.innerHTML='<button class="lb-x" aria-label="Close">×</button><img alt="">';
document.body.appendChild(ov);var big=ov.querySelector('img'),last=null;
function full(i){var ss=i.getAttribute('srcset');if(ss){var best=0,url=i.currentSrc||i.src;ss.split(',').forEach(function(p){var a=p.trim().split(/\s+/),w=parseInt(a[1])||0;if(w>=best){best=w;url=a[0];}});return new URL(url,document.baseURI).href;}return i.currentSrc||i.src;}
function open(i){last=i;big.src=full(i);big.alt=i.alt||'';ov.hidden=false;document.documentElement.classList.add('lb-open');ov.querySelector('.lb-x').focus();}
function close(){ov.hidden=true;big.removeAttribute('src');document.documentElement.classList.remove('lb-open');if(last)last.focus&&last.focus();}
imgs.forEach(function(i){i.classList.add('zoomable');i.tabIndex=0;i.setAttribute('role','button');
i.addEventListener('click',function(){open(i);});
i.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(i);}});});
ov.addEventListener('click',close);
document.addEventListener('keydown',function(e){if(!ov.hidden&&e.key==='Escape')close();});
})();
