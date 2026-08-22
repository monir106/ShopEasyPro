# ShopEasy V5.2 Part 1 – Cloud Products

## One-time setup
1. Open Supabase Dashboard → SQL Editor → New query.
2. Open `supabase/step3-cloud-products.sql` from this project.
3. Copy all SQL, paste it in Supabase and click **Run**.
4. Start the website with VS Code Live Server.

## Test
- Login with admin number `7599821960`.
- Open Admin Dashboard → Products.
- Click **Add Product**, fill the prompts, then refresh the home page.
- The new product should appear from Supabase.
- Edit and Delete buttons now update Supabase.

Note: This uses a temporary demo-products table with public policies because real Supabase Auth/SMS OTP is postponed. Before production launch, these policies must be replaced with authenticated admin-only policies.
