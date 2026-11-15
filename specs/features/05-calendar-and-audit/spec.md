# Especificación de Requerimientos: 05. Calendario de Auditoría y Corrección Retroactiva

> **Módulo:** `05-calendar-and-audit`  
> **Sintaxis:** EARS (*Easy Approach to Requirements Syntax*)  

---

## 1. Requerimientos Funcionales en Sintaxis EARS

### [REQ-CAL-001] Navegación de Calendario y Mapa de Calor
- **Universal:** El sistema deberá proveer un calendario interactivo que clasifique cada día según su estado de cumplimiento:
  - 🟢 **Verde:** 100% de tareas completadas y aprobadas.
  - 🟡 **Amarillo:** Cumplimiento parcial (al menos una tarea completada, con pendientes).
  - 🔴 **Rojo:** Sanciones aplicadas o tareas omitidas/no realizadas.
  - ⚪ **Gris:** Días sin tareas asignadas o fechas futuras.

### [REQ-CAL-002] Resumen de Balance Diario
- **CUANDO** un padre seleccione una fecha en el calendario, el sistema deberá calcular y presentar el resumen financiero neto del día: puntos ganados, penalizaciones aplicadas y premios canjeados.

### [REQ-CAL-003] Validación Retroactiva de Tareas Pasadas (Bono de Justicia — Opción B2)
- **CUANDO** un padre pulse `"Validar como Realizada Ahora (+Pts)"` sobre una tarea no realizada (`missed`, `uncompleted` o `pending`) de un día anterior, el sistema deberá:
  1. Cambiar el estado de la tarea histórica a `approved` y marcar `isRetroactivelyModified = true`.
  2. Emitir una transacción contable `retroactive_adjustment` por `+points` acreditando el saldo activo de hoy (`currentPoints`) —incluso si el ciclo de esa fecha ya cerró bajo `daily_reset` o `weekly_reset`— y sumando a `totalPointsEarned` con recálculo de `level`.
  3. Recalcular `calendarHistory[date].netPoints` y el color del mapa de calor de esa fecha.

### [REQ-CAL-004] Revocación de Aprobaciones Erróneas Pasadas (Aislamiento de Ciclo Cerrado)
- **CUANDO** un padre pulse `"Modificar Validación / Desmarcar"` sobre una tarea previamente aprobada, el sistema deberá:
  1. Cambiar el estado de la tarea histórica a `missed` (o `uncompleted`), marcar `isRetroactivelyModified = true` y actualizar `calendarHistory[date].netPoints` y el color del mapa de calor.
  2. Registrar una transacción `retroactive_adjustment` por `-points` asociada a `date` y ajustar `totalPointsEarned` **sin degradar** el `level` ya obtenido.
  3. **SI** el hogar opera bajo `daily_reset` o `weekly_reset` y `date` pertenece a un ciclo ya cerrado (`isClosed === true` o fuera de la ventana activa), el saldo operativo de hoy (`currentPoints`) **no se modificará** (incluso si el ciclo cerró por expiración o auto-liquidación). **SI** el ciclo está abierto o el hogar opera en modo `continuous`, se deducirá del saldo con piso mínimo en `0`.

### [REQ-CAL-005] Anulación y Reembolso Idempotente de Canjes Pasados
- **CUANDO** un padre pulse `"Anular y Reembolsar Canje"` sobre un premio canjeado en una fecha pasada o actual (disponible únicamente si `isRefunded === false`), el sistema deberá:
  1. Marcar la transacción original como `isReversed = true` y `reversedBy = tutor.name`.
  2. Asignar el estado `isRefunded = true` al canje en el registro histórico de esa fecha.
  3. Generar una transacción compensatoria de tipo `refund_reversal` acreditando los puntos devueltos.
  4. **DONDE** el hogar opere bajo la política `daily_reset` o `weekly_reset` y la anulación se realice sobre una fecha pasada ya caducada, el sistema deberá acreditar los puntos devueltos en la **jornada activa del día actual (hoy)** para garantizar que el niño pueda canjearlos antes del siguiente ciclo de reinicio.

### [REQ-CAL-006] Auditoría y Reversión de Bonos y Sanciones Pasadas
- **CUANDO** un padre pulse anular sobre un bono o sanción de una fecha pasada en el panel de detalle, el sistema deberá:
  1. Marcar el registro histórico correspondiente en `bonuses` o `penaltiesList` como `isReversed = true`.
  2. Emitir una transacción compensatoria `retroactive_adjustment` restituyendo o deduciendo los puntos del saldo del niño.
  3. Recalcular automáticamente el balance neto diario (`netPoints`) y el color del mapa de calor de esa fecha.

### [REQ-CAL-007] Calendario Infantil Gamificado (Solo Lectura)
- **Universal:** La vista de calendario del niño (`KidCalendarAchievements`) deberá mostrar insignias de estrellas doradas y tarjetas de logros alcanzados en modo de **estricta solo lectura**, sin permitir modificaciones de datos ni saldos.

### [REQ-CAL-008] Separación Estructural de Sanciones y Tareas en Historial
- **Universal:** Las sanciones no deberán catalogarse como tareas con puntos negativos dentro del array `tasks` del historial, sino como elementos independientes en `penaltiesList` (y totalizador `penalties`), garantizando que no se presenten controles ambiguos de validación sobre penalizaciones familiares.
