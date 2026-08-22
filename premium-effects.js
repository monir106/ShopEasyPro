/* ShopEasy V5.4 — premium interaction, cart animation & mobile polish */
(function(){
  'use strict';
  const $=(s,c=document)=>c.querySelector(s);
  const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

  function addRipple(e){
    const b=e.currentTarget;if(!b||b.disabled)return;
    const r=document.createElement('span'),rect=b.getBoundingClientRect(),size=Math.max(rect.width,rect.height);
    r.className='se-ripple';r.style.width=r.style.height=size+'px';
    r.style.left=((e.clientX||rect.left+rect.width/2)-rect.left-size/2)+'px';
    r.style.top=((e.clientY||rect.top+rect.height/2)-rect.top-size/2)+'px';
    b.appendChild(r);setTimeout(()=>r.remove(),620);
  }

  function bindRipples(scope=document){
    scope.querySelectorAll('button,.primary-link,.se-submit-btn,.track-btn').forEach(b=>{
      if(b.dataset.seRippleBound)return;b.dataset.seRippleBound='1';
      if(getComputedStyle(b).position==='static')b.style.position='relative';
      b.style.overflow='hidden';b.addEventListener('click',addRipple);
    });
  }

  function reveal(){
    const els=document.querySelectorAll('.product-card,.premium-card,.review-card,.category-card,.vendor-panel,.admin-panel,.checkout-card,.cart-summary,.offer-card,.brand-card');
    els.forEach(el=>el.classList.add('se-reveal'));
    if(!('IntersectionObserver' in window)){els.forEach(el=>el.classList.add('visible'));return;}
    const io=new IntersectionObserver(entries=>entries.forEach(x=>{if(x.isIntersecting){x.target.classList.add('visible');io.unobserve(x.target)}}),{threshold:.06});
    els.forEach(el=>io.observe(el));
  }

  function productById(id){
    try{return (window.products||products||[]).find(p=>String(p.id)===String(id))||null}catch(_){return null}
  }

  function cartTarget(){
    return document.querySelector('a.cart,#cartCount')?.closest('a') || document.querySelector('a[href="cart.html"]');
  }

  function sourceImage(trigger,product){
    const card=trigger?.closest('.product-card,.offer-card,.mini-product-card,.premium-modal-card,.detail-page');
    return card?.querySelector('img')?.src || product?.image || product?.images?.[0] || '';
  }

  function flyToCart(imgUrl, trigger){
    const target=cartTarget();if(!target)return;
    const src=trigger?.closest('.product-card,.offer-card,.mini-product-card,.premium-modal-card,.product-detail-layout')?.querySelector('img');
    const start=src?.getBoundingClientRect() || trigger?.getBoundingClientRect();
    const end=target.getBoundingClientRect(); if(!start||!end)return;
    const fly=document.createElement('div');fly.className='se-cart-fly';
    if(imgUrl)fly.innerHTML=`<img src="${esc(imgUrl)}" alt="">`;else fly.innerHTML='<i class="fas fa-bag-shopping"></i>';
    fly.style.left=(start.left+Math.min(start.width,70)/2-28)+'px';fly.style.top=(start.top+Math.min(start.height,70)/2-28)+'px';
    document.body.appendChild(fly);
    requestAnimationFrame(()=>{
      fly.style.transform=`translate(${end.left+end.width/2-(start.left+Math.min(start.width,70)/2)}px,${end.top+end.height/2-(start.top+Math.min(start.height,70)/2)}px) scale(.22) rotate(12deg)`;
      fly.style.opacity='.2';
    });
    setTimeout(()=>{fly.remove();target.classList.add('se-cart-bump');setTimeout(()=>target.classList.remove('se-cart-bump'),520)},680);
  }

  function cartToast(product){
    let t=$('#seCartToast');if(!t){t=document.createElement('aside');t.id='seCartToast';t.className='se-cart-toast';document.body.appendChild(t)}
    const name=product?.name||'Product'; const image=product?.image||product?.images?.[0]||'';
    t.innerHTML=`<button class="se-cart-toast-close" aria-label="Close">×</button><div class="se-cart-toast-check"><i class="fas fa-check"></i></div>${image?`<img src="${esc(image)}" alt="">`:''}<div><strong>Added to cart</strong><p>${esc(name)}</p><a href="cart.html">View Cart <i class="fas fa-arrow-right"></i></a></div>`;
    requestAnimationFrame(()=>t.classList.add('show'));clearTimeout(t._timer);t._timer=setTimeout(()=>t.classList.remove('show'),3800);
    $('.se-cart-toast-close',t).onclick=()=>t.classList.remove('show');bindRipples(t);
  }

  function installCartUpgrade(){
    const original=window.addCart;if(typeof original!=='function'||original.__seV54)return;
    function upgraded(id){
      const product=productById(id),trigger=window.event?.target?.closest('button,a')||document.activeElement;
      original.call(this,id);
      if(product){flyToCart(sourceImage(trigger,product),trigger);cartToast(product)}
    }
    upgraded.__seV54=true;window.addCart=upgraded;
  }

  function promo(){
    const page=(location.pathname.split('/').pop()||'index.html').toLowerCase();
    if(page!=='index.html'||sessionStorage.getItem('sePromoSeen'))return;sessionStorage.setItem('sePromoSeen','1');
    const wrap=document.createElement('div');wrap.className='se-promo-backdrop';
    wrap.innerHTML=`<section class="se-promo"><button class="se-promo-close" aria-label="Close">×</button><div class="se-promo-icon"><i class="fas fa-bolt"></i></div><span>WELCOME OFFER</span><h2>Extra savings on your first cart</h2><p>Use coupon <strong>WELCOME10</strong> in your cart.</p><button class="se-promo-shop">Shop Deals <i class="fas fa-arrow-right"></i></button><small>Shown once per browsing session.</small></section>`;
    document.body.appendChild(wrap);requestAnimationFrame(()=>wrap.classList.add('show'));
    const close=()=>{wrap.classList.remove('show');setTimeout(()=>wrap.remove(),250)};
    $('.se-promo-close',wrap).onclick=close;wrap.addEventListener('click',e=>{if(e.target===wrap)close()});$('.se-promo-shop',wrap).onclick=()=>{close();$('#featured')?.scrollIntoView({behavior:'smooth'})};bindRipples(wrap);
  }

  function network(){
    const show=(text,type)=>{let x=$('#seNetworkToast');if(!x){x=document.createElement('div');x.id='seNetworkToast';x.className='se-network-toast';document.body.appendChild(x)}x.textContent=text;x.className='se-network-toast show '+type;clearTimeout(x._t);x._t=setTimeout(()=>x.classList.remove('show'),2800)};
    addEventListener('offline',()=>show('You are offline. Cloud actions may not work.','bad'));addEventListener('online',()=>show('Back online. ShopEasy is connected.','ok'));
  }

  function mobileNavLabels(){
    document.querySelectorAll('header .right a span').forEach(s=>s.setAttribute('title',s.textContent.trim()));
  }

  document.addEventListener('DOMContentLoaded',()=>{
    bindRipples();reveal();network();mobileNavLabels();installCartUpgrade();setTimeout(promo,850);
    const mo=new MutationObserver(()=>{bindRipples();installCartUpgrade()});mo.observe(document.body,{childList:true,subtree:true});
  });
})();
