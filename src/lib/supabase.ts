import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please click "Connect to Supabase" button to set up your database connection.');
}

// Check if using placeholder values
if (supabaseUrl === 'https://your-project-ref.supabase.co' || supabaseAnonKey === 'your-public-anon-key') {
  throw new Error('Please update your Supabase environment variables with actual values. Click "Connect to Supabase" button to set up your database connection.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Helper function to get auth headers
export const getAuthHeaders = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  return {
    'Authorization': `Bearer ${session?.access_token}`,
    'Content-Type': 'application/json',
  };
};