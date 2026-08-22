(function () {
  'use strict';

  const FALLBACK_IMAGE = 'https://placehold.co/600x450/ede9fe/6d28d9?text=ShopEasy+Product';
  let editingId = null;

  const getDb = () => window.shopEasySupabase || window.ShopEasyCloud?.client || null;
  const notify = (message, type='info') => {
    let box = document.getElementById('cloudProductToast');
    if (!box) {
      box = document.createElement('div');
      box.id = 'cloudProductToast';
      box.style.cssText = 'position:fixed;top:18px;right:18px;z-index:2147483647;max-width:min(420px,calc(100vw - 36px));padding:14px 18px;border-radius:14px;color:#fff;font-weight:800;box-shadow:0 16px 45px rgba(0,0,0,.3);display:none;line-height:1.4';
      document.body.appendChild(box);
    }
    box.textContent = message;
    box.style.background = type === 'error' ? '#b91c1c' : type === 'success' ? '#15803d' : '#1e3a8a';
    box.style.display = 'block';
    clearTimeout(box._timer);
    box._timer = setTimeout(() => box.style.display = 'none', 4500);
  };
  const esc = value => String(value ?? '').replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
  const jsArg = value => JSON.stringify(String(value));
  const money = value => `₹${Number(value || 0).toLocaleString('en-IN')}`;

  function mapRow(row) {
    return {
      id: String(row.id),
      name: row.name || '',
      category: row.category || 'Other',
      vendor: row.vendor || 'ShopEasy Admin',
      brand: row.brand || 'ShopEasy',
      price: Number(row.price || 0),
      mrp: Number(row.mrp || row.price || 0),
      stock: Number(row.stock || 0),
      status: row.status || 'active',
      image_url: row.image_url || '',
      image_urls: Array.isArray(row.image_urls) ? row.image_urls : [],
      description: row.description || '',
      rating: Number(row.rating || 4),
      is_featured: Boolean(row.is_featured),
      discount_percent: Number(row.discount_percent || 0)
    };
  }

  function installStyles() {
    if (document.getElementById('cloudProductModalStyles')) return;
    const style = document.createElement('style');
    style.id = 'cloudProductModalStyles';
    style.textContent = `
      .cpm-backdrop{position:fixed;inset:0;background:rgba(2,6,23,.72);backdrop-filter:blur(8px);display:none;align-items:center;justify-content:center;padding:18px;z-index:99999}
      .cpm-backdrop.open{display:flex}
      .cpm-card{width:min(920px,100%);max-height:92vh;overflow:auto;background:var(--card-bg,#fff);color:var(--text-color,#111827);border-radius:24px;box-shadow:0 30px 90px rgba(0,0,0,.38);border:1px solid rgba(148,163,184,.25)}
      .cpm-head{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;padding:20px 24px;background:inherit;border-bottom:1px solid rgba(148,163,184,.2)}
      .cpm-head h2{margin:0;font-size:1.35rem}.cpm-close{border:0;background:rgba(148,163,184,.14);width:40px;height:40px;border-radius:50%;cursor:pointer;font-size:24px;color:inherit}
      .cpm-form{padding:22px 24px}.cpm-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.cpm-field.full{grid-column:1/-1}
      .cpm-field label{display:block;font-weight:700;margin-bottom:7px;font-size:.9rem}.cpm-field input,.cpm-field select,.cpm-field textarea{width:100%;box-sizing:border-box;border:1px solid rgba(148,163,184,.45);background:rgba(148,163,184,.08);color:inherit;border-radius:12px;padding:12px 13px;outline:none}.cpm-field textarea{min-height:100px;resize:vertical}.cpm-field input:focus,.cpm-field select:focus,.cpm-field textarea:focus{border-color:#2563eb;box-shadow:0 0 0 3px rgba(37,99,235,.14)}
      .cpm-check{display:flex;gap:10px;align-items:center;padding-top:27px}.cpm-check input{width:18px;height:18px}.cpm-preview{width:100%;height:190px;object-fit:contain;border-radius:16px;background:rgba(148,163,184,.1);border:1px dashed rgba(148,163,184,.45)}
      .cpm-actions{display:flex;justify-content:flex-end;gap:12px;margin-top:22px}.cpm-btn{border:0;border-radius:12px;padding:12px 20px;font-weight:800;cursor:pointer}.cpm-cancel{background:rgba(148,163,184,.18);color:inherit}.cpm-save{background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff}.cpm-save:disabled{opacity:.6;cursor:not-allowed}
      .cloud-product-cell{display:flex;align-items:center;gap:10px}.cloud-product-cell img{width:48px;height:48px;object-fit:cover;border-radius:10px;background:#f1f5f9}
      @media(max-width:680px){.cpm-grid{grid-template-columns:1fr}.cpm-field.full{grid-column:auto}.cpm-form{padding:18px}.cpm-card{border-radius:18px}.cpm-check{padding-top:0}}
    `;
    document.head.appendChild(style);
  }

  function installModal() {
    if (document.getElementById('cloudProductModal')) return;
    const modal = document.createElement('div');
    modal.id = 'cloudProductModal';
    modal.className = 'cpm-backdrop';
    modal.innerHTML = `
      <div class="cpm-card" role="dialog" aria-modal="true" aria-labelledby="cpmTitle">
        <div class="cpm-head"><h2 id="cpmTitle">Add Product</h2><button class="cpm-close" type="button" aria-label="Close">×</button></div>
        <form id="cloudProductForm" class="cpm-form">
          <div class="cpm-grid">
            <div class="cpm-field"><label>Product name *</label><input id="cpmName" maxlength="120" required></div>
            <div class="cpm-field"><label>Category *</label><input id="cpmCategory" list="cpmCategories" value="Electronics" required><datalist id="cpmCategories"><option>Mobiles</option><option>Laptop</option><option>Electronics</option><option>Fashion</option><option>Home</option><option>Beauty</option><option>Sports</option><option>Books</option></datalist></div>
            <div class="cpm-field"><label>Brand</label><input id="cpmBrand" value="ShopEasy" maxlength="80"></div>
            <div class="cpm-field"><label>Vendor</label><input id="cpmVendor" value="ShopEasy Admin" maxlength="100"></div>
            <div class="cpm-field"><label>Selling price (₹) *</label><input id="cpmPrice" type="number" min="0" step="0.01" required></div>
            <div class="cpm-field"><label>MRP (₹)</label><input id="cpmMrp" type="number" min="0" step="0.01"></div>
            <div class="cpm-field"><label>Stock quantity *</label><input id="cpmStock" type="number" min="0" step="1" value="10" required></div>
            <div class="cpm-field"><label>Status</label><select id="cpmStatus"><option value="active">Active</option><option value="inactive">Inactive</option><option value="pending">Pending</option></select></div>
            <div class="cpm-field full"><label>Main image URL</label><input id="cpmImage" type="url" placeholder="https://..."></div>
            <div class="cpm-field full"><label>Additional image URLs</label><textarea id="cpmImages" placeholder="Paste one image URL per line"></textarea></div>
            <div class="cpm-field full"><img id="cpmPreview" class="cpm-preview" src="${FALLBACK_IMAGE}" alt="Product preview"></div>
            <div class="cpm-field full"><label>Description</label><textarea id="cpmDescription" maxlength="2000" placeholder="Product details..."></textarea></div>
            <label class="cpm-check"><input id="cpmFeatured" type="checkbox"> Featured product</label>
          </div>
          <div class="cpm-actions"><button type="button" class="cpm-btn cpm-cancel">Cancel</button><button id="cpmSave" type="submit" class="cpm-btn cpm-save">Save Product</button></div>
        </form>
      </div>`;
    document.body.appendChild(modal);
    modal.querySelector('.cpm-close').onclick = closeModal;
    modal.querySelector('.cpm-cancel').onclick = closeModal;
    modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
    document.getElementById('cpmImage').addEventListener('input', event => { document.getElementById('cpmPreview').src = event.target.value.trim() || FALLBACK_IMAGE; });
    document.getElementById('cpmPreview').addEventListener('error', event => { event.target.src = FALLBACK_IMAGE; });
    document.getElementById('cloudProductForm').addEventListener('submit', saveProduct);
  }

  function openModal(product) {
    editingId = product ? String(product.id) : null;
    document.getElementById('cpmTitle').textContent = editingId ? 'Edit Product' : 'Add Product';
    const set = (id, value) => { document.getElementById(id).value = value ?? ''; };
    set('cpmName', product?.name || '');
    set('cpmCategory', product?.category || 'Electronics');
    set('cpmBrand', product?.brand || 'ShopEasy');
    set('cpmVendor', product?.vendor || 'ShopEasy Admin');
    set('cpmPrice', product?.price ?? '');
    set('cpmMrp', product?.mrp ?? '');
    set('cpmStock', product?.stock ?? 10);
    set('cpmStatus', product?.status || 'active');
    set('cpmImage', product?.image_url || '');
    set('cpmImages', (product?.image_urls || []).join('\n'));
    set('cpmDescription', product?.description || '');
    document.getElementById('cpmFeatured').checked = Boolean(product?.is_featured);
    document.getElementById('cpmPreview').src = product?.image_url || FALLBACK_IMAGE;
    document.getElementById('cloudProductModal').classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => document.getElementById('cpmName').focus(), 50);
  }

  function closeModal() {
    document.getElementById('cloudProductModal')?.classList.remove('open');
    document.body.style.overflow = '';
    editingId = null;
  }

  function readForm() {
    const value = id => document.getElementById(id).value.trim();
    const price = Number(value('cpmPrice'));
    const mrp = Number(value('cpmMrp') || price);
    const stock = Number(value('cpmStock'));
    if (!value('cpmName')) throw new Error('Product name is required.');
    if (!Number.isFinite(price) || price < 0) throw new Error('Enter a valid selling price.');
    if (!Number.isFinite(mrp) || mrp < price) throw new Error('MRP must be equal to or higher than selling price.');
    if (!Number.isInteger(stock) || stock < 0) throw new Error('Enter a valid stock quantity.');
    const additional = value('cpmImages').split(/\n|,/).map(x => x.trim()).filter(Boolean);
    const discount = mrp > 0 ? Math.max(0, Math.round(((mrp - price) / mrp) * 100)) : 0;
    return {
      name: value('cpmName'), category: value('cpmCategory') || 'Other', brand: value('cpmBrand') || 'ShopEasy', vendor: value('cpmVendor') || 'ShopEasy Admin',
      price, mrp, stock, status: value('cpmStatus') || 'active', image_url: value('cpmImage'), image_urls: additional,
      description: value('cpmDescription'), is_featured: document.getElementById('cpmFeatured').checked, discount_percent: discount, updated_at: new Date().toISOString()
    };
  }

  async function saveProduct(event) {
    event.preventDefault();
    const db = getDb();
    if (!db) return notify('Supabase is not connected. Open the website with Live Server and check config.js.');
    let payload;
    try { payload = readForm(); } catch (error) { return notify(error.message); }
    const button = document.getElementById('cpmSave');
    button.disabled = true; button.textContent = editingId ? 'Updating...' : 'Saving...';
    try {
      let result = editingId
        ? await db.from('demo_products').update(payload).eq('id', editingId)
        : await db.from('demo_products').insert({...payload, rating: 4});
      if (result.error && /image_urls|discount_percent|updated_at/i.test(result.error.message || '')) {
        const compatible = { ...payload };
        delete compatible.image_urls;
        delete compatible.discount_percent;
        delete compatible.updated_at;
        result = editingId
          ? await db.from('demo_products').update(compatible).eq('id', editingId)
          : await db.from('demo_products').insert({...compatible, rating: 4});
      }
      if (result.error) throw result.error;
      notify(editingId ? 'Product updated successfully.' : 'Product added successfully.', 'success');
      closeModal();
      await refreshCloudAdminProducts();
      if (typeof window.loadCloudProducts === 'function') window.loadCloudProducts();
    } catch (error) {
      console.error(error);
      notify('Save failed: ' + error.message + '. Run supabase/step4-real-product-management.sql once, then refresh.', 'error');
    } finally {
      button.disabled = false; button.textContent = 'Save Product';
    }
  }

  function renderRows(list) {
    const table = document.getElementById('adminProductsTable');
    if (!table) return;
    if (!list.length) {
      table.innerHTML = '<tr><td colspan="7"><div class="empty-box"><i class="fas fa-box-open"></i><h2>No products found</h2><p>Add your first cloud product.</p></div></td></tr>';
      return;
    }
    table.innerHTML = list.map(product => `
      <tr>
        <td><div class="cloud-product-cell"><img src="${esc(product.image_url || FALLBACK_IMAGE)}" onerror="this.src='${FALLBACK_IMAGE}'"><strong>${esc(product.name)}</strong></div></td>
        <td>${esc(product.category)}</td><td>${esc(product.vendor)}</td><td>${money(product.price)}</td><td>${product.stock}</td>
        <td><span class="admin-status ${esc(product.status)}">${esc(product.status.charAt(0).toUpperCase()+product.status.slice(1))}</span></td>
        <td><button type="button" class="table-btn edit" onclick='editAdminProduct(${jsArg(product.id)})' title="Edit product"><i class="fas fa-pen"></i></button>
        <button type="button" class="table-btn delete" onclick='deleteAdminProduct(${jsArg(product.id)})' title="Delete product"><i class="fas fa-trash"></i></button></td>
      </tr>`).join('');
  }

  function currentFilteredProducts() {
    const q = (document.getElementById('adminProductSearch')?.value || '').toLowerCase().trim();
    const category = document.getElementById('adminProductCategory')?.value || 'all';
    const status = document.getElementById('adminProductStatus')?.value || 'all';
    return (window.adminProducts || []).filter(p => (!q || `${p.name} ${p.vendor} ${p.brand}`.toLowerCase().includes(q)) && (category === 'all' || p.category === category) && (status === 'all' || p.status === status));
  }

  async function refreshCloudAdminProducts() {
    const db = getDb();
    if (!db) { notify('Supabase is not connected.'); return; }
    const { data, error } = await db.from('demo_products').select('*').order('created_at', {ascending:false});
    if (error) { console.error(error); notify('Products could not load: ' + error.message, 'error'); return; }
    if (!Array.isArray(window.adminProducts)) window.adminProducts = [];
    window.adminProducts.splice(0, window.adminProducts.length, ...(data || []).map(mapRow));
    renderRows(currentFilteredProducts());
    const total = document.getElementById('adminTotalProducts');
    if (total) total.textContent = window.adminProducts.length;
  }

  window.renderAdminProducts = () => renderRows(currentFilteredProducts());
  window.renderFilteredAdminProducts = renderRows;
  window.filterAdminProducts = () => renderRows(currentFilteredProducts());
  window.showAdminProductMessage = () => openModal(null);
  window.editAdminProduct = id => {
    const product = (window.adminProducts || []).find(p => String(p.id) === String(id));
    if (!product) return notify('Product not found. Refresh the page.');
    openModal(product);
  };
  window.deleteAdminProduct = async id => {
    if (!confirm('Delete this product permanently?')) return;
    const db = getDb();
    if (!db) return notify('Supabase is not connected.');
    const { error } = await db.from('demo_products').delete().eq('id', String(id));
    if (error) return notify('Delete failed: ' + error.message, 'error');
    notify('Product deleted successfully.', 'success');
    await refreshCloudAdminProducts();
    if (typeof window.loadCloudProducts === 'function') window.loadCloudProducts();
  };
  window.refreshCloudAdminProducts = refreshCloudAdminProducts;

  document.addEventListener('DOMContentLoaded', () => {
    installStyles(); installModal();
    document.getElementById('adminProductSearch')?.addEventListener('input', window.filterAdminProducts);
    document.getElementById('adminProductCategory')?.addEventListener('change', window.filterAdminProducts);
    document.getElementById('adminProductStatus')?.addEventListener('change', window.filterAdminProducts);
    if (getDb()) setTimeout(refreshCloudAdminProducts, 150);
    else document.addEventListener('shopeasy:cloud-ready', refreshCloudAdminProducts, { once:true });
  });
})();
