/* ShopEasy V5.7.2 — 120 product lightweight premium demo catalog */
(function(){
  'use strict';
  const groups = [
    {cat:'Mobiles', brands:['Apple','Samsung','OnePlus','Nothing','Motorola','Realme'], names:['5G Smartphone','Pro Max Phone','Ultra Camera Phone','Performance Phone','Slim 5G Phone','Gaming Phone'], img:'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=82', base:12999},
    {cat:'Electronics', brands:['Sony','LG','JBL','boAt','Noise','Philips'], names:['Wireless Headphones','Smart Watch','Bluetooth Speaker','TWS Earbuds','4K Smart TV','Power Bank'], img:'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=900&q=82', base:1499},
    {cat:'Fashion', brands:['Roadster','Levi’s','Puma','Adidas','H&M','Allen Solly'], names:['Premium T-Shirt','Slim Fit Jeans','Casual Shirt','Everyday Hoodie','Classic Jacket','Premium Kurta'], img:'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=900&q=82', base:699},
    {cat:'Footwear', brands:['Nike','Puma','Adidas','Campus','Skechers','Red Tape'], names:['Running Shoes','Casual Sneakers','Walking Shoes','Sports Shoes','Classic Trainers','Everyday Sneakers'], img:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=82', base:999},
    {cat:'Home', brands:['Prestige','Milton','Home Centre','Cello','Bajaj','Wonderchef'], names:['Kitchen Set','Premium Bottle Set','Mixer Grinder','Bedsheet Set','Storage Organizer','Cookware Set'], img:'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=82', base:799},
    {cat:'Beauty', brands:['Lakmé','Maybelline','Nivea','Mamaearth','L’Oréal','Plum'], names:['Skin Care Kit','Face Serum','Premium Lipstick','Body Lotion','Hair Care Kit','Face Wash Combo'], img:'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=82', base:299},
    {cat:'Sports', brands:['Nivia','Yonex','Cosco','Boldfit','HRX','Strauss'], names:['Training Kit','Yoga Mat','Badminton Set','Gym Gloves','Fitness Band','Sports Bottle'], img:'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=900&q=82', base:499},
    {cat:'Grocery', brands:['Tata','Aashirvaad','Fortune','Haldiram’s','Nestlé','Britannia'], names:['Daily Essentials Pack','Healthy Breakfast Pack','Premium Dry Fruits','Snack Combo','Family Grocery Pack','Tea & Biscuits Combo'], img:'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=82', base:199}
  ];
  const catalog=[];
  groups.forEach((g,gi)=>{
    for(let i=1;i<=15;i++){
      const brand=g.brands[(i-1)%g.brands.length];
      const type=g.names[(i-1)%g.names.length];
      const step=(i*137 + gi*211)%12000;
      const price=Math.max(99,g.base+step);
      const oldPrice=Math.round(price*(1.12+((i%6)*0.035)));
      catalog.push({
        id:`SEED-${String(gi+1).padStart(2,'0')}-${String(i).padStart(3,'0')}`,
        name:`${brand} ${type} ${i}`,
        price, oldPrice, category:g.cat, brand,
        vendor:'ShopEasy Select', stock:4+((i*7+gi)%47),
        rating:3+((i+gi)%3), image:g.img, images:[g.img],
        description:`Premium ${g.cat.toLowerCase()} product by ${brand}. Carefully selected for quality, value and reliable everyday use.`,
        status:'active', featured:i<=6,
        badge:i<=4?'Trending':i<=10?'Top Rated':i%13===0?'Limited Deal':'ShopEasy Choice'
      });
    }
  });
  window.ShopEasySeedCatalog=catalog;
  try { if (typeof products !== 'undefined' && Array.isArray(products)) { const ids=new Set(products.map(p=>String(p.id))); catalog.forEach(p=>{if(!ids.has(String(p.id)))products.push(p)}); } } catch(e) {}
  window.ShopEasyCatalogMeta={count:catalog.length,categories:groups.map(g=>g.cat)};
  window.dispatchEvent(new CustomEvent('shopeasy:seed-catalog-ready',{detail:catalog}));
})();
