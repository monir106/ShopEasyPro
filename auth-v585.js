(function(){
  'use strict';
  const $ = s => document.querySelector(s);
  const wait = ms => new Promise(r=>setTimeout(r,ms));
  async function db(){ for(let i=0;i<40;i++){ if(window.ShopEasyCloud?.client) return window.ShopEasyCloud.client; await wait(75); } return null; }
  const note=(message,type='info')=>{ const el=$('#authMessage'); if(!el)return; el.textContent=message; el.className='auth585-note show '+type; };
  const setBusy=(btn,busy,label)=>{ if(!btn)return; if(!btn.dataset.original)btn.dataset.original=btn.innerHTML; btn.disabled=busy; btn.innerHTML=busy?`<i class="fas fa-circle-notch fa-spin"></i><span>${label}</span>`:btn.dataset.original; };
  const baseUrl=(file)=>{ try{ return new URL(file,window.location.href).href; }catch(_){return file;} };
  function toLocalUser(authUser,profile){
    return {id:authUser.id,cloudId:authUser.id,name:profile?.full_name||authUser.user_metadata?.full_name||authUser.email?.split('@')[0]||'ShopEasy User',email:authUser.email||'',phone:profile?.phone||authUser.user_metadata?.phone||authUser.phone||'',role:profile?.role||'customer',photo:profile?.avatar_url||'',joinedAt:authUser.created_at?new Date(authUser.created_at).toLocaleDateString('en-IN'):'',cloudSynced:true};
  }
  async function profileFor(client,user){
    const {data,error}=await client.from('profiles').select('*').eq('id',user.id).maybeSingle();
    if(error && !String(error.message||'').includes('profiles')) console.warn('Profile load:',error.message);
    return data||null;
  }
  async function storeSession(client,user){
    const p=await profileFor(client,user); const local=toLocalUser(user,p); localStorage.setItem('currentUser',JSON.stringify(local)); window.dispatchEvent(new CustomEvent('shopeasy:user-changed',{detail:local}));
    const users=(()=>{try{return JSON.parse(localStorage.getItem('shopEasyUsers'))||[]}catch(_){return[]}})();
    const i=users.findIndex(x=>String(x.id)===String(local.id)||String(x.email||'').toLowerCase()===String(local.email||'').toLowerCase());
    if(i>=0)users[i]={...users[i],...local}; else users.push(local); localStorage.setItem('shopEasyUsers',JSON.stringify(users)); return local;
  }
  function passwordStrength(value){ const bar=$('#passwordStrength span'); if(!bar)return; let s=0;if(value.length>=8)s++;if(/[A-Z]/.test(value)&&/[a-z]/.test(value))s++;if(/\d/.test(value))s++;if(/[^A-Za-z0-9]/.test(value))s++;bar.style.width=(s*25)+'%';bar.style.background=s<=1?'#ef4444':s===2?'#f59e0b':s===3?'#3b82f6':'#16a34a'; }
  document.addEventListener('input',e=>{ if(e.target?.id==='registerPassword'||e.target?.id==='newPassword') passwordStrength(e.target.value); });
  window.auth585Toggle=function(id,btn){const input=document.getElementById(id);if(!input)return;input.type=input.type==='password'?'text':'password';const icon=btn?.querySelector('i');if(icon)icon.className=input.type==='password'?'fas fa-eye':'fas fa-eye-slash';};
  document.addEventListener('submit',async e=>{
    const form=e.target;
    if(!['loginForm','registerForm','forgotForm','resetForm'].includes(form.id))return;
    e.preventDefault(); e.stopImmediatePropagation();
    const client=await db(); if(!client){note('Supabase is not connected. Open this site with Live Server and check your Supabase configuration.','error');return;}
    try{
      if(form.id==='loginForm'){
        const btn=form.querySelector('button[type=submit]'),email=$('#loginEmail').value.trim().toLowerCase(),password=$('#loginPassword').value;
        if(!email||!password){note('Enter your email address and password.','error');return;} setBusy(btn,true,'Signing in...');
        const {data,error}=await client.auth.signInWithPassword({email,password}); if(error)throw error;
        const local=await storeSession(client,data.user); note(['owner','manager','admin'].includes(local.role)?`Welcome back, ${local.role==='owner'?'Owner':local.role==='manager'?'Manager':'Administrator'}. Redirecting to ShopEasy...`:'Welcome back. Redirecting to your account...','success');
        setTimeout(()=>location.href='index.html',650); setBusy(btn,false);
      }
      if(form.id==='registerForm'){
        const btn=form.querySelector('button[type=submit]'),name=$('#registerName').value.trim(),email=$('#registerEmail').value.trim().toLowerCase(),phone=String($('#registerPhone')?.value||'').replace(/\D/g,''),password=$('#registerPassword').value,confirm=$('#confirmPassword').value;
        if(name.length<2){note('Enter your full name.','error');return;} if(!/^[6-9]\d{9}$/.test(phone)){note('Enter a valid 10-digit Indian mobile number.','error');return;} if(password.length<8){note('Use at least 8 characters for your password.','error');return;} if(password!==confirm){note('Passwords do not match.','error');return;} setBusy(btn,true,'Checking mobile number...');
        const {data:phoneAvailable,error:phoneCheckError}=await client.rpc('is_phone_available',{p_phone:phone}); if(phoneCheckError)throw phoneCheckError; if(phoneAvailable===false){setBusy(btn,false);note('This mobile number is already registered. Please sign in or use another number.','error');return;}
        setBusy(btn,true,'Creating account...');
        const {data,error}=await client.auth.signUp({email,password,options:{data:{full_name:name,phone},emailRedirectTo:baseUrl('index.html')}}); if(error){const msg=String(error.message||''); if(/duplicate|phone|mobile/i.test(msg)) throw new Error('This mobile number is already registered. Please sign in or use another number.'); throw error;}
        if(data.session&&data.user){await storeSession(client,data.user);note('Account created successfully. Redirecting...','success');setTimeout(()=>location.href='index.html',700);}else{note('Account created. Check your email and verify your address, then sign in.','success');form.reset();}
        setBusy(btn,false);
      }
      if(form.id==='forgotForm'){
        const btn=form.querySelector('button[type=submit]'),email=$('#forgotEmail').value.trim().toLowerCase(); if(!email){note('Enter your registered email address.','error');return;} setBusy(btn,true,'Sending reset link...');
        const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:baseUrl('reset-password.html')}); if(error)throw error; note('Password reset link sent. Check your email inbox.','success'); setBusy(btn,false);
      }
      if(form.id==='resetForm'){
        const btn=form.querySelector('button[type=submit]'),password=$('#newPassword').value,confirm=$('#confirmNewPassword').value; if(password.length<8){note('Use at least 8 characters for your new password.','error');return;} if(password!==confirm){note('Passwords do not match.','error');return;} setBusy(btn,true,'Updating password...');
        const {error}=await client.auth.updateUser({password}); if(error)throw error; note('Password updated successfully. You can now continue to your account.','success'); setTimeout(()=>location.href='login.html',900); setBusy(btn,false);
      }
    }catch(err){console.warn('ShopEasy Auth:',err);note(err?.message||'Authentication failed. Please try again.','error'); const btn=form.querySelector('button[type=submit]'); setBusy(btn,false);}
  },true);
  document.addEventListener('DOMContentLoaded',async()=>{
    const client=await db(); if(!client)return;
    if(location.pathname.endsWith('reset-password.html')){
      const {data}=await client.auth.getSession(); if(!data?.session) note('Open this page from the password reset link sent to your email.','info');
    }
  });
})();
