/* ShopEasy V5.8 - Supabase activity tracking (privacy-safe demo).
   Logs meaningful ecommerce actions only. Never stores passwords or OTP values. */
(function(){
  'use strict';
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const dbNow=()=>window.shopEasySupabase||window.ShopEasyCloud?.client||null;
  async function db(){ for(let i=0;i<20;i++){const x=dbNow();if(x)return x;await wait(100)} return null; }
  const user=()=>{try{return JSON.parse(localStorage.getItem('currentUser')||'null')}catch{return null}};
  const actor=()=>{const u=user();return {
    actor_key:String(u?.phone||u?.email||u?.id||'guest').toLowerCase(),
    actor_name:u?.name||'Guest User', actor_role:u?.role||'customer'
  }};
  const device=()=>/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)?'Mobile / Tablet':'Desktop / Laptop';
  const browser=()=>{const ua=navigator.userAgent; if(/Edg\//.test(ua))return'Edge';if(/Chrome\//.test(ua))return'Chrome';if(/Firefox\//.test(ua))return'Firefox';if(/Safari\//.test(ua))return'Safari';return'Browser'};
  async function log(eventType, details={}){
    try{
      const client=await db(); if(!client) return false;
      const a=actor();
      const row={...a,event_type:String(eventType),page:(location.pathname.split('/').pop()||'index.html'),item_id:details.itemId?String(details.itemId):null,item_name:details.itemName||null,metadata:details.metadata||{},device_type:device(),browser:browser()};
      const {error}=await client.from('shop_activity_events').insert(row); if(error) throw error;
      document.dispatchEvent(new CustomEvent('shopeasy:activity',{detail:row})); return true;
    }catch(e){ console.warn('ShopEasy activity log:',e.message); return false; }
  }
  window.ShopEasyActivity={log,refreshAdmin:renderAdminActivity};

  function productName(id){try{return (window.products||[]).find(p=>String(p.id)===String(id))?.name||null}catch{return null}}
  function wrap(name,eventType,detailsFn){
    const original=window[name]; if(typeof original!=='function'||original.__v58activity)return;
    function wrapped(...args){
      const result=original.apply(this,args);
      try{const d=detailsFn?detailsFn(...args):{}; setTimeout(()=>log(eventType,d),0)}catch(_){}
      return result;
    }
    wrapped.__v58activity=true; window[name]=wrapped;
  }
  function installWrappers(){
    wrap('addCart','cart_add',id=>({itemId:id,itemName:productName(id)}));
    wrap('removeCartItem','cart_remove',id=>({itemId:id,itemName:productName(id)}));
    wrap('clearCart','cart_clear',()=>({}));
    wrap('addWishlist','wishlist_add',id=>({itemId:id,itemName:productName(id)}));
    wrap('removeWishlistItem','wishlist_remove',id=>({itemId:id,itemName:productName(id)}));
    wrap('applyCoupon','coupon_apply',()=>({metadata:{code:(document.getElementById('couponInput')?.value||'').trim().toUpperCase()}}));
    wrap('subscribeNewsletter','newsletter_subscribe',()=>({metadata:{email:(document.getElementById('newsletterEmail')?.value||'').trim()}}));
    wrap('logoutUser','logout',()=>({}));
    // placeOrder may be replaced by a later script, so re-check below too.
    wrap('placeOrder','order_place',()=>({metadata:{cart_items:(()=>{try{return JSON.parse(localStorage.getItem('cart')||'[]').length}catch{return 0}})()}}));
  }

  function watchForms(){
    const profile=document.getElementById('advancedProfileForm');
    profile?.addEventListener('submit',()=>setTimeout(()=>log('profile_update'),450));
    const reg=document.getElementById('registerForm');
    reg?.addEventListener('submit',()=>{const before=localStorage.getItem('currentUser');setTimeout(()=>{if(localStorage.getItem('currentUser')!==before)log('register')},700)});
    const email=document.getElementById('loginForm');
    email?.addEventListener('submit',()=>{const before=localStorage.getItem('currentUser');setTimeout(()=>{if(localStorage.getItem('currentUser')!==before)log('login',{metadata:{method:'email'}})},700)});
    const verify=document.getElementById('verifyOtpBtn');
    verify?.addEventListener('click',()=>{const before=localStorage.getItem('currentUser');setTimeout(()=>{if(localStorage.getItem('currentUser')!==before)log('login',{metadata:{method:'mobile_otp_demo'}})},900)});
    // Premium newsletter currently uses an inline notification rather than subscribeNewsletter().
    document.querySelector('.se578-newsletter-form button')?.addEventListener('click',()=>log('newsletter_subscribe',{metadata:{email:(document.getElementById('newsletterEmail')?.value||'').trim()}}));
  }

  function logProductView(){
    if((location.pathname.split('/').pop()||'').toLowerCase()!=='product.html')return;
    const id=new URLSearchParams(location.search).get('id');
    if(!id)return;
    setTimeout(()=>log('product_view',{itemId:id,itemName:productName(id)}),900);
  }
  function logSessionOnce(){
    const k='seV58SessionLogged'; if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1');log('session_start');
  }

  const labels={session_start:'Session started',login:'User logged in',register:'Account registered',product_view:'Viewed product',cart_add:'Added to cart',cart_remove:'Removed from cart',cart_clear:'Cleared cart',wishlist_add:'Added to wishlist',wishlist_remove:'Removed from wishlist',coupon_apply:'Applied coupon',profile_update:'Updated profile',newsletter_subscribe:'Newsletter subscribed',order_place:'Placed order',logout:'Logged out'};
  const icons={login:'fa-right-to-bracket',register:'fa-user-plus',product_view:'fa-eye',cart_add:'fa-cart-plus',cart_remove:'fa-cart-arrow-down',wishlist_add:'fa-heart',profile_update:'fa-user-pen',order_place:'fa-bag-shopping',coupon_apply:'fa-ticket',newsletter_subscribe:'fa-envelope',logout:'fa-right-from-bracket',session_start:'fa-bolt'};
  const esc=v=>String(v??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  const timeAgo=iso=>{const s=Math.max(0,(Date.now()-new Date(iso).getTime())/1000);if(s<60)return'just now';if(s<3600)return`${Math.floor(s/60)} min ago`;if(s<86400)return`${Math.floor(s/3600)} hr ago`;return new Date(iso).toLocaleDateString('en-IN')};

  function ensureAdminPanel(){
    const overview=document.getElementById('adminOverview'); if(!overview)return null;
    let panel=document.getElementById('v58RecentActivity'); if(panel)return panel;
    panel=document.createElement('article');panel.id='v58RecentActivity';panel.className='admin-panel v58-activity-panel';
    panel.innerHTML=`<div class="admin-panel-heading"><div><span class="v58-kicker">LIVE CLOUD AUDIT</span><h3>Recent User Activity</h3><p>Important customer and account actions saved in Supabase.</p></div><button type="button" id="v58RefreshActivity" class="v58-refresh"><i class="fas fa-rotate"></i> Refresh</button></div><div id="v58ActivityList" class="v58-activity-list"><div class="v58-activity-empty"><i class="fas fa-spinner fa-spin"></i> Loading activity…</div></div>`;
    overview.appendChild(panel); panel.querySelector('#v58RefreshActivity').onclick=renderAdminActivity; return panel;
  }
  async function renderAdminActivity(){
    const panel=ensureAdminPanel(); if(!panel)return; const list=panel.querySelector('#v58ActivityList');
    try{
      const client=await db();if(!client){list.innerHTML='<div class="v58-activity-empty">Supabase connection is unavailable.</div>';return}
      const {data,error}=await client.from('shop_activity_events').select('*').order('created_at',{ascending:false}).limit(30);if(error)throw error;
      if(!data?.length){list.innerHTML='<div class="v58-activity-empty"><i class="fas fa-wave-square"></i><strong>No activity yet</strong><span>Customer actions will appear here automatically.</span></div>';return}
      list.innerHTML=data.map(r=>`<div class="v58-activity-row"><span class="v58-activity-icon"><i class="fas ${icons[r.event_type]||'fa-circle-dot'}"></i></span><div class="v58-activity-copy"><strong>${esc(labels[r.event_type]||r.event_type)}</strong><span>${esc(r.actor_name||'Guest User')}${r.item_name?` · ${esc(r.item_name)}`:''}</span></div><div class="v58-activity-meta"><span>${esc(r.device_type||'')}</span><time title="${esc(new Date(r.created_at).toLocaleString('en-IN'))}">${esc(timeAgo(r.created_at))}</time></div></div>`).join('');
    }catch(e){list.innerHTML=`<div class="v58-activity-empty"><strong>Activity table not ready</strong><span>Run supabase/V5.8-ACTIVITY-TRACKING.sql once.</span></div>`;console.warn(e)}
  }

  document.addEventListener('DOMContentLoaded',()=>{
    // Wrappers need to run after legacy scripts; this file is included last.
    installWrappers(); watchForms(); logProductView(); logSessionOnce(); if(document.getElementById('adminOverview'))renderAdminActivity();
    setTimeout(installWrappers,1200);
  });
  document.addEventListener('shopeasy:activity',()=>{if(document.getElementById('adminOverview'))setTimeout(renderAdminActivity,250)});
})();
