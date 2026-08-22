/* ShopEasy V5.3 - Vendor cloud product CRUD bridge */
(function () {
  'use strict';

  const FALLBACK = 'https://placehold.co/500x400/ede9fe/6d28d9?text=ShopEasy+Product';
  let cloudProducts = [];
  let editingId = null;

  const db = () => window.shopEasySupabase || window.ShopEasyCloud?.client || null;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = v => `₹${Number(v || 0).toLocaleString('en-IN')}`;

  function toast(message, type = 'info') {
    let el = document.getElementById('vendorCloudToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'vendorCloudToast';
      el.className = 'se-pro-toast';
      document.body.appendChild(el);
    }
    el.className = `se-pro-toast show ${type}`;
    el.innerHTML = `<i class="fas ${type === 'success' ? 'fa-circle-check' : type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-info'}"></i><span>${esc(message)}</span>`;
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), 4200);
  }

  window.openVendorSection = function (sectionId) {
    document.querySelectorAll('.vendor-section').forEach(section => section.classList.remove('active'));
    document.querySelectorAll('.vendor-menu-btn').forEach(button => button.classList.remove('active'));
    document.getElementById(sectionId)?.classList.add('active');
    document.querySelector(`[data-section="${CSS.escape(sectionId)}"]`)?.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  function map(row) {
    return {
      id: String(row.id), name: row.name || '', category: row.category || 'Other', brand: row.brand || 'ShopEasy',
      description: row.description || '', price: Number(row.price || 0), oldPrice: Number(row.mrp || row.price || 0),
      stock: Number(row.stock || 0), status: row.status || 'active', image: row.image_url || FALLBACK,
      featured: Boolean(row.is_featured), vendor: row.vendor || 'ShopEasy Vendor'
    };
  }

  function stockStatus(stock) {
    if (stock === 0) return ['Out of Stock', 'cancelled'];
    if (stock <= 10) return ['Low Stock', 'pending'];
    return ['In Stock', 'delivered'];
  }

  window.renderVendorProducts = function (list = cloudProducts) {
    const box = document.getElementById('vendorProductList');
    if (!box) return;
    if (!list.length) {
      box.innerHTML = `<div class="empty-box"><i class="fas fa-box-open"></i><h2>No cloud products found</h2><p>Add your first product from the Vendor panel.</p></div>`;
      return;
    }
    box.innerHTML = list.map(p => {
      const [stockText, stockClass] = stockStatus(p.stock);
      return `<article class="vendor-product-item se-reveal">
        <img src="${esc(p.image)}" alt="${esc(p.name)}" onerror="this.src='${FALLBACK}'">
        <div class="vendor-product-info"><span>${esc(p.category)} · ${esc(p.brand)}</span><h3>${esc(p.name)}</h3><p>ID: ${esc(p.id.slice(0,8))} · ${esc(p.vendor)}</p></div>
        <div class="vendor-product-price"><span>Price</span><strong>${money(p.price)}</strong><del>${money(p.oldPrice)}</del></div>
        <div class="vendor-product-stock"><span>Stock</span><strong>${p.stock}</strong><small class="vendor-status ${stockClass}">${stockText}</small></div>
        <div class="vendor-product-actions"><button type="button" data-vendor-edit="${esc(p.id)}" title="Edit product"><i class="fas fa-pen"></i></button><button type="button" data-vendor-delete="${esc(p.id)}" title="Delete product"><i class="fas fa-trash"></i></button></div>
      </article>`;
    }).join('');
  };

  function filtered() {
    const q = (document.getElementById('vendorProductSearch')?.value || '').trim().toLowerCase();
    const category = document.getElementById('vendorCategoryFilter')?.value || 'all';
    const stock = document.getElementById('vendorStockFilter')?.value || 'all';
    return cloudProducts.filter(p => {
      const stockOk = stock === 'all' || (stock === 'instock' && p.stock > 10) || (stock === 'lowstock' && p.stock > 0 && p.stock <= 10) || (stock === 'outofstock' && p.stock === 0);
      return (!q || `${p.name} ${p.brand} ${p.vendor}`.toLowerCase().includes(q)) && (category === 'all' || p.category === category) && stockOk;
    });
  }

  window.filterVendorProducts = () => window.renderVendorProducts(filtered());

  function fillForm(p) {
    const set = (id, value) => { const el = document.getElementById(id); if (el) el.value = value ?? ''; };
    set('vendorProductName', p?.name || '');
    set('vendorProductCategory', p?.category || '');
    set('vendorProductBrand', p?.brand || '');
    set('vendorProductDescription', p?.description || '');
    set('vendorProductPrice', p?.price ?? '');
    set('vendorProductOldPrice', p?.oldPrice ?? '');
    set('vendorProductStock', p?.stock ?? '');
    set('vendorProductSku', p?.id ? `SE-${p.id.slice(0,8).toUpperCase()}` : '');
    set('vendorProductImage', p?.image === FALLBACK ? '' : p?.image || '');
    set('vendorProductStatus', p?.status || 'active');
    const featured = document.getElementById('vendorFeaturedProduct'); if (featured) featured.checked = Boolean(p?.featured);
    window.updateVendorProductPreview?.();
    const btn = document.querySelector('#vendorProductForm .vendor-publish-btn');
    if (btn) btn.innerHTML = `<i class="fas fa-cloud-arrow-up"></i> ${p ? 'Update Product' : 'Publish Product'}`;
  }

  window.editVendorProduct = function (id) {
    const p = cloudProducts.find(x => String(x.id) === String(id));
    if (!p) return toast('Product not found. Refresh products.', 'error');
    editingId = p.id;
    fillForm(p);
    window.openVendorSection('vendorAddProduct');
  };

  window.deleteVendorProduct = async function (id) {
    if (!confirm('Delete this product permanently?')) return;
    const client = db();
    if (!client) return toast('Supabase is not connected.', 'error');
    const { error } = await client.from('demo_products').delete().eq('id', String(id));
    if (error) return toast(`Delete failed: ${error.message}`, 'error');
    toast('Product deleted successfully.', 'success');
    await loadCloudVendorProducts();
    window.loadCloudProducts?.();
  };

  window.resetVendorProductForm = function () {
    editingId = null;
    document.getElementById('vendorProductForm')?.reset();
    fillForm(null);
    const img = document.getElementById('vendorPreviewImage'); if (img) img.src = FALLBACK;
  };

  function payloadFromForm() {
    const val = id => (document.getElementById(id)?.value || '').trim();
    const price = Number(val('vendorProductPrice'));
    const mrp = Number(val('vendorProductOldPrice') || price);
    const stock = Number(val('vendorProductStock'));
    if (!val('vendorProductName')) throw new Error('Product name is required.');
    if (!val('vendorProductCategory')) throw new Error('Please select a category.');
    if (!Number.isFinite(price) || price <= 0) throw new Error('Enter a valid selling price.');
    if (!Number.isFinite(mrp) || mrp < price) throw new Error('Original price must be equal to or higher than selling price.');
    if (!Number.isInteger(stock) || stock < 0) throw new Error('Enter valid stock quantity.');
    const currentUser = (() => { try { return JSON.parse(localStorage.getItem('currentUser')); } catch { return null; } })();
    return {
      name: val('vendorProductName'), category: val('vendorProductCategory'), brand: val('vendorProductBrand') || 'ShopEasy',
      vendor: currentUser?.name || 'ShopEasy Vendor', description: val('vendorProductDescription'), price, mrp, stock,
      image_url: val('vendorProductImage'), status: editingId ? (val('vendorProductStatus') || 'pending') : 'pending', is_featured: Boolean(document.getElementById('vendorFeaturedProduct')?.checked),
      discount_percent: mrp ? Math.max(0, Math.round(((mrp - price) / mrp) * 100)) : 0,
      updated_at: new Date().toISOString()
    };
  }

  async function saveCloudProduct(event) {
    event.preventDefault();
    const client = db();
    if (!client) return toast('Supabase is not connected. Open supabase-setup.html and test connection.', 'error');
    let payload;
    try { payload = payloadFromForm(); } catch (err) { return toast(err.message, 'error'); }
    const btn = document.querySelector('#vendorProductForm .vendor-publish-btn');
    if (btn) { btn.disabled = true; btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${editingId ? 'Updating...' : 'Publishing...'}`; }
    try {
      let result = editingId
        ? await client.from('demo_products').update(payload).eq('id', editingId)
        : await client.from('demo_products').insert({ ...payload, rating: 4 });
      if (result.error && /discount_percent|is_featured|updated_at/i.test(result.error.message || '')) {
        const simple = { ...payload }; delete simple.discount_percent; delete simple.updated_at;
        result = editingId ? await client.from('demo_products').update(simple).eq('id', editingId) : await client.from('demo_products').insert({ ...simple, rating: 4 });
      }
      if (result.error) throw result.error;
      toast(editingId ? 'Product updated successfully.' : 'Product submitted for admin approval.', 'success');
      editingId = null;
      window.resetVendorProductForm();
      await loadCloudVendorProducts();
      window.loadCloudProducts?.();
      window.openVendorSection('vendorProducts');
    } catch (err) {
      console.error('Vendor product save:', err);
      toast(`Save failed: ${err.message}. Run supabase/step4-real-product-management.sql once.`, 'error');
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-cloud-arrow-up"></i> Publish Product'; }
    }
  }

  async function loadCloudVendorProducts() {
    const client = db();
    if (!client) return;
    const { data, error } = await client.from('demo_products').select('*').order('created_at', { ascending: false });
    if (error) { toast(`Products could not load: ${error.message}`, 'error'); return; }
    cloudProducts = (data || []).map(map);
    window.vendorProducts = cloudProducts;
    window.renderVendorProducts(filtered());
    const count = document.querySelector('[data-vendor-stat="products"]'); if (count) count.textContent = cloudProducts.length;
  }
  window.loadCloudVendorProducts = loadCloudVendorProducts;

  function installImageUpload(){
    const urlInput=document.getElementById('vendorProductImage'); if(!urlInput||document.getElementById('vendorImageFile')) return;
    const wrap=document.createElement('div'); wrap.className='vendor-device-upload';
    wrap.innerHTML='<label for="vendorImageFile"><i class="fas fa-upload"></i> Upload image from device</label><input id="vendorImageFile" type="file" accept="image/*" hidden><small>JPG/PNG/WebP. Image is compressed before saving.</small>';
    urlInput.parentElement?.appendChild(wrap);
    wrap.querySelector('input').addEventListener('change',e=>{const f=e.target.files?.[0]; if(!f)return; if(f.size>8*1024*1024){toast('Please choose an image below 8 MB.','error');return;} const img=new Image(), r=new FileReader(); r.onload=()=>img.src=r.result; img.onload=()=>{const max=900,scale=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);c.getContext('2d').drawImage(img,0,0,c.width,c.height);urlInput.value=c.toDataURL('image/jpeg',.78);window.updateVendorProductPreview?.();toast('Image ready for upload.','success')}; r.readAsDataURL(f);});
  }

  function activate() {
    installImageUpload();
    const oldForm = document.getElementById('vendorProductForm');
    if (oldForm) {
      const clean = oldForm.cloneNode(true);
      oldForm.replaceWith(clean);
      clean.addEventListener('submit', saveCloudProduct);
      ['vendorProductName','vendorProductCategory','vendorProductPrice','vendorProductOldPrice','vendorProductImage'].forEach(id => {
        clean.querySelector(`#${id}`)?.addEventListener('input', () => window.updateVendorProductPreview?.());
        clean.querySelector(`#${id}`)?.addEventListener('change', () => window.updateVendorProductPreview?.());
      });
    }
    document.getElementById('vendorProductList')?.addEventListener('click', e => {
      const edit = e.target.closest('[data-vendor-edit]'); const del = e.target.closest('[data-vendor-delete]');
      if (edit) window.editVendorProduct(edit.dataset.vendorEdit);
      if (del) window.deleteVendorProduct(del.dataset.vendorDelete);
    });
    document.getElementById('vendorProductSearch')?.addEventListener('input', window.filterVendorProducts);
    document.getElementById('vendorCategoryFilter')?.addEventListener('change', window.filterVendorProducts);
    document.getElementById('vendorStockFilter')?.addEventListener('change', window.filterVendorProducts);
    if (db()) loadCloudVendorProducts();
    else document.addEventListener('shopeasy:cloud-ready', loadCloudVendorProducts, { once: true });
  }

  document.addEventListener('DOMContentLoaded', activate);
})();
