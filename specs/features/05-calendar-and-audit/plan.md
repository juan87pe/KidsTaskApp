# Plan de Implementación: 05. Calendario y Auditoría

> **Módulo:** `05-calendar-and-audit`  
> **Estrategia:** Tareas Atómicas y Verificables  

---

## 1. Target Scope & File Boundary

- **Modify:**
  - `src/App.jsx`: Botón `Settings` (`Ajustes del Hogar`) movido al encabezado azul superior alineado a `max-w-2xl` con el mismo padding horizontal que `<main>`.
  - `src/utils/dateFormat.js`: Utilidades compartidas `formatDateDisplay` (`DD-MM-AAAA`), `getLocalDateFromIso` y `shiftDateStr` para visualización y navegación uniforme en hora local.
  - `src/components/Parent/ParentDashboard.jsx`: Fecha local actual (`DD-MM-AAAA`), widget `Cupones Activos` debajo de `Restricciones` (máximo 5 + `"y N más..."` y botón `Gestionar`) y lista compacta `"Auditoría & Calendario Histórico"` de tareas faltantes (`unreviewed` + `missed`).
  - `src/components/Calendar/ParentCalendarAudit.jsx`: Apertura en `Hoy` por defecto, barra compacta (`‹` `<input type="date">` `›` + `Hoy` + `Ver mes ▾` colapsado por defecto), pestaña `<Fecha seleccionada / Hoy>` | `Historial de Sucesos`, candado de seguridad (`isAuditEditUnlocked`), confirmaciones modales y toast `Deshacer` de 6 s (`ActionToast.jsx`).
  - `src/components/Calendar/ChildEventHistory.jsx`: Línea de tiempo filtrada estrictamente a la fecha seleccionada en hora local con filtros por categoría.
  - `src/components/Parent/QuickTaskModal.jsx`: Soporte opcional `targetDate` y reinicio de formulario para preprogramar tareas en fechas futuras.
  - `src/components/Kid/KidCalendarAchievements.jsx`: Calendario infantil de logros en solo lectura, apertura en `Hoy` por defecto (leyendo `todayAssignments`), barra compacta de fecha (`◀`, `<input type="date" max={todayStr}>`, `▶`, `Hoy`), calendario mensual real desplegable (`Ver mes ▾` / `Ocultar mes ▴`, colapsado por defecto), sin bloque `"Premios disfrutados"` (`redemptions`) y `pb-32`.
  - `src/context/AppContext.jsx`: `selectedCalendarDate` / `setSelectedCalendarDate`, `getMissingPastTasks()`, `modifyPastTaskValidation(dateStr, childId, taskId)`, `refundPastRedemption(dateStr, childId, redemptionId)`, `undoRefundPastRedemption(...)`, `refundRedemption(redemptionId, childId, dateStr)`, `revertPastBonusOrPenalty(dateStr, childId, itemId, itemType)`, `undoRevertPastBonusOrPenalty(...)`, `scheduleTaskForDate(childId, dateStr, taskData)`, `removeScheduledTask(scheduledTaskId)`, `getTodayStr()` y materialización de `scheduledTasks` en `executeDailyReset`.
  - `src/test/features/05-calendar-and-audit.test.jsx`.

---

## 2. Checklist de Tareas Atómicas

- [x] `TASK-CAL-01`: Implementar mapa de calor tetracolor (🟢/🟡/🔴/⚪) y navegación mensual real (`< Mes >`) en `ParentCalendarAudit.jsx`. (`[REQ-CAL-001]`, `[REQ-CAL-002]`)
- [x] `TASK-CAL-02`: Implementar `modifyPastTaskValidation(childId, dateStr, taskId)` en `AppContext.jsx` aplicando Opción B2 (Bono de Justicia) en validaciones y aislamiento en revocaciones de ciclos cerrados. (`[REQ-CAL-003]`, `[REQ-CAL-004]`)
- [x] `TASK-CAL-03`: Implementar `refundRedemption(redemptionId, childId, dateStr)` idempotente (`isRefunded`, `isReversed`, `refund_reversal`). (`[REQ-CAL-005]`)
- [x] `TASK-CAL-04`: Construir `KidCalendarAchievements.jsx` en modo estricto de solo lectura. (`[REQ-CAL-007]`)
- [x] `TASK-CAL-05`: Segregar sanciones (`penaltiesList`) de tareas y soportar `revertPastBonusOrPenalty`. (`[REQ-CAL-006]`, `[REQ-CAL-008]`)
- [x] `TASK-CAL-06`: Ampliar `src/test/features/05-calendar-and-audit.test.jsx` verificando mapa tetracolor, navegación mensual, Opción B2, ledger, `totalPointsEarned` y nivel. (`[REQ-CAL-001]`..`[REQ-CAL-008]`)
- [x] `TASK-CAL-07`: Implementar navegación `Ir a Hoy`, desplazamiento automático al panel de detalle, vista viva de hoy, preprogramación futura (`scheduledTasks`) desde calendario/biblioteca/rutina, materialización en `executeDailyReset` y escenarios 10 y 11 en `05-calendar-and-audit.test.jsx`. (`[REQ-CAL-001]`, `[REQ-CAL-009]`)
- [x] `TASK-CAL-08`: Crear `ChildEventHistory.jsx` integrado en `ParentCalendarAudit.jsx` (`Calendario` | `Historial de Sucesos`), añadir `ConfirmActionModal` para anulación/reembolso/quitar programada y añadir Escenario 12. (`[REQ-CAL-010]`)
- [x] `TASK-CAL-09`: Sincronizar `ParentCalendarAudit.jsx` con `selectedCalendarDate` (hijo, mes, año y día), añadir fecha local actual en `ParentDashboard.jsx` y reemplazar el texto extenso de `"Auditoría & Calendario Histórico"` por la lista compacta de tareas `unreviewed` y `missed` de días anteriores con salto directo al día. (`[REQ-CAL-011]`)
- [x] `TASK-CAL-10`: Añadir candado de seguridad (`Habilitar Edición de Auditoría` con confirmación en `ConfirmActionModal`, deshabilitando botones de modificación/reembolso por defecto y re-bloqueando al cambiar fecha/hijo/pestaña) y toast `Deshacer` de 6 s tras reembolsar canje (`undoRefundPastRedemption`) o anular bono/sanción (`undoRevertPastBonusOrPenalty`) respetando ledger append-only. (`[REQ-CAL-005]`, `[REQ-CAL-006]`, `[REQ-CAL-012]`)
- [x] `TASK-CAL-11`: Compactar `ParentCalendarAudit.jsx` (selector de fecha + `Hoy` + `Ver mes` colapsado), filtrar `ChildEventHistory.jsx` únicamente a `selectedDate` en hora local, añadir `Cupones Activos` en `ParentDashboard.jsx`, mover `Settings` al encabezado azul alineado (`max-w-2xl`) y unificar fechas visibles a `DD-MM-AAAA` mediante `src/utils/dateFormat.js`. (`[REQ-CAL-001]`, `[REQ-CAL-010]`, `[REQ-CAL-011]`)
- [x] `TASK-CAL-12`: Refactorizar `KidCalendarAchievements.jsx` para abrir en `Hoy` por defecto (leyendo `todayAssignments`), integrar barra compacta de fecha (`◀`, `<input type="date" max={todayStr}>`, `▶`, `Hoy`) y calendario mensual real desplegable (`Ver mes ▾` / `Ocultar mes ▴`, colapsado por defecto, sin textos hardcodeados de `"Agosto"`), retirar bloque `"Premios disfrutados"` (`redemptions`) y ampliar padding inferior (`pb-32`). (`[REQ-CAL-007]`)

---

## 3. Test Plan

- Ejecutar `npm.cmd test -- src/test/features/05-calendar-and-audit.test.jsx` verificando mapa de calor de 4 colores, navegación de meses, `Ir a Hoy`, preprogramación futura (`scheduledTasks`) y materialización en `executeDailyReset`, validación retroactiva (Opción B2), revocación en ciclo cerrado vs abierto, reembolso idempotente, reversión de bonos/sanciones con verificación de ledger y el Escenario 4 actualizado (apertura en `Hoy`, `Ver mes` desplegable real, navegación al día anterior y ausencia de `"Premios disfrutados"` en `KidCalendarAchievements`).
