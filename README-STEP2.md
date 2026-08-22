# ShopEasy V5.1 — Step 2

## One-time setup
1. Open Supabase Dashboard.
2. Open SQL Editor.
3. Open `supabase/step2-demo-cloud-auth.sql` from this project.
4. Copy the complete SQL, paste it in SQL Editor, and press **Run**.
5. Start the site using VS Code Live Server.

## Test
1. Open `login.html`.
2. Enter any valid 10-digit Indian mobile number.
3. Enter the first 6 digits as the demo OTP.
4. Open Supabase > Table Editor > `demo_accounts`. A user row should appear.
5. Open `demo_login_events`. A login record should appear.
6. Edit the profile and save. Refresh `demo_accounts`; the updated values should appear.

## Roles
- `7599821960` becomes Admin and can access Admin + Vendor.
- Other mobile numbers become Customer.

## Important
This step keeps demo OTP and only moves account/profile/login-history data to Supabase. Real SMS OTP will be implemented later with an SMS provider and Supabase Auth.
