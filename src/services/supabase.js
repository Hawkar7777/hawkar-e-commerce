import { createClient } from "@supabase/supabase-js";
// db password when created
// xoDKNHUV5OpnuDCn
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);
