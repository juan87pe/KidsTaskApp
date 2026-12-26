# Especificación de Requerimientos: 02. Gestión Diaria de Tareas y Flujo de Aprobaciones

> **Módulo:** `02-daily-task-management`  
> **Sintaxis:** EARS (*Easy Approach to Requirements Syntax*)  

---

## 1. Requerimientos Funcionales en Sintaxis EARS

### [REQ-TASK-001] Visualización Cronológica Diaria
- **Universal:** El sistema deberá mostrar la lista de tareas asignadas al niño para la fecha actual ordenadas de forma sugerida por su índice secuencial (`orderIndex`), sirviendo como guía visual del día.

### [REQ-TASK-002] Reordenamiento Secuencial por Padres
- **CUANDO** un padre autenticado arrastre una tarea desde el asa de 6 puntos (`GripVertical`) o use las flechas de reordenamiento (▲ / ▼) en la Ficha de Control Diario, el sistema deberá actualizar el valor `orderIndex` de todas las tareas afectadas y sincronizar inmediatamente la vista del niño.

### [REQ-TASK-003] Despliegue de Instrucciones y Notas
- **DONDE** una tarea posea una descripción o instrucciones redactadas, el sistema deberá mostrar un botón desplegable `[ ℹ️ Ver detalle / nota ▾ ]` tanto en la vista infantil como en la vista parental.

### [REQ-TASK-004] Solicitud de Validación por el Niño (Ejecución No Lineal y Confirmación)
- **CUANDO** un niño en modo `child` pulse el botón `"¡Ya la hice! 🚀"` en **cualquier tarea** `pending` con modo `kid_request` (sin importar su posición o si existen tareas previas sin completar), el sistema deberá solicitar confirmación en `ConfirmActionModal` (`"Sí, ¡ya la hice!"` / `"Todavía no"`) y, al confirmar, cambiar el estado a `requested`, mostrar la píldora `"Esperando a papá/mamá ⏳"` e incrementar el contador en el Centro de Aprobaciones.
- **MIENTRAS** una tarea se encuentre en estado `incomplete_revoked`, la vista infantil no deberá permitir re-marcarla en la misma tarjeta y deberá mostrar una insignia clara (`"Ver reparación"` si existe tarea de reparación, o `"Incompleta"`) junto con el motivo indicado por los padres.

### [REQ-TASK-005] Aprobación Parental en 1-Clic
- **CUANDO** un padre autenticado pulse `"Aprobar ✔️"` en el Centro de Aprobaciones o `"Marcar"` / `"Validar ⏳"` en la Ficha Diaria (`ChildDailyControlView`), el sistema deberá:
  1. Cambiar el estado de la tarea a `approved` y registrar `completedAt` y `approvedBy`.
  2. Emitir una transacción `task_reward` en `transactions` (+puntos), proyectando automáticamente el nuevo `currentPoints`, `totalPointsEarned` y `level`.
  3. Disparar confeti visual (`canvas-confetti`) de felicitación y mostrar un **toast `Deshacer` de 6 segundos** que permita revertir de inmediato una aprobación accidental a su estado previo (`pending` o `requested`) mediante asiento compensatorio en el ledger.

### [REQ-TASK-006] Rechazo de Solicitud de Tarea
- **CUANDO** un padre autenticado pulse `"Rechazar ✕"` en una tarea pendiente de visto bueno (`requested`), el sistema deberá revertir el estado de la tarea a `pending` para permitir que el niño la vuelva a intentar, sin emitir transacciones ni otorgar puntos.

### [REQ-TASK-007] Validación Directa por Padres (Modo Solo Padres)
- **DONDE** una tarea esté configurada como `parent_only`, el botón interactivo no estará disponible para el niño y mostrará la leyenda `"Marcado por Padres 👨‍👩‍👦"`, permitiendo su validación únicamente desde el rol parental.

### [REQ-TASK-008] Aprobación Masiva de Tareas Pendientes
- **CUANDO** un padre pulse el botón flotante `"Aprobar Todas las Tareas 🚀"` en el Centro de Aprobaciones, el sistema deberá aprobar en lote todas las solicitudes pendientes, acreditar la suma total de puntos acumulados e incrementar `totalPointsEarned` con recálculo de nivel.

### [REQ-TASK-009] Edición Rápida de Tarea para el Día (Título Protegido en Tareas Maestras)
- **CUANDO** un padre edite una tarea asignada en la Ficha Diaria proveniente de la Biblioteca (`masterTaskId !== null`), el sistema deberá **bloquear la edición del título** (mostrando un aviso para editarlo en la Biblioteca si desea renombrarla) y permitir ajustar únicamente **puntos**, **nota** y **obligatoriedad** para la instancia de hoy sin modificar la plantilla maestra.
- **CUANDO** la tarea sea una **Tarea Rápida Única** (`masterTaskId === null`), el sistema deberá permitir editar título, puntos, nota y obligatoriedad.

### [REQ-TASK-010] Eliminación de Tarea de la Jornada y Normalización Secuencial
- **CUANDO** un padre confirme la eliminación de una tarea desde la Ficha Diaria, el sistema deberá removerla de la lista de hoy de ese niño sin afectar otros días ni a otros hermanos, y renormalizar inmediatamente los valores `orderIndex` restantes de forma correlativa (`1, 2, 3, ...`) para prevenir colisiones en el orden de ejecución.

### [REQ-TASK-011] Autonomía y Marcado Flexible No Lineal
- **Universal:** El sistema no deberá imponer dependencias ni bloqueos lineales entre tareas; cada tarea asignada en el día es una unidad autónoma que puede ser realizada, solicitada o validada en cualquier orden cronológico según la conveniencia práctica del niño.

### [REQ-TASK-012] Preservación de Enlace a Tarea Maestra
- **Universal:** Toda tarea agregada a la lista diaria de un niño proveniente de la biblioteca maestra o de una rutina deberá preservar su identificador `masterTaskId`, garantizando la trazabilidad bidireccional y la coherencia en las operaciones de desasignación o pausa temporal.

### [REQ-TASK-013] Puntajes Libres y Tareas Obligatorias (`isMandatory`)
- **Universal:** El sistema deberá permitir al padre asignar cualquier puntaje entero `>= 1` sin techo artificial (o `0` en tareas obligatorias/reparación) y marcar cualquier tarea como **Obligatoria** (`isMandatory = true`).
- **MIENTRAS** un niño tenga al menos una tarea obligatoria pendiente de aprobación en la jornada activa, el sistema deberá bloquear la solicitud de canjes manuales en la tienda de premios indicando las tareas obligatorias pendientes.

### [REQ-TASK-014] Aviso Rápido de Tareas Sin Revisar de Días Anteriores (`unreviewed`)
- **CUANDO** el cierre de jornada archive tareas marcadas por el niño (`requested`) sin visto bueno parental, el sistema deberá conservarlas con estado `unreviewed` y presentar al día siguiente una tarjeta de **Aviso Rápido** en el Centro de Aprobaciones y Dashboard Parental con acciones 1-clic para aprobarlas (acreditando sus puntos al ciclo activo de hoy) o rechazarlas (`missed`).

### [REQ-TASK-015] Etiqueta Visual para Tareas Rápidas Efímeras
- **Universal:** Toda tarea creada como **Tarea Rápida Única** (sin `masterTaskId` y sin `isRepairTask`, marcada con `isEphemeral: true`) deberá mostrar una insignia visual distintiva (**`⚡ Solo hoy (Efímera)`** en `Día a Día` y **`⚡ Solo hoy`** en el dashboard infantil) para diferenciarla claramente de las tareas provenientes de la Biblioteca Maestra.
