import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabasePublishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!

// El cliente del navegador debe guardar la sesión en cookies para que las
// páginas protegidas del servidor (por ejemplo, una lección) reconozcan al
// mismo usuario que inició sesión en el cliente.
export const supabase = createBrowserClient(
  supabaseUrl,
  supabasePublishableKey,
  {
    auth: {
      flowType: 'pkce',
      detectSessionInUrl: true,
      persistSession: true,
      autoRefreshToken: true,
    },
  }
)
