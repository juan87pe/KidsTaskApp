# Plan de Implementación: 02. Gestión Diaria de Tareas y Aprobaciones

> **Módulo:** `02-daily-task-management`  
> **Estrategia:** Tareas Atómicas y Verificables  

---

## 1. Target Scope & File Boundary

- **Modify:**
  - `src/context/AppContext.jsx`: `moveTaskOrder`, `reorderTasks`, `markTaskAsRequestedByKid`, `approveTask`, `approveAllPendingTasks`, `rejectTask`, `editDailyTask`, `removeTaskFromDay` (normalizando `orderIndex` base-1 y preservando `masterTaskId`).
  - `src/components/Kid/KidDashboard.jsx`: Ordenación por `orderIndex`, botón `"¡Ya la hice! 🚀"` con confirmación en `ConfirmActionModal`, insignia clara para `incomplete_revoked` (`Ver reparación` / `Incompleta`), etiqueta `⚡ Solo hoy`, notas desplegables (`note`) y etiqueta `"Marcado por Padres 👨‍👩‍👦"`.
  - `src/components/Common/GlassCard.jsx`: Reenvío de props (`...rest`) para soportar `draggable` y eventos de arrastre HTML5.
  - `src/components/Parent/ChildDailyControlView.jsx`: Drag & Drop con asa de 6 puntos (`GripVertical`) + flechas ▲/▼, edición puntual inline con título bloqueado en tareas de Biblioteca, etiqueta `⚡ Solo hoy (Efímera)`, toast `Deshacer` de 6 s al aprobar, eliminación y notas.
  - `src/components/Parent/ApprovalsHub.jsx`: Aprobación individual, rechazo y aprobación masiva `"Aprobar Todas"`.
  - `src/test/features/02-daily-task-management.test.jsx`.

---

## 2. Checklist de Tareas Atómicas

- [x] `TASK-TASK-01`: Modelar `todayAssignments` con `orderIndex` (base-1), `approvalMode`, `instanceTag`, `note` y `status`. (`[REQ-TASK-001]`, `[REQ-TASK-012]`)
- [x] `TASK-TASK-02`: Renderizar tareas ordenadas por `orderIndex` y notas desplegables en `KidDashboard.jsx` y `ChildDailyControlView.jsx`. (`[REQ-TASK-001]`, `[REQ-TASK-003]`, `[REQ-TASK-011]`)
- [x] `TASK-TASK-03`: Implementar Drag & Drop en `ChildDailyControlView.jsx` junto con flechas ▲/▼ conectadas a `reorderTasks` / `moveTaskOrder` en `AppContext.jsx`. (`[REQ-TASK-002]`)
- [x] `TASK-TASK-04`: Implementar solicitud infantil `markTaskAsRequestedByKid` y bloqueo de tareas `parent_only` en `KidDashboard.jsx`. (`[REQ-TASK-004]`, `[REQ-TASK-007]`)
- [x] `TASK-TASK-05`: Construir `ApprovalsHub.jsx` con aprobación individual (`approveTask`), rechazo (`rejectTask`) y aprobación masiva (`approveAllPendingTasks`). (`[REQ-TASK-005]`, `[REQ-TASK-006]`, `[REQ-TASK-008]`)
- [x] `TASK-TASK-06`: Añadir edición puntual de tarea del día (`editDailyTask`: título, puntos, nota) sin alterar `masterTasks` en `ChildDailyControlView.jsx`. (`[REQ-TASK-009]`)
- [x] `TASK-TASK-07`: Normalizar `orderIndex` (`1, 2, 3, ...`) al eliminar tareas y preservar `masterTaskId`. (`[REQ-TASK-010]`, `[REQ-TASK-012]`)
- [x] `TASK-TASK-08`: Actualizar `src/test/features/02-daily-task-management.test.jsx` eliminando guardas no-op/tautologías y cubriendo `REQ-TASK-006`, `REQ-TASK-007`, `REQ-TASK-009` y Drag & Drop. (`[REQ-TASK-001]`..`[REQ-TASK-012]`)
- [x] `TASK-TASK-09`: Bloquear edición del título en tareas diarias vinculadas a `masterTaskId` dentro de `ChildDailyControlView.jsx` y `editDailyTask` en `AppContext.jsx` (manteniendo editable el título en tareas rápidas únicas sin `masterTaskId`), y actualizar `Escenario 10` en `02-daily-task-management.test.jsx`. (`[REQ-TASK-009]`, `[REQ-TASK-012]`)
- [x] `TASK-TASK-10`: Añadir toast `Deshacer` de 6 s al aprobar directamente en `ChildDailyControlView.jsx` (`revertDirectApproval` append-only en `AppContext.jsx`) y opción `"Fue aprobada por error"` (`resolution: 'approved_by_error'`) en `RevokeTaskModal.jsx` para devolver la tarea a `pending` hoy o `missed` en historial sin marcarla como mal realizada/incompleta. (`[REQ-TASK-005]`, `[REQ-CAL-004]`)
- [x] `TASK-TASK-11`: Reenviar props (`...props`) en `GlassCard.jsx` y reparar arrastre con asa de 6 puntos (`GripVertical`, `dataTransfer`, `onDragEnd`, resaltado de destino) en `ChildDailyControlView.jsx`; añadir insignia `⚡ Solo hoy (Efímera)` / `⚡ Solo hoy` para tareas rápidas únicas (`isEphemeral: true` o `!masterTaskId && !isRepairTask`) en `QuickTaskModal.jsx`, `AppContext.jsx`, `ChildDailyControlView.jsx` y `KidDashboard.jsx`. (`[REQ-TASK-002]`, `[REQ-TASK-015]`)
- [x] `TASK-TASK-12`: Añadir confirmación amigable (`ConfirmActionModal`) en `¡Ya la hice! 🚀` e insignia clara sin botón de re-marcar para tareas `incomplete_revoked` (`Ver reparación` / `Incompleta` + motivo parental) en `KidDashboard.jsx`. (`[REQ-TASK-004]`, `[REQ-CAL-004]`)
- [x] `TASK-TASK-13`: Integrar `IconPicker` compacto (`scope="task"`) en `QuickTaskModal.jsx` y renderizar iconos/avatares con `<AppIcon />` en `KidDashboard.jsx`, `ChildDailyControlView.jsx` y `ApprovalsHub.jsx`. (`[REQ-TASK-015]`)

---

## 3. Test Plan

- Ejecutar `npm.cmd test -- src/test/features/02-daily-task-management.test.jsx` verificando solicitud infantil, aprobación/rechazo, aprobación masiva real, tareas `parent_only`, reordenamiento, edición puntual sin mutar catálogo maestro y normalización `orderIndex`.
