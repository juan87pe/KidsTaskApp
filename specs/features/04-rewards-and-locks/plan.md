# Plan de Implementación: 04. Premios y Bloqueos Temporales

> **Módulo:** `04-rewards-and-locks`  
> **Estrategia:** Tareas Atómicas y Verificables  

---

## 1. Target Scope & File Boundary

- **Modify:**
  - `src/App.jsx`: Orquestación de `editingReward` entre `RewardManager` y `RewardEditorModal`.
  - `src/components/Parent/ParentDashboard.jsx`: Acceso rápido `Dar Cupón` y `Bloquear Premio` (en modo múltiple).
  - `src/components/Parent/RewardManager.jsx`: Lista de premios (con botón `Dar Cupón` por tarjeta deshabilitado si está bloqueado y botón superior `Dar Cupón` con buscador), franja compacta `Dar Bono`/`Sanción` (`QuickPointsModal`), bloqueo/desbloqueo, edición, borrado con confirmación y cartera de cupones activos + movidos hoy.
  - `src/components/Parent/RewardSearchPicker.jsx`: Componente reutilizable con buscador por texto y lista seleccionable (modo individual o múltiple) que deshabilita premios bloqueados con advertencia.
  - `src/components/Parent/GrantCouponModal.jsx`: Modal para otorgar un cupón desde tarjeta preseleccionada o desde selector con buscador, bloqueando premios restringidos y recalculando `selectedChildId` según `availableFor`.
  - `src/components/Common/ConfirmActionModal.jsx` y `src/components/Common/ActionToast.jsx`: Confirmación modal para acciones destructivas/sensibles y toast flotante `Deshacer` (`durationMs` configurable, 6 s por defecto / 7 s al eliminar cupón).
  - `src/components/Parent/RewardEditorModal.jsx`: Creación/edición con `pointsCost`, `availableFor` e iconos vectoriales.
  - `src/components/Parent/RewardLockModal.jsx`: Modo individual (desde `Premios`) y selección múltiple con buscador (desde `Inicio 360°`), marcando `Ya bloqueado` como deshabilitado y reiniciando `duration` y `reason` al reabrir.
  - `src/components/Kid/KidRewardStore.jsx`: Tienda del niño con barra de progreso, candado, cuenta regresiva dinámica (`lockUntil` / `lockDuration`) y cartera `"Mis Cupones Ganados"` en solo lectura con selector de fecha (`hoy` por defecto, flechas `<`/`>`, `<input type="date" max={todayStr}>`, botón `Hoy`), mostrando activos + usados/eliminados del día e historial pasado sin duplicados, diferenciada de `Logros`.
  - `src/components/Kid/KidCalendarAchievements.jsx`: Nota explícita diferenciando la vista de logros diarios respecto a la cartera de cupones en `Premios`.
  - `src/utils/dateFormat.js`: Helper local `shiftDateStr(dateStr, deltaDays)` para navegación diaria sin desfases UTC.
  - `src/context/AppContext.jsx`: `saveReward`, `deleteReward`, `lockRewards` (bloqueo explícito no-alternante), `toggleRewardLock` (preservando `null` en bloqueo indefinido), `requestRewardRedemption`, `authorizeRedemption` (registrando actor real y `calendarHistory`), `rejectRedemption`, `grantCouponToChild` (rechaza premios bloqueados), `markCouponAsUsed(couponId, restoreMeta)`, `unmarkCouponAsUsed` (retorna `previousUsedAt`/`previousUsedBy`), `revokeCoupon(..., { refundPoints })` (retorna `refundTxId`), `restoreRevokedCoupon(couponId, refundTxId)` (append-only, sin guardas de closure desactualizado) y estado global `toast`.
  - `src/test/features/04-rewards-and-locks.test.jsx`.

---

## 2. Checklist de Tareas Atómicas

- [x] `TASK-REW-01`: Modelar `rewards` y `pendingRedemptions` con `availableFor`, `isLocked`, `lockUntil`, `lockDuration` y `lockReason`. (`[REQ-REW-001]`, `[REQ-REW-003]`)
- [x] `TASK-REW-02`: Desarrollar `RewardManager.jsx` y `RewardEditorModal.jsx` con píldoras de costo. (`[REQ-REW-001]`, `[REQ-REW-002]`)
- [x] `TASK-REW-03`: Corregir `RewardLockModal.jsx` y `toggleRewardLock` en `AppContext.jsx` para calcular `lockUntil` desde la fecha actual y preservar `null` en bloqueos indefinidos. (`[REQ-REW-004]`, `[REQ-REW-008]`)
- [x] `TASK-REW-04`: Implementar cuenta regresiva dinámica (`Disponible en: ...`) en `KidRewardStore.jsx` y desbloquear automáticamente si `lockUntil` venció. (`[REQ-REW-005]`)
- [x] `TASK-REW-05`: Corregir `authorizeRedemption` en `AppContext.jsx` para registrar el tutor real y reflejar el canje en `calendarHistory` del día actual. (`[REQ-REW-006]`, `[REQ-REW-007]`)
- [x] `TASK-REW-06`: Ampliar `src/test/features/04-rewards-and-locks.test.jsx` con bloqueo indefinido, countdown y caso negativo de saldo insuficiente. (`[REQ-REW-004]`..`[REQ-REW-008]`)
- [x] `TASK-REW-07`: Habilitar edición completa de premios existentes desde `RewardManager.jsx` (`Edit2`), conectar `editingReward` en `App.jsx`, sincronizar estado/icono personalizado en `RewardEditorModal.jsx`, sincronizar `autoLiquidation` y guarda de modo proporcional en `saveReward`, y añadir escenarios 8 y 9 en `04-rewards-and-locks.test.jsx`. (`[REQ-REW-001]`, `[REQ-REW-002]`, `[REQ-REW-003]`)
- [x] `TASK-REW-08`: Añadir botón `Dar Cupón` por recompensa (`GrantCouponModal`), retirar formulario inline e historial local de `RewardManager.jsx`, mantener tarjetas usadas hoy en verde con botón `Revertir` (`unmarkCouponAsUsed`), añadir confirmación explícita con opción de reembolso en `revokeCoupon` y toast `Deshacer` (escenarios 10–12). (`[REQ-REW-009]`)
- [x] `TASK-REW-09`: Añadir franja compacta `Dar Bono (puntos)` / `Sanción (puntos)` en `RewardManager.jsx` reutilizando `QuickPointsModal` y cubrir con Escenario 13. (`[REQ-GAM-001]`, `[REQ-GAM-002]`)
- [x] `TASK-REW-10`: Extender `RewardLockModal.jsx` con modo de selección múltiple (buscador + checkboxes) al abrirse desde `Inicio 360°`, marcar/deshabilitar premios `Ya bloqueado`, reiniciar `duration` y `reason` al reabrir, y añadir `lockRewards(rewardIds, lockConfig)` no-alternante en `AppContext.jsx`. (`[REQ-REW-004]`)
- [x] `TASK-REW-11`: Crear componente reutilizable `RewardSearchPicker.jsx` para búsqueda por texto; extender `GrantCouponModal.jsx` con selector opcional de premio, restricción de premios bloqueados y recálculo de `selectedChildId`; añadir botón `Dar Cupón` en `Inicio 360°` y en la barra superior de `Premios`, deshabilitando `Dar Cupón` en tarjetas bloqueadas. (`[REQ-REW-009]`)
- [x] `TASK-REW-12`: Renombrar solicitudes en `ApprovalsHub.jsx` a `"Solicitudes de Canje por Cupones"` / `"Autorizar Cupón 🎟️"` y añadir confirmación amigable (`ConfirmActionModal`) en `KidRewardStore.jsx` antes de apartar puntos. (`[REQ-REW-006]`, `[REQ-REW-007]`)
- [x] `TASK-REW-13`: En Modo Padres (Cartera de Cupones), mantener opción equilibrada: modal de confirmación + toast `Deshacer` en `Eliminar Cupón` (añadiendo `restoreRevokedCoupon` append-only en `AppContext.jsx`), y ejecución directa + toast `Deshacer` en `Marcar Utilizado` y `Revertir` (preservando `usedAt`/`usedBy` originales al deshacer). (`[REQ-REW-009]`)
- [x] `TASK-REW-14`: En Modo Niños (`KidRewardStore.jsx`), ampliar `"Mis Cupones Ganados"` en solo lectura con selector de fecha (`hoy` por defecto, flechas `<`/`>`, `<input type="date" max={todayStr}>`, botón `Hoy`) para mostrar activos + utilizados + eliminados del día actual y eventos sin duplicados en días anteriores, diferenciándolo explícitamente de `KidCalendarAchievements.jsx`. (`[REQ-REW-009]`, `[REQ-CAL-007]`)
- [x] `TASK-REW-15`: Integrar `IconPicker` (`scope="reward"`) en `RewardEditorModal.jsx`, `<AppIcon />` en tienda/gestión/cupones y `getIconLabel` en `<select>` de `AutoLiquidationModal.jsx` y `RevokeTaskModal.jsx`. (`[REQ-REW-002]`)

---

## 3. Test Plan

- Ejecutar `npm.cmd test -- src/test/features/04-rewards-and-locks.test.jsx` verificando creación con píldoras, edición completa preservando bloqueo y sin duplicar, sincronización/guarda de `autoLiquidation`, bloqueo temporal con cuenta regresiva, bloqueo indefinido, desbloqueo manual, canje autorizado con registro en ledger, rechazo cuando saldo es insuficiente o premio está bloqueado, toast `Deshacer` al `Revertir` (preservando `usedAt`/`usedBy`) y al `Eliminar Cupón` con reembolso append-only (Escenario 16), y cartera infantil con usados/eliminados del día y selector de fecha histórico sin duplicados (Escenario 17).
