import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";

export type ReviewRow = {
  id: string;
  book_id: string;
  review_text: string | null;
  is_locked: boolean;
  updated_at: string;
  updated_by: string | null;
};

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL ?? "").toLowerCase();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl as string, supabaseAnonKey as string)
  : null;

export const isAdminUser = (user: User | null) => Boolean(ADMIN_EMAIL && user?.email?.toLowerCase() === ADMIN_EMAIL);
