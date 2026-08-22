/* ShopEasy V5.8.8 — authenticated per-user cloud state.
   LocalStorage is instant per-user cache; Supabase mirrors user-owned state in background. */
(function(){
  'use strict';
  const rawSet = Storage.prototype.setItem.bind(localStorage);
  const rawRemove = Storage.prototype.removeItem.bind(localStorage);
  const USER_KEYS = new Set((window.ShopEasyUserScope?.keys)||[
    'cart','wishlist','latestOrder','activeCoupon','shopEasyNotifications','shopEasyOrders',
    'shopEasyRewards','shopEasyRecentlyViewed','shopEasyReturnRequests','vendorOrders','vendorProducts','shopEasyVendorStore'
  ]);
  const isManaged = key => USER_KEYS.has(String(key));
  const wait = ms => new Promise(r=>setTimeout(r,ms));
  const cloud = () => window.shopEasySupabase || window.ShopEasyCloud?.client || null;
  const safeUser = () => { try { return JSON.parse(localStorage.getItem('currentUser') || 'null'); } catch(_) { return null; } };
  const ownerKey = () => String(safeUser()?.id || safeUser()?.cloudId || '').trim();
  let queue=new Map(),timer=null,syncing=false,hydrateOwner='';

  async function getDb(maxWait=1800){
    const loops=Math.max(1,Math.ceil(maxWait/100));
    for(let i=0;i<loops;i++){const db=cloud();if(db)return db;await wait(100);}return null;
  }
  function schedule(key,value){
    const owner=ownerKey(); if(!owner||!isManaged(key))return;
    queue.set(owner+'\u0000'+key,{owner_key:owner,state_key:key,value_text:String(value??''),updated_at:new Date().toISOString()});
    clearTimeout(timer);timer=setTimeout(flush,700);
  }
  async function flush(){
    if(syncing||!queue.size)return; syncing=true; const rows=[...queue.values()]; queue.clear();
    try{const db=await getDb(1200);if(!db){rows.forEach(r=>queue.set(r.owner_key+'\u0000'+r.state_key,r));return;}
      const {error}=await db.from('demo_app_state').upsert(rows,{onConflict:'owner_key,state_key'});if(error)throw error;
    }catch(e){console.warn('ShopEasy user cloud save:',e.message);rows.forEach(r=>queue.set(r.owner_key+'\u0000'+r.state_key,r));}
    finally{syncing=false;}
  }
  Storage.prototype.setItem=function(key,value){
    const result=rawSet(String(key),String(value)); if(this===localStorage&&isManaged(key))schedule(String(key),String(value)); return result;
  };
  Storage.prototype.removeItem=function(key){
    const k=String(key),owner=ownerKey(),result=rawRemove(k); if(this===localStorage&&owner&&isManaged(k))setTimeout(async()=>{try{const db=await getDb(800);if(db)await db.from('demo_app_state').delete().eq('owner_key',owner).eq('state_key',k);}catch(e){console.warn(e);}},0); return result;
  };
  function refresh(){
    try{window.updateCartCount?.()}catch(_){} try{window.updateWishlistCount?.()}catch(_){}
    try{if(document.getElementById('cartItems'))window.renderCart?.()}catch(_){}
    try{if(document.getElementById('wishlistItems'))window.renderWishlist?.()}catch(_){}
    try{if(document.getElementById('ordersList'))window.renderOrders?.()}catch(_){}
  }
  async function hydrate(force=false){
    const owner=ownerKey(); if(!owner)return; if(!force&&hydrateOwner===owner)return; hydrateOwner=owner;
    const db=await getDb(1800);if(!db)return;
    try{
      const {data,error}=await db.from('demo_app_state').select('state_key,value_text').eq('owner_key',owner);if(error)throw error;
      if(!data?.length){ USER_KEYS.forEach(k=>{const v=localStorage.getItem(k);if(v!==null)schedule(k,v);}); return; }
      data.forEach(row=>{if(isManaged(row.state_key))rawSet(row.state_key,row.value_text??'');}); refresh();
      document.dispatchEvent(new CustomEvent('shopeasy:cloud-state-ready',{detail:{owner}}));
    }catch(e){console.warn('ShopEasy user cloud hydrate:',e.message);}
  }
  const start=()=>setTimeout(()=>hydrate(),300);
  window.ShopEasyCloudState={flush,hydrate,ownerKey};
  document.addEventListener('shopeasy:cloud-ready',start,{once:true});
  window.addEventListener('shopeasy:user-changed',()=>{hydrateOwner='';hydrate(true);});
  document.addEventListener('DOMContentLoaded',start);
  window.addEventListener('pagehide',()=>{if(queue.size)flush();});
})();
