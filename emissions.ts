// ============================================================
// EcoTrack · Tipos de dominio
// Paso 1 del ciclo: Arquitectura → definir contratos primero
// ============================================================

export type EmissionCategory = 'transport' | 'energy' | 'waste';

export interface Emission {
  id: string;
  source: string;
  category: EmissionCategory;
  co2_kg: number;
  recorded_at: string; // ISO 8601
}

/** Payload para INSERT — sin id ni timestamp (los genera Supabase) */
export type NewEmission = Omit<Emission, 'id' | 'recorded_at'>;

// Estado del custom hook
export interface EmissionsState {
  data: Emission[];
  loading: boolean;
  error: string | null;
  inserting: boolean;
}

// Labels de UI por categoría
export const CATEGORY_META: Record<
  EmissionCategory,
  { label: string; icon: string; colorClass: string }
> = {
  transport: { label: 'Transporte', icon: '🚛', colorClass: 'transport' },
  energy:    { label: 'Energía',    icon: '⚡', colorClass: 'energy'    },
  waste:     { label: 'Residuos',   icon: '♻️', colorClass: 'waste'     },
};
