import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function clearLogs() {
    const { data, error } = await supabase.from('audit_logs').delete().neq('action', 'NONE_DUMMY_ACTION');
    if (error) {
        console.error('Error clearing audit_logs:', error);
    } else {
        console.log('Successfully cleared audit_logs');
    }
}

clearLogs();
