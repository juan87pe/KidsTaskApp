# Especificación de Requerimientos: 06. Gamificación, Bonos, Sanciones y Reglas de Puntos

> **Módulo:** `06-gamification-and-rules`  
> **Sintaxis:** EARS (*Easy Approach to Requirements Syntax*)  

---

## 1. Requerimientos Funcionales en Sintaxis EARS

### [REQ-GAM-001] Otorgamiento de Bono Instantáneo
- **CUANDO** un padre configure y confirme un bono en `QuickPointsModal` seleccionando un hijo, valor (`+5, +10, +15, +20 ⭐`) y motivo, el sistema deberá emitir una transacción de tipo `bonus` e incrementar el saldo del niño al instante.

### [REQ-GAM-002] Aplicación de Sanción Instantánea
- **CUANDO** un padre confirme una sanción en `QuickPointsModal` seleccionando un valor (`-5, -10, -15 ⭐`) y motivo, el sistema deberá emitir una transacción de tipo `penalty` y deducir los puntos del saldo del niño.

### [REQ-GAM-003] Regla de Acumulación Continua (Default)
- **CUANDO** ocurra el cierre de jornada (`executeDailyReset`) y la política del hogar sea `continuous`, el sistema deberá mantener intacto el saldo acumulado (`currentPoints`) a través de los días y semanas.

### [REQ-GAM-004] Regla de Canje Diario Obligatorio
- **CUANDO** ocurra el cierre de jornada (`executeDailyReset`) y la política del hogar sea `daily_reset`, el sistema deberá liquidar o expirar a `0` todo saldo sobrante (`currentPoints > 0`) mediante `reward_redemption` (si `autoLiquidation.enabled === true`) o `points_expiration` (si `autoLiquidation.enabled === false`).

### [REQ-GAM-005] Regla de Reinicio Semanal
- **CUANDO** ocurra el cierre de jornada (`executeDailyReset`) bajo la política `weekly_reset`, el sistema deberá preservar el saldo de lunes a sábado y liquidarlo o expirarlo a `0` únicamente al finalizar el domingo.

### [REQ-GAM-006] Nivel de Progreso del Niño Basado en Esfuerzo Histórico
- **Universal:** El sistema deberá calcular el nivel del niño en función de `totalPointsEarned`. Dicho total se incrementará ante toda aprobación de tareas y bonos instantáneos, sin disminuir por canjes ni expiraciones. Para proteger la motivación infantil, una revocación retroactiva ajusta `totalPointsEarned` pero **nunca degrada** un nivel ya alcanzado.

### [REQ-GAM-007] Configuración de Auto-Liquidación / Canje por Defecto
- **CUANDO** un padre seleccione la política de puntos `daily_reset` o `weekly_reset` en `HouseholdSettings`, el sistema deberá desplegar el asistente modal `AutoLiquidationModal` para configurar si activa la auto-liquidación y definir su recompensa (`money_allowance` con tasa o `custom_reward`).

### [REQ-GAM-008] Ejecución Automática de Cierre y Archivado (`Lazy Catch-Up` y `23:59:59`)
- **CUANDO** la fecha del sistema supere `lastResetDate` al iniciar/hidratar la aplicación o al cruzar las `23:59:59`, el sistema deberá ejecutar automáticamente `executeDailyReset` de forma idempotente (por fecha y clave `tx-reset-${childId}-${closingDate}`), archivando `todayAssignments` en `calendarHistory` (marcando `pending`/`requested` como `'missed'`), ejecutando auto-liquidación o `points_expiration` según corresponda, y regenerando las tareas del día vigente.
