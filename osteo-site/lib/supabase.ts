import { createClient } from '@supabase/supabase-js';

// Prende le chiavi dal file .env.local che hai appena creato
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Crea il collegamento
export const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
        persistSession: true, // Fondamentale per mantenere il login
        autoRefreshToken: true,
    }
});