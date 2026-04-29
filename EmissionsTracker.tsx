// ============================================================
// EcoTrack · EmissionsTracker
// Componente raíz del dashboard.
// Orquesta: useEmissions → EmissionsForm → EmissionCard
// ============================================================

import React, { useMemo } from 'react';
import { useEmissions } from '../hooks/useEmissions';
import { EmissionCard }  from './EmissionCard';
import { EmissionsForm } from './EmissionsForm';
import { CATEGORY_META } from '../types/emissions';

export function EmissionsTracker() {
  const {
    data,
    loading,
    error,
    inserting,
    summary,
    insertEmission,
    removeEmission,
    clearError,
  } = useEmissions();

  // Máximo CO2 para escalar barras (memo: recalcula sólo si data cambia)
  const maxCo2 = useMemo(
    () => (data.length ? Math.max(...data.map((e) => e.co2_kg)) : 1),
    [data]
  );

  return (
    <main className="app" aria-label="Dashboard de Emisiones EcoTrack">
      {/* ── Header ─────────────────────────────────────────── */}
      <header className="header">
        <div className="logo-area">
          <div className="logo-icon" aria-hidden="true">🌿</div>
          <div>
            <h1 className="logo-name">EcoTrack</h1>
            <p className="logo-sub">emissions dashboard</p>
          </div>
        </div>
        <div className="live-badge" role="status" aria-live="polite">
          <div className="live-dot" aria-hidden="true" />
          live
        </div>
      </header>

      {/* ── Error global ───────────────────────────────────── */}
      {error && (
        <div role="alert" className="error-msg" style={{ marginBottom: '1rem' }}>
          {error}
          <button onClick={clearError} className="btn-remove" aria-label="Cerrar error" style={{ marginLeft: 8 }}>✕</button>
        </div>
      )}

      {/* ── Estadísticas ───────────────────────────────────── */}
      <section aria-label="Resumen de emisiones" className="stats-grid">
        <div className="stat-card">
          <p className="stat-label">Total CO₂</p>
          <p className="stat-value">{summary.totalCo2.toFixed(1)}</p>
          <p className="stat-unit">kg este mes</p>
        </div>
        <div className="stat-card warn">
          <p className="stat-label">Mayor categoría</p>
          <p className="stat-value" style={{ fontSize: 16 }}>
            {summary.topCategory
              ? CATEGORY_META[summary.topCategory as keyof typeof CATEGORY_META].label
              : '—'}
          </p>
          <p className="stat-unit">categoría líder</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Mediciones</p>
          <p className="stat-value">{data.length}</p>
          <p className="stat-unit">registradas</p>
        </div>
        <div className="stat-card good">
          <p className="stat-label">Promedio</p>
          <p className="stat-value">{summary.avgCo2.toFixed(1)}</p>
          <p className="stat-unit">kg / fuente</p>
        </div>
      </section>

      {/* ── Formulario ─────────────────────────────────────── */}
      <section aria-label="Nueva medición" className="form-card" style={{ marginBottom: '2rem' }}>
        <p className="section-label">nueva medición</p>
        <EmissionsForm onSubmit={insertEmission} inserting={inserting} />
      </section>

      {/* ── Lista de emisiones ─────────────────────────────── */}
      <section aria-label="Fuentes de emisión registradas">
        <p className="section-label">fuentes de emisión</p>

        {loading ? (
          <div className="loading-state" role="status" aria-label="Cargando datos">
            <div className="spinner" aria-hidden="true" />
            cargando datos…
          </div>
        ) : data.length === 0 ? (
          <div className="empty-state">
            <p className="empty-icon" aria-hidden="true">🌱</p>
            <p>Sin mediciones aún. Agrega la primera fuente.</p>
          </div>
        ) : (
          <div className="emissions-list">
            {data.map((emission) => (
              <EmissionCard
                key={emission.id}
                emission={emission}
                maxCo2={maxCo2}
                onRemove={removeEmission}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
