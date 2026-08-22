/* ShopEasy V5.8.8 — per-account browser state isolation.
   Existing app code can keep using cart/wishlist/shopEasyOrders keys; this layer transparently
   stores them under the current Supabase user id so accounts never share browser state. */
(function(){
  'use strict';
  const originalGet = Storage.prototype.getItem;
  const originalSet = Storage.prototype.setItem;
  const originalRemove = Storage.prototype.removeItem;
  const originalKey = Storage.prototype.key;

  const USER_KEYS = new Set([
    'cart','wishlist','latestOrder','activeCoupon','shopEasyNotifications','shopEasyOrders',
    'shopEasyRewards','shopEasyRecentlyViewed','shopEasyReturnRequests','vendorOrders',
    'vendorProducts','shopEasyVendorStore'
  ]);
  const isUserKey = key => USER_KEYS.has(String(key));
  const rawCurrentUser = () => { try { return JSON.parse(originalGet.call(localStorage,'currentUser') || 'null'); } catch(_) { return null; } };
  const owner = () => String(rawCurrentUser()?.id || rawCurrentUser()?.cloudId || 'guest').trim() || 'guest';
  const physical = key => `seUser::${owner()}::${String(key)}`;

  // One-time migration of legacy shared state into the currently signed-in account only.
  function migrateLegacy(){
    const u=rawCurrentUser();
    if(!u?.id) return;
    USER_KEYS.forEach(key=>{
      const scoped=physical(key);
      if(originalGet.call(localStorage,scoped)===null){
        const legacy=originalGet.call(localStorage,key);
        if(legacy!==null) originalSet.call(localStorage,scoped,legacy);
      }
      originalRemove.call(localStorage,key);
    });
  }

  Storage.prototype.getItem=function(key){
    if(this===localStorage && isUserKey(key)) return originalGet.call(this,physical(key));
    return originalGet.call(this,key);
  };
  Storage.prototype.setItem=function(key,value){
    if(this===localStorage && isUserKey(key)) return originalSet.call(this,physical(key),String(value));
    return originalSet.call(this,key,String(value));
  };
  Storage.prototype.removeItem=function(key){
    if(this===localStorage && isUserKey(key)) return originalRemove.call(this,physical(key));
    return originalRemove.call(this,key);
  };

  window.ShopEasyUserScope={owner,isUserKey,physical,keys:[...USER_KEYS],migrateLegacy};
  migrateLegacy();
  window.addEventListener('shopeasy:user-changed',migrateLegacy);
})();
