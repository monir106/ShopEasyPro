/* ShopEasy Supabase client - safe browser foundation */
(function () {
  const cfg = window.SHOP_EASY_CONFIG || {};
  const configured = Boolean(
    cfg.supabaseUrl && cfg.supabaseAnonKey &&
    !cfg.supabaseUrl.includes('PASTE_') &&
    !cfg.supabaseAnonKey.includes('PASTE_')
  );

  window.ShopEasyCloud = {
    configured,
    client: null,
    status: configured ? 'connecting' : 'not-configured',
    async init() {
      if (!configured) return { ok: false, reason: 'not-configured' };
      if (!window.supabase?.createClient) return { ok: false, reason: 'sdk-missing' };
      try {
        this.client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
          auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
        });
        window.shopEasySupabase = this.client;
        const { error } = await this.client.from('store_settings').select('id').limit(1);
        if (error) throw error;
        this.status = 'connected';
        document.dispatchEvent(new CustomEvent('shopeasy:cloud-ready'));
        return { ok: true };
      } catch (error) {
        console.warn('ShopEasy Supabase connection:', error.message);
        this.status = 'error';
        return { ok: false, reason: error.message };
      }
    },
    async healthCheck() {
      if (!this.client) return { ok: false, message: 'Supabase is not configured.' };
      const started = performance.now();
      const { data, error } = await this.client.from('store_settings').select('store_name').limit(1).maybeSingle();
      return error
        ? { ok: false, message: error.message }
        : { ok: true, message: 'Connected successfully', latency: Math.round(performance.now() - started), data };
    }
  };

  document.addEventListener('DOMContentLoaded', () => window.ShopEasyCloud.init());
})();
