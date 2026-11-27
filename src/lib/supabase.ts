import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

// Public values — safe to ship inside the app. Security comes from Row Level Security in schema.sql.
// NEVER put the service_role key here.
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';
export const isConfigured = !!SUPABASE_URL && !!SUPABASE_ANON_KEY;

export const supabase = createClient(SUPABASE_URL || 'https://placeholder.supabase.co', SUPABASE_ANON_KEY || 'placeholder', {
  auth: {
    storage: Platform.OS === 'web' ? undefined : AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: Platform.OS === 'web',
  },
});

// Friendly error messages for the server-side rules in schema.sql
export function errorKey(e: any): string {
  const m = String(e?.message ?? e ?? '');
  const known = ['sold_out', 'limit_reached', 'insufficient_balance', 'above_cap', 'not_allowed', 'not_available',
    'own_listing', 'transfer_limit', 'user_not_found', 'not_attended', 'has_active_tickets', 'bad_amount'];
  return known.find(k => m.includes(k)) ?? 'generic_error';
}
