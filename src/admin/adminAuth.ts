import { supabase, isSupabaseConfigured } from "../lib/supabase";

export async function signInAdmin(email: string, password: string): Promise<void> {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase is not configured. Set the project URL and publishable key.");
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;

  const { data: admin, error: authorizationError } = await supabase
    .from("site_admins")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (authorizationError) {
    await supabase.auth.signOut();
    throw authorizationError;
  }

  if (!admin) {
    await supabase.auth.signOut();
    throw new Error("This account is not authorized to manage the website.");
  }
}
