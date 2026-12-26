# Especificación de Requerimientos: 06. Gamificación, Bonos, Sanciones y Reglas de Puntos

> **Módulo:** `06-gamification-and-rules`  
> **Sintaxis:** EARS (*Easy Approach to Requirements Syntax*)  

---

## 1. Requerimientos Funcionales en Sintaxis EARS

### [REQ-GAM-001] Otorgamiento de Bono Instantáneo
- **CUANDO** un padre configure y confirme un bono en `QuickPointsModal` (en cualquier punto de entrada de la app, incluyendo `Inicio 360°` y `Premios`) seleccionando un hijo, una cantidad **entera libre `>= 1`** (mediante atajos rápidos `+5, +10, +15, +20, +50 ⭐` o entrada numérica personalizada) y un motivo, el sistema deberá emitir una transacción de tipo `bonus` e incrementar el saldo del niño al instante.

### [REQ-GAM-002] Aplicación de Sanción Instantánea
- **CUANDO** un padre confirme una sanción en `QuickPointsModal` (en cualquier punto de entrada de la app, incluyendo `Inicio 360°` y `Premios`) seleccionando una cantidad **entera libre `>= 1`** (mediante atajos rápidos `-5, -10, -15, -20 ⭐` o entrada numérica personalizada) y un motivo, el sistema deberá emitir una transacción de tipo `penalty` y deducir los puntos del saldo del niño respetando el piso mínimo de `0` (mostrando una advertencia previa si el descuento supera el saldo actual).

### [REQ-GAM-003] Regla de Acumulación Continua (Default)
- **CUANDO** ocurra el cierre de jornada (`executeDailyReset`) y la política del hogar sea `continuous`, el sistema deberá mantener intacto el saldo acumulado (`currentPoints`) a través de los días y semanas.

### [REQ-GAM-004] Regla de Corte Diario con Auto-Canje Proporcional Obligatorio
- **CUANDO** ocurra el cierre de jornada (`executeDailyReset`) y la política del hogar sea `daily_reset`, el sistema deberá convertir automáticamente todo saldo libre sobrante (`availablePoints > 0`) en un **Cupón** del premio proporcional obligatorio (nunca expirando puntos a cero sin recompensa), dejando aparte los puntos reservados en solicitudes pendientes.

### [REQ-GAM-005] Regla de Corte Semanal Robusto con Auto-Canje Proporcional Obligatorio
- **CUANDO** ocurra el cierre semanal (`executeDailyReset` al finalizar el domingo o al cruzar de semana en `Lazy Catch-Up`) bajo `weekly_reset`, el sistema deberá preservar el saldo de lunes a sábado y convertir todo saldo libre sobrante al cierre de semana en un **Cupón** del premio proporcional obligatorio.

### [REQ-GAM-006] Nivel de Progreso Independiente de Escala de Puntos
- **Universal:** El sistema deberá calcular el nivel del niño en función de su **cantidad histórica de tareas aprobadas** (`completedTasksCount`) para mantener equidad independientemente de la escala libre de puntos elegida por los padres. El nivel es monótono y **nunca se degrada** por canjes, cortes ni revocaciones.

### [REQ-GAM-007] Prerequisito de Premio Proporcional Obligatorio y Conversión al Cambiar de Política
- **CUANDO** un padre intente activar `daily_reset` o `weekly_reset` en `HouseholdSettings`, el sistema deberá exigir obligatoriamente la configuración de un **Premio Proporcional** (`X puntos = Y unidades` en tiempo, dinero u otra unidad divisible); sin dicho premio no permitirá activar el corte.
- **CUANDO** el hogar cambie desde `continuous` hacia `daily_reset` o `weekly_reset`, el sistema deberá convertir automáticamente cualquier saldo libre acumulado (`> 0`) en un **Cupón** del premio proporcional configurado, iniciando el nuevo ciclo en `0` puntos.

### [REQ-GAM-008] Ejecución Automática de Cierre, Archivado `unreviewed` y Arrastre de Reparaciones
- **CUANDO** la fecha del sistema supere `lastResetDate` al iniciar/hidratar o cruzar las `23:59:59`, el sistema deberá ejecutar automáticamente `executeDailyReset` de forma idempotente (`tx-reset-${childId}-${closingDate}`), archivando tareas `pending` como `'missed'` y tareas `requested` como `'unreviewed'`, protegiendo puntos apartados en `pendingRedemptions`, emitiendo el cupón proporcional por el saldo libre, arrastrando tareas de reparación incompletas y regenerando las tareas del día vigente.
