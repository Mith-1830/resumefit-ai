import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://qfylqojpitvaninmpaba.supabase.co';
const supabaseAnonKey = 'sb_publishable_V2D_VlJqmuD2CvkivPbtWg_wR6519wX';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);