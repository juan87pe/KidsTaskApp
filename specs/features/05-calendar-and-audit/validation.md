# Matriz de Validación y Criterios BDD: 05. Calendario y Corrección Retroactiva

> **Módulo:** `05-calendar-and-audit`  
> **Formato:** Gherkin / BDD vinculado a Requerimientos EARS  

---

## 1. Escenarios de Validación BDD

### Escenario: Mapa de calor tetracolor y navegación mensual [REQ-CAL-001] [REQ-CAL-002] (`TASK-CAL-01`)
```gherkin
Dado que el padre accede a "ParentCalendarAudit"
Cuando navega entre meses usando los controles anterior/siguiente y selecciona una fecha del historial
Entonces los días muestran su indicador correspondiente: verde (100%), amarillo (parcial), rojo (sanciones o tareas omitidas) o gris (sin tareas)
Y el panel derecho muestra el resumen neto del día (puntos ganados, penalizaciones y canjes).
```

### Escenario: Validación retroactiva de una tarea olvidada (Bono de Justicia) [REQ-CAL-003] (`TASK-CAL-02`)
```gherkin
Dado que el día "2026-08-20" (ciclo cerrado) Mateo tenía la tarea "Recoger juguetes" (+15 ⭐) con estado "missed"
Y Mateo cuenta con un saldo actual de 50 puntos ⭐
Cuando el padre navega en el calendario al "20 de Agosto de 2026"
Y habilita "Habilitar Edición de Auditoría" confirmando en el modal
Y pulsa el botón "[ ➕ Validar como Realizada Ahora (+15) ]"
Entonces la tarea cambia su estado a "approved" y se marca "isRetroactivelyModified = true"
Y se genera una transacción "retroactive_adjustment" por +15 puntos acreditada al ciclo activo de hoy
Y el saldo actual de Mateo se incrementa inmediatamente a 65 puntos ⭐.
```

### Escenario: Revocación de una tarea aprobada por error en modo continuo o ciclo abierto [REQ-CAL-004] (`TASK-CAL-02`)
```gherkin
Dado que el hogar opera en modo "continuous" y en el día "2026-08-22" la tarea "Leer 20 mins" (+20 ⭐) fue aprobada por error
Y Mateo cuenta con un saldo actual de 80 puntos ⭐
Cuando el padre habilita "Habilitar Edición de Auditoría" confirmando en el modal
Y pulsa "[ 🔄 Modificar Validación / Desmarcar ]" en la vista del día 22
Entonces la tarea pasa a estado "missed"
Y se emite un asiento compensatorio "retroactive_adjustment" de -20 puntos
Y el saldo de Mateo se recalcula en 60 puntos ⭐ sin degradar su nivel alcanzado.
```

### Escenario: Anulación y reembolso inmediato de un canje de premio [REQ-CAL-005]
```gherkin
Dado que el día de ayer se autorizó un canje de "30 mins de Consola" (-100 ⭐) a Mateo
Y el saldo actual de Mateo es de 20 puntos ⭐
Cuando el padre habilita "Habilitar Edición de Auditoría" confirmando en el modal
Y pulsa "[ ↩️ Anular y Reembolsar Canje ]" en el panel del día anterior
Entonces la transacción original se marca como "isReversed = true"
Y se crea una transacción compensatoria de tipo "refund_reversal" por +100 puntos
Y el saldo de Mateo pasa inmediatamente a 120 puntos ⭐.
```

### Escenario: Modo solo lectura en calendario del niño [REQ-CAL-007]
```gherkin
Dado que el niño "Mateo" ingresa a la pantalla "Mi Calendario de Logros"
Entonces se abre por defecto en la fecha actual ("Hoy") mostrando las tareas vivas de hoy y sus puntos ganados
Y el calendario mensual aparece colapsado bajo el botón "Ver mes ▾"
Y no se muestra la sección "Premios disfrutados" (separación total con la sección Premios)
Cuando pulsa "Ver mes ▾"
Entonces se despliega el mes real correspondiente con estados 🟢/🟡/🔴/⚪ y mini-leyenda sin fechas hardcodeadas
Cuando cambia de fecha con las flechas o el selector de fecha a un día pasado
Entonces visualiza las tareas y puntos de ese día junto con el botón rápido "Hoy" para volver
Y la interfaz no presenta botones de edición, validación ni modificación de saldo.
```

### Escenario: Reversión de sanción pasada en el panel de auditoría [REQ-CAL-006] [REQ-CAL-008]
```gherkin
Dado que en el día "2026-08-23" Mateo tiene registrada una sanción de -10 puntos en "penaltiesList"
Y el saldo actual de Mateo es de 150 puntos
Cuando el padre habilita "Habilitar Edición de Auditoría" confirmando en el modal
Y pulsa "Anular Sanción (+10)" en la sección de sanciones de ese día
Entonces la sanción se marca como "isReversed: true"
Y se emite una transacción de tipo "retroactive_adjustment" por +10 puntos
Y el saldo de Mateo se incrementa inmediatamente a 160 puntos
Y el resumen de penalizaciones del día se actualiza a 0 puntos.
```

### Escenario: Idempotencia en el reembolso de un canje de premio [REQ-CAL-005]
```gherkin
Dado que un canje de premio ya fue reembolsado y figura con "isRefunded: true"
Cuando el padre inspecciona el detalle del día en el calendario
Entonces la tarjeta del canje muestra la insignia de "Reembolsado"
Y el botón de reembolso ya no se encuentra disponible, impidiendo acreditar puntos por duplicado.
```

### Escenario: Reversión de bono pasado en el panel de auditoría [REQ-CAL-006] (`TASK-CAL-05`)
```gherkin
Dado que en el día "2026-08-23" Mateo tiene registrado un bono de +15 puntos en "bonuses"
Cuando el padre habilita "Habilitar Edición de Auditoría" confirmando en el modal
Y pulsa "Anular Bono (-15)" en la sección de bonos de ese día
Entonces el bono se marca como "isReversed: true"
Y se emite una transacción "retroactive_adjustment" por -15 puntos
Y el balance neto del día se recalcula automáticamente.
```

### Escenario: Revocación unificada en 4 opciones ante tarea mal realizada o incompleta y guarda cero saldo negativo [REQ-CAL-004]
```gherkin
Dado que una tarea de 20 puntos fue aprobada y luego se descubre mal realizada o incompleta
Cuando el padre abre el modal de revocación y Mateo solo tiene 5 puntos disponibles hoy
Entonces la opción "Descontar 20 puntos del ciclo actual" queda bloqueada advirtiendo que generaría saldo negativo
Y el padre puede elegir: (1) Tarea de reparación de 0 pts obligatoria (la misma u otra), (2) Eliminar un cupón activo aún no utilizado, o (4) Solo registro histórico sin penalización
Y en todos los casos la tarea queda marcada permanentemente en historial como "incomplete_revoked" con resolución y tutor responsable.
```

### Escenario: Opción "Fue aprobada por error" en días pasados del Calendario [REQ-CAL-004]
```gherkin
Dado que el padre habilita "Habilitar Edición de Auditoría" en una fecha pasada con una tarea aprobada
Cuando pulsa "Modificar Validación / Desmarcar" y elige "Fue aprobada por error"
Entonces la tarea vuelve a estado "missed" sin mostrarse como "Mal realizada / Incompleta"
Y se registra un asiento compensatorio en el ledger con piso mínimo 0.
```

### Escenario: Botón Ir a Hoy y preprogramación de tareas en fechas futuras desde el calendario [REQ-CAL-001] [REQ-CAL-009]
```gherkin
Dado que el padre se encuentra en "ParentCalendarAudit"
Cuando pulsa "Ir a Hoy"
Entonces el calendario muestra el mes actual y las tareas vivas de hoy para el hijo seleccionado
Cuando selecciona una fecha futura del calendario
Entonces se abre la vista "Programación de Día Futuro" con vista previa de tareas recurrentes
Y puede preprogramar una tarea puntual, desde Biblioteca o una Rutina, ver el indicador "N prog." en la fecha y eliminar tareas programadas
Y el sistema rechaza intentar preprogramar tareas en fechas pasadas.
```

### Escenario: Materialización automática de tareas preprogramadas al cambiar de día [REQ-CAL-009]
```gherkin
Dado que existe una tarea preprogramada en "scheduledTasks" para la fecha actual y "lastResetDate" corresponde al día anterior
Cuando se ejecuta "executeDailyReset" (o el catch-up automático al iniciar)
Entonces la tarea aparece en "todayAssignments" con sus puntos, obligatoriedad y nota
Y se retira de "scheduledTasks" para evitar duplicados.
```

### Escenario: Historial de Sucesos unificado por niño dentro de Calendario con filtros [REQ-CAL-010]
```gherkin
Dado que el padre accede a "Calendario" y pulsa la pestaña "Historial de Sucesos"
Entonces se muestra la línea de tiempo unificada del niño seleccionado incluyendo tareas, bonos, sanciones, canjes y cupones (emitidos, utilizados y eliminados)
Cuando selecciona el filtro "Cupones"
Entonces se muestran únicamente los eventos de cupones de ese niño.
```

### Escenario: Fecha actual y salto directo desde tareas faltantes de Inicio 360° al día exacto en Calendario [REQ-CAL-011]
```gherkin
Dado que existen tareas "missed" y "unreviewed" de días anteriores en "calendarHistory"
Cuando el padre visualiza "Inicio 360°"
Entonces el encabezado muestra la fecha local del día actual
Y la sección "Auditoría & Calendario Histórico" muestra de forma compacta únicamente esas tareas faltantes con su fecha, hijo y etiqueta ("Sin revisar" o "No realizada")
Cuando el padre pulsa una de esas tareas
Entonces se abre "Calendario" en el mes, día e hijo exactos de dicha tarea.
```

### Escenario: Cupones Activos en Inicio 360°, Ajustes en encabezado azul e Historial filtrado solo por fecha [REQ-CAL-010] [REQ-CAL-011]
```gherkin
Dado que Mateo tiene 6 cupones activos (uno del 20-08-2026 y cinco de hoy)
Cuando el padre ingresa a "Inicio 360°"
Entonces el botón "Ajustes del Hogar" aparece únicamente en el encabezado azul alineado con el contenido
Y debajo de "Restricciones de Premios Activas" aparece "Cupones Activos" mostrando 5 y el aviso "y 1 más..." con botón "Gestionar"
Cuando abre "Calendario" → "Historial de Sucesos"
Entonces se muestran únicamente los sucesos de la fecha seleccionada (hoy por defecto, en formato DD-MM-AAAA y hora local).
```

### Escenario: Candado de edición en auditoría de días pasados y toast Deshacer en reembolso / anulación [REQ-CAL-005] [REQ-CAL-006] [REQ-CAL-012]
```gherkin
Dado que el padre selecciona una fecha pasada con tareas, bonos, sanciones y canjes en "ParentCalendarAudit"
Entonces los botones de modificación de tareas pasadas, anulación de bonos/sanciones y reembolso de canjes aparecen deshabilitados por defecto
Cuando el padre pulsa "Habilitar Edición de Auditoría" y confirma en el modal
Entonces dichos botones se activan y aparece el control "Bloquear Edición"
Cuando reembolsa un canje (o anula un bono o sanción) y confirma
Entonces se muestra un toast con botón "Deshacer" durante 6 segundos
Y al pulsar "Deshacer", el movimiento se revierte mediante asiento compensatorio en el ledger restaurando el estado previo
Y al cambiar de fecha o de hijo, el modo de edición vuelve a bloquearse automáticamente.
```
