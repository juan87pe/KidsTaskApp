# Goldfish Review Report — Round 1 (specs/, 29 documentos)

Estado: **Round 2 completa (87/87 `APPROVED`, 0 hallazgos pendientes)** — Especificaciones (`specs/`), implementación (`src/`) y pruebas BDD (`src/test/`, 47/47 tests pasando, `vite build` limpio) sincronizados y verificados bajo metodología Spec-Anchored.
Reportes verbatim de cada revisor: `C:\Users\juan8\.gemini\antigravity\brain\f9612d01-c1aa-44f2-9943-19bc7b9493a8\reviews\<doc>.md` (IDs `<revisor>-1-<n>` = orden de aparición en cada archivo).

> Nota: el reporte previo de ADR 0002 (2026-11-12, resuelto) queda sustituido por este.

## Revisores por grupo
| Grupo | Documentos | Revisores |
|---|---|---|
| A | constitution, ADR 0001–0005, 01–06 spec.md, quality-attributes, security | design, structural, style |
| B | 01–06 plan.md | implementation-readiness, codebase-details, structural |
| C | index, entities.schema.json, state-and-events.contract, 01–06 validation.md | codebase-details, structural, style |

## ESCALATE (requieren decisión tuya; contradicciones entre specs y/o código)
1. **E-1 Revocación en ciclos cerrados:** ADR 0002/0003 + contrato (no tocar `currentPoints`) vs `05/spec.md` REQ-CAL-004 punto 4 y REQ-CAL-005 punto 4 (debitar/acreditar hoy). Código: `isClosed` se pone también en modo `continuous`.
2. **E-2 Rol `child` vs `kid`:** specs/AGENTS.md dicen `child`; código usa `kid`/`profile_select`. ¿Cambiar spec o código?
3. **E-3 `scheduleType` 5 vs 6 modos (`weekdays`):** specs dicen 5; schema, contrato, seed y AppContext tienen 6; `UnassignOrPauseModal` no tiene rama `weekdays` (0 opciones).
4. **E-4 Funcionalidad especificada pero no implementada:** Drag & Drop y edición puntual (REQ-TASK-002/009), cuenta regresiva de bloqueo (REQ-REW-005), mapa de calor de 4 colores/navegación de meses (REQ-CAL-001), WebAuthn real (REQ-AUTH-009; hoy el botón de huella entra directo a reset de PIN), ejecución automática de `executeDailyReset` a las 23:59:59/catch-up (nadie lo invoca), `points_expiration`. ¿Implementar en `src/` o reducir el alcance en `specs/`?
5. **E-5 Modelo de balance:** ADR 0002 exige `currentPoints` derivado del ledger (reducer puro); el código lo muta directamente y el seed tiene `transactions: []`. ¿Actualizar ADR o refactorizar código?
6. **E-6 Backend/PWA/Firestore:** specs asumen Firestore, PWA offline y cola de eventos; `package.json` no tiene Firebase ni PWA. ¿Alcance v1.0 solo local?
7. **E-7 Seguridad de cliente:** PIN en texto plano, sin throttling (spec dice "retardo progresivo"), sin guardas `activeRole` en AppContext, PIN demo visible. ¿Especificar como límite de confianza o implementar?
8. **E-8 Nombres de campos:** `availableFor`/`lockDuration` vs `targetChildId`; `note` vs `description`; `avatar` vs `avatarUrl`; roles de tutor (`'Administrador'` vs `admin`); `todayAssignments` vs `dailyAssignments`; `orderIndex` 0-based vs 1-based; estados `missed` vs `uncompleted`.

## Hallazgos sistémicos → PROPOSE FIX (aplicables sin ambigüedad tras tu OK)
- **Grupo A (14 docs):** añadir `Planteamiento del Problema`, `Metas/No-Metas`, `Arquitectura Propuesta`, `Alternativas Consideradas` (excepto ADR 0002), `Riesgos y Límites`; calibrar claims ("100% trazable", "inmutable", "Robusta", "Imposibilidad de manipulación", "COPPA compliance"); corregir EARS (REQ-GAM-003..008, REQ-AUTH-001/009) y quitar jerga de marketing.
- **Grupo B (6 planes):** añadir `Target Scope & File Boundary` (Create/Modify/Delete con rutas `src/...`), fases con checkpoints, pasos accionables por archivo, `Test Plan`, etiquetas `[REQ-*]`; reabrir `[x]` prematuros; corregir nombres de funciones (`selectKidProfile`, `openParentGate`, `verifyPin`, `applyQuickPoints`, `moveTaskOrder`, `markTaskAsRequestedByKid`, `assignMasterTaskToChild`, `refundRedemption(redemptionId, childId, dateStr)`…) y `todayAssignments`.
- **Grupo C:** `index.md` — reemplazar los 9 escenarios BDD inexistentes (AUTH-007/008, TASK-006/007/009, CAL-001/002/006, GAM-004), usar títulos exactos, rutas `src/...`, quitar "100%/Completa"; `entities.schema.json` — añadir `properties` raíz, `PendingRedemption`, `isClosed`, `category`, `skippedToday`, `pauseDays`, `lockDuration`, `$defs`, formatos de fecha, `additionalProperties`; `contract` — alinear con la API real de `AppContext` (no event bus), estados, `scheduleDetails`, firmas; `validation.md` (01–06) — añadir escenarios faltantes (AUTH-007/008, CAL-001/002/bonos, GAM-004, TASK-006/007/009), casos negativos, trazabilidad a plan, sintaxis Gherkin y unificar notación.
- **Tests (`src/test`, hallazgos de codebase):** `02` tiene guarda no-op (`if (bulkButton)`) y aserciones tautológicas (`>= 0`); `05`/`06` no verifican ledger, `totalPointsEarned` ni nivel.

## Bugs de código detectados (fuera de specs; solo con tu aprobación)
`ProfileSelector.jsx:112` compara `'cumulative'`; seeds de `level` inconsistentes con `calculateLevel`; `saveChild` no inicializa `totalPointsEarned`; tipos de transacción inválidos (`audit_revoke`, `retroactive_task_reward`, `reversal`); `RewardLockModal` con fechas `2026-08-*` fijas; `toggleRewardLock` pisa `null` de "Indefinido"; `authorizeRedemption` con actor fijo y sin registrar en `calendarHistory`; `executeDailyReset` no pasa tareas a `missed`, suma `netPoints` en reejecución; `masterTaskId` perdido en tareas creadas al vuelo; pausas/omisiones nunca expiran (`isPaused`/`skippedToday` booleanos).

## DECLINE
Nits puramente de formato (espacios en tablas, comas finales en encabezados, espacios en blanco en bloques mermaid) se aplicarán solo si eliges `auto accept`.
