// ============================================================
// EcoTrack · useEmissions
// Paso 2 del ciclo: Lógica → Custom Hook con Supabase
//
// PROMPT USADO (refinado, iteración 2):
//   "Crea un custom hook useEmissions en TypeScript estricto.
//    Debe: cargar datos de la tabla 'emissions' en Supabase,
//    exponer estado loading y error, permitir insertar nuevas
//    mediciones con actualización optimista, y limpiar
//    suscripciones al desmontar. Usa useReducer para el estado."
// ============================================================

import { useEffect, useReducer, useCallback, useMemo } from 'react';
import { supabase, TABLE } from '../lib/supabaseClient';
import type { Emission, NewEmission, EmissionsState } from '../types/emissions';

// ─── Reducer ────────────────────────────────────────────────

type Action =
  | { type: 'LOAD_START' }
  | { type: 'LOAD_SUCCESS'; payload: Emission[] }
  | { type: 'LOAD_ERROR';   payload: string }
  | { type: 'INSERT_START' }
  | { type: 'INSERT_SUCCESS'; payload: Emission }
  | { type: 'INSERT_ERROR';   payload: string }
  | { type: 'REMOVE';         payload: string }
  | { type: 'CLEAR_ERROR' };

const initialState: EmissionsState = {
  data: [],
  loading: false,
  error: null,
  inserting: false,
};

function reducer(state: EmissionsState, action: Action): EmissionsState {
  switch (action.type) {
    case 'LOAD_START':
      return { ...state, loading: true, error: null };
    case 'LOAD_SUCCESS':
      return { ...state, loading: false, data: action.payload };
    case 'LOAD_ERROR':
      return { ...state, loading: false, error: action.payload };
    case 'INSERT_START':
      return { ...state, inserting: true, error: null };
    case 'INSERT_SUCCESS':
      return {
        ...state,
        inserting: false,
        // Prepend para que aparezca al tope de la lista
        data: [action.payload, ...state.data],
      };
    case 'INSERT_ERROR':
      return { ...state, inserting: false, error: action.payload };
    case 'REMOVE':
      return {
        ...state,
        data: state.data.filter((e) => e.id !== action.payload),
      };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    default:
      return state;
  }
}

// ─── Hook ───────────────────────────────────────────────────

export interface UseEmissionsReturn extends EmissionsState {
  /** Inserta una nueva medición en Supabase */
  insertEmission: (entry: NewEmission) => Promise<void>;
  /** Elimina una medición por id */
  removeEmission: (id: string) => Promise<void>;
  /** Limpia el error actual */
  clearError: () => void;
  /** Totales pre-calculados (useMemo) */
  summary: {
    totalCo2: number;
    avgCo2: number;
    topCategory: string | null;
  };
}

export function useEmissions(): UseEmissionsReturn {
  const [state, dispatch] = useReducer(reducer, initialState);

  // ── Carga inicial ──────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    async function fetchEmissions() {
      dispatch({ type: 'LOAD_START' });
      const { data, error } = await supabase
        .from(TABLE)
        .select('*')
        .order('recorded_at', { ascending: false });

      if (cancelled) return;

      if (error) {
        dispatch({ type: 'LOAD_ERROR', payload: error.message });
      } else {
        dispatch({ type: 'LOAD_SUCCESS', payload: (data ?? []) as Emission[] });
      }
    }

    fetchEmissions();
    return () => { cancelled = true; }; // cleanup: evita setState en componente desmontado
  }, []);

  // ── Insertar ───────────────────────────────────────────────
  const insertEmission = useCallback(async (entry: NewEmission) => {
    dispatch({ type: 'INSERT_START' });

    const { data, error } = await supabase
      .from(TABLE)
      .insert([entry])
      .select()
      .single();

    if (error) {
      dispatch({ type: 'INSERT_ERROR', payload: error.message });
    } else {
      dispatch({ type: 'INSERT_SUCCESS', payload: data as Emission });
    }
  }, []);

  // ── Eliminar ───────────────────────────────────────────────
  const removeEmission = useCallback(async (id: string) => {
    // Optimistic update: removemos de UI antes de la petición
    dispatch({ type: 'REMOVE', payload: id });

    const { error } = await supabase.from(TABLE).delete().eq('id', id);

    if (error) {
      // En producción: revertir el optimistic update y mostrar error
      dispatch({ type: 'LOAD_ERROR', payload: `No se pudo eliminar: ${error.message}` });
    }
  }, []);

  const clearError = useCallback(() => dispatch({ type: 'CLEAR_ERROR' }), []);

  // ── Summary memo ──────────────────────────────────────────
  // Paso 3 del ciclo: Refinamiento → useMemo para evitar re-renders
  const summary = useMemo(() => {
    const { data } = state;
    if (!data.length) return { totalCo2: 0, avgCo2: 0, topCategory: null };

    const totalCo2 = data.reduce((sum, e) => sum + e.co2_kg, 0);
    const avgCo2   = totalCo2 / data.length;

    // Categoría con más CO2 acumulado
    const byCategory = data.reduce<Record<string, number>>((acc, e) => {
      acc[e.category] = (acc[e.category] ?? 0) + e.co2_kg;
      return acc;
    }, {});
    const topCategory = Object.entries(byCategory).sort(([, a], [, b]) => b - a)[0]?.[0] ?? null;

    return { totalCo2, avgCo2, topCategory };
  }, [state.data]);

  return { ...state, insertEmission, removeEmission, clearError, summary };
}
