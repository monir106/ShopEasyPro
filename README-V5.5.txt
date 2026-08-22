ShopEasy V5.5 UX + Commerce Upgrade

Added:
- Slide-in mini cart drawer after Add to Cart.
- Wishlist heart animation.
- Product variant selector on product details.
- Sticky mobile bottom navigation.
- Product skeleton loading.
- Vendor device image upload with browser-side compression.
- New vendor products are saved as Pending Approval (status=pending).
- Homepage cloud loader already shows only status=active products, so pending vendor products stay hidden until admin activates them.
- Cloud product stock is reduced after checkout for Supabase UUID products.
- Extra mobile overflow/text wrapping fixes.

Vendor approval:
1. Vendor adds product -> status is pending.
2. Admin opens Products and edits that product.
3. Set Status to active and save.
4. Product becomes visible on homepage.

If Supabase product save fails, run the existing supabase/V5.3-REPAIR-PRODUCT-CRUD.sql once in Supabase SQL Editor.
