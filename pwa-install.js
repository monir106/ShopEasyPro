(function(){
  'use strict';
  let deferredPrompt=null;
  const isStandalone=()=>window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
  const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent);
  const isAdminLike=()=>/\/(admin|vendor)\.html$/i.test(location.pathname);
  const isAuthPage=()=>/(login|register|forgot-password|reset-password)\.html$/i.test(location.pathname);
  const $=(s,r=document)=>r.querySelector(s);
  function ensureStyle(){if(document.querySelector('link[data-se-pwa-style]'))return;const l=document.createElement('link');l.rel='stylesheet';l.href='pwa-install.css?v=5.8.6';l.dataset.sePwaStyle='1';document.head.appendChild(l);}
  function ensureUI(){
    ensureStyle();
    if($('#seAppInstallOverlay')) return;
    document.body.insertAdjacentHTML('beforeend',`<div id="seAppInstallOverlay" class="se-app-install-overlay" aria-hidden="true"><section class="se-app-install-card" role="dialog" aria-modal="true" aria-label="Install ShopEasy App"><button class="se-app-install-close" id="seAppInstallClose" aria-label="Close"><i class="fas fa-xmark"></i></button><div class="se-app-install-top"><img class="se-app-install-icon" src="icons/icon-192.png" alt="ShopEasy"><div class="se-app-install-copy"><small>ShopEasy Pro App</small><h3>Install ShopEasy for faster access</h3><p>Add ShopEasy to your device for a smooth, full-screen shopping experience.</p></div></div><div class="se-app-install-benefits"><span><i class="fas fa-bolt"></i> Faster access</span><span><i class="fas fa-mobile-screen"></i> App-like view</span><span><i class="fas fa-cloud"></i> Cloud synced</span></div><div class="se-app-install-actions"><button id="seInstallNow" class="se-app-primary" type="button"><i class="fas fa-download"></i> Install App</button></div><div id="seIosHelp" class="se-app-ios-help"><b>On iPhone:</b> tap Share in Safari, then choose <b>Add to Home Screen</b>.</div></section></div>`);
    const overlay=$('#seAppInstallOverlay'),close=$('#seAppInstallClose'),install=$('#seInstallNow');
    let autoCloseTimer=null;
    const open=()=>{overlay.classList.add('show');overlay.setAttribute('aria-hidden','false');if(isIOS()) $('#seIosHelp').classList.add('show');clearTimeout(autoCloseTimer);autoCloseTimer=setTimeout(()=>{overlay.classList.remove('show');overlay.setAttribute('aria-hidden','true');},8000);};
    const shut=()=>{clearTimeout(autoCloseTimer);overlay.classList.remove('show');overlay.setAttribute('aria-hidden','true');sessionStorage.setItem('shopEasyInstallDismissed','1');};
    close.onclick=shut;overlay.addEventListener('click',e=>{if(e.target===overlay)shut();});
    install.onclick=async()=>{
      if(isStandalone()){shut();return;}
      if(deferredPrompt){deferredPrompt.prompt();const r=await deferredPrompt.userChoice.catch(()=>null);deferredPrompt=null;if(r?.outcome==='accepted'){shut();}return;}
      if(isIOS()){open();$('#seIosHelp').classList.add('show');return;}
      alert('Install is not available yet in this browser. Open ShopEasy in Chrome or Edge over HTTPS/Live Server.');
    };
    const dismissed=sessionStorage.getItem('shopEasyInstallDismissed')==='1';
    const isProfile=/\/profile\.html$/i.test(location.pathname);
    if(!isStandalone()&&!isAdminLike()&&!isAuthPage()&&!isProfile&&!dismissed){setTimeout(open,3500);}
  }
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;ensureUI();});
  window.addEventListener('appinstalled',()=>{localStorage.setItem('shopEasyAppInstalled','1');const o=$('#seAppInstallOverlay');if(o){o.classList.remove('show');o.setAttribute('aria-hidden','true');}});
  document.addEventListener('DOMContentLoaded',()=>{
    ensureUI();
    if('serviceWorker'in navigator && /^https?:$/.test(location.protocol)){navigator.serviceWorker.register('./service-worker.js').catch(()=>{});}

  });
  window.ShopEasyInstallApp=()=>{ensureUI();const o=$('#seAppInstallOverlay');if(o){o.classList.add('show');o.setAttribute('aria-hidden','false');if(isIOS()) $('#seIosHelp')?.classList.add('show');}};
})();
