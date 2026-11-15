# Plan de Implementación: 04. Premios y Bloqueos Temporales

> **Módulo:** `04-rewards-and-locks`  
> **Estrategia:** Tareas Atómicas y Verificables  

---

## 1. Target Scope & File Boundary

- **Modify:**
  - `src/components/Parent/RewardManager.jsx`: Lista de premios, bloqueo/desbloqueo, edición y borrado.
  - `src/components/Parent/RewardEditorModal.jsx`: Creación/edición con `pointsCost`, `availableFor` e iconos vectoriales.
  - `src/components/Parent/RewardLockModal.jsx`: Selector de duración dinámico desde la fecha/hora actual (sin fechas fijas) y motivo.
  - `src/components/Kid/KidRewardStore.jsx`: Tienda del niño con barra de progreso, candado y cuenta regresiva dinámica (`lockUntil` / `lockDuration`).
  - `src/context/AppContext.jsx`: `saveReward`, `deleteReward`, `toggleRewardLock` (preservando `null` en bloqueo indefinido), `requestRewardRedemption`, `authorizeRedemption` (registrando actor real y `calendarHistory`), `rejectRedemption`.
  - `src/test/features/04-rewards-and-locks.test.jsx`.

---

## 2. Checklist de Tareas Atómicas

- [x] `TASK-REW-01`: Modelar `rewards` y `pendingRedemptions` con `availableFor`, `isLocked`, `lockUntil`, `lockDuration` y `lockReason`. (`[REQ-REW-001]`, `[REQ-REW-003]`)
- [x] `TASK-REW-02`: Desarrollar `RewardManager.jsx` y `RewardEditorModal.jsx` con píldoras de costo. (`[REQ-REW-001]`, `[REQ-REW-002]`)
- [x] `TASK-REW-03`: Corregir `RewardLockModal.jsx` y `toggleRewardLock` en `AppContext.jsx` para calcular `lockUntil` desde la fecha actual y preservar `null` en bloqueos indefinidos. (`[REQ-REW-004]`, `[REQ-REW-008]`)
- [x] `TASK-REW-04`: Implementar cuenta regresiva dinámica (`Disponible en: ...`) en `KidRewardStore.jsx` y desbloquear automáticamente si `lockUntil` venció. (`[REQ-REW-005]`)
- [x] `TASK-REW-05`: Corregir `authorizeRedemption` en `AppContext.jsx` para registrar el tutor real y reflejar el canje en `calendarHistory` del día actual. (`[REQ-REW-006]`, `[REQ-REW-007]`)
- [x] `TASK-REW-06`: Ampliar `src/test/features/04-rewards-and-locks.test.jsx` con bloqueo indefinido, countdown y caso negativo de saldo insuficiente. (`[REQ-REW-004]`..`[REQ-REW-008]`)

---

## 3. Test Plan

- Ejecutar `npm.cmd test -- src/test/features/04-rewards-and-locks.test.jsx` verificando creación con píldoras, bloqueo temporal con cuenta regresiva, bloqueo indefinido, desbloqueo manual, canje autorizado con registro en ledger y rechazo cuando saldo es insuficiente o premio está bloqueado.
