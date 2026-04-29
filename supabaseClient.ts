// ============================================================
// EcoTrack · Cliente Supabase (singleton)
// Reemplaza las variables de entorno con tus credenciales reales
// en un archivo .env en la raíz del proyecto:
//   VITE_SUPABASE_URL=https://<project>.supabase.co
//   VITE_SUPABASE_ANON_KEY=<tu-anon-key>
// ============================================================

import { createClient } from '@supabase/supabase-js';

const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL  as string;
const supabaseKey  = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    '[EcoTrack] Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en .env'
  );
}

export const supabase = createClient(supabaseUrl, supabaseKey);

// Nombre de la tabla en Supabase
export const TABLE = 'emissions' as const;
