# EcoTrack · Laboratorio de Arquitectura de IA
## Ciclo Spec-to-Code con Prompting Iterativo

---

## Estructura del Proyecto

```
ecotrack/
├── src/
│   ├── types/
│   │   └── emissions.ts          # Contratos de dominio (TypeScript)
│   ├── lib/
│   │   └── supabaseClient.ts     # Singleton del cliente Supabase
│   ├── hooks/
│   │   └── useEmissions.ts       # Custom hook (lógica + estado)
│   ├── components/
│   │   ├── EmissionCard.tsx      # Tarjeta individual (memo)
│   │   ├── EmissionsForm.tsx     # Formulario controlado
│   │   └── EmissionsTracker.tsx  # Componente raíz (orchestrator)
│   └── App.tsx
├── .env                          # VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY
└── vite.config.ts
```

---

## Paso 1 — Prompt de Arquitectura

**Objetivo:** Definir la estructura de componentes antes de escribir código.

```
Prompt (iteración 1):
"Diseña la arquitectura de componentes para un dashboard llamado
EmissionsTracker en React + TypeScript. Debe mostrar tarjetas de
emisiones de CO₂ con: nombre de fuente, categoría (Transporte,
Energía, Residuos) y kg de CO₂. Incluye un formulario para agregar
mediciones. Sigue el principio de responsabilidad única."

→ Salida: estructura de carpetas, separación types/hooks/components

Prompt (iteración 2 — refinamiento):
"Define primero los tipos TypeScript. Luego organiza los componentes
en: EmissionCard (presentacional, sin lógica), EmissionsForm
(formulario controlado), EmissionsTracker (orquestador).
Usa TypeScript strict mode."

→ Mejora: tipos explícitos, componentes con responsabilidad única
```

---

## Paso 2 — Prompt de Lógica (useEmissions)

**Objetivo:** Extraer toda la lógica de Supabase a un custom hook.

```
Prompt (iteración 1):
"Crea un custom hook useEmissions que cargue datos de Supabase
y permita insertar nuevos registros."

→ Salida básica: useState + useEffect simple

Prompt (iteración 2 — con restricciones de calidad):
"Refactoriza useEmissions para:
1. Usar useReducer en lugar de múltiples useState
2. Manejar estados: loading, error, inserting de forma explícita
3. Limpiar suscripciones con cleanup function en useEffect
4. Usar useCallback en insertEmission y removeEmission
5. Implementar actualización optimista en removeEmission
Devuelve TypeScript estricto sin any."

→ Mejora: código de producción, sin memory leaks
```

---

## Paso 3 — Prompt de Refinamiento

**Objetivo:** Elevar el código a estándar profesional.

```
Prompt de accesibilidad:
"Agrega atributos ARIA a todos los componentes:
- role='alert' en mensajes de error
- aria-label descriptivo en botones icónicos
- role='meter' en barras de progreso con aria-valuenow/min/max
- aria-busy en el botón de submit durante loading
- aria-invalid en campos con error de validación"

Prompt de performance:
"Optimiza re-renders:
- Envuelve EmissionCard en React.memo
- Calcula maxCo2 con useMemo dependiendo solo de data
- Calcula summary (totalCo2, avgCo2, topCategory) con useMemo
- Usa useId() en EmissionsForm para IDs únicos"

Prompt de validación:
"Agrega validación del formulario antes de llamar a Supabase:
- Campo source: requerido, máximo 80 caracteres
- Campo co2_kg: número positivo, máximo 99,999
- Muestra errores inline con role='alert'
- Limpia errores al modificar cada campo"
```

---

## Setup Rápido

```bash
# 1. Crear proyecto Vite
npm create vite@latest ecotrack -- --template react-ts
cd ecotrack

# 2. Instalar dependencias
npm install @supabase/supabase-js

# 3. Crear .env en la raíz
echo "VITE_SUPABASE_URL=https://<tu-proyecto>.supabase.co" >> .env
echo "VITE_SUPABASE_ANON_KEY=<tu-anon-key>" >> .env

# 4. SQL para crear la tabla en Supabase
# (ejecutar en el SQL Editor de Supabase)
```

```sql
create table emissions (
  id          uuid primary key default gen_random_uuid(),
  source      text not null,
  category    text not null check (category in ('transport','energy','waste')),
  co2_kg      numeric(10,2) not null check (co2_kg > 0),
  recorded_at timestamptz not null default now()
);

-- Habilitar Row Level Security
alter table emissions enable row level security;
create policy "public read" on emissions for select using (true);
create policy "public insert" on emissions for insert with check (true);
create policy "public delete" on emissions for delete using (true);
```

```bash
# 5. Copiar archivos del laboratorio a src/ y lanzar
npm run dev
```

---

## Lecciones del Ciclo Iterativo

| Iteración | Qué cambió | Por qué importa |
|-----------|-----------|-----------------|
| useState → useReducer | Estado predecible | Evita estados inconsistentes (ej: loading=true + error=true) |
| Sin memo → React.memo | Performance | EmissionCard no re-renderiza si otra card cambia |
| fetch directo → cleanup fn | Sin memory leaks | Cancela fetch si componente se desmonta antes de respuesta |
| Sin validación → validación local | UX + costo | No llama a Supabase con datos inválidos |
| Sin ARIA → ARIA completo | Accesibilidad | Lectores de pantalla interpretan el estado del dashboard |
