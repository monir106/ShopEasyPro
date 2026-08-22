# ShopEasy V5.0 — Step 1: Supabase Foundation

This ZIP preserves the complete V4.4 design and existing demo login:
- Mobile `7599821960` gets Admin + Vendor access.
- Other mobile numbers get Customer access.
- Demo OTP remains the first 6 digits of the entered mobile number.

## Do these steps

1. Create a new Supabase project.
2. Open **SQL Editor**, paste `supabase/database.sql`, and run it once.
3. Open **Project Settings → API**.
4. Copy the **Project URL** and **Publishable/Anon key** into `config.js`.
5. Do not use the `service_role` key in HTML or JavaScript.
6. Run the site through a local server (VS Code Live Server or GitHub Pages), not only by double-clicking files.
7. Open `supabase-setup.html` and press **Test Connection**.

## Current Step 1 behaviour

- Supabase SDK and safe client are installed.
- Database tables, roles, triggers, indexes, and RLS policies are ready.
- Existing localStorage features continue working, so the website is not broken before setup.
- Cloud authentication and data migration are intentionally left for Step 2.
- Razorpay is intentionally left for a later secure payment step because order creation and signature verification must happen server-side.

## Next steps

Step 2: Real Supabase phone/email authentication and protected Admin/Vendor roles.  
Step 3: Products, cart, wishlist, profile and orders cloud sync.  
Step 4: Supabase Storage product image upload.  
Step 5: Razorpay test payment using a Supabase Edge Function for order creation and signature verification.  
Step 6: Webhooks, refund flow and production deployment.
