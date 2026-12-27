# Especificación de Requerimientos: 05. Calendario de Auditoría y Corrección Retroactiva

> **Módulo:** `05-calendar-and-audit`  
> **Sintaxis:** EARS (*Easy Approach to Requirements Syntax*)  

---

## 1. Requerimientos Funcionales en Sintaxis EARS

### [REQ-CAL-001] Navegación Compacta por Fecha y Mapa de Calor Mensual Desplegable
- **Universal:** El sistema deberá abrir `Calendario` en la fecha actual (`hoy`) por defecto (salvo cuando se navegue a una fecha específica desde `Inicio 360°`), presentando una barra compacta con selector de fecha (`<input type="date">`, flechas día anterior/siguiente y botón `Hoy`) alineada con el selector de niños, y un botón **`Ver mes`** (colapsado por defecto) que despliegue el mapa de calor tetracolor mensual:
  - 🟢 **Verde:** 100% de tareas completadas y aprobadas.
  - 🟡 **Amarillo:** Cumplimiento parcial (al menos una tarea completada, con pendientes).
  - 🔴 **Rojo:** Sanciones aplicadas o tareas omitidas/no realizadas.
  - 📅 **Azul/Índigo:** Fecha futura con tareas preprogramadas (`N prog.`).
  - ⚪ **Gris:** Días sin tareas asignadas o fechas futuras sin programación adicional.

### [REQ-CAL-002] Resumen de Balance Diario
- **CUANDO** un padre seleccione una fecha en el calendario, el sistema deberá calcular y presentar el resumen financiero neto del día: puntos ganados, penalizaciones aplicadas y premios canjeados.

### [REQ-CAL-003] Validación Retroactiva de Tareas Pasadas (Bono de Justicia — Opción B2)
- **CUANDO** un padre pulse `"Validar como Realizada Ahora (+Pts)"` sobre una tarea no realizada (`missed`, `uncompleted` o `pending`) de un día anterior, el sistema deberá:
  1. Cambiar el estado de la tarea histórica a `approved` y marcar `isRetroactivelyModified = true`.
  2. Emitir una transacción contable `retroactive_adjustment` por `+points` acreditando el saldo activo de hoy (`currentPoints`) —incluso si el ciclo de esa fecha ya cerró bajo `daily_reset` o `weekly_reset`— y sumando a `totalPointsEarned` con recálculo de `level`.
  3. Recalcular `calendarHistory[date].netPoints` y el color del mapa de calor de esa fecha.

### [REQ-CAL-004] Modificación de Tarea Aprobada: Aprobada por Error o Mal Realizada/Incompleta (4 Opciones)
- **CUANDO** un padre modifique una tarea previamente aprobada (del día actual o de una fecha pasada, bajo cualquier política de corte), el sistema deberá ofrecer primero la opción rápida **`"Fue aprobada por error"`** (que la devuelve a `pending` hoy o `missed` en fechas pasadas sin marcarla como mal realizada/incompleta, revirtiendo puntos y `taskCountDelta: -1` en el ledger con advertencia si el saldo actual es menor para mantener piso `0`), y además las 4 opciones de **Tarea Mal Realizada o Incompleta**:
  1. **Tarea de Reparación (`0 pts`, obligatoria):** el padre elige si asignar la misma tarea u otra diferente; bloquea canjes manuales hasta su aprobación.
  2. **Eliminar un Cupón aún no utilizado:** permite seleccionar y anular un cupón `active` del niño.
  3. **Descontar puntos del ciclo actual:** solo si `availablePoints >= task.points`; si el descuento produjera saldo negativo, el sistema deberá impedirlo y mostrar una advertencia clara al padre.
  4. **Solo registro histórico (sin penalización):** actualiza únicamente el registro sin tocar puntos ni cupones.
- **Universal:** En las 4 opciones de tarea mal realizada/incompleta deberá quedar registrado permanentemente en el historial `status = 'incomplete_revoked'`, junto con la resolución elegida, fecha/hora y tutor responsable. En `"Fue aprobada por error"` no se asigna `incomplete_revoked`.

### [REQ-CAL-005] Anulación y Reembolso Idempotente de Canjes Pasados
- **CUANDO** un padre pulse `"Anular y Reembolsar Canje"` sobre un premio canjeado en una fecha pasada o actual (disponible únicamente si `isRefunded === false` y el modo de edición de auditoría está habilitado), el sistema deberá:
  1. Marcar la transacción original como `isReversed = true` y `reversedBy = tutor.name`.
  2. Asignar el estado `isRefunded = true` al canje en el registro histórico de esa fecha.
  3. Generar una transacción compensatoria de tipo `refund_reversal` acreditando los puntos devueltos (y anular cupones activos vinculados al canje).
  4. Mostrar un **toast `Deshacer` de 6 segundos** que permita revertir el reembolso de forma auditable (registrando asiento compensatorio en el ledger append-only, restaurando el estado `isRefunded = false`, la transacción original y el cupón anulado por dicho reembolso).
  5. **DONDE** el hogar opere bajo la política `daily_reset` o `weekly_reset` y la anulación se realice sobre una fecha pasada ya caducada, el sistema deberá acreditar los puntos devueltos en la **jornada activa del día actual (hoy)** para garantizar que el niño pueda canjearlos antes del siguiente ciclo de reinicio.

### [REQ-CAL-006] Auditoría y Reversión de Bonos y Sanciones Pasadas
- **CUANDO** un padre pulse anular sobre un bono o sanción de una fecha pasada en el panel de detalle (con el modo de edición de auditoría habilitado), el sistema deberá:
  1. Marcar el registro histórico correspondiente en `bonuses` o `penaltiesList` como `isReversed = true`.
  2. Emitir una transacción compensatoria `retroactive_adjustment` restituyendo o deduciendo los puntos del saldo del niño.
  3. Recalcular automáticamente el balance neto diario (`netPoints`) y el color del mapa de calor de esa fecha.
  4. Mostrar un **toast `Deshacer` de 6 segundos** que permita revertir dicha anulación de forma auditable mediante asiento compensatorio en el ledger.

### [REQ-CAL-007] Calendario Infantil Gamificado (Solo Lectura, Hoy por Defecto y Mes Desplegable)
- **Universal:** La vista de calendario del niño (`KidCalendarAchievements`) deberá mantenerse en **estricta solo lectura** (sin botones de edición ni modificación de saldos) y **separada al 100% de la sección `Premios`** (no debe listar cupones ni `redemptions`).
- **Universal:** Deberá abrir por defecto en la **fecha actual (`hoy`)** mostrando las tareas vivas de `todayAssignments` (aprobadas, en revisión, pendientes o revocadas) y los puntos ganados hoy (tareas aprobadas + bonos no anulados del día, sin restar sanciones); para fechas pasadas (`< hoy`) deberá leer `calendarHistory[dateStr][childId]`.
- **Universal:** La tarjeta **`Registro del Día`** deberá integrar una barra compacta de fecha (flechas día anterior/siguiente, `<input type="date" max={todayStr}>` y botón rápido **`Hoy`** al ver fechas pasadas) junto con un botón desplegable **`Ver mes ▾` / `Ocultar mes ▴`** (colapsado por defecto) que muestre un calendario mensual real (sin meses ni etiquetas hardcodeadas), navegación mensual hasta el mes actual, estados 🟢 completo / 🟡 parcial / 🔴 omitido o incompleto / ⚪ sin registro y mini-leyenda.

### [REQ-CAL-008] Separación Estructural de Sanciones y Tareas en Historial
- **Universal:** Las sanciones no deberán catalogarse como tareas con puntos negativos dentro del array `tasks` del historial, sino como elementos independientes en `penaltiesList` (y totalizador `penalties`), garantizando que no se presenten controles ambiguos de validación sobre penalizaciones familiares.

### [REQ-CAL-009] Inspección del Día Actual y Preprogramación de Tareas en Fechas Futuras
- **CUANDO** un padre seleccione la fecha actual (`hoy`) en `ParentCalendarAudit`, el sistema deberá mostrar las tareas vivas de `todayAssignments` para el hijo seleccionado con accesos para agregar tarea hoy o ir al control diario.
- **CUANDO** un padre seleccione una fecha futura (`> hoy`) en el calendario, el sistema deberá abrir el panel de programación mostrando:
  1. Las tareas puntuales preprogramadas (`scheduledTasks`) para esa fecha con opción de eliminarlas.
  2. Una vista previa de solo lectura de las tareas recurrentes automáticas que aplicarán a esa fecha según `shouldScheduleApplyOnDate`.
  3. Acciones para preprogramar una tarea puntual (`QuickTaskModal`), una tarea de la Biblioteca (sin alterar sus reglas recurrentes) o una plantilla completa de Rutina.
- **CUANDO** el sistema ejecute el cierre/cambio de jornada (`executeDailyReset`) hacia `nextTodayStr`, deberá materializar en `todayAssignments` todas las tareas de `scheduledTasks` cuya fecha coincida con `nextTodayStr` y retirarlas de `scheduledTasks` para evitar duplicados.
- **SI** se invoca `scheduleTaskForDate` con una fecha pasada (`< hoy`), **ENTONCES** el sistema deberá rechazar la operación con un mensaje de error.

### [REQ-CAL-010] Historial de Sucesos por Fecha Seleccionada
- **Universal:** La vista `Calendario` del Modo Padres deberá incluir un selector **`<Fecha seleccionada / Hoy>` | `📜 Historial de Sucesos`** que permita consultar una línea de tiempo cronológica filtrada **exclusivamente a la fecha seleccionada** (en hora local) para el hijo activo, combinando **Tareas**, **Bonos**, **Sanciones**, **Canjes/Reembolsos** y **Cupones** (emitidos, utilizados y eliminados), con filtros por categoría.
- **Universal:** Las acciones destructivas o sensibles en el calendario (anular/reembolsar canje, anular bono, anular sanción y quitar tarea programada) deberán solicitar confirmación explícita en `ConfirmActionModal` antes de ejecutarse.

### [REQ-CAL-011] Fecha Actual, Cupones Activos, Ajustes en Encabezado y Tareas Faltantes en Inicio 360°
- **Universal:** El encabezado azul persistente del Modo Padres (`App.jsx`) deberá contener el botón de **Ajustes del Hogar** (`Settings`) resaltado cuando `Ajustes` esté activo (retirándolo del cuerpo de `Inicio 360°`).
- **Universal:** El encabezado de `Inicio 360°` (`ParentDashboard`) deberá mostrar la fecha local del día actual alineada con `getTodayStr()`.
- **DONDE** existan cupones activos (`status === 'active'`), `Inicio 360°` deberá mostrar una sección **Cupones Activos** debajo de **Restricciones de Premios Activas** (mostrando hasta 5 cupones con aviso `"y N más..."` y botón **`Gestionar`** que navegue a `Premios`).
- **Universal:** La tarjeta `"Auditoría & Calendario Histórico"` de `Inicio 360°` deberá reemplazar el texto extenso por una lista compacta únicamente de tareas faltantes de días anteriores (`unreviewed` y `missed`), mostrando fecha, hijo, título y etiqueta corta (`Sin revisar` / `No realizada`).
- **CUANDO** un padre pulse cualquier tarea faltante en dicha lista, el sistema deberá navegar a `Calendario` sincronizando automáticamente el **hijo**, **mes** y **día exacto** (`selectedCalendarDate`), manteniendo siempre disponible el enlace compacto `"Ver calendario completo →"` incluso cuando no existan tareas faltantes.

### [REQ-CAL-012] Candado de Seguridad (Confirmación de Edición) en Auditoría de Días Pasados
- **Universal:** Al abrir la auditoría de una fecha pasada (`< hoy`) en `ParentCalendarAudit`, los botones de modificación de tareas pasadas (`Validar como Realizada Ahora`, `Modificar Validación / Desmarcar`), anulación de bonos/sanciones y reembolso de canjes deberán permanecer **deshabilitados por defecto** para prevenir clics accidentales.
- **CUANDO** el padre pulse `"Habilitar Edición de Auditoría"`, el sistema deberá solicitar confirmación explícita en `ConfirmActionModal` antes de activar dichos botones; una vez activo, deberá mostrar un indicador visible con botón `"Bloquear Edición"`.
- **CUANDO** el padre cambie de fecha, de hijo o de pestaña (`Calendario` ↔ `Historial de Sucesos`), el modo de edición deberá **volver a bloquearse automáticamente**.
