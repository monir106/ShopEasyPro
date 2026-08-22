ShopEasy V5.7.1 Performance Fix

Changes:
- Removed automatic page reload after Supabase state hydration.
- Cloud hydration now runs once in the background / idle time.
- Cloud product fetch is delayed until after first paint and merges with the local catalog.
- Default homepage still renders only the compact featured set.
- LocalStorage remains the instant cache; Supabase remains the persistent cloud copy.
- Reduced cloud write frequency to avoid excessive requests while the page is starting.
- Added preconnect hints for CDN/image hosts where applicable.

Important:
Run with VS Code Live Server (http://127.0.0.1:5500/...), not file:///.
