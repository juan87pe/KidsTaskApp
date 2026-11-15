# ADR 0003: Calendario de Auditoría con Poder de Corrección Retroactiva

> **Estado:** Aceptado  
> **Fecha:** 2026-08-28 (Actualizado: 2026-11-14)  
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
3. **Validación Retroactiva (Bono de Justicia — Opción B2):** Si una tarea de un día anterior quedó en estado `uncompleted`, `missed` o `pending`, el padre dispone de un botón `[ ➕ Validar como Realizada Ahora ]`, que actualiza la tarea a `approved`, marca `isRetroactivelyModified = true`, recalcula `calendarHistory[date].netPoints` y emite una transacción `retroactive_adjustment` acreditando los puntos a `totalPointsEarned` **y** al saldo activo de hoy (`currentPoints`), incluso si la fecha pertenecía a un ciclo cerrado bajo `daily_reset` o `weekly_reset`, para que el esfuerzo del niño siempre sea recompensado.
4. **Revocación de Aprobación Errónea (Aislamiento de Ciclo Cerrado):** Si una tarea fue aprobada indebidamente en el pasado, el botón `[ 🔄 Modificar Validación / Desmarcar ]` revierte el estado a `missed`, marca `isRetroactivelyModified = true` y descuenta de `totalPointsEarned` (sin degradar el `level` ya ganado). Si el ciclo está abierto (`continuous` o ciclo vigente), descuenta de `currentPoints` con piso en `0`; si el ciclo ya cerró (`daily_reset` / `weekly_reset`), **no descuenta** del saldo activo de hoy.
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
