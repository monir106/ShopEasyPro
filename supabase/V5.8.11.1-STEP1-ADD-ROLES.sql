-- ShopEasy V5.8.11.1 — STEP 1: extend app_role enum
-- Run this file FIRST, wait for Success, then run STEP 2.

alter type public.app_role add value if not exists 'manager';
alter type public.app_role add value if not exists 'owner';
