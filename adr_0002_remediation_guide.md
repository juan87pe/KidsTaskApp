# Guía de Edición: Puntos Críticos a Corregir en ADR 0002

**Documento Objetivo:** [0002-transaction-ledger-and-points-rules.md](file:///c:/Users/juan8/antigravity/APP%20DE%20TAREAS%20INFANTILES/specs/adrs/0002-transaction-ledger-and-points-rules.md)  
**Origen:** Auditoría de Zoom Out (Etapa 5) documentada en [zoom_out_report.md](file:///c:/Users/juan8/antigravity/APP%20DE%20TAREAS%20INFANTILES/zoom_out_report.md)

---

### 1. Sección 2, Punto 2 (Línea 28) — Resolver la Doble Fuente de Verdad (Bloqueante)
* **Texto actual:** Afirma que `currentPoints` se calcula o sincroniza de modo que la suma de transacciones coincida exactamente con el saldo disponible.
* **Problema:** En el código, `currentPoints` es un entero mutable independiente y `transactions` es un log acumulativo. Cuando un día reinicia a 0 sin auto-liquidación, o cuando un saldo se frena en 0 (`Math.max(0, ...)`), la suma de transacciones diverge del saldo del niño.
* **Qué editar:** 
  - **Opción A (Recomendada por simplicidad):** Definir formalmente que toda alteración de balance (incluyendo expiraciones por reinicio diario/semanal) emite una transacción en el ledger (ej. tipo `points_expiration`), manteniendo la reconciliación matemática estricta.
  - **Opción B:** Aclarar que `child.currentPoints` es la billetera de estado operativo y `transactions` es un registro histórico de auditoría de eventos.

---

### 2. Sección 2, Punto 7 (Líneas 36–37) — Eliminar la Regla de "Puntos Consumidos vs. Expirados" (Bloqueante)
* **Texto actual:** *"Si una tarea aprobada en un día pasado cerrado se revoca bajo políticas daily_reset o weekly_reset, solo se debitarán del saldo de hoy los puntos que efectivamente fueron consumidos (canjeados o auto-liquidados)..."*
* **Problema:** Los puntos son fungibles. No existe contabilidad de inventario tipo UTXO o FIFO para saber si un canje gastó los puntos de la tarea A o de la tarea B. El código real en `AppContext.jsx` descarta esta regla y simplemente no toca `currentPoints` si el día está cerrado.
* **Qué editar:** Simplificar la regla: declarar que en días cerrados bajo políticas de reinicio, revocar una tarea reduce únicamente `totalPointsEarned` (progreso/nivel histórico), sin intentar debitar consumo fungible del saldo activo de hoy.

---

### 3. Sección 2, Punto 6 (Línea 35) — Retirar Detalles de Archivado de Calendario (Mayor)
* **Texto actual:** Describe la ruta de árbol `calendarHistory[dateStr][childId]` y el paso a estado `'missed'`.
* **Problema:** Caída de nivel de abstracción y mezcla de dominios. El ciclo de vida de asignaciones y calendario pertenece a ADR 0003 y Feature 05.
* **Qué editar:** Eliminar la especificación de estructura de `calendarHistory` de este ADR y dejar únicamente la mención a que las transacciones financieras del día se auditan con su fecha correspondiente.

---

### 4. Sección 2, Punto 1 (Línea 21) — Completar el Enum de Transacciones (Mayor)
* **Texto actual:** `'task_reward' | 'bonus' | 'penalty' | 'reward_redemption' | 'refund_reversal' | 'retroactive_adjustment'`.
* **Problema:** Si se permite el modo `daily_reset` o `weekly_reset` sin auto-liquidación, no existe transacción para registrar la expiración de puntos a 0. Además, el código emite cadenas como `audit_revoke` o `retroactive_task_reward`.
* **Qué editar:** Añadir `'points_expiration'` al catálogo formal de transacciones del ADR si se contemplan reinicios de saldo.

---

### 5. Sección 3, Mitigación 4 (Líneas 51–52) — Eliminar Compactación Especulativa (Menor / Nit)
* **Texto actual:** Propone compactación de base de datos para cuentas con más de 24 meses de uso.
* **Problema:** Especulación YAGNI en una aplicación móvil/PWA familiar.
* **Qué editar:** Suprimir el punto 4 de compactación histórica a 24 meses.
