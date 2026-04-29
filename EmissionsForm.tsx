// ============================================================
// EcoTrack · EmissionsForm
// Formulario controlado con validación local antes de llamar
// a Supabase. TypeScript strict, accesibilidad completa.
// ============================================================

import React, { useState, useId } from 'react';
import type { NewEmission, EmissionCategory } from '../types/emissions';
import { CATEGORY_META } from '../types/emissions';

interface Props {
  onSubmit: (entry: NewEmission) => Promise<void>;
  inserting: boolean;
}

interface FormErrors {
  source?: string;
  co2_kg?: string;
}

export function EmissionsForm({ onSubmit, inserting }: Props) {
  const uid = useId(); // evita colisiones de id en SSR / múltiples instancias

  const [source,   setSource]   = useState('');
  const [category, setCategory] = useState<EmissionCategory>('transport');
  const [co2Raw,   setCo2Raw]   = useState('');
  const [errors,   setErrors]   = useState<FormErrors>({});

  function validate(): NewEmission | null {
    const errs: FormErrors = {};

    if (!source.trim()) {
      errs.source = 'La fuente es obligatoria.';
    }

    const co2_kg = parseFloat(co2Raw);
    if (isNaN(co2_kg) || co2_kg <= 0) {
      errs.co2_kg = 'Ingresa un valor positivo en kg.';
    } else if (co2_kg > 99_999) {
      errs.co2_kg = 'Valor máximo: 99,999 kg.';
    }

    if (Object.keys(errs).length) {
      setErrors(errs);
      return null;
    }

    return { source: source.trim(), category, co2_kg };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = validate();
    if (!payload) return;

    await onSubmit(payload);
    // Reset tras éxito
    setSource('');
    setCo2Raw('');
    setErrors({});
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Agregar nueva medición de emisiones"
      noValidate
    >
      <div className="form-grid">
        {/* Fuente */}
        <div className="field">
          <label htmlFor={`${uid}-source`}>Fuente</label>
          <input
            id={`${uid}-source`}
            type="text"
            value={source}
            onChange={(e) => { setSource(e.target.value); setErrors(p => ({ ...p, source: undefined })); }}
            placeholder="ej. Flota de camiones"
            maxLength={80}
            aria-describedby={errors.source ? `${uid}-source-err` : undefined}
            aria-invalid={!!errors.source}
          />
          {errors.source && (
            <p id={`${uid}-source-err`} className="field-error" role="alert">{errors.source}</p>
          )}
        </div>

        {/* Categoría */}
        <div className="field">
          <label htmlFor={`${uid}-cat`}>Categoría</label>
          <select
            id={`${uid}-cat`}
            value={category}
            onChange={(e) => setCategory(e.target.value as EmissionCategory)}
          >
            {(Object.keys(CATEGORY_META) as EmissionCategory[]).map((cat) => (
              <option key={cat} value={cat}>{CATEGORY_META[cat].label}</option>
            ))}
          </select>
        </div>

        {/* CO₂ */}
        <div className="field">
          <label htmlFor={`${uid}-co2`}>CO₂ (kg)</label>
          <input
            id={`${uid}-co2`}
            type="number"
            value={co2Raw}
            onChange={(e) => { setCo2Raw(e.target.value); setErrors(p => ({ ...p, co2_kg: undefined })); }}
            placeholder="0.0"
            min={0}
            step={0.1}
            aria-describedby={errors.co2_kg ? `${uid}-co2-err` : undefined}
            aria-invalid={!!errors.co2_kg}
          />
          {errors.co2_kg && (
            <p id={`${uid}-co2-err`} className="field-error" role="alert">{errors.co2_kg}</p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="btn-add"
          disabled={inserting}
          aria-busy={inserting}
        >
          {inserting ? 'Guardando…' : '+ Agregar'}
        </button>
      </div>
    </form>
  );
}
