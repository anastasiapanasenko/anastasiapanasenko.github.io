(function(){
var tabs=[].slice.call(document.querySelectorAll('.tabs .tab'));if(!tabs.length)return;
var panels={brand:document.getElementById('p-brand'),land:document.getElementById('p-land')};
var chips={brand:document.querySelector('.chips[data-for=brand]'),land:document.querySelector('.chips[data-for=land]')};
function show(k,push){
 for(var n in panels){panels[n].hidden=n!==k;if(chips[n])chips[n].hidden=n!==k;}
 tabs.forEach(function(t){var on=t.getAttribute('data-t')===k;t.classList.toggle('on',on);t.setAttribute('aria-selected',on);});
 if(push){try{history.replaceState(null,'',k==='land'?'#landing':location.pathname.split('/').pop());}catch(e){}}
}
tabs.forEach(function(t){t.addEventListener('click',function(e){e.preventDefault();show(t.getAttribute('data-t'),true);});});
var h=location.hash;
if(h==='#landing'||h==='#study'||h==='#table'||h==='#how'){show('land',false);if(h!=='#landing'){var el=document.querySelector(h);if(el)setTimeout(function(){el.scrollIntoView();},50);}}
else show('brand',false);
})();
