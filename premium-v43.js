/* ShopEasy V4.3 — premium shopping tools. Existing auth and role logic is untouched. */
(function(){
  'use strict';
  const extra={
    1:{brand:'Apple',stock:7,badge:'Best Seller'},2:{brand:'Samsung',stock:12,badge:'Trending'},3:{brand:'HP',stock:4,badge:'Limited Stock'},4:{brand:'boAt',stock:18,badge:'Hot Deal'},5:{brand:'Noise',stock:9,badge:'Best Seller'},6:{brand:'GamePro',stock:22,badge:'Value Pick'},7:{brand:'SportX',stock:6,badge:'New Arrival'},8:{brand:'GlowUp',stock:14,badge:'New Arrival'}
  };
  let compare=[];
  let state={query:'',category:'All',max:999999,rating:0,sort:'featured'};
  const $=s=>document.querySelector(s);
  const escapeHTML=v=>String(v).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#039;','"':'&quot;'}[c]));
  function enriched(p){const meta=extra[p.id]||{};return {...p,brand:p.brand||meta.brand||'ShopEasy',stock:Number(p.stock ?? meta.stock ?? 0),badge:p.badge||meta.badge||(p.featured?'Featured':'Popular')};}
  function filtered(){
    let list=products.map(enriched).filter(p=>p.name.toLowerCase().includes(state.query)||p.category.toLowerCase().includes(state.query)||p.brand.toLowerCase().includes(state.query));
    if(state.category!=='All') list=list.filter(p=>p.category===state.category);
    list=list.filter(p=>p.price<=state.max&&p.rating>=state.rating);
    if(state.sort==='price-low') list.sort((a,b)=>a.price-b.price);
    if(state.sort==='price-high') list.sort((a,b)=>b.price-a.price);
    if(state.sort==='discount') list.sort((a,b)=>calculateDiscount(b.price,b.oldPrice)-calculateDiscount(a.price,a.oldPrice));
    if(state.sort==='rating') list.sort((a,b)=>b.rating-a.rating);
    return list;
  }
  function card(p){
    const d=calculateDiscount(p.price,p.oldPrice), saved=Math.max(0,Number(p.oldPrice||p.price)-Number(p.price||0)), inCompare=compare.map(String).includes(String(p.id)), idArg=JSON.stringify(String(p.id));
    return `<article class="product-card premium-product-card fade">
      <div class="product-image-box"><span class="product-badge">${d}% OFF</span><span class="premium-tag">${escapeHTML(p.badge)}</span>
      <button class="wishlist-icon" onclick='addWishlist(${idArg})' aria-label="Add to wishlist"><i class="far fa-heart"></i></button>
      <a class="product-image-link" href="product.html?id=${p.id}"><img src="${p.image}" alt="${escapeHTML(p.name)}" loading="lazy"></a>
      <div class="quick-actions"><button type="button" onclick='ShopEasyV43.quickView(${idArg})'><i class="far fa-eye"></i> Quick View</button><button type="button" class="${inCompare?'active':''}" onclick='ShopEasyV43.toggleCompare(${idArg})'><i class="fas fa-scale-balanced"></i> Compare</button></div></div>
      <div class="product-info"><div class="product-meta-line"><p class="product-category">${escapeHTML(p.category)} · ${escapeHTML(p.brand)}</p><span class="stock-pill ${p.stock<=5?'low':''}">${p.stock<=5?'Only '+p.stock+' left':'In Stock'}</span></div>
      <h3><a class="product-title-link" href="product.html?id=${p.id}">${escapeHTML(p.name)}</a></h3><div class="rating">${createStars(p.rating)} <span>${p.rating}.0</span></div>
      <div class="price-row"><span class="price">${formatPrice(p.price)}</span><span class="old-price">${formatPrice(p.oldPrice)}</span></div><p class="you-save">You save ${formatPrice(saved)}</p>
      <button onclick='addCart(${idArg})'><i class="fas fa-shopping-cart"></i> Add To Cart</button></div></article>`;
  }
  function render(){
    const grid=$('#productGrid'); if(!grid)return; const all=filtered(); const isDefault=!state.query&&state.category==='All'&&state.max===999999&&state.rating===0&&state.sort==='featured'; const list=isDefault?all.slice(0,8):all;
    $('#resultsSummary').innerHTML=isDefault&&all.length>list.length?`Showing <strong>${list.length}</strong> featured products of ${all.length}`:`<strong>${list.length}</strong> products found${state.query?` for “${escapeHTML(state.query)}”`:''}`;
    grid.innerHTML=list.length?list.map(card).join(''):`<div class="empty-box"><i class="fas fa-search"></i><h2>No matching products</h2><p>Try changing your search or filters.</p><button onclick="ShopEasyV43.reset()">Reset Filters</button></div>`;
    renderCompareBar();
  }
  function suggestions(q){
    const box=$('#searchSuggestions'); if(!box)return; q=q.trim().toLowerCase();
    if(!q){box.classList.remove('show');box.innerHTML='';return;}
    const matches=products.map(enriched).filter(p=>p.name.toLowerCase().includes(q)||p.category.toLowerCase().includes(q)||p.brand.toLowerCase().includes(q)).slice(0,6);
    box.innerHTML=matches.length?matches.map(p=>`<button type="button" data-name="${escapeHTML(p.name)}"><img src="${p.image}" alt=""><span><strong>${escapeHTML(p.name)}</strong><small>${p.brand} · ${formatPrice(p.price)}</small></span></button>`).join(''):'<p>No suggestions found</p>';
    box.classList.add('show');
  }
  function bind(){
    const search=$('#search'); if(search){search.addEventListener('input',e=>{state.query=e.target.value.trim().toLowerCase();suggestions(e.target.value);render();});
      $('#searchSuggestions')?.addEventListener('click',e=>{const b=e.target.closest('button[data-name]');if(!b)return;search.value=b.dataset.name;state.query=b.dataset.name.toLowerCase();$('#searchSuggestions').classList.remove('show');render();document.querySelector('#featured')?.scrollIntoView({behavior:'smooth'});});}
    [['#categoryFilter','category'],['#priceFilter','max'],['#ratingFilter','rating'],['#sortFilter','sort']].forEach(([sel,key])=>$(sel)?.addEventListener('change',e=>{state[key]=['max','rating'].includes(key)?Number(e.target.value):e.target.value;render();}));
    $('#resetAdvancedFilters')?.addEventListener('click',reset);
    $('#mobileFilterToggle')?.addEventListener('click',()=>$('#advancedShopToolbar')?.classList.toggle('open'));
    document.addEventListener('click',e=>{if(!e.target.closest('.se-smart-search'))$('#searchSuggestions')?.classList.remove('show');});
  }
  function reset(){state={query:'',category:'All',max:999999,rating:0,sort:'featured'};['#search','#categoryFilter','#priceFilter','#ratingFilter','#sortFilter'].forEach((s,i)=>{const e=$(s);if(e)e.value=['','All','999999','0','featured'][i]});render();}
  function quickView(id){const p0=products.find(x=>String(x.id)===String(id)); if(!p0)return; const p=enriched(p0); if(!p)return; const idArg=JSON.stringify(String(p.id)); let modal=$('#quickViewModal');if(!modal){modal=document.createElement('div');modal.id='quickViewModal';modal.className='premium-modal';document.body.appendChild(modal);} modal.innerHTML=`<div class="premium-modal-card"><button class="modal-close" onclick="document.getElementById('quickViewModal').classList.remove('show')">×</button><div class="quick-view-grid"><img src="${p.image}" alt="${escapeHTML(p.name)}"><div><span class="premium-tag inline">${p.badge}</span><p class="product-category">${p.category} · ${p.brand}</p><h2>${escapeHTML(p.name)}</h2><div class="rating">${createStars(p.rating)} <span>${p.rating}.0 rating</span></div><div class="quick-price">${formatPrice(p.price)} <del>${formatPrice(p.oldPrice)}</del></div><p>Premium quality product with secure checkout, easy returns and fast delivery.</p><div class="quick-view-benefits"><span><i class="fas fa-truck"></i> Fast Delivery</span><span><i class="fas fa-shield-halved"></i> Secure Shopping</span><span><i class="fas fa-rotate-left"></i> Easy Return</span></div><button class="primary-btn" onclick='addCart(${idArg})'><i class="fas fa-cart-plus"></i> Add To Cart</button><a class="secondary-btn" href="product.html?id=${p.id}">View Full Details</a></div></div></div>`;modal.classList.add('show');modal.onclick=e=>{if(e.target===modal)modal.classList.remove('show')};}
  function toggleCompare(id){id=String(id);compare=compare.map(String);compare=compare.includes(id)?compare.filter(x=>x!==id):(compare.length<3?[...compare,id]:compare);if(compare.length>=3&&!compare.includes(id))showNotification('You can compare up to 3 products.');render();}
  function renderCompareBar(){let bar=$('#compareBar');if(!bar){bar=document.createElement('div');bar.id='compareBar';bar.className='compare-bar';document.body.appendChild(bar);} if(!compare.length){bar.classList.remove('show');return;} bar.innerHTML=`<div><i class="fas fa-scale-balanced"></i><strong>${compare.length} product${compare.length>1?'s':''} selected</strong></div><div><button onclick="ShopEasyV43.openCompare()" ${compare.length<2?'disabled':''}>Compare Now</button><button class="clear" onclick="ShopEasyV43.clearCompare()">Clear</button></div>`;bar.classList.add('show');}
  function openCompare(){if(compare.length<2)return;const ps=compare.map(id=>products.find(p=>String(p.id)===String(id))).filter(Boolean).map(enriched);let modal=$('#compareModal');if(!modal){modal=document.createElement('div');modal.id='compareModal';modal.className='premium-modal';document.body.appendChild(modal);}modal.innerHTML=`<div class="premium-modal-card compare-modal-card"><button class="modal-close" onclick="document.getElementById('compareModal').classList.remove('show')">×</button><h2>Product Comparison</h2><div class="comparison-table">${ps.map(p=>{const pid=JSON.stringify(String(p.id));return `<article><img src="${p.image}" alt=""><h3>${p.name}</h3><strong>${formatPrice(p.price)}</strong><p>${p.brand}</p><p>${p.rating}.0 ★ Rating</p><p>${p.stock} units in stock</p><p>${calculateDiscount(p.price,p.oldPrice)}% discount</p><button onclick='addCart(${pid})'>Add To Cart</button></article>`}).join('')}</div></div>`;modal.classList.add('show');}
  function clearCompare(){compare=[];render();}
  function countdown(){const endKey='shopEasyFlashEnd';let end=Number(localStorage.getItem(endKey));if(!end||end<Date.now()){end=Date.now()+24*60*60*1000;localStorage.setItem(endKey,end);}setInterval(()=>{let d=Math.max(0,end-Date.now()),h=Math.floor(d/3600000),m=Math.floor(d%3600000/60000),s=Math.floor(d%60000/1000);if($('#countHours'))$('#countHours').textContent=String(h).padStart(2,'0');if($('#countMinutes'))$('#countMinutes').textContent=String(m).padStart(2,'0');if($('#countSeconds'))$('#countSeconds').textContent=String(s).padStart(2,'0');},1000);}
  window.ShopEasyV43={quickView,toggleCompare,openCompare,clearCompare,reset};
  document.addEventListener('DOMContentLoaded',()=>{bind();render();countdown();});
})();
