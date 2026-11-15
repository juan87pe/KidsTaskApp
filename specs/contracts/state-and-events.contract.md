# Contrato de Estados y API de Contexto (`AppContext`)

> **Versión:** 1.1.0  
> **Área:** Contratos de Interfaz, Transiciones de Estado y Métodos de `AppContext`  

---

## 1. Ciclo de Vida de una Asignación Diaria (`DailyAssignment`)

Una tarea diaria asignada a un hijo en `todayAssignments` transita por los siguientes estados discretos:

```mermaid
stateDiagram-v2
    [*] --> pending: Asignación (Manual, Rutina o Recurrencia)
    
    pending --> requested: Niño pulsa "¡Ya la hice! 🚀" (Modo kid_request)
    pending --> approved: Padre marca Check directo (Modo parent_only o manual)
    
    requested --> approved: Padre aprueba en Centro de Aprobaciones / Ficha (+Puntos)
    requested --> pending: Padre rechaza en Centro de Aprobaciones (0 Puntos, niño puede reintentar)
    
    approved --> missed: Corrección retroactiva en historial (Padre desmarca)
    missed --> approved: Corrección retroactiva en historial (Padre valida olvido -> Bono de Justicia)
    
    pending --> missed: Cierre automático de jornada sin completar
    requested --> missed: Cierre automático de jornada sin aprobar
```

### Reglas de Transición y Guardas de Rol:
1. `pending -> requested`: Invocable por el rol `child` mediante `markTaskAsRequestedByKid(taskId)`.
2. `requested -> approved` / `pending -> approved`: Requiere `activeRole === 'parent'` (`approveTask(assignmentId)`). Obtiene el tutor activo internamente (`activeTutor?.name || 'Papás'`) y emite transacción `task_reward`.
3. `requested -> pending`: Requiere `activeRole === 'parent'` (`rejectTask(assignmentId)`). Devuelve la tarea a `'pending'` sin alterar el balance ni usar estado intermedio `'rejected'`.
4. `approved -> missed` (en historial): Requiere `activeRole === 'parent'` (`modifyPastTaskValidation(dateStr, childId, taskId)`).
5. `missed | uncompleted | pending -> approved` (en historial): Requiere `activeRole === 'parent'` (`modifyPastTaskValidation(dateStr, childId, taskId)`).

---

## 2. Ciclo de Canje de Premios (`Reward` & `PendingRedemption`)

```mermaid
stateDiagram-v2
    [*] --> Available: Saldo >= pointsCost Y NOT isLocked
    
    Available --> RedemptionRequested: Niño solicita canje (requestRewardRedemption)
    
    RedemptionRequested --> RedemptionApproved: Padre autoriza (authorizeRedemption)
    RedemptionRequested --> RedemptionDenied: Padre deniega (denyRedemption)
    
    RedemptionApproved --> [*]: Puntos descontados del saldo
    RedemptionApproved --> Refunded: Padre reembolsa en Calendario (refundRedemption)
    
    RedemptionDenied --> Available: Puntos se mantienen intactos
```

---

## 3. Protocolo de Reordenamiento Secuencial (`moveTaskOrder` & Drag & Drop)

1. **Métodos en `AppContext`:** `moveTaskOrder(assignmentId, direction)` y `reorderTasks(childId, orderedTaskIds)`.
2. **Postcondición:** Cada tarea actualiza su atributo `orderIndex` de forma continua en **base 1** (`1, 2, 3, ...`).

---

## 4. Protocolo de Detección de Duplicados

Al inyectar rutinas (`injectRoutine(childId, routineId, allowDuplicates)`) o asignar tareas maestras (`assignMasterTaskToChild(childId, masterTaskId, customSchedule = 'today', scheduleDetails = '', allowDuplicate = true)`):
1. Se evalúa: `existingTasks = todayAssignments.filter(t => t.childId === childId && t.date === targetDate && t.title.toLowerCase().trim() === candidate.title.toLowerCase().trim())`.
2. Si `existingTasks.length > 0`, la UI abre `DuplicateDetectionModal`:
   - `'omit'`: Se omite la duplicación en `todayAssignments` conservando la regla en `masterTasks`.
   - `'allow_x2'`: Inserta instancia con `instanceTag: 'instance_' + (existingTasks.length + 1)` y preserva `masterTaskId`.

---

## 5. Protocolo de Evaluación Temporal (`shouldScheduleApplyOnDate`)

Evaluación por `scheduleType` (6 modalidades):
- `'today'`: Aplica solo el día de creación (`scheduleDetails === targetDateStr` o fecha actual).
- `'daily'`: Aplica todos los días.
- `'weekdays'`: Aplica de lunes a viernes (días `1` a `5`).
- `'weekly'`: Aplica si el día de la semana de `targetDateStr` está en `scheduleDetails` (ej. `["Lunes", "Jueves"]`).
- `'specific_date'`: Aplica si `targetDateStr === scheduleDetails`.
- `'date_range'`: Aplica si `targetDateStr >= startDate && targetDateStr <= endDate` (`scheduleDetails` objeto `{ start, end }` o cadena `"YYYY-MM-DD al YYYY-MM-DD"`).
- **Exclusiones:** Retorna `false` si `skippedDate === targetDateStr` o si `isPaused && pausedUntil && pausedUntil > targetDateStr`.

---

## 6. Protocolo de Cierre de Jornada (`executeDailyReset`)

Ejecutado automáticamente al iniciar/hidratar o cruzar las `23:59:59` cuando `lastResetDate < todayStr` (idempotente por fecha y `tx-reset-${childId}-${closingDate}`):
1. Archiva `todayAssignments` en `calendarHistory[closingDate][childId]`, convirtiendo tareas `pending`/`requested` a `'missed'` y marcando `isClosed: true` solo cuando corresponde a cierre de ciclo (`daily_reset` o domingo en `weekly_reset`).
2. En `daily_reset` o domingo de `weekly_reset`, si `currentPoints > 0`:
   - `autoLiquidation.enabled === true`: emite `reward_redemption` por `-currentPoints`.
   - `autoLiquidation.enabled === false`: emite `points_expiration` por `-currentPoints`.
3. Regenera `todayAssignments` para `todayStr` evaluando `shouldScheduleApplyOnDate`.

---

## 7. Protocolo de Auditoría Retroactiva (`ParentCalendarAudit`)

1. **`modifyPastTaskValidation(dateStr, childId, taskId)`:**
   - **Revocación (`approved -> missed`):** Registra `retroactive_adjustment` por `-task.points` en `dateStr`. Si la fecha pertenece a un ciclo cerrado (`daily_reset`/`weekly_reset`), **no** altera `currentPoints` de hoy; en ciclo abierto/`continuous`, deduce con piso `0`. Ajusta `totalPointsEarned` sin degradar `level`.
   - **Validación olvidada (`missed | uncompleted | pending -> approved`, Opción B2 Bono de Justicia):** Actualiza el historial de `dateStr` y emite `retroactive_adjustment` por `+task.points` con fecha del ciclo activo de hoy (`todayStr`), acreditando tanto `currentPoints` como `totalPointsEarned`.
2. **`refundRedemption(redemptionId, childId, dateStr)`:** Idempotente si `isRefunded === false`; marca `isReversed: true` en la transacción original y emite `refund_reversal` por `+pointsCost` acreditado al ciclo activo.
3. **`revertPastBonusOrPenalty(dateStr, childId, itemId, itemType)`:** Marca `isReversed: true` y emite `retroactive_adjustment` compensatorio recalibrando `netPoints` y el balance proyectado.
