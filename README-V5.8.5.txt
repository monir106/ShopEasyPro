ShopEasy V5.8.5 — Premium Supabase Email Authentication

WHAT CHANGED
- Removed all visible demo/admin credentials from Sign In and Create Account pages.
- Rebuilt Sign In and Create Account with a premium responsive design.
- Email + password Sign Up now uses Supabase Auth.
- Email + password Sign In now uses Supabase Auth.
- Added Forgot Password page powered by Supabase reset emails.
- Added Reset Password page powered by Supabase recovery sessions.
- Email verification is supported through Supabase Auth settings.
- User role is loaded from public.profiles; customers cannot change their own role.
- Legacy localStorage email/password form handlers are disabled on the new auth pages.

ONE-TIME SUPABASE SETUP
1. Open Supabase Dashboard > SQL Editor.
2. Run supabase/V5.8.5-SUPABASE-AUTH.sql once.
3. Open Authentication > URL Configuration.
4. Add your deployed website URL to Site URL and Redirect URLs.
5. For local testing, add your Live Server URL, e.g. http://127.0.0.1:5500/** or the exact URL Supabase allows.
6. In Authentication > Providers > Email, keep Email enabled.
7. Enable Confirm email if you want users to verify email before first login.

ADMIN / VENDOR ROLE
- No administrator credentials are shown in the frontend.
- New users are always created as customer.
- To make a user admin/vendor, first let that user create an account, then update public.profiles.role from Supabase Dashboard/SQL using the user's UUID.
- Example: update public.profiles set role='admin' where id='USER-UUID';

IMPORTANT
Use Live Server or deployed HTTPS. Do not test Supabase email redirects from file:/// URLs.
