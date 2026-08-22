/* ShopEasy V5.8.11 — Owner / Manager staff access */
(function(){
  'use strict';
  const STAFF = new Set(['owner','manager','admin']);
  const escapeHtml = v => String(v ?? '').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));
  const readUser=()=>{try{return JSON.parse(localStorage.getItem('currentUser')||'null')}catch(_){return null}};
  const label=r=>r==='owner'?'Owner':r==='manager'?'Manager':r==='admin'?'Administrator':r==='vendor'?'Vendor':'Customer';
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  async function db(){for(let i=0;i<40;i++){if(window.ShopEasyCloud?.client)return window.ShopEasyCloud.client;await wait(80)}return null}

  function decorateStaffIdentity(){
    const me=readUser(); if(!me)return;
    document.querySelectorAll('.admin-profile-mini').forEach(box=>{
      const title=box.querySelector('strong,h3,b'); const sub=box.querySelector('small,p');
      if(title) title.textContent=me.name||'ShopEasy Staff';
      if(sub) sub.textContent=me.role==='owner'?'Store Owner':me.role==='manager'?'Store Manager':'Administrator';
    });
    const security=document.querySelector('.admin-security-card p');
    if(security) security.textContent=me.role==='owner'?'Owner controls active. You can appoint or remove Managers.':me.role==='manager'?'Manager access active. Staff-role changes are Owner-only.':'Administrator controls active.';
  }

  async function syncDirectory(){
    const me=readUser(); if(!STAFF.has(me?.role))return;
    const client=await db(); if(!client)return;
    try{
      const {data,error}=await client.rpc('list_shopeasy_accounts'); if(error)throw error;
      const existing=(()=>{try{return JSON.parse(localStorage.getItem('shopEasyUsers')||'[]')}catch(_){return[]}})();
      const clean=v=>String(v||'').trim().toLowerCase();
      const cloud=(data||[]).map(row=>({
        id:row.id,cloudId:row.id,name:row.full_name||'ShopEasy User',email:row.email||'',
        phone:row.phone||'',role:row.role||'customer',photo:row.avatar_url||'',
        joinedAt:row.created_at?new Date(row.created_at).toLocaleDateString('en-IN'):'Recently',cloudSynced:true
      }));
      const result=[];
      const seenId=new Set(),seenEmail=new Set(),seenPhone=new Set();
      // Cloud records win. Merge matching local metadata into the same row.
      cloud.forEach(c=>{
        const local=existing.find(x=>(x.id&&String(x.id)===String(c.id)) || (c.email&&clean(x.email)===clean(c.email)) || (c.phone&&String(x.phone||'')===String(c.phone)) )||{};
        const merged={...local,...c};
        result.push(merged);
        if(c.id)seenId.add(String(c.id)); if(c.email)seenEmail.add(clean(c.email)); if(c.phone)seenPhone.add(String(c.phone));
      });
      existing.forEach(x=>{
        const duplicate=(x.id&&seenId.has(String(x.id))) || (x.email&&seenEmail.has(clean(x.email))) || (x.phone&&seenPhone.has(String(x.phone)));
        if(!duplicate){result.push(x); if(x.id)seenId.add(String(x.id)); if(x.email)seenEmail.add(clean(x.email)); if(x.phone)seenPhone.add(String(x.phone));}
      });
      localStorage.setItem('shopEasyUsers',JSON.stringify(result));
      if(typeof window.renderAdminUsers==='function')window.renderAdminUsers(result);
    }catch(e){console.warn('Staff directory:',e.message);}
  }

  window.setShopEasyManager=async function(userId,makeManager){
    const me=readUser();
    if(me?.role!=='owner'){if(window.showNotification)showNotification('Only the ShopEasy Owner can manage Managers.');return;}
    const client=await db(); if(!client)return;
    const action=makeManager?'promote this customer to Manager':'remove Manager access from this account';
    if(!confirm(`Do you want to ${action}?`))return;
    try{
      const {data,error}=await client.rpc('set_shopeasy_manager_role',{p_user_id:userId,p_make_manager:!!makeManager}); if(error)throw error;
      if(window.showNotification)showNotification(makeManager?'Manager access granted.':'Manager access removed.');
      await syncDirectory();
    }catch(e){alert(e.message||'Could not update account role.');}
  };

  // Add owner-only controls after admin-sync renders rows.
  function enhanceRows(){
    const me=readUser(); const table=document.getElementById('adminUsersTable'); if(!table)return;
    const users=(()=>{try{return JSON.parse(localStorage.getItem('shopEasyUsers')||'[]')}catch(_){return[]}})();
    const byEmail=new Map(users.map(u=>[String(u.email||'').toLowerCase(),u]));
    const byPhone=new Map(users.map(u=>[String(u.phone||''),u]));
    [...table.rows].forEach(row=>{
      const email=String(row.cells?.[1]?.textContent||'').trim().toLowerCase();
      const phone=String(row.cells?.[2]?.textContent||'').trim();
      const user=byEmail.get(email)||byPhone.get(phone); if(!user)return;
      const actionCell=row.cells[row.cells.length-1]; if(!actionCell)return;
      row.dataset.userId=user.id||'';
      const roleChip=document.createElement('span'); roleChip.className='se-staff-role '+String(user.role||'customer'); roleChip.textContent=label(user.role); actionCell.prepend(roleChip);
      if(me?.role==='owner' && user.id && user.id!==me.id && user.role!=='owner'){
        const btn=document.createElement('button'); btn.type='button'; btn.className='table-btn se-manager-btn '+(user.role==='manager'?'remove':'promote');
        btn.innerHTML=user.role==='manager'?'<i class="fas fa-user-minus"></i> Remove Manager':'<i class="fas fa-user-shield"></i> Make Manager';
        btn.onclick=()=>window.setShopEasyManager(user.id,user.role!=='manager'); actionCell.appendChild(btn);
      }
    });
  }

  const oldRender=window.renderAdminUsers;
  if(typeof oldRender==='function'){
    window.renderAdminUsers=function(){const r=oldRender.apply(this,arguments);setTimeout(enhanceRows,0);return r;};
  }

  function styles(){
    if(document.getElementById('seStaffStyles'))return;
    const st=document.createElement('style');st.id='seStaffStyles';st.textContent=`
      .se-staff-role{display:inline-flex;align-items:center;justify-content:center;padding:7px 10px;border-radius:999px;font-size:10px;font-weight:800;margin:0;background:#eef2ff;color:#4338ca;white-space:nowrap}.se-staff-role.owner{background:#fff7ed;color:#c2410c}.se-staff-role.manager{background:#ecfdf5;color:#047857}.se-manager-btn{margin:0!important;white-space:nowrap}.se-manager-btn.promote{background:#e0f2fe!important;color:#075985!important}.se-manager-btn.remove{background:#fff1f2!important;color:#be123c!important}@media(max-width:720px){.se-manager-btn{width:auto!important}}
    `;document.head.appendChild(st);
  }

  async function init(){styles();decorateStaffIdentity();await syncDirectory();setTimeout(enhanceRows,100);}
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();
  document.addEventListener('shopeasy:cloud-ready',()=>setTimeout(syncDirectory,250));
})();
