ShopEasy V5.7.5 — Admin order notification read-state fix

- The red order badge now counts only NEW/unseen Order Placed items.
- Opening Admin > Orders immediately marks current order notifications as seen.
- The badge disappears after viewing Orders.
- The read state is saved as shopEasyAdminSeenOrderIds and is mirrored by the V5.7 Supabase cloud-state layer.
- A future new order can show the badge again.
