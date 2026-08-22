ShopEasy V5.8.11.1 — enum role migration fix

Supabase SQL Editor:
1. Run supabase/V5.8.11.1-STEP1-ADD-ROLES.sql
2. Wait until it shows Success.
3. Run supabase/V5.8.11.1-STEP2-OWNER-MANAGER.sql
4. Log out and log back in.

This fixes: invalid input value for enum app_role: "manager".
