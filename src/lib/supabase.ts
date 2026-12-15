import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const isConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes("your-project-id") &&
  !supabaseAnonKey.includes("your-anon");

export const supabase = createClient(
  isConfigured ? supabaseUrl : "http://localhost:54321",
  isConfigured ? supabaseAnonKey : "local-development-placeholder"
);

export const isSupabaseConfigured = isConfigured;
