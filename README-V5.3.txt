ShopEasy V5.3 Advanced + Admin/Vendor CRUD Repair

WHAT CHANGED
- Fixed Vendor section navigation JavaScript error.
- Vendor Add/Edit/Delete now uses the same Supabase demo_products table as Admin/Home.
- UUID/string product IDs supported in Vendor CRUD.
- Admin product save retries against older product schemas when optional columns are missing.
- Added premium session-only WELCOME10 popup on home page.
- Added smooth reveal, button ripple and online/offline feedback effects.
- Responsive vendor product layout improved for phones/tablets.

IMPORTANT ONE-TIME DATABASE REPAIR
If Add Product still shows a Supabase/RLS/schema error:
1. Supabase Dashboard > SQL Editor > New Query
2. Open supabase/V5.3-REPAIR-PRODUCT-CRUD.sql
3. Paste all SQL and Run once
4. Reload website with Ctrl+F5

Use Live Server / GitHub Pages / Netlify. Do not open HTML only with file://.
