// ============================================================
// EcoTrack · EmissionCard
// Tarjeta individual de una medición de CO₂
// Paso 3: accesibilidad ARIA + TypeScript strict
// ============================================================

import React, { memo } from 'react';
import type { Emission } from '../types/emissions';
import { CATEGORY_META } from '../types/emissions';

interface Props {
  emission: Emission;
  maxCo2: number; // para calcular el ancho relativo de la barra
  onRemove: (id: string) => void;
}

// memo: evita re-render si las props no cambian
export const EmissionCard = memo(function EmissionCard({ emission, maxCo2, onRemove }: Props) {
  const meta        = CATEGORY_META[emission.category];
  const barWidthPct = maxCo2 > 0 ? Math.round((emission.co2_kg / maxCo2) * 100) : 0;

  return (
    <article
      className={`emission-card`}
      aria-label={`${emission.source}, ${meta.label}, ${emission.co2_kg.toFixed(1)} kg de CO₂`}
    >
      {/* Ícono de categoría */}
      <div className={`cat-icon ${meta.colorClass}`} aria-hidden="true">
        {meta.icon}
      </div>

      {/* Info */}
      <div className="emission-info">
        <p className="name">{emission.source}</p>
        <span className={`cat-badge ${meta.colorClass}`}>{meta.label}</span>
        {/* Barra proporcional */}
        <div
          className="bar-track"
          role="meter"
          aria-valuenow={emission.co2_kg}
          aria-valuemin={0}
          aria-valuemax={maxCo2}
          aria-label={`Nivel de emisión: ${barWidthPct}% del máximo`}
        >
          <div
            className={`bar-fill ${meta.colorClass}`}
            style={{ width: `${barWidthPct}%` }}
          />
        </div>
      </div>

      {/* Valor */}
      <div>
        <p className="emission-value">{emission.co2_kg.toFixed(1)}</p>
        <p className="emission-unit">kg CO₂</p>
      </div>

      {/* Eliminar */}
      <button
        className="btn-remove"
        onClick={() => onRemove(emission.id)}
        aria-label={`Eliminar medición de ${emission.source}`}
        type="button"
      >
        ✕
      </button>
    </article>
  );
});
