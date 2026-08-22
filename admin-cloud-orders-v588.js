/* ShopEasy V5.8.8 — admin aggregate customer orders from per-user cloud state. */
(function(){
  async function run(){
    const db=window.ShopEasyCloud?.client||window.shopEasySupabase;if(!db)return;
    let me=null;try{me=JSON.parse(localStorage.getItem('currentUser')||'null')}catch(_){return}
    if(!['owner','manager','admin'].includes(me?.role))return;
    try{
      const {data,error}=await db.from('demo_app_state').select('owner_key,value_text').eq('state_key','shopEasyOrders');if(error)throw error;
      const all=[];const seen=new Set();(data||[]).forEach(row=>{try{const list=JSON.parse(row.value_text||'[]');(Array.isArray(list)?list:[]).forEach(o=>{const k=String(o.id||'');if(k&&!seen.has(k)){seen.add(k);all.push(o)}})}catch(_){}});
      localStorage.setItem('shopEasyAdminAllOrders',JSON.stringify(all));
      if(typeof window.renderAdminOrders==='function')window.renderAdminOrders(all);
    }catch(e){console.warn('Admin cloud orders:',e.message);}
  }
  document.addEventListener('shopeasy:cloud-ready',()=>setTimeout(run,500));
  document.addEventListener('DOMContentLoaded',()=>setTimeout(run,900));
})();
