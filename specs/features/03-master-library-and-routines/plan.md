# Plan de Implementación: 03. Biblioteca Familiar y Rutinas

> **Módulo:** `03-master-library-and-routines`  
> **Estrategia:** Tareas Atómicas y Verificables  

---

## 1. Target Scope & File Boundary

- **Modify:**
  - `src/App.jsx`: Orquestación de creación y edición de tareas maestras y plantillas de rutinas desde `MasterLibrary.jsx`.
  - `src/components/Parent/MasterLibrary.jsx`: Pestañas "Banco de Tareas" y "Plantillas de Rutinas", visor interactivo de asignaciones.
  - `src/components/Parent/TaskMasterModal.jsx`: Modal CRUD de tareas maestras.
  - `src/components/Parent/RoutineMasterModal.jsx`: Constructor de rutinas con selección de tareas y orden secuencial.
  - `src/components/Parent/ScheduleModePicker.jsx`: Componente reutilizable para las 6 modalidades temporales (`today`, `daily`, `weekdays`, `weekly`, `specific_date`, `date_range`).
  - `src/components/Parent/AssignMasterTaskModal.jsx`: Buscador + selector de tareas maestras (cuando se abre desde `Día a Día`) y `ScheduleModePicker`.
  - `src/components/Parent/UnassignOrPauseModal.jsx`: Diálogo contextual con soporte para todas las modalidades incluyendo `weekdays`.
  - `src/components/Parent/InjectRoutineModal.jsx` y `src/components/Parent/DuplicateDetectionModal.jsx`: Inyección y programación temporal de rutinas con `ScheduleModePicker`.
  - `src/context/AppContext.jsx`: `assignMasterTaskToChild`, `injectRoutineToChild`, `unassignOrPauseChildTask`, `shouldScheduleApplyOnDate`.
  - `src/test/features/03-master-library-and-routines.test.jsx`.

---

## 2. Checklist de Tareas Atómicas

- [x] `TASK-LIB-01`: Diseñar esquema de persistencia para `masterTasks` y `masterRoutines` en `AppContext.jsx`. (`[REQ-LIB-001]`)
- [x] `TASK-LIB-02`: Desarrollar `MasterLibrary.jsx` con navegación por pestañas y buscador/filtro. (`[REQ-LIB-001]`, `[REQ-LIB-007]`)
- [x] `TASK-LIB-03`: Implementar `TaskMasterModal.jsx` con soporte para icono, puntos, modo de aprobación y campo opcional de notas. (`[REQ-LIB-002]`)
- [x] `TASK-LIB-04`: Construir `RoutineMasterModal.jsx` permitiendo selección de tareas del catálogo y reordenamiento de secuencia. (`[REQ-LIB-003]`, `[REQ-LIB-004]`)
- [x] `TASK-LIB-05`: Completar las 6 modalidades temporales en `AssignMasterTaskModal.jsx` y `UnassignOrPauseModal.jsx` (añadiendo `'weekdays'`). (`[REQ-LIB-005]`, `[REQ-LIB-008]`)
- [x] `TASK-LIB-06`: Desarrollar visor interactivo de asignaciones activas en `MasterLibrary.jsx`. (`[REQ-LIB-007]`)
- [x] `TASK-LIB-07`: Implementar `DuplicateDetectionModal.jsx` y detección previa sobre `todayAssignments`. (`[REQ-LIB-006]`)
- [x] `TASK-LIB-08`: Desarrollar `InjectRoutineModal.jsx` y unificación de tareas de rutinas en catálogo general. (`[REQ-LIB-009]`, `[REQ-LIB-010]`)
- [x] `TASK-LIB-09`: Integrar `shouldScheduleApplyOnDate` y expiración dinámica de pausas (`pausedUntil`) y omisiones (`skippedDate`). (`[REQ-LIB-005]`, `[REQ-LIB-008]`)
- [x] `TASK-LIB-10`: Ampliar `src/test/features/03-master-library-and-routines.test.jsx` cubriendo `weekdays` en asignación y pausa. (`[REQ-LIB-005]`, `[REQ-LIB-008]`)
- [x] `TASK-LIB-11`: Habilitar edición de tareas maestras y plantillas de rutinas desde `MasterLibrary.jsx` conectando `App.jsx`, sincronizando estado en `TaskMasterModal.jsx` y `RoutineMasterModal.jsx`, normalizando `orderIndex` en `saveMasterRoutine` y cubriendo ambos flujos en `03-master-library-and-routines.test.jsx` (`[REQ-LIB-002]`, `[REQ-LIB-003]`, `[REQ-LIB-004]`).
- [x] `TASK-LIB-12`: Pasar `targetTask = null` desde `Día a Día` en `App.jsx` y añadir buscador + selector de tareas maestras en `AssignMasterTaskModal.jsx` cuando no hay tarea preseleccionada, cubriendo el flujo en `03-master-library-and-routines.test.jsx`. (`[REQ-LIB-005]`)
- [x] `TASK-LIB-13`: Extraer componente reutilizable `ScheduleModePicker.jsx` e integrarlo en `AssignMasterTaskModal.jsx` e `InjectRoutineModal.jsx`; extender `injectRoutine` en `AppContext.jsx` y `DuplicateDetectionModal` en `App.jsx` para soportar las 6 modalidades temporales y registrar reglas en `masterTasks.assignedChildren`. (`[REQ-LIB-009]`)
- [x] `TASK-LIB-14`: Crear banco SVG *Kindred Play* (`src/assets/iconBank/`), `AppIcon.jsx` e `IconPicker.jsx` (categorías, variantes, búsqueda sin tildes y *Recientes* en `localStorage`), e integrarlos en `TaskMasterModal.jsx`, `RoutineMasterModal.jsx`, `MasterLibrary.jsx` y modales de asignación/inyección/pausa; suite `src/test/features/07-icon-bank.test.jsx`. (`[REQ-LIB-002]`, `[REQ-LIB-003]`)

---

## 3. Test Plan

- Ejecutar `npm.cmd test -- src/test/features/03-master-library-and-routines.test.jsx` verificando creación y edición de tarea maestra, creación y edición de plantilla de rutina, inyección de rutina con duplicados, programación `weekly` y `weekdays`, pausa/omisión contextual, expiración de pausas y unificación de catálogo.
