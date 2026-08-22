/* ShopEasy V5.1 demo cloud account/profile sync.
   Current OTP remains a frontend demo. This module stores users and login history in Supabase. */
(function () {
  const ADMIN_MOBILE = (window.SHOP_EASY_CONFIG?.adminMobile || '7599821960').replace(/\D/g, '');
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

  async function getClient() {
    for (let i = 0; i < 40; i += 1) {
      if (window.ShopEasyCloud?.client) return window.ShopEasyCloud.client;
      await wait(100);
    }
    return null;
  }

  function deviceInfo() {
    const ua = navigator.userAgent || '';
    let browser = 'Browser';
    if (/Edg\//.test(ua)) browser = 'Microsoft Edge';
    else if (/Chrome\//.test(ua)) browser = 'Google Chrome';
    else if (/Firefox\//.test(ua)) browser = 'Mozilla Firefox';
    else if (/Safari\//.test(ua)) browser = 'Safari';
    return {
      device_type: /Mobi|Android/i.test(ua) ? 'Mobile' : 'Desktop',
      browser,
      platform: navigator.platform || 'Unknown',
      screen_size: `${window.screen?.width || 0}x${window.screen?.height || 0}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown'
    };
  }

  function toLocal(row) {
    if (!row) return null;
    return {
      id: row.id,
      cloudId: row.id,
      name: row.full_name || 'ShopEasy User',
      phone: row.phone || '',
      email: row.email || '',
      role: row.role || 'customer',
      dob: row.dob || '',
      gender: row.gender || '',
      address: row.address || '',
      city: row.city || '',
      state: row.state || '',
      pin: row.pin_code || '',
      landmark: row.landmark || '',
      photo: row.avatar_data || '',
      loginCount: row.login_count || 0,
      lastLogin: row.last_login_at || '',
      joinedAt: row.created_at ? new Date(row.created_at).toLocaleDateString('en-IN') : new Date().toLocaleDateString('en-IN'),
      cloudSynced: true
    };
  }

  window.ShopEasyCloudAuth = {
    async loginWithDemoOtp(user) {
      const client = await getClient();
      if (!client) return { ok: false, user, reason: 'Supabase client unavailable' };
      const phone = String(user.phone || '').replace(/\D/g, '');
      if (!phone) return { ok: false, user, reason: 'Phone missing' };
      const now = new Date().toISOString();

      try {
        const { data: existing, error: lookupError } = await client
          .from('demo_accounts').select('*').eq('phone', phone).maybeSingle();
        if (lookupError) throw lookupError;

        const payload = {
          phone,
          full_name: user.name || (phone === ADMIN_MOBILE ? 'Mohit Kumar' : 'ShopEasy User'),
          email: user.email || (phone === ADMIN_MOBILE ? 'mohitkumar6396105@gmail.com' : null),
          role: phone === ADMIN_MOBILE ? 'admin' : 'customer',
          login_count: Number(existing?.login_count || 0) + 1,
          last_login_at: now,
          last_active_at: now
        };

        const { data: account, error: saveError } = await client
          .from('demo_accounts').upsert(payload, { onConflict: 'phone' }).select('*').single();
        if (saveError) throw saveError;

        const { error: eventError } = await client.from('demo_login_events').insert({
          account_id: account.id,
          phone,
          login_method: 'Demo Mobile OTP',
          ...deviceInfo()
        });
        if (eventError) console.warn('Cloud login event:', eventError.message);

        return { ok: true, user: toLocal(account) };
      } catch (error) {
        console.warn('Cloud demo login failed:', error.message);
        return { ok: false, user, reason: error.message };
      }
    },

    async saveProfile(user) {
      const client = await getClient();
      if (!client) return { ok: false, reason: 'Supabase client unavailable' };
      const phone = String(user.phone || '').replace(/\D/g, '');
      try {
        const payload = {
          phone,
          full_name: user.name || 'ShopEasy User',
          email: user.email || null,
          role: phone === ADMIN_MOBILE ? 'admin' : 'customer',
          dob: user.dob || null,
          gender: user.gender || null,
          address: user.address || null,
          city: user.city || null,
          state: user.state || null,
          pin_code: user.pin || null,
          landmark: user.landmark || null,
          avatar_data: user.photo || null,
          last_active_at: new Date().toISOString()
        };
        const { data, error } = await client.from('demo_accounts')
          .upsert(payload, { onConflict: 'phone' }).select('*').single();
        if (error) throw error;
        return { ok: true, user: toLocal(data) };
      } catch (error) {
        console.warn('Cloud profile save failed:', error.message);
        return { ok: false, reason: error.message };
      }
    },

    async syncUsersToLocalStorage() {
      const client = await getClient();
      if (!client) return { ok: false };
      try {
        const { data, error } = await client.from('demo_accounts').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        const users = (data || []).map(toLocal);
        localStorage.setItem('shopEasyUsers', JSON.stringify(users));
        return { ok: true, users };
      } catch (error) {
        console.warn('Cloud users sync failed:', error.message);
        return { ok: false, reason: error.message };
      }
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    const path = location.pathname.split('/').pop();
    if (path === 'admin.html' || path === 'vendor.html') {
      window.ShopEasyCloudAuth.syncUsersToLocalStorage().then(() => {
        document.dispatchEvent(new CustomEvent('shopeasy:cloud-users-synced'));
      });
    }
  });
})();
