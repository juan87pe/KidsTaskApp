# Plan de Implementación: 02. Gestión Diaria de Tareas y Aprobaciones

> **Módulo:** `02-daily-task-management`  
> **Estrategia:** Tareas Atómicas y Verificables  

---

## 1. Target Scope & File Boundary

- **Modify:**
  - `src/context/AppContext.jsx`: `moveTaskOrder`, `reorderTasks`, `markTaskAsRequestedByKid`, `approveTask`, `approveAllPendingTasks`, `rejectTask`, `editDailyTask`, `removeTaskFromDay` (normalizando `orderIndex` base-1 y preservando `masterTaskId`).
  - `src/components/Kid/KidDashboard.jsx`: Ordenación por `orderIndex`, botón `"¡Ya la hice! 🚀"`, notas desplegables (`note`) y etiqueta `"Marcado por Padres 👨‍👩‍👦"`.
  - `src/components/Parent/ChildDailyControlView.jsx`: Drag & Drop nativo + flechas ▲/▼, edición puntual inline (`title`, `points`, `note`), eliminación y notas.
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

---

## 3. Test Plan

- Ejecutar `npm.cmd test -- src/test/features/02-daily-task-management.test.jsx` verificando solicitud infantil, aprobación/rechazo, aprobación masiva real, tareas `parent_only`, reordenamiento, edición puntual sin mutar catálogo maestro y normalización `orderIndex`.
