import { createClient } from "@supabase/supabase-js";

// Fallback to dummy values if env vars are missing to prevent crash on startup
// This allows UI development to proceed even without a real backend connection
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://placeholder.supabase.co";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "placeholder-key";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
