# Contrato de Estados y API de Contexto (`AppContext`)

> **Versión:** 2.7.0  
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
    
    approved --> incomplete_revoked: Revocación por tarea mal realizada / incompleta (4 opciones)
    unreviewed --> approved: Aviso rápido o auditoría (Padre aprueba -> Bono de Justicia)
    unreviewed --> missed: Aviso rápido o auditoría (Padre rechaza)
    missed --> approved: Corrección retroactiva en historial (Padre valida olvido -> Bono de Justicia)
    
    pending --> missed: Cierre automático de jornada sin completar
    requested --> unreviewed: Cierre automático de jornada sin visto bueno parental
```

### Reglas de Transición y Guardas de Rol:
1. `pending -> requested`: Invocable por el rol `child` mediante `markTaskAsRequestedByKid(taskId)` (previa confirmación en `ConfirmActionModal`).
2. `requested -> approved` / `pending -> approved`: Requiere `activeRole === 'parent'` (`approveTask(assignmentId)` o `toggleTaskDirectly(assignmentId)`). Obtiene el tutor activo internamente (`activeTutor?.name || 'Papás'`), emite transacción `task_reward` y en `Día a Día` ofrece toast `Deshacer` de 6 s vía `revertDirectApproval(...)`.
3. `requested -> pending`: Requiere `activeRole === 'parent'` (`rejectTask(assignmentId)`). Devuelve la tarea a `'pending'` sin alterar el balance ni usar estado intermedio `'rejected'`.
4. `approved -> pending | missed | incomplete_revoked` (hoy o en historial): Requiere `activeRole === 'parent'` (`revokeApprovedTask(options)`). Si `resolution === 'approved_by_error'`, devuelve a `'pending'` (hoy) o `'missed'` (historial) sin marcarla como mal realizada/incompleta (emitiendo `retroactive_adjustment` con `taskCountDelta: -1` y piso `0`). En las 4 resoluciones de tarea mal realizada/incompleta (`repair_task`, `revoke_coupon`, `deduct_points` con guarda `availablePoints >= points`, `no_penalty`), registra `status: 'incomplete_revoked'`.
5. `unreviewed | missed | uncompleted | pending -> approved`: Requiere `activeRole === 'parent'` (`approveUnreviewedPastTask` o `modifyPastTaskValidation`).
6. `unreviewed -> missed`: Requiere `activeRole === 'parent'` (`rejectUnreviewedPastTask`).

---

## 2. Ciclo de Canje de Premios, Puntos Apartados y Cupones (`Reward`, `PendingRedemption` & `RewardCoupon`)

```mermaid
stateDiagram-v2
    [*] --> Available: SaldoLibre >= pointsCost Y NOT isLocked Y SinObligatoriasPendientes Y PrerequisitosEspecialesOK
    
    Available --> RedemptionRequested: Niño solicita canje (puntos quedan apartados)
    
    RedemptionRequested --> CouponActive: Padre autoriza (authorizeRedemption -> emite Cupón)
    RedemptionRequested --> Available: Padre deniega en mismo ciclo (libera puntos apartados)
    RedemptionRequested --> CouponProportional: Padre deniega tras cierre de ciclo (convierte a cupón proporcional)
    
    CouponActive --> CouponUsed: Padre marca como utilizado (markCouponAsUsed)
    CouponUsed --> CouponActive: Padre revierte uso (unmarkCouponAsUsed)
    CouponActive --> CouponRevoked: Padre elimina/anula cupón no usado (revokeCoupon)
    CouponRevoked --> CouponActive: Padre deshace eliminación (restoreRevokedCoupon)
    CouponActive --> Refunded: Padre reembolsa en Calendario (refundRedemption)
```

### Control Exclusivo Parental de Cupones:
- `grantCouponToChild(childId, rewardId, reason)`: Solo padre; otorga un Cupón `active` del catálogo sin descontar puntos (invocable desde cada tarjeta de recompensa, desde la barra superior de `Premios` o desde `Inicio 360°` vía `GrantCouponModal`). **Rechaza premios bloqueados (`isLocked === true`)** devolviendo `{ ok: false, error }`.
- `lockRewards(rewardIds, lockConfig = {})`: Solo padre; bloquea explícitamente uno o varios premios sin alternar estado (omite premios ya bloqueados para evitar desbloqueos accidentales) y retorna `{ ok, lockedCount }`.
- `markCouponAsUsed(couponId, restoreMeta = null)`: Solo padre; cambia `active -> used`. Si recibe `restoreMeta` (`{ usedAt, usedBy }`), restaura la fecha/hora y tutor originales al deshacer un `Revertir`.
- `unmarkCouponAsUsed(couponId)`: Solo padre; revierte `used -> active` limpiando `usedAt` y `usedBy` (sin alterar el ledger) y retorna `{ ok, previousUsedAt, previousUsedBy }`.
- `revokeCoupon(couponId, reason, options = { refundPoints: false })`: Solo padre; cambia `active -> revoked` (solo si está `active`). Cuando `options.refundPoints === true` y `pointsSpent > 0`, emite una transacción `refund_reversal` acreditando `+pointsSpent` hoy y registra `refundedPoints`. Retorna `{ ok, refundedPoints, refundTxId }`.
- `restoreRevokedCoupon(couponId, refundTxId = null)`: Solo padre; restaura `revoked -> active` (`refundedPoints: 0`). Si el cupón tuvo reembolso de puntos, respeta el **ledger inmutable (`ADR-0002`)**: marca la transacción `refund_reversal` como `isReversed: true` y emite un contra-asiento `retroactive_adjustment` (`-refundedAmt`, `affectsTotalEarned: false`) sin borrar registros.
- Los cupones son **100% inmunes** a `daily_reset` y `weekly_reset`.

### Estrategia Híbrida de Confirmación y Deshacer:
- `ConfirmActionModal`: confirmación explícita para acciones destructivas/sensibles (eliminar premio/tarea/rutina/hijo, eliminar cupón, rechazar canje, reembolsar canje, anular bono/sanción, quitar tarea programada, habilitar edición de auditoría en días pasados) y para acciones infantiles (`¡Ya la hice! 🚀` y `¡Canjear Ahora! 🎁`).
- `showToast({ message, variant, onUndo, durationMs = 6000 })` / `dismissToast()` (`ActionToast`, auto-cierre 6 s por defecto; 7 s al eliminar cupón): retroalimentación rápida con `Deshacer` para acciones frecuentes reversibles (`approveTask`, `approveAllPendingTasks`, `toggleTaskDirectly` vía `revertDirectApproval`, `rejectTask` vía `restoreTaskToRequested`, `markCouponAsUsed` vía `unmarkCouponAsUsed`, `unmarkCouponAsUsed` vía `markCouponAsUsed(id, { usedAt, usedBy })`, `grantCouponToChild` vía `revokeCoupon`, `revokeCoupon` vía `restoreRevokedCoupon(id, refundTxId)`, `refundPastRedemption` vía `undoRefundPastRedemption` y `revertPastBonusOrPenalty` vía `undoRevertPastBonusOrPenalty`).

### Edición de Premios (`saveReward`):
- `saveReward(rewardData)`: Solo padre (`{ ok, error? }`). Actualiza en sitio cuando recibe `id` preservando campos de bloqueo (`isLocked`, `lockUntil`, `lockDuration`, `lockReason`).
- Si `rewardData.id === family.autoLiquidation.rewardId` y sigue siendo proporcional, sincroniza título, tipo, razón y etiqueta en `family.autoLiquidation`.
- Bajo `daily_reset` o `weekly_reset`, rechaza quitar `isProportional` al premio activo del cierre (`{ ok: false, error }`).

---

## 3. Protocolo de Reordenamiento Secuencial (`moveTaskOrder` & Drag & Drop)

1. **Métodos en `AppContext`:** `moveTaskOrder(assignmentId, direction)` y `reorderTasks(childId, orderedTaskIds)`.
2. **Postcondición:** Cada tarea actualiza su atributo `orderIndex` de forma continua en **base 1** (`1, 2, 3, ...`).

---

## 4. Protocolo de Detección de Duplicados

Al inyectar rutinas (`injectRoutine(childId, routineId, allowDuplicates = false, customSchedule = 'today', scheduleDetails = '')`) o asignar tareas maestras (`assignMasterTaskToChild(childId, masterTaskId, customSchedule = 'today', scheduleDetails = '', allowDuplicate = true)`):
- En tareas rápidas únicas sin `masterTaskId` ni `isRepairTask`, `addQuickTaskToChildDay` asigna `isEphemeral: true` para distinguirlas visualmente (`⚡ Solo hoy`).
- Toda fecha visible en la UI se formatea en **`DD-MM-AAAA`** mediante `src/utils/dateFormat.js` (`formatDateDisplay`, `getLocalDateFromIso` y `shiftDateStr`), manteniendo `YYYY-MM-DD` internamente.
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
1. Archiva `todayAssignments` en `calendarHistory[closingDate][childId]`, convirtiendo tareas `pending` a `'missed'` y `requested` a `'unreviewed'` (preservando `completedAt`). Marca `isClosed: true` cuando corresponde cierre de ciclo (`daily_reset`, o cambio de semana lunes–domingo bajo `weekly_reset`).
2. En `daily_reset` o cierre semanal (`weekly_reset` cuando `isSunday` o `getActiveCycleStartDate(closingDate) < getActiveCycleStartDate(todayStr)`):
   - Primero protege los puntos apartados en `pendingRedemptions` del ciclo que cierra (`reservedFromClosedCycle = true`, asiento `points_reserved`).
   - Luego auto-canjea todo saldo **libre** restante (`freePoints > 0`) mediante el **Premio Proporcional obligatorio**, emitiendo `reward_redemption` por `-freePoints` y generando un **Cupón proporcional `active`** (con `lockedUntil` si el premio estaba bloqueado). No existe `points_expiration`.
3. Regenera `todayAssignments` para `todayStr` evaluando `shouldScheduleApplyOnDate`, arrastrando además cualquier tarea de reparación (`isRepairTask`) que haya quedado sin aprobar y materializando todas las tareas de `scheduledTasks` cuya fecha coincida con `nextTodayStr` (retirándolas de `scheduledTasks` para evitar duplicados).

### Preprogramación Futura de Tareas (`scheduledTasks`):
- `scheduleTaskForDate(childId, dateStr, taskData)`: Solo padre (`{ ok, mode?, task?, error? }`). Rechaza fechas `< todayStr`; delega en `addQuickTaskToChildDay` si `dateStr === todayStr`; agrega entrada a `scheduledTasks` si `dateStr > todayStr`.
- `removeScheduledTask(scheduledTaskId)`: Solo padre (`{ ok, error? }`). Elimina una tarea preprogramada de `scheduledTasks`.

---

## 7. Protocolo de Auditoría Retroactiva y Errores (`ParentCalendarAudit` & `ApprovalsHub`)

1. **`revokeApprovedTask(options)` (Unificado hoy e historial):**
   - `resolution: 'repair_task'`: crea tarea obligatoria de `0 pts` (`isMandatory: true`, `isRepairTask: true`) eligiendo el padre la misma tarea u otra.
   - `resolution: 'revoke_coupon'`: anula un cupón `active` elegido del niño (`status = 'revoked'`).
   - `resolution: 'deduct_points'`: valida `availablePoints >= task.points`; si no alcanza, retorna `{ ok: false, error }` bloqueando saldo negativo; si alcanza, emite `retroactive_adjustment` (`-task.points`, `date: todayStr`).
   - `resolution: 'no_penalty'`: solo registra el fallo histórico sin penalizar saldo ni cupones.
   - Invariante en los 4 casos: marca `status: 'incomplete_revoked'`, `revocationReason`, `resolutionType`, `resolvedAt`, `resolvedBy`.
2. **`approveUnreviewedPastTask(dateStr, childId, taskId)` / `rejectUnreviewedPastTask(dateStr, childId, taskId)`:** Resolución 1-clic desde el Aviso Rápido matutino de tareas olvidadas.
3. **`modifyPastTaskValidation(dateStr, childId, taskId)`:** Mantiene compatibilidad para validación retroactiva (Bono de Justicia, `+points` en `todayStr`) y revocación sin penalización por defecto.
4. **`refundRedemption(redemptionId, childId, dateStr)` / `refundPastRedemption(...)` / `undoRefundPastRedemption(...)`:** Idempotente si `isRefunded === false`; empareja estrictamente por `sourceRefId === redemptionId`, marca `isReversed: true`, anula cupones activos vinculados y emite `refund_reversal` por `+pointsCost` en `todayStr`. Retorna `{ ok, refundTxId, revokedCouponIds, pointsCost }` para permitir `undoRefundPastRedemption` (vía toast `Deshacer` de 6 s) emitiendo asiento compensatorio en el ledger append-only sin borrar transacciones.
5. **`revertPastBonusOrPenalty(dateStr, childId, itemId, itemType)` / `undoRevertPastBonusOrPenalty(...)`:** Marca `isReversed: true` y emite `retroactive_adjustment` compensatorio (usando `dateStr` en bonos de ciclo cerrado y `todayStr` en sanciones) recalibrando `netPoints` y el balance proyectado. Retorna `{ ok, revertTxId, pointDelta, txDate }` para permitir `undoRevertPastBonusOrPenalty` (vía toast `Deshacer` de 6 s).
6. **`getMissingPastTasks()` y sincronización con `selectedCalendarDate`:** `getMissingPastTasks()` devuelve las tareas de fechas `< todayStr` con estado `'unreviewed'` o `'missed'` ordenadas de la más reciente a la más antigua. `ParentCalendarAudit.jsx` sincroniza `selectedDate`, `viewYear`, `viewMonth` y `viewMode = 'calendar'` cuando `selectedCalendarDate` se establece desde `Inicio 360°`.
7. **Candado de edición en auditoría pasada:** `ParentCalendarAudit.jsx` mantiene `isAuditEditUnlocked = false` por defecto en fechas `< todayStr`; requiere confirmación en `ConfirmActionModal` para habilitar modificaciones/reembolsos y se re-bloquea automáticamente al cambiar de fecha, hijo o pestaña.

---

## 8. Autenticación Google, Invitaciones y Sincronización Firestore (`AppContext`)

1. **Máquina de estados `authMode`:**
   - `'loading'`: verificando sesión activa de Firebase Auth (`onAuthStateChanged`).
   - `'auth'`: muestra `AuthScreen` (*Continuar con Google* o *Usar en este dispositivo* en Modo Local).
   - `'onboarding'`: usuario sin familia en `users/{uid}` o sesión local sin `onboardingCompleted`; muestra `FamilyOnboarding` (crear hogar limpio o aceptar invitación).
   - `'ready'`: aplicación operativa (`ProfileSelector`, Modo Niño o Modo Padres).
2. **Métodos exportados de Auth y Onboarding:**
   - `signInWithGoogle()`: `signInWithPopup` con fallback a `signInWithRedirect` ante popup bloqueado.
   - `startLocalMode()`: habilita uso local con onboarding limpio sin datos demo cuando se prefiere operar sin nube.
   - `signOutUser()`: limpia listeners/refs de sync, cierra sesión Firebase y vuelve a `'auth'`.
   - `completeOnboarding({ familyName, tutorName, tutorAvatar, tutorEmail, pin, pointsRule, firstChild })`: genera hash SHA-256 + salt del PIN, crea `createEmptyHouseholdState()` (`masterTasks`, `masterRoutines`, `todayAssignments`, `rewards`, `calendarHistory` y `transactions` vacíos), persiste `families/{familyId}` y `users/{uid}` si hay Auth activo y suscribe vía `onSnapshot`.
3. **Invitaciones de segundo padre (`invites/{inviteCode}`):**
   - `loadFamilyInvites()`: consulta invitaciones creadas por el propietario para `cloudFamilyId`.
   - `createFamilyInvite({ email, role })`: solo propietario en Modo Padres; crea `invites/{code}` (`KIDS-XXXXXX`, expiración 7 días, correo en minúsculas, estado `'pending'`).
   - `revokeFamilyInvite(code)`: solo propietario en Modo Padres; actualiza `{ status: 'revoked' }`.
   - `acceptFamilyInvite(rawCode)`: verifica coincidencia de correo y vigencia; ejecuta `writeBatch` atómico **sin pre-leer `families/{familyId}`** actualizando `families/{familyId}` (`arrayUnion(uid)` en `family.memberUids`, `family.lastAcceptedInviteCode`, `arrayUnion(newTutorEntry)` en `tutors`), `invites/{code}` (`status: 'accepted'`, `acceptedByUid`, `acceptedAt`) y `users/{uid}`.
   - Detección automática de `?invite=CODE` en URL persistida en `sessionStorage` (`kidstaskapp_pending_invite_v1`).
4. **Política de sincronización en tiempo real (`onSnapshot` + `setDoc`):**
   - Serialización determinística mediante `canonicalStringify` (claves ordenadas recursivamente) para evitar falsos ecos por orden de claves de Firestore.
   - Guardas `snap.metadata.hasPendingWrites`, `isDirtyRef` y `pendingWritesRef` para impedir que *snapshots* anteriores sobrescriban cambios locales pendientes o cancelen el guardado (`debounce` 150 ms).
   - Validación `data.family.id === cloudFamilyId` antes de escribir y notificación visible vía `showToast` con `err.code` si Firestore rechaza una escritura.
