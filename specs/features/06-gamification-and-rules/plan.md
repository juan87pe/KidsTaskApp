# Plan de Implementación: 06. Gamificación y Reglas de Puntos

> **Módulo:** `06-gamification-and-rules`  
> **Estrategia:** Tareas Atómicas y Verificables  

---

## 1. Target Scope & File Boundary

- **Modify:**
  - `src/components/Parent/QuickPointsModal.jsx`: Ajuste rápido Bono/Sanción con atajos rápidos, entrada numérica libre entera `>= 1` y advertencia de piso `0` en sanciones (accesible desde `ParentDashboard.jsx` y `RewardManager.jsx`).
  - `src/components/Parent/HouseholdSettings.jsx`: Selector de política (`continuous`, `daily_reset`, `weekly_reset`).
  - `src/components/Parent/AutoLiquidationModal.jsx`: Configuración de auto-liquidación.
  - `src/context/AppContext.jsx`: `applyQuickPoints`, `updateFamilySettings`, `calculateLevel`, `executeDailyReset` (con `points_expiration`, paso de tareas no completadas a `'missed'`, idempotencia `tx-reset-${childId}-${closingDate}`, catch-up automático al montar y temporizador a las `23:59:59`).
  - `src/data/initialData.js`: Semillas coherentes con `calculateLevel` y transacciones iniciales en `transactions`.
  - `src/test/features/06-gamification-and-rules.test.jsx`.

---

## 2. Checklist de Tareas Atómicas

- [x] `TASK-GAM-01`: Modelar transacciones `bonus` y `penalty` en el ledger general. (`[REQ-GAM-001]`, `[REQ-GAM-002]`)
- [x] `TASK-GAM-02`: Desarrollar `QuickPointsModal.jsx` y `applyQuickPoints`. (`[REQ-GAM-001]`, `[REQ-GAM-002]`)
- [x] `TASK-GAM-03`: Alinear `calculateLevel` con `initialData.js` y garantizar no-degradación de nivel en revocaciones. (`[REQ-GAM-006]`)
- [x] `TASK-GAM-04`: Integrar selector de políticas y `AutoLiquidationModal.jsx` en `HouseholdSettings.jsx`. (`[REQ-GAM-003]`, `[REQ-GAM-004]`, `[REQ-GAM-005]`, `[REQ-GAM-007]`)
- [x] `TASK-GAM-05`: Corregir `executeDailyReset` (transición a `'missed'`, `points_expiration` cuando `autoLiquidation` está desactivada, idempotencia `tx-reset-*`, `isClosed` solo en cierre de ciclo) y añadir catch-up automático al iniciar + temporizador `23:59:59`. (`[REQ-GAM-004]`, `[REQ-GAM-005]`, `[REQ-GAM-008]`)
- [x] `TASK-GAM-06`: Ampliar `src/test/features/06-gamification-and-rules.test.jsx` verificando `daily_reset` con `points_expiration`, `weekly_reset`, `executeDailyReset` catch-up, ledger, `totalPointsEarned` y nivel. (`[REQ-GAM-001]`..`[REQ-GAM-008]`)
- [x] `TASK-GAM-07`: Añadir campo numérico libre (`>= 1` entero) con validación y advertencia de piso `0` en sanciones dentro de `QuickPointsModal.jsx`, preservando los atajos rápidos en todos los puntos de entrada (`Inicio 360°` y `Premios`). (`[REQ-GAM-001]`, `[REQ-GAM-002]`)

---

## 3. Test Plan

- Ejecutar `npm.cmd test -- src/test/features/06-gamification-and-rules.test.jsx` verificando bonos/sanciones con piso 0, políticas `continuous`/`daily_reset`/`weekly_reset`, `points_expiration`, auto-liquidación, catch-up automático de `executeDailyReset` y cálculo de nivel.
