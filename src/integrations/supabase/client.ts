import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';
import { brokeredPreviewStorage } from './previewAuthStorage';

const SUPABASE_URL = "https://ovirhavzjzmbnirouono.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_T_checK5L1b69nhvxEecwg_MAYGLT0V";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: brokeredPreviewStorage(),
    persistSession: true,
    autoRefreshToken: true,
  }
});
