import { supabase } from '../../services/api';
import api from '../../services/api';

// Map adminApi directly to our Supabase compatibility wrapper
const adminApi = api;

export const login = async (emailOrUsername, password) => {
  let email = emailOrUsername;
  if (!email.includes('@')) {
    email = `${emailOrUsername}@example.com`;
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email,
    password: password
  });

  if (error) {
    console.error('Supabase authentication error:', error);
    throw error;
  }

  localStorage.setItem('kayuba_admin_authenticated', 'true');
  localStorage.setItem('kayuba_admin_user', JSON.stringify({ email: data.user.email }));

  return {
    access: 'supabase-session-active',
    refresh: 'supabase-session-active',
    user: { email: data.user.email }
  };
};

export const logout = async () => {
  try {
    await supabase.auth.signOut();
  } catch (err) {
    console.error('Supabase signOut error:', err);
  }
  localStorage.removeItem('kayuba_admin_authenticated');
  localStorage.removeItem('kayuba_admin_user');
};

export const isAuthenticated = () => {
  return localStorage.getItem('kayuba_admin_authenticated') === 'true';
};

export const getCurrentUser = () => {
  const userStr = localStorage.getItem('kayuba_admin_user');
  return userStr ? JSON.parse(userStr) : null;
};

export default adminApi;
