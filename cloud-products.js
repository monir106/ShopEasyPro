(function () {
  const fallbackImage = 'https://placehold.co/600x450/ede9fe/6d28d9?text=ShopEasy+Product';

  function mapProduct(row) {
    return {
      id: String(row.id), name: row.name, price: Number(row.price || 0),
      oldPrice: Number(row.mrp || row.price || 0), category: row.category || 'Other',
      brand: row.brand || 'ShopEasy', vendor: row.vendor || 'ShopEasy Admin',
      stock: Number(row.stock || 0), rating: Math.max(1, Math.round(Number(row.rating || 4))),
      image: row.image_url || fallbackImage,
      images: [row.image_url, ...(Array.isArray(row.image_urls) ? row.image_urls : [])].filter(Boolean),
      description: row.description || '', status: row.status || 'active', featured: !!row.is_featured
    };
  }

  async function loadCloudProducts() {
    const db = window.shopEasySupabase || window.ShopEasyCloud?.client;
    if (!db) return;
    const { data, error } = await db.from('demo_products').select('*').eq('status', 'active').order('created_at', { ascending: false });
    if (error) { console.warn('Cloud products could not load:', error.message); return; }
    if (!data || !data.length) return;

    const cloudRows=data.map(mapProduct);
    // Merge instead of replacing the fast local/seed catalog.
    try {
      if (typeof products !== 'undefined' && Array.isArray(products)) {
        const map=new Map(products.map(p=>[String(p.id),p]));
        cloudRows.forEach(p=>map.set(String(p.id),p));
        products.splice(0,products.length,...map.values());
      }
    } catch(_) {}

    // Re-render only after cloud data is ready; default premium renderer shows only 8.
    if (window.ShopEasyV43 && document.getElementById('productGrid')) window.ShopEasyV43.reset();
    else if (typeof displayProducts === 'function' && document.getElementById('productGrid')) displayProducts(cloudRows.slice(0,8));
    window.dispatchEvent(new CustomEvent('shopeasy:products-loaded', { detail: cloudRows }));
  }

  function scheduleLoad(){
    const run=()=>loadCloudProducts();
    if('requestIdleCallback' in window) requestIdleCallback(run,{timeout:2200});
    else setTimeout(run,900);
  }
  window.loadCloudProducts = loadCloudProducts;
  document.addEventListener('shopeasy:cloud-ready',scheduleLoad,{once:true});
  document.addEventListener('DOMContentLoaded',()=>setTimeout(scheduleLoad,650),{once:true});
})();
