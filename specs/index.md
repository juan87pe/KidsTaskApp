# Catálogo Maestro de Especificaciones y Matriz de Trazabilidad SDD

> **Proyecto:** KidsTaskApp  
> **Metodología SDD:** Spec-Anchored (Anclaje Bidireccional y Prevención de Deriva)  
> **Estado:** En Producción y Sincronización Activa (v2.0 Cloud-Synced PWA — Firebase + Vercel)  

---

## 1. Mapa General de Especificaciones

```text
specs/
├── constitution.md                      # Principios inviolables y visión del sistema
├── index.md                             # Este catálogo maestro y matriz de trazabilidad
├── adrs/                                # Decisiones de Arquitectura
│   ├── 0001-dual-mode-role-architecture.md
│   ├── 0002-transaction-ledger-and-points-rules.md
│   ├── 0003-retroactive-calendar-audit-and-correction.md
│   ├── 0004-master-library-and-duplicate-prevention.md
│   └── 0005-chunky-play-design-system.md
├── contracts/                           # Contratos Formales
│   ├── entities.schema.json             # Esquema JSON de validación de entidades locales
│   └── state-and-events.contract.md     # Máquinas de estado y contrato de AppContext
├── features/                            # Módulos Funcionales (EARS + Plan + BDD)
│   ├── 01-auth-and-profiles/
│   ├── 02-daily-task-management/
│   ├── 03-master-library-and-routines/
│   ├── 04-rewards-and-locks/
│   ├── 05-calendar-and-audit/
│   └── 06-gamification-and-rules/
└── non-functional/                      # Calidad y Seguridad
    ├── security.md                      # Modelo de amenazas STRIDE y privacidad infantil
    └── quality-attributes.md            # SLOs, PWA Offline y usabilidad táctil
```

---

## 2. Matriz de Trazabilidad Completa (EARS ↔ BDD ↔ ADR ↔ Código)

| ID Requerimiento EARS | Descripción Resumida | Módulo | ADR Asociado | Escenario BDD (Validation) | Componente UI / Lógica Principal |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `[REQ-AUTH-001]` | Selector de Perfil y Botón Padres | `01-auth-and-profiles` | `ADR-0001` | Escenario: Entrada directa de un niño a su dashboard | `src/components/Profile/ProfileSelector.jsx` |
| `[REQ-AUTH-002]` | Entrada directa sin contraseña a niños | `01-auth-and-profiles` | `ADR-0001` | Escenario: Entrada directa de un niño a su dashboard | `src/components/Profile/ProfileSelector.jsx`, `src/context/AppContext.jsx` |
| `[REQ-AUTH-003]` | Teclado PIN de 4 dígitos para padres | `01-auth-and-profiles` | `ADR-0001` | Escenario: Acceso exitoso a Modo Padres mediante PIN | `src/components/Security/PinGateModal.jsx` |
| `[REQ-AUTH-004]` | Validación de PIN y apertura de Dashboard | `01-auth-and-profiles` | `ADR-0001` | Escenario: Acceso exitoso a Modo Padres mediante PIN | `src/components/Security/PinGateModal.jsx`, `src/components/Parent/ParentDashboard.jsx` |
| `[REQ-AUTH-005]` | Feedback visual y backoff ante PIN erróneo | `01-auth-and-profiles` | `ADR-0001` | Escenario: Intento de acceso parental con PIN erróneo / Bloqueo temporal tras 3 intentos fallidos | `src/components/Security/PinGateModal.jsx` |
| `[REQ-AUTH-006]` | Alta de nuevo hijo en el hogar | `01-auth-and-profiles` | `ADR-0001` | Escenario: Alta de un nuevo hijo / Selección de avatar SVG Kindred Play | `src/components/Parent/AddChildModal.jsx`, `src/components/Parent/HouseholdSettings.jsx`, `src/components/Common/IconPicker.jsx`, `src/components/Common/AppIcon.jsx` |
| `[REQ-AUTH-007]` | Gestión multi-tutor del hogar | `01-auth-and-profiles` | `ADR-0001` | Escenario: Alta de un nuevo tutor / Selección de avatar SVG Kindred Play | `src/components/Parent/AddTutorModal.jsx`, `src/components/Parent/HouseholdSettings.jsx`, `src/components/Common/IconPicker.jsx` |
| `[REQ-AUTH-008]` | Modificación de PIN maestro y nombre del hogar | `01-auth-and-profiles` | `ADR-0001` | Escenario: Actualización de PIN maestro | `src/components/Parent/HouseholdSettings.jsx` |
| `[REQ-AUTH-009]` | Recuperación de PIN por WebAuthn (Diferido — solo PIN habilitado) | `01-auth-and-profiles` | `ADR-0001` | Diferido en fase PIN-only | `src/components/Security/PinGateModal.jsx` |
| `[REQ-AUTH-010]` | Autenticación Google y sync multidispositivo (Firebase Auth + Firestore) | `01-auth-and-profiles` | `ADR-0001` | Escenario: Acceso Google y sincronización | `src/lib/firebase.js`, `src/components/Auth/AuthScreen.jsx`, `src/context/AppContext.jsx` |
| `[REQ-AUTH-011]` | Onboarding inicial limpio (tareas y plantillas vacías) | `01-auth-and-profiles` | `ADR-0001` | Escenario: Onboarding limpio sin datos demo | `src/components/Auth/FamilyOnboarding.jsx`, `src/data/initialData.js`, `src/context/AppContext.jsx` |
| `[REQ-AUTH-012]` | Invitación y unión de segundo padre/tutor por correo de Google | `01-auth-and-profiles` | `ADR-0001` | Escenario: Invitación y unión de segundo padre | `src/components/Parent/InviteParentModal.jsx`, `src/components/Auth/FamilyOnboarding.jsx`, `src/context/AppContext.jsx`, `firestore.rules` |
| `[REQ-TASK-001]` | Orden cronológico secuencial de tareas | `02-daily-task-management` | `ADR-0004` | Escenario: Reordenamiento secuencial de tareas por los padres | `src/components/Kid/KidDashboard.jsx`, `src/components/Parent/ChildDailyControlView.jsx` |
| `[REQ-TASK-002]` | Reordenamiento por padres (Drag & Drop) | `02-daily-task-management` | `ADR-0004` | Escenario: Reordenamiento secuencial de tareas por los padres | `src/components/Parent/ChildDailyControlView.jsx`, `src/context/AppContext.jsx` |
| `[REQ-TASK-003]` | Notas desplegables con instrucciones | `02-daily-task-management` | `ADR-0004` | Escenario: Visualización de nota explicativa desplegable | `src/components/Kid/KidDashboard.jsx`, `src/components/Parent/ChildDailyControlView.jsx` |
| `[REQ-TASK-004]` | Solicitud infantil "¡Ya la hice! 🚀" con confirmación y estado `incomplete_revoked` sin re-marcado | `02-daily-task-management` | `ADR-0001` | Escenario: Niño solicita visto bueno / Tarea incompleta muestra insignia clara | `src/components/Kid/KidDashboard.jsx`, `src/components/Common/ConfirmActionModal.jsx` |
| `[REQ-TASK-005]` | Aprobación parental en 1-clic (+Puntos) y toast `Deshacer` en `Día a Día` | `02-daily-task-management` | `ADR-0002` | Escenario: Padre aprueba tarea en 1-clic / Deshacer aprobación accidental | `src/components/Parent/ApprovalsHub.jsx`, `src/components/Parent/ChildDailyControlView.jsx`, `src/context/AppContext.jsx` |
| `[REQ-TASK-006]` | Rechazo de solicitud de tarea | `02-daily-task-management` | `ADR-0002` | Escenario: Padre rechaza solicitud de tarea | `src/components/Parent/ApprovalsHub.jsx` |
| `[REQ-TASK-007]` | Tareas exclusivas de control parental | `02-daily-task-management` | `ADR-0001` | Escenario: Tarea exclusiva de control parental | `src/components/Kid/KidDashboard.jsx`, `src/components/Parent/ChildDailyControlView.jsx` |
| `[REQ-TASK-008]` | Aprobación masiva de tareas pendientes | `02-daily-task-management` | `ADR-0002` | Escenario: Aprobación masiva de tareas pendientes | `src/components/Parent/ApprovalsHub.jsx` |
| `[REQ-TASK-009]` | Edición puntual de tarea (título bloqueado si vinculada a Biblioteca) | `02-daily-task-management` | `ADR-0004` | Escenario: Edición puntual con título bloqueado en tareas maestras | `src/components/Parent/ChildDailyControlView.jsx`, `src/context/AppContext.jsx` |
| `[REQ-TASK-010]` | Eliminación de tarea y normalización | `02-daily-task-management` | `ADR-0004` | Escenario: Normalización correlativa de orderIndex al eliminar tareas de la jornada | `src/components/Parent/ChildDailyControlView.jsx`, `src/context/AppContext.jsx` |
| `[REQ-TASK-011]` | Marcado flexible y completitud no lineal| `02-daily-task-management` | `ADR-0001` | Escenario: Marcado y completitud de tareas en orden no lineal / práctico | `src/components/Kid/KidDashboard.jsx`, `src/context/AppContext.jsx` |
| `[REQ-TASK-012]` | Preservación de enlace masterTaskId | `02-daily-task-management` | `ADR-0004` | Escenario: Preservación de masterTaskId y progresión de nivel al aprobar | `src/context/AppContext.jsx`, `src/components/Parent/ChildDailyControlView.jsx` |
| `[REQ-TASK-013]` | Puntajes libres y tareas obligatorias | `02-daily-task-management` | `ADR-0002` | Escenario: Tarea obligatoria bloquea canjes hasta aprobación | `src/components/Parent/TaskMasterModal.jsx`, `src/components/Kid/KidRewardStore.jsx` |
| `[REQ-TASK-014]` | Aviso rápido de tareas `unreviewed` | `02-daily-task-management` | `ADR-0003` | Escenario: Aviso rápido de tareas olvidadas al día siguiente | `src/components/Parent/ApprovalsHub.jsx`, `src/context/AppContext.jsx` |
| `[REQ-TASK-015]` | Etiqueta visual para tareas rápidas efímeras (`⚡ Solo hoy`) | `02-daily-task-management` | `ADR-0004` | Escenario: Tarea rápida efímera muestra insignia visual y reordenamiento mediante asa de 6 puntos | `src/components/Parent/QuickTaskModal.jsx`, `src/components/Parent/ChildDailyControlView.jsx`, `src/components/Kid/KidDashboard.jsx` |
| `[REQ-LIB-001]` | Banco central de tareas maestras | `03-master-library-and-routines` | `ADR-0004` | Escenario: Creación de tarea maestra con nota explicativa | `src/components/Parent/MasterLibrary.jsx` |
| `[REQ-LIB-002]` | Creación/Edición con notas e iconos SVG *Kindred Play* | `03-master-library-and-routines` | `ADR-0004`, `ADR-0005` | Escenario: Creación/Edición de tarea maestra / Selector IconPicker | `src/components/Parent/TaskMasterModal.jsx`, `src/components/Parent/MasterLibrary.jsx`, `src/components/Common/IconPicker.jsx`, `src/assets/iconBank/` |
| `[REQ-LIB-003]` | Constructor y edición de rutinas con reutilización e iconos SVG | `03-master-library-and-routines` | `ADR-0004`, `ADR-0005` | Escenario: Inyección/Edición de rutina / Selector IconPicker | `src/components/Parent/RoutineMasterModal.jsx`, `src/components/Parent/MasterLibrary.jsx`, `src/components/Common/IconPicker.jsx` |
| `[REQ-LIB-004]` | Orden secuencial en rutinas | `03-master-library-and-routines` | `ADR-0004` | Escenario: Inyección de rutina con detección preventiva de duplicado | `src/components/Parent/RoutineMasterModal.jsx` |
| `[REQ-LIB-005]` | Motor de programación temporal (6 modos)| `03-master-library-and-routines` | `ADR-0004` | Escenario: Programación temporal semanal en días fijos / Lunes a Viernes | `src/components/Parent/AssignMasterTaskModal.jsx` |
| `[REQ-LIB-006]` | Detección preventiva de duplicados | `03-master-library-and-routines` | `ADR-0004` | Escenario: Inyección de rutina con detección preventiva de duplicado | `src/components/Parent/DuplicateDetectionModal.jsx` |
| `[REQ-LIB-007]` | Visor interactivo de asignaciones activas | `03-master-library-and-routines` | `ADR-0004` | Escenario: Visor interactivo y apertura del diálogo contextual de desasignación | `src/components/Parent/MasterLibrary.jsx` |
| `[REQ-LIB-008]` | Desasignación/Pausa contextual por programación | `03-master-library-and-routines` | `ADR-0004` | Escenario: Desasignar solo por el día de hoy / Pausa temporal / Desasignación permanente | `src/components/Parent/UnassignOrPauseModal.jsx`, `src/components/Parent/MasterLibrary.jsx` |
| `[REQ-LIB-009]` | Inyección y programación temporal de rutina (6 modos) | `03-master-library-and-routines` | `ADR-0004` | Escenario: Inyección de rutina con duplicado / Programación temporal al inyectar rutina | `src/components/Parent/InjectRoutineModal.jsx`, `src/components/Parent/ScheduleModePicker.jsx`, `src/context/AppContext.jsx` |
| `[REQ-LIB-010]` | Tareas de rutina en catálogo general | `03-master-library-and-routines` | `ADR-0004` | Escenario: Visualización y disponibilidad de tareas de rutinas en el catálogo general | `src/components/Parent/MasterLibrary.jsx`, `src/context/AppContext.jsx` |
| `[REQ-REW-001]` | Catálogo de recompensas familiares | `04-rewards-and-locks` | `ADR-0002` | Escenario: Bloqueo temporal de un premio y visualización en la tienda del niño | `src/components/Parent/RewardManager.jsx` |
| `[REQ-REW-002]` | Definición y edición completa de premios (costo, icono SVG *Kindred Play*, proporcional, especial) | `04-rewards-and-locks` | `ADR-0002`, `ADR-0005` | Escenario: Canje exitoso / Edición completa / Icono SVG Kindred Play y `getIconLabel` | `src/components/Parent/RewardEditorModal.jsx`, `src/components/Parent/RewardManager.jsx`, `src/components/Common/IconPicker.jsx`, `src/components/Common/AppIcon.jsx`, `src/context/AppContext.jsx` |
| `[REQ-REW-003]` | Asignación de premios por destinatario | `04-rewards-and-locks` | `ADR-0002` | Escenario: Canje exitoso de premio por el niño y autorización del padre | `src/components/Parent/RewardEditorModal.jsx` |
| `[REQ-REW-004]` | Bloqueo temporal individual o múltiple con buscador | `04-rewards-and-locks` | `ADR-0002` | Escenario: Bloqueo temporal / Bloqueo múltiple con buscador y protección de ya bloqueados | `src/components/Parent/RewardLockModal.jsx`, `src/components/Parent/RewardSearchPicker.jsx`, `src/context/AppContext.jsx` |
| `[REQ-REW-005]` | Candado visual y cuenta regresiva | `04-rewards-and-locks` | `ADR-0005` | Escenario: Bloqueo temporal de un premio y visualización en la tienda del niño | `src/components/Kid/KidRewardStore.jsx` |
| `[REQ-REW-006]` | Solicitud de canje con confirmación infantil y apartado | `04-rewards-and-locks` | `ADR-0002` | Escenario: Canje exitoso por cupón y autorización del padre | `src/components/Kid/KidRewardStore.jsx`, `src/components/Common/ConfirmActionModal.jsx` |
| `[REQ-REW-007]` | Autorización de canje por cupón y débito de puntos | `04-rewards-and-locks` | `ADR-0002` | Escenario: Canje exitoso por cupón y autorización del padre | `src/components/Parent/ApprovalsHub.jsx`, `src/context/AppContext.jsx` |
| `[REQ-REW-008]` | Desbloqueo manual anticipado de premios | `04-rewards-and-locks` | `ADR-0002` | Escenario: Desbloqueo manual anticipado de una recompensa | `src/components/Parent/RewardManager.jsx` |
| `[REQ-REW-009]` | Cupones inmunes al corte, `Dar Cupón` con buscador, `Revertir`/`Eliminar` con toast `Deshacer` append-only e historial por fecha infantil | `04-rewards-and-locks` | `ADR-0002` | Escenario: Cupones persistentes / Toast Deshacer al Revertir y Eliminar / Mis Cupones Ganados con selector de fecha | `src/components/Parent/RewardManager.jsx`, `src/components/Parent/GrantCouponModal.jsx`, `src/components/Parent/RewardSearchPicker.jsx`, `src/components/Kid/KidRewardStore.jsx`, `src/context/AppContext.jsx`, `src/utils/dateFormat.js` |
| `[REQ-CAL-001]` | Navegación compacta por fecha (`Hoy` por defecto) y mapa mensual desplegable | `05-calendar-and-audit` | `ADR-0003` | Escenario: Mapa de calor tetracolor y navegación mensual | `src/components/Calendar/ParentCalendarAudit.jsx`, `src/utils/dateFormat.js` |
| `[REQ-CAL-002]` | Resumen de balance neto por fecha | `05-calendar-and-audit` | `ADR-0003` | Escenario: Mapa de calor tetracolor y navegación mensual | `src/components/Calendar/ParentCalendarAudit.jsx` |
| `[REQ-CAL-003]` | Validación retroactiva (Bono de Justicia)| `05-calendar-and-audit` | `ADR-0003` | Escenario: Validación retroactiva de una tarea olvidada (Bono de Justicia) | `src/components/Calendar/ParentCalendarAudit.jsx`, `src/context/AppContext.jsx` |
| `[REQ-CAL-004]` | Modificación de tarea aprobada (`Fue aprobada por error` o 4 opciones) | `05-calendar-and-audit` | `ADR-0003` | Escenario: Revocación / Opción "Fue aprobada por error" en días pasados | `src/components/Calendar/ParentCalendarAudit.jsx`, `src/components/Common/RevokeTaskModal.jsx`, `src/context/AppContext.jsx` |
| `[REQ-CAL-005]` | Reembolso idempotente de canjes erróneos con toast `Deshacer` | `05-calendar-and-audit` | `ADR-0003` | Escenario: Anulación y reembolso inmediato de un canje de premio / Candado y toast Deshacer | `src/components/Calendar/ParentCalendarAudit.jsx`, `src/context/AppContext.jsx`, `src/components/Common/ActionToast.jsx` |
| `[REQ-CAL-006]` | Corrección de bonos y sanciones pasadas con toast `Deshacer` | `05-calendar-and-audit` | `ADR-0002` | Escenario: Reversión de bono pasado / Reversión de sanción pasada / Candado y toast Deshacer | `src/components/Calendar/ParentCalendarAudit.jsx`, `src/context/AppContext.jsx`, `src/components/Common/ActionToast.jsx` |
| `[REQ-CAL-007]` | Calendario infantil de logros (Read-only, Hoy por defecto, selector de fecha y `Ver mes` desplegable sin premios) | `05-calendar-and-audit` | `ADR-0003` | Escenario: Modo solo lectura en calendario del niño | `src/components/Kid/KidCalendarAchievements.jsx`, `src/utils/dateFormat.js` |
| `[REQ-CAL-008]` | Separación estructural de sanciones | `05-calendar-and-audit` | `ADR-0003` | Escenario: Reversión de sanción pasada en el panel de auditoría | `src/components/Calendar/ParentCalendarAudit.jsx`, `src/context/AppContext.jsx` |
| `[REQ-CAL-009]` | Vista viva de hoy y preprogramación futura de tareas | `05-calendar-and-audit` | `ADR-0003` | Escenario: Botón Ir a Hoy y preprogramación futura / Materialización automática | `src/components/Calendar/ParentCalendarAudit.jsx`, `src/components/Parent/QuickTaskModal.jsx`, `src/context/AppContext.jsx` |
| `[REQ-CAL-010]` | Historial de Sucesos filtrado por fecha seleccionada | `05-calendar-and-audit` | `ADR-0003` | Escenario: Historial de Sucesos filtrado solo por fecha | `src/components/Calendar/ChildEventHistory.jsx`, `src/components/Calendar/ParentCalendarAudit.jsx`, `src/utils/dateFormat.js` |
| `[REQ-CAL-011]` | Fecha actual, Cupones Activos, Ajustes en header azul y faltantes en Inicio 360° | `05-calendar-and-audit` | `ADR-0003` | Escenario: Fecha actual / Cupones Activos en Inicio 360° y Ajustes en encabezado azul | `src/components/Parent/ParentDashboard.jsx`, `src/App.jsx`, `src/components/Calendar/ParentCalendarAudit.jsx`, `src/context/AppContext.jsx` |
| `[REQ-CAL-012]` | Candado de seguridad y toast `Deshacer` en auditoría de días pasados | `05-calendar-and-audit` | `ADR-0003` | Escenario: Candado de edición en auditoría de días pasados y toast Deshacer | `src/components/Calendar/ParentCalendarAudit.jsx`, `src/context/AppContext.jsx`, `src/components/Common/ActionToast.jsx` |
| `[REQ-GAM-001]` | Otorgamiento de bono instantáneo con puntaje libre | `06-gamification-and-rules` | `ADR-0002` | Escenario: Asignación de bono rápido / Bono con cantidad personalizada libre | `src/components/Parent/QuickPointsModal.jsx`, `src/components/Parent/RewardManager.jsx`, `src/context/AppContext.jsx` |
| `[REQ-GAM-002]` | Aplicación de sanción instantánea con puntaje libre y piso 0 | `06-gamification-and-rules` | `ADR-0002` | Escenario: Aplicación de sanción rápida / Sanción personalizada con advertencia de piso 0 | `src/components/Parent/QuickPointsModal.jsx`, `src/components/Parent/RewardManager.jsx`, `src/context/AppContext.jsx` |
| `[REQ-GAM-003]` | Política de acumulación continua | `06-gamification-and-rules` | `ADR-0002` | Escenario: Configuración de modo de acumulación continua | `src/components/Parent/HouseholdSettings.jsx`, `src/context/AppContext.jsx` |
| `[REQ-GAM-004]` | Política de canje diario obligatorio | `06-gamification-and-rules` | `ADR-0002` | Escenario: Expiración diaria de puntos sin auto-liquidación | `src/components/Parent/HouseholdSettings.jsx` |
| `[REQ-GAM-005]` | Política de reinicio semanal | `06-gamification-and-rules` | `ADR-0002` | Escenario: Preservación de puntos entre semana bajo política weekly_reset | `src/components/Parent/HouseholdSettings.jsx` |
| `[REQ-GAM-006]` | Nivel gamificado del niño | `06-gamification-and-rules` | `ADR-0002` | Escenario: Progresión de nivel mediante aprobación de tareas | `src/components/Kid/KidDashboard.jsx` |
| `[REQ-GAM-007]` | Configuración de auto-liquidación diaria | `06-gamification-and-rules` | `ADR-0002` | Escenario: Configuración de auto-liquidación de puntos al activar daily_reset | `src/components/Parent/HouseholdSettings.jsx`, `src/components/Parent/AutoLiquidationModal.jsx`, `src/context/AppContext.jsx` |
| `[REQ-GAM-008]` | Ejecución automática de cierre y catch-up | `06-gamification-and-rules` | `ADR-0002` | Escenario: Ejecución de auto-canje por cierre de jornada / Archivado automático | `src/context/AppContext.jsx` |

