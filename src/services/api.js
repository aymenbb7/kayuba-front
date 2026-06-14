import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn("Supabase environment variables are missing! Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.");
}

export const supabase = createClient(supabaseUrl || 'https://placeholder.supabase.co', supabaseAnonKey || 'placeholder');

// Helper to parse URL query parameters and merge with config.params
const parseParams = (url, config) => {
  let cleanPath = url;
  const params = {};

  if (url.includes('?')) {
    const parts = url.split('?');
    cleanPath = parts[0];
    const searchParams = new URLSearchParams(parts[1]);
    for (const [key, value] of searchParams.entries()) {
      params[key] = value;
    }
  }

  // Remove leading and trailing slashes
  cleanPath = cleanPath.replace(/^\/|\/$/g, '');

  if (config?.params) {
    Object.assign(params, config.params);
  }

  return { cleanPath, params };
};

// Helper to upload files from FormData to Supabase Storage
const processPayload = async (payload) => {
  if (!payload) return null;

  if (payload instanceof FormData) {
    const data = {};
    for (const [key, value] of payload.entries()) {
      if (value instanceof File && value.size > 0) {
        // Upload to a bucket named 'images' (must be created as public in Supabase dashboard)
        const bucket = 'images';
        const fileExt = value.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from(bucket)
          .upload(fileName, value, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) {
          console.error('File upload failed:', uploadError);
          throw uploadError;
        }

        const { data: { publicUrl } } = supabase.storage
          .from(bucket)
          .getPublicUrl(fileName);

        data[key] = publicUrl;
      } else {
        // Parse primitive values
        if (value === 'true') data[key] = true;
        else if (value === 'false') data[key] = false;
        else if (value === 'null') data[key] = null;
        else if (!isNaN(value) && value !== '' && key !== 'phone_number' && !key.includes('code') && !key.includes('number')) {
          data[key] = Number(value);
        } else {
          data[key] = value;
        }
      }
    }
    return data;
  }

  return payload;
};

// Custom Axios-to-Supabase compatibility layer
const api = {
  interceptors: {
    request: { use: () => {} },
    response: { use: () => {} }
  },
  defaults: {
    headers: {
      common: {}
    }
  },

  get: async (url, config) => {
    try {
      const { cleanPath, params } = parseParams(url, config);
      let data = null;
      let count = null;

      if (cleanPath === 'menu/homepage') {
        const { data: rpcData, error } = await supabase.rpc('get_homepage_data');
        if (error) throw error;
        data = rpcData;
      } 
      
      else if (cleanPath === 'ratings/homepage') {
        const { data: rpcData, error } = await supabase.rpc('get_homepage_ratings');
        if (error) throw error;
        data = rpcData;
      } 
      
      else if (cleanPath === 'dashboard/analytics') {
        const { data: rpcData, error } = await supabase.rpc('get_admin_dashboard_analytics');
        if (error) throw error;
        data = rpcData;
      } 
      
      else if (cleanPath.startsWith('orders/track/')) {
        const code = cleanPath.split('/').pop();
        const { data: rpcData, error } = await supabase.rpc('get_order_by_tracking', { code });
        if (error) throw error;
        data = rpcData;
      } 
      
      else if (cleanPath.startsWith('reservations/track/')) {
        const code = cleanPath.split('/').pop();
        const { data: rpcData, error } = await supabase.rpc('get_reservation_by_tracking', { code });
        if (error) throw error;
        data = rpcData;
      } 
      
      else if (cleanPath === 'menu/categories/public') {
        const { data: selectData, error } = await supabase
          .from('categories')
          .select('*')
          .eq('is_active', true)
          .order('display_order', { ascending: true });
        if (error) throw error;
        data = selectData;
      } 
      
      else if (cleanPath === 'menu/categories') {
        const { data: selectData, error } = await supabase
          .from('categories')
          .select('*')
          .order('display_order', { ascending: true });
        if (error) throw error;
        data = selectData;
      } 
      
      else if (cleanPath === 'menu/menu-hero' || cleanPath === 'menu/homepage-hero') {
        const { data: selectData, error } = await supabase
          .from('homepage_heroes')
          .select('*')
          .order('id', { ascending: true });
        if (error) throw error;
        data = { results: selectData };
      } 
      
      else if (cleanPath === 'menu/homepage-vision') {
        const { data: selectData, error } = await supabase
          .from('homepage_visions')
          .select('*')
          .order('id', { ascending: true });
        if (error) throw error;
        data = { results: selectData };
      } 
      
      else if (cleanPath === 'menu/homepage-sections') {
        const { data: selectData, error } = await supabase
          .from('homepage_sections')
          .select('*, items_detail:homepage_section_items(menu_item:menu_items(*))')
          .order('display_order', { ascending: true });
        if (error) throw error;

        // format items_detail to match Django's nested serializer
        const formatted = selectData.map(sec => {
          const items = sec.items_detail?.map(hsi => hsi.menu_item).filter(Boolean) || [];
          return {
            ...sec,
            items: items.map(i => i.id),
            items_detail: items
          };
        });

        data = formatted;
      } 
      
      else if (cleanPath === 'menu/items') {
        let q = supabase.from('menu_items').select('*, category:categories(*)', { count: 'exact' });

        if (params.is_available === 'true') {
          q = q.eq('is_available', true);
        }
        if (params.category) {
          q = q.eq('category_id', params.category);
        }
        if (params.search) {
          q = q.ilike('name', `%${params.search}%`);
        }
        if (params.ordering) {
          const desc = params.ordering.startsWith('-');
          const field = desc ? params.ordering.substring(1) : params.ordering;
          q = q.order(field, { ascending: !desc });
        } else {
          q = q.order('homepage_order', { ascending: true });
        }

        if (params.page_size) {
          const size = parseInt(params.page_size, 10);
          const page = parseInt(params.page || 1, 10);
          const from = (page - 1) * size;
          const to = from + size - 1;
          q = q.range(from, to);
        }

        const { data: selectData, error, count: selectCount } = await q;
        if (error) throw error;

        const formatted = selectData.map(item => ({
          ...item,
          category_name: item.category?.name
        }));

        data = {
          results: formatted,
          count: selectCount || formatted.length
        };
      } 
      
      else if (cleanPath === 'reservations') {
        const { data: selectData, error } = await supabase
          .from('reservations')
          .select('*')
          .order('created_at', { ascending: false });
        if (error) throw error;
        data = selectData;
      } 
      
      else if (cleanPath === 'reservations/blocked-clients') {
        const { data: selectData, error } = await supabase
          .from('blocked_clients')
          .select('*')
          .order('created_at', { ascending: false });
        if (error) throw error;
        data = selectData;
      } 
      
      else if (cleanPath === 'orders') {
        const { data: selectData, error } = await supabase
          .from('orders')
          .select('*, items:order_items(*, menu_item:menu_items(*))')
          .order('created_at', { ascending: false });
        if (error) throw error;
        data = selectData;
      } 
      
      else if (cleanPath === 'ratings') {
        const { data: selectData, error } = await supabase
          .from('ratings')
          .select('*, order:orders(*)')
          .order('created_at', { ascending: false });
        if (error) throw error;
        data = selectData;
      }

      return { data };
    } catch (err) {
      console.error('Supabase API GET error:', err);
      const customErr = new Error(err.message || 'API Error');
      customErr.response = { data: { message: err.message } };
      throw customErr;
    }
  },

  post: async (url, payload, config) => {
    try {
      const { cleanPath } = parseParams(url, config);
      const processed = await processPayload(payload);
      let data = null;

      if (cleanPath === 'orders') {
        // call the postgres transactional create_order RPC
        const { data: rpcData, error } = await supabase.rpc('create_order', {
          cust_name: processed.customer_name,
          cust_phone: processed.phone_number,
          cust_email: processed.customer_email || null,
          deliv_address: processed.delivery_address,
          sess_id: processed.session_id || null,
          ip_addr: processed.ip_address || null,
          order_items_json: processed.items // Array of { menu_item: id, quantity: qty }
        });
        if (error) throw error;
        data = rpcData;
      } 
      
      else if (cleanPath === 'reservations') {
        const { data: inserted, error } = await supabase
          .from('reservations')
          .insert(processed)
          .select()
          .single();
        if (error) throw error;
        data = inserted;
      } 
      
      else if (cleanPath === 'ratings') {
        // call transactional create_rating RPC
        const { data: rpcData, error } = await supabase.rpc('create_rating', {
          tracking_code: processed.tracking_code,
          rating_val: processed.rating,
          review_txt: processed.review_text
        });
        if (error) throw error;
        data = rpcData;
      } 
      
      else if (cleanPath.startsWith('reservations/track/') && cleanPath.endsWith('/cancel')) {
        const code = cleanPath.split('/')[2];
        const { data: rpcData, error } = await supabase.rpc('cancel_reservation', { code });
        if (error) throw error;
        data = rpcData;
      } 
      
      else if (cleanPath === 'reservations/blocked-clients') {
        const { data: inserted, error } = await supabase
          .from('blocked_clients')
          .insert(processed)
          .select()
          .single();
        if (error) throw error;
        data = inserted;
      } 
      
      else if (cleanPath === 'menu/categories') {
        const { data: inserted, error } = await supabase
          .from('categories')
          .insert(processed)
          .select()
          .single();
        if (error) throw error;
        data = inserted;
      } 
      
      else if (cleanPath === 'menu/items') {
        const { data: inserted, error } = await supabase
          .from('menu_items')
          .insert(processed)
          .select()
          .single();
        if (error) throw error;
        data = inserted;
      } 
      
      else if (cleanPath === 'menu/homepage-hero' || cleanPath === 'menu/menu-hero') {
        const { data: inserted, error } = await supabase
          .from('homepage_heroes')
          .insert(processed)
          .select()
          .single();
        if (error) throw error;
        data = inserted;
      } 
      
      else if (cleanPath === 'menu/homepage-vision') {
        const { data: inserted, error } = await supabase
          .from('homepage_visions')
          .insert(processed)
          .select()
          .single();
        if (error) throw error;
        data = inserted;
      } 
      
      else if (cleanPath === 'menu/homepage-sections') {
        // extract items from sections payload to handle M2M
        const { items, ...sectionData } = processed;
        const { data: inserted, error } = await supabase
          .from('homepage_sections')
          .insert(sectionData)
          .select()
          .single();
        if (error) throw error;
        
        if (items && items.length > 0) {
          const relations = items.map(itemId => ({
            homepage_section_id: inserted.id,
            menu_item_id: itemId
          }));
          const { error: relError } = await supabase.from('homepage_section_items').insert(relations);
          if (relError) throw relError;
        }

        data = inserted;
      }

      return { data };
    } catch (err) {
      console.error('Supabase API POST error:', err);
      const customErr = new Error(err.message || 'API Error');
      customErr.response = { data: { message: err.message } };
      throw customErr;
    }
  },

  patch: async (url, payload, config) => {
    try {
      const { cleanPath } = parseParams(url, config);
      const processed = await processPayload(payload);
      let data = null;

      if (cleanPath.startsWith('menu/categories/')) {
        const id = cleanPath.split('/').pop();
        const { data: updated, error } = await supabase
          .from('categories')
          .update(processed)
          .eq('id', id)
          .select()
          .single();
        if (error) throw error;
        data = updated;
      } 
      
      else if (cleanPath.startsWith('menu/items/')) {
        const id = cleanPath.split('/').pop();
        const { data: updated, error } = await supabase
          .from('menu_items')
          .update(processed)
          .eq('id', id)
          .select()
          .single();
        if (error) throw error;
        data = updated;
      } 
      
      else if (cleanPath.startsWith('menu/homepage-hero/') || cleanPath.startsWith('menu/menu-hero/')) {
        const id = cleanPath.split('/').pop();
        const { data: updated, error } = await supabase
          .from('homepage_heroes')
          .update(processed)
          .eq('id', id)
          .select()
          .single();
        if (error) throw error;
        data = updated;
      } 
      
      else if (cleanPath.startsWith('menu/homepage-vision/')) {
        const id = cleanPath.split('/').pop();
        const { data: updated, error } = await supabase
          .from('homepage_visions')
          .update(processed)
          .eq('id', id)
          .select()
          .single();
        if (error) throw error;
        data = updated;
      } 
      
      else if (cleanPath === 'menu/homepage-sections/reorder') {
        // processed is a list of { id, display_order }
        for (const update of processed) {
          const { error } = await supabase
            .from('homepage_sections')
            .update({ display_order: update.display_order })
            .eq('id', update.id);
          if (error) throw error;
        }
        data = { success: true };
      } 
      
      else if (cleanPath.startsWith('menu/homepage-sections/')) {
        const id = cleanPath.split('/').pop();
        const { items, ...sectionData } = processed;
        
        const { data: updated, error } = await supabase
          .from('homepage_sections')
          .update(sectionData)
          .eq('id', id)
          .select()
          .single();
        if (error) throw error;
        
        if (items) {
          // Update ManyToMany relation
          await supabase.from('homepage_section_items').delete().eq('homepage_section_id', id);
          if (items.length > 0) {
            const relations = items.map(itemId => ({
              homepage_section_id: id,
              menu_item_id: itemId
            }));
            const { error: relError } = await supabase.from('homepage_section_items').insert(relations);
            if (relError) throw relError;
          }
        }
        data = updated;
      } 
      
      else if (cleanPath.startsWith('orders/')) {
        const id = cleanPath.split('/').pop();
        const { data: updated, error } = await supabase
          .from('orders')
          .update(processed)
          .eq('id', id)
          .select()
          .single();
        if (error) throw error;
        data = updated;
      } 
      
      else if (cleanPath.startsWith('reservations/')) {
        const id = cleanPath.split('/').pop();
        const { data: updated, error } = await supabase
          .from('reservations')
          .update(processed)
          .eq('id', id)
          .select()
          .single();
        if (error) throw error;
        data = updated;
      } 
      
      else if (cleanPath.startsWith('ratings/')) {
        const id = cleanPath.split('/').pop();
        const { data: updated, error } = await supabase
          .from('ratings')
          .update(processed)
          .eq('id', id)
          .select()
          .single();
        if (error) throw error;
        data = updated;
      }

      return { data };
    } catch (err) {
      console.error('Supabase API PATCH error:', err);
      const customErr = new Error(err.message || 'API Error');
      customErr.response = { data: { message: err.message } };
      throw customErr;
    }
  },

  put: async (url, payload, config) => {
    // PUT translates directly to PATCH updates in our Supabase implementation
    return api.patch(url, payload, config);
  },

  delete: async (url, config) => {
    try {
      const { cleanPath } = parseParams(url, config);
      let data = null;

      if (cleanPath.startsWith('menu/categories/')) {
        const id = cleanPath.split('/').pop();
        const { data: deleted, error } = await supabase
          .from('categories')
          .delete()
          .eq('id', id);
        if (error) throw error;
        data = deleted;
      } 
      
      else if (cleanPath.startsWith('menu/items/')) {
        const id = cleanPath.split('/').pop();
        const { data: deleted, error } = await supabase
          .from('menu_items')
          .delete()
          .eq('id', id);
        if (error) throw error;
        data = deleted;
      } 
      
      else if (cleanPath.startsWith('menu/homepage-sections/')) {
        const id = cleanPath.split('/').pop();
        const { data: deleted, error } = await supabase
          .from('homepage_sections')
          .delete()
          .eq('id', id);
        if (error) throw error;
        data = deleted;
      } 
      
      else if (cleanPath.startsWith('reservations/blocked-clients/')) {
        const id = cleanPath.split('/').pop();
        const { data: deleted, error } = await supabase
          .from('blocked_clients')
          .delete()
          .eq('id', id);
        if (error) throw error;
        data = deleted;
      } 
      
      else if (cleanPath.startsWith('ratings/')) {
        const id = cleanPath.split('/').pop();
        const { data: deleted, error } = await supabase
          .from('ratings')
          .delete()
          .eq('id', id);
        if (error) throw error;
        data = deleted;
      }

      return { data };
    } catch (err) {
      console.error('Supabase API DELETE error:', err);
      const customErr = new Error(err.message || 'API Error');
      customErr.response = { data: { message: err.message } };
      throw customErr;
    }
  }
};

export default api;
