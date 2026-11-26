/* Если на кейс пришли из креативной версии, ссылки «все работы» / логотип ведут обратно в неё */
(function(){
  var f=null;try{f=sessionStorage.getItem('pf-from');}catch(e){}
  if(f!=='creative')return;
  var s=document.currentScript;if(!s)return;
  var target=new URL('creative/index.html',s.src).href;
  [].forEach.call(document.querySelectorAll('a[href]'),function(a){
    var h=a.getAttribute('href');
    if(h==='index.html'||h==='../index.html')a.setAttribute('href',target);
  });
})();
