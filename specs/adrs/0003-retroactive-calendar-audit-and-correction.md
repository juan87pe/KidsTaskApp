# ADR 0003: Calendario de Auditoría con Poder de Corrección Retroactiva

> **Estado:** Aceptado  
> **Fecha:** 2026-08-28 (Actualizado: 2026-12-16 — v2.2 Unificación de Revocación en 4 Opciones y Aviso Rápido `unreviewed`)  
> **Decisores:** Equipo de Arquitectura KidsTaskApp  

---

## 1. Contexto y Problema

En la vida familiar real, los padres con frecuencia olvidan validar una tarea antes de que termine el día, o validan una tarea por error creyendo que estaba terminada cuando no lo estaba, o autorizan un canje de premio que luego no se realiza (ej. *"salida al parque suspendida por lluvia"*). Las aplicaciones tradicionales bloquean los días pasados impidiendo correcciones o generan descuadres en los balances.

### Metas y No-Metas
- **Metas:** Auditoría por fecha con mapa de calor tetracolor, corrección retroactiva justa (Opción B2 Bono de Justicia + aislamiento de revocaciones en ciclos cerrados) y reembolsos idempotentes.
- **No-Metas:** Permitir que el rol `child` modifique o anule registros históricos.

---

## 2. Decisión

Se diseña el módulo **Calendario y Auditoría con Corrección Retroactiva** (`ParentCalendarAudit`):
1. **Navegación Histórica Completa:** El padre puede seleccionar cualquier fecha pasada (`YYYY-MM-DD`) en el mini-calendario con mapa de calor (🟢 Verde, 🟡 Amarillo, 🔴 Rojo, ⚪ Gris).
2. **Separación Estructural de Sanciones y Bonos:** Las sanciones no deben representarse como tareas con puntos negativos dentro del array `tasks`. El esquema de cada fecha histórica segrega:
   - `tasks`: Tareas programadas con puntos positivos (`points > 0`).
   - `bonuses`: Bonos otorgados en la fecha.
   - `penaltiesList` y `penalties`: Sanciones aplicadas en la fecha.
   - `redemptions`: Premios canjeados en la fecha.
3. **Validación Retroactiva y Aviso Rápido de Tareas `unreviewed` (Bono de Justicia):** Las tareas marcadas por el niño (`requested`) que quedaron sin visto bueno al cierre se archivan como `unreviewed` y se presentan en un **Aviso Rápido** al día siguiente para aprobación/rechazo en 1-clic. En el calendario, cualquier tarea `unreviewed`, `missed`, `uncompleted` o `pending` puede validarse retroactivamente acreditando los puntos al ciclo activo de hoy (`currentPoints`), o compensarse mediante un **Bono de puntos** o la **entrega directa de un Cupón**.
4. **Revocación Unificada de Tarea Mal Realizada o Incompleta (4 Opciones):** Al reportar una tarea aprobada (hoy o en historial) como mal realizada o incompleta, el padre elige entre: (a) **Tarea de Reparación (`0 pts`, obligatoria, misma u otra)** que bloquea canjes hasta completarse, (b) **Eliminar un Cupón aún no utilizado**, (c) **Descontar puntos del ciclo actual** (bloqueado con advertencia si `availablePoints < task.points` para garantizar cero saldo negativo), o (d) **Solo registro histórico sin penalización**. En los 4 casos la tarea queda marcada permanentemente como `incomplete_revoked` con resolución y tutor responsable.
5. **Reembolso Idempotente de Canje de Premio:** Si un premio fue canjeado en una fecha pasada, el botón `[ ↩️ Anular y Reembolsar Canje ]` (disponible únicamente si `isRefunded === false`) marca la transacción original como `isReversed = true`, asigna `isRefunded = true` en el historial e inyecta una transacción compensatoria de tipo `refund_reversal`, reintegrando los puntos inmediatamente al niño.
6. **Corrección de Bonos y Sanciones Pasadas:** El padre puede anular una sanción o bono erróneo del pasado, recalculando el `currentPoints`, `netPoints` y el estado del mapa de calor de esa fecha.
7. **Calendario Infantil Gamificado (Solo Lectura):** Los niños disponen de una versión visual simplificada con estrellas y logros para reforzar su autoestima, sin controles de edición.

---

## 3. Alternativas Consideradas

| Alternativa | Descripción | Razón de Rechazo |
| :--- | :--- | :--- |
| **Bloquear días cerrados (solo lectura)** | Impedir cualquier edición tras medianoche. | Aumenta la fricción familiar cuando los padres olvidan revisar antes de dormir. |
| **Descontar del saldo de hoy ante cualquier error pasado** | Restar puntos hoy por errores de días ya caducados o auto-liquidados. | Genera deuda retroactiva y percepción de doble castigo en niños de 5–14 años. |

---

## 4. Consecuencias, Riesgos y Límites

### Positivas:
- **Adaptación a la Realidad Parental:** Elimina el estrés de tener que cerrar o validar el día antes de medianoche.
- **Justicia y Transparencia:** Compensa el esfuerzo olvidado (Opción B2) y evita deuda punitiva en ciclos cerrados.

### Riesgos y Mitigaciones:
- *Riesgo:* Saldo negativo o inconsistente al revocar una tarea cuyos puntos ya fueron gastados en modo `continuous` o ciclo activo.
- *Mitigación:* El reducer de ledger aplica piso mínimo `0` por movimiento (`Math.max(0, acc + points)`) y muestra un aviso claro al tutor sin generar deuda negativa.
