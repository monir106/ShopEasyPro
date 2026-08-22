/* ShopEasy V5.6 — premium UX, analytics, admin tools, order actions */
(function(){
'use strict';
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>`₹${Number(v||0).toLocaleString('en-IN')}`;
function toast(msg,type='success'){ if(window.ShopEasyV55?.toast)return ShopEasyV55.toast(msg,type); if(typeof showNotification==='function')showNotification(msg); }

function mergeSeedCatalog(){
  const productList=(typeof products!=='undefined'&&Array.isArray(products))?products:window.products;
  if(!Array.isArray(window.ShopEasySeedCatalog)||!Array.isArray(productList))return;
  const map=new Map(productList.map(p=>[String(p.id),p]));
  window.ShopEasySeedCatalog.forEach(p=>{if(!map.has(String(p.id)))productList.push(p)});
  if(window.ShopEasyV43 && document.getElementById('productGrid')) setTimeout(()=>window.ShopEasyV43.reset(),0);
  window.dispatchEvent(new CustomEvent('shopeasy:catalog-merged',{detail:window.products}));
}
function updateCatalogUI(){
  const meta=window.ShopEasyCatalogMeta; if(!meta)return;
  const summary=document.getElementById('resultsSummary');
  if(summary&&!summary.dataset.v56){summary.dataset.v56='1';summary.insertAdjacentHTML('beforeend',` <span class="v56-catalog-pill">${meta.count}+ products</span>`)}
}
function installTrustStrip(){
  const isDashboard=document.body.classList.contains('admin-body')||document.body.classList.contains('vendor-body')||document.querySelector('main.admin-dashboard, main.vendor-dashboard');
  if(isDashboard){
    document.querySelectorAll('main.admin-dashboard > .v56-trust-strip, main.vendor-dashboard > .v56-trust-strip').forEach(el=>el.remove());
    return;
  }
  if(document.querySelector('.v56-trust-strip')||!document.querySelector('main'))return;
  const strip=document.createElement('section');strip.className='v56-trust-strip';strip.innerHTML=`
  <div><i class="fas fa-shield-halved"></i><span><b>Secure Shopping</b><small>Protected checkout experience</small></span></div>
  <div><i class="fas fa-truck-fast"></i><span><b>Fast Delivery</b><small>Quick dispatch on top products</small></span></div>
  <div><i class="fas fa-rotate-left"></i><span><b>Easy Returns</b><small>Simple return request flow</small></span></div>`;
  const main=document.querySelector('main'); main.insertAdjacentElement('afterbegin',strip);
}
function installPremiumHeader(){
  document.body.classList.add('v56-premium');
  const logo=document.querySelector('header .logo h2'); if(logo){ logo.textContent='ShopEasy'; }
  document.querySelectorAll('h1,h2,h3,p,span,a,button,label').forEach(el=>{if(!el.title&&el.textContent?.trim().length>90)el.classList.add('v56-long-text')});
}
function trackRecentlyViewed(){
  if(!location.pathname.endsWith('product.html'))return;
  const id=new URLSearchParams(location.search).get('id');if(!id)return;
  setTimeout(()=>{const productList=(typeof products!=='undefined'&&Array.isArray(products))?products:(window.products||[]);const p=productList.find(x=>String(x.id)===String(id));if(!p)return;let recent=read('shopEasyRecentlyViewed',[]).filter(x=>String(x.id)!==String(id));recent.unshift({id:p.id,name:p.name,image:p.image,price:p.price});write('shopEasyRecentlyViewed',recent.slice(0,12));},500);
}
function installRecentlyViewed(){
  if(!location.pathname.endsWith('index.html')&&!['/',''].includes(location.pathname))return;
  const list=read('shopEasyRecentlyViewed',[]);if(!list.length||document.querySelector('.v56-recent'))return;
  const main=document.querySelector('main');if(!main)return;
  const sec=document.createElement('section');sec.className='v56-recent';sec.innerHTML=`<div class="v56-section-head"><div><span>JUST FOR YOU</span><h2>Recently Viewed</h2><p>Pick up where you left off.</p></div></div><div class="v56-recent-row">${list.map(p=>`<a href="product.html?id=${encodeURIComponent(p.id)}"><img src="${esc(p.image)}" alt=""><div><strong>${esc(p.name)}</strong><b>${money(p.price)}</b></div></a>`).join('')}</div>`;main.appendChild(sec);
}
function orderActions(){
  if(!document.getElementById('ordersList'))return;
  const orders=read('shopEasyOrders',[]);document.querySelectorAll('.order-card').forEach(card=>{
    if(card.querySelector('.v56-order-actions'))return;
    const id=card.querySelector('.order-head h3')?.textContent?.trim();const o=orders.find(x=>x.id===id);if(!o)return;
    const box=document.createElement('div');box.className='v56-order-actions';
    const canCancel=!['Delivered','Cancelled','Return Requested','Returned'].includes(o.status);
    const canReturn=o.status==='Delivered';
    box.innerHTML=`${canCancel?'<button data-act="cancel"><i class="fas fa-xmark"></i> Cancel Order</button>':''}${canReturn?'<button data-act="return"><i class="fas fa-rotate-left"></i> Request Return</button>':''}<button data-act="invoice"><i class="fas fa-file-invoice"></i> Invoice</button>`;
    box.onclick=e=>{const b=e.target.closest('button');if(!b)return;const list=read('shopEasyOrders',[]);const idx=list.findIndex(x=>x.id===id);if(idx<0)return;if(b.dataset.act==='cancel'){list[idx].status='Cancelled';list[idx].statusIndex=0;write('shopEasyOrders',list);toast('Order cancelled.','info');location.reload()}else if(b.dataset.act==='return'){list[idx].status='Return Requested';write('shopEasyOrders',list);toast('Return request submitted.','success');location.reload()}else{const win=window.open('','_blank');win.document.write(`<title>Invoice ${esc(id)}</title><style>body{font-family:Arial;padding:40px;max-width:800px;margin:auto}h1{color:#2563eb}.row{display:flex;justify-content:space-between;border-bottom:1px solid #ddd;padding:12px 0}</style><h1>ShopEasy Pro</h1><h2>Invoice ${esc(id)}</h2><p>${esc(o.date)}</p>${o.items.map(i=>`<div class="row"><span>${esc(i.name)} × ${i.quantity||1}</span><b>${money(i.price*(i.quantity||1))}</b></div>`).join('')}<h2>Total: ${money(o.total)}</h2>`);win.document.close()}};
    card.appendChild(box);
  });
}
function adminAnalytics(){
  const root=document.getElementById('adminOverview');if(!root||root.querySelector('.v56-analytics'))return;
  const orders=read('shopEasyOrders',[]), users=read('shopEasyUsers',[]), prods=(typeof products!=='undefined'&&Array.isArray(products))?products:(window.products||[]);
  const active=orders.filter(o=>o.status!=='Cancelled'), revenue=active.reduce((s,o)=>s+Number(o.total||0),0);
  const statuses=['Order Placed','Packed','Shipped','Out for Delivery','Delivered','Cancelled'];
  const max=Math.max(1,...statuses.map(s=>orders.filter(o=>o.status===s).length));
  const box=document.createElement('section');box.className='v56-analytics';box.innerHTML=`<div class="v56-section-head"><div><span>LIVE BUSINESS VIEW</span><h2>Performance Analytics</h2><p>Orders, revenue and catalog health at a glance.</p></div><div class="v56-live-dot"><i></i> Live dashboard</div></div><div class="v56-kpi-grid"><article><span>Revenue</span><b>${money(revenue)}</b><small>${active.length} paid/active orders</small></article><article><span>Customers</span><b>${users.length}</b><small>Registered accounts</small></article><article><span>Catalog</span><b>${prods.length || window.ShopEasyCatalogMeta?.count || 120}</b><small>Products available</small></article><article><span>Average Order</span><b>${money(active.length?revenue/active.length:0)}</b><small>Across active orders</small></article></div><div class="v56-bars"><h3>Order Status</h3>${statuses.map(s=>{const n=orders.filter(o=>o.status===s).length;return `<div><span>${s}</span><i><b style="width:${Math.max(4,n/max*100)}%"></b></i><strong>${n}</strong></div>`}).join('')}</div>`;
  root.appendChild(box);
  const menu=document.querySelector('[data-section="adminOrders"]');
  if(menu){
    const pendingIds=orders.filter(o=>o.status==='Order Placed').map(o=>String(o.id));
    const seenIds=new Set(read('shopEasyAdminSeenOrderIds',[]).map(String));
    const count=pendingIds.filter(id=>!seenIds.has(id)).length;
    let badge=menu.querySelector('.v56-admin-badge');
    if(!badge){badge=document.createElement('em');badge.className='v56-admin-badge';menu.appendChild(badge)}
    badge.textContent=String(count);
    badge.dataset.count=String(count);
    badge.hidden=count===0;
  }
}
function refreshAdminOrderBadge(){
  if(!document.querySelector('[data-section="adminOrders"]')) return;
  const orders=read('shopEasyOrders',[]);
  const pendingIds=orders.filter(o=>o.status==='Order Placed').map(o=>String(o.id));
  const seenIds=new Set(read('shopEasyAdminSeenOrderIds',[]).map(String));
  const count=pendingIds.filter(id=>!seenIds.has(id)).length;
  const menu=document.querySelector('[data-section="adminOrders"]');
  let badge=menu.querySelector('.v56-admin-badge');
  if(!badge){badge=document.createElement('em');badge.className='v56-admin-badge';menu.appendChild(badge)}
  badge.textContent=String(count);
  badge.dataset.count=String(count);
  badge.hidden=count===0;
}
window.markAdminOrdersSeen=function(){
  const orders=read('shopEasyOrders',[]);
  const currentIds=orders.filter(o=>o.status==='Order Placed').map(o=>String(o.id));
  const seen=new Set(read('shopEasyAdminSeenOrderIds',[]).map(String));
  currentIds.forEach(id=>seen.add(id));
  write('shopEasyAdminSeenOrderIds',[...seen]);
  refreshAdminOrderBadge();
};

function adminCouponManager(){
 const root=document.getElementById('adminOverview');if(!root||root.querySelector('.v56-coupon-admin'))return;
 const section=document.createElement('section');section.className='v56-coupon-admin';section.innerHTML=`<div class="v56-section-head"><div><span>MARKETING TOOLS</span><h2>Coupon Manager</h2><p>Create promo codes without editing JavaScript.</p></div></div><form><input name="code" placeholder="Code e.g. FESTIVE15" required><select name="type"><option value="percent">Percent %</option><option value="flat">Flat ₹</option></select><input name="value" type="number" min="1" placeholder="Value" required><input name="min" type="number" min="0" placeholder="Min order"><button>Add Coupon</button></form><div data-list></div>`;root.appendChild(section);
 const render=()=>{const c=read('shopEasyCustomCoupons',{});section.querySelector('[data-list]').innerHTML=Object.entries(c).map(([k,v])=>`<span><b>${esc(k)}</b> ${v.type==='percent'?v.value+'%':money(v.value)} <button data-del="${esc(k)}">×</button></span>`).join('')||'<p>No custom coupons yet.</p>'};render();
 section.querySelector('form').onsubmit=e=>{e.preventDefault();const d=new FormData(e.currentTarget),code=String(d.get('code')).trim().toUpperCase(),c=read('shopEasyCustomCoupons',{});c[code]={type:d.get('type'),value:Number(d.get('value')),min:Number(d.get('min')||0),label:`${d.get('type')==='percent'?d.get('value')+'% off':money(d.get('value'))+' off'}`};write('shopEasyCustomCoupons',c);e.currentTarget.reset();render();toast('Coupon created.','success')};section.querySelector('[data-list]').onclick=e=>{const b=e.target.closest('[data-del]');if(!b)return;const c=read('shopEasyCustomCoupons',{});delete c[b.dataset.del];write('shopEasyCustomCoupons',c);render()};
}
function init(){
  installPremiumHeader();installTrustStrip();mergeSeedCatalog();updateCatalogUI();trackRecentlyViewed();
  setTimeout(installRecentlyViewed,700);setTimeout(orderActions,400);
  setTimeout(()=>{adminAnalytics();adminCouponManager();refreshAdminOrderBadge()},700);
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-section="adminOrders"]')) setTimeout(()=>window.markAdminOrdersSeen?.(),0);
  });
}
document.addEventListener('DOMContentLoaded',init);window.addEventListener('shopeasy:products-loaded',()=>{mergeSeedCatalog();updateCatalogUI();setTimeout(adminAnalytics,100)});window.addEventListener('shopeasy:seed-catalog-ready',mergeSeedCatalog);
})();
