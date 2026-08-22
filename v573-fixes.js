/* ShopEasy V5.7.3 — unified cart, notifications and commerce controls */
(function(){
'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function ensureToast(){let t=document.getElementById('se573Toast');if(!t){t=document.createElement('div');t.id='se573Toast';t.className='se573-toast';t.innerHTML='<i class="fas fa-circle-check"></i><span></span>';document.body.appendChild(t)}return t}
function toast(message,type='success'){
 const t=ensureToast(); t.className='se573-toast show '+type; t.querySelector('i').className='fas '+(type==='error'?'fa-circle-exclamation':type==='info'?'fa-circle-info':'fa-circle-check'); t.querySelector('span').textContent=String(message||''); clearTimeout(t._timer); t._timer=setTimeout(()=>t.classList.remove('show'),2400);
}
window.showNotification=(msg)=>toast(msg,'success');
if(window.ShopEasyV55) window.ShopEasyV55.toast=toast;
function removeDrawer(){const d=document.getElementById('v55CartDrawer');if(d)d.remove();document.body.classList.remove('v55-lock')}
function normalizeCartLinks(){
 document.querySelectorAll('a[href="cart.html"], header a.cart').forEach(a=>{a.onclick=null;});
 document.querySelectorAll('[data-mobile-cart]').forEach(b=>{const a=document.createElement('a');a.href='cart.html';a.className=b.className;a.innerHTML=b.innerHTML;b.replaceWith(a)});
}
function buyNow(id){ if(typeof window.addCart==='function')window.addCart(String(id)); setTimeout(()=>location.href='checkout.html',180); }
window.shopEasyBuyNow=buyNow;
function flashActions(){
 document.querySelectorAll('.flash-grid .offer-card').forEach((card,i)=>{
  if(card.querySelector('.se573-flash-actions'))return;
  const old=card.querySelector('button'); let id=null; if(old){const m=(old.getAttribute('onclick')||'').match(/addCart\(([^)]+)\)/);if(m)id=m[1].replace(/["']/g,'').trim();}
  const actions=document.createElement('div');actions.className='se573-flash-actions';
  actions.innerHTML=`<button type="button" class="buy"><i class="fas fa-bolt"></i> Buy Now</button><button type="button" class="cart"><i class="fas fa-cart-shopping"></i> Add to Cart</button>`;
  actions.querySelector('.buy').onclick=()=>buyNow(id||String(i+4)); actions.querySelector('.cart').onclick=()=>window.addCart?.(id||String(i+4)); old?.replaceWith(actions);
 });
}
function normalizeActions(){
 document.querySelectorAll('.mini-product-actions').forEach(a=>a.classList.add('se573-actions'));
 document.querySelectorAll('.se57-product-actions').forEach(a=>a.classList.add('se573-actions'));
 flashActions();
}
function removeLegacyToasts(){document.querySelectorAll('#notification,#v55Toast').forEach(n=>{n.style.display='none';});}
function init(){removeDrawer();normalizeCartLinks();normalizeActions();removeLegacyToasts();}
document.addEventListener('DOMContentLoaded',()=>{init();setTimeout(init,200);setTimeout(init,900);});
new MutationObserver(()=>requestAnimationFrame(normalizeActions)).observe(document.documentElement,{childList:true,subtree:true});
})();