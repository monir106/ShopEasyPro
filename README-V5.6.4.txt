ShopEasy V5.6.4 Dashboard Root Fix

Root cause fixed:
- V5.6 premium trust strip was being injected as a third direct child inside Admin/Vendor grid.
- That forced the dashboard main content into the narrow sidebar grid column.
- Trust strip is now disabled on Admin and Vendor dashboards.
- Sidebar/content grid columns are explicitly locked.

Important: run with VS Code Live Server (http://...), not file://, then hard refresh once.
