/* ShopEasy V5.7 commerce UI enhancements */
(function(){
 'use strict';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function buyNow(id){
   if(typeof window.addCart==='function') window.addCart(String(id));
   setTimeout(()=>location.href='checkout.html',280);
 }
 window.shopEasyBuyNow=buyNow;
 function enhanceCard(card){
   if(!card || card.dataset.se57Actions==='1') return;
   const info=card.querySelector('.product-info'); if(!info) return;
   const old=info.querySelector(':scope > button');
   const link=card.querySelector('a[href*="product.html?id="]');
   const id=link ? new URL(link.href,location.href).searchParams.get('id') : null;
   if(!id) return;
   const actions=document.createElement('div'); actions.className='se57-product-actions';
   const buy=document.createElement('button'); buy.type='button'; buy.className='buy'; buy.innerHTML='<i class="fas fa-bolt"></i> Buy Now'; buy.onclick=()=>buyNow(id);
   const cart=document.createElement('button'); cart.type='button'; cart.className='cart'; cart.innerHTML='<i class="fas fa-cart-shopping"></i> Add to Cart'; cart.onclick=()=>window.addCart?.(String(id));
   actions.append(buy,cart); if(old) old.replaceWith(actions); else info.appendChild(actions); card.dataset.se57Actions='1';
 }
 function enhance(){
   document.querySelectorAll('#productGrid .product-card,#trendingProducts .product-card,.related-grid .product-card').forEach(enhanceCard);
   // Keep every visible control English.
   document.querySelectorAll('.language-select').forEach(s=>{s.innerHTML='<option value="en">English</option>';s.value='en';s.disabled=true;});
 }
 const mo=new MutationObserver(()=>requestAnimationFrame(enhance));
 document.addEventListener('DOMContentLoaded',()=>{enhance();mo.observe(document.body,{childList:true,subtree:true});});
})();
