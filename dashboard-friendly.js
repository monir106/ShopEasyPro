(function(){
  'use strict';
  function keepActiveTabVisible(button){
    if(!button || window.innerWidth>900) return;
    try{button.scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'});}catch(_){ }
  }
  document.addEventListener('click',function(e){
    const btn=e.target.closest('.admin-menu-btn,.vendor-menu-btn');
    if(btn) setTimeout(()=>keepActiveTabVisible(btn),20);
  });
  function normalize(){
    document.querySelectorAll('.admin-table-wrap,.vendor-table-wrap').forEach(w=>{w.setAttribute('tabindex','0');w.setAttribute('aria-label','Scrollable data table');});
    const active=document.querySelector('.admin-menu-btn.active,.vendor-menu-btn.active');
    keepActiveTabVisible(active);
  }
  window.addEventListener('resize',normalize,{passive:true});
  document.addEventListener('DOMContentLoaded',normalize);
})();
