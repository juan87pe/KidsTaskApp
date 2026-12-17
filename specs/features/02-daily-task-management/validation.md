# Matriz de Validación y Criterios BDD: 02. Gestión Diaria y Aprobaciones

> **Módulo:** `02-daily-task-management`  
> **Formato:** Gherkin / BDD vinculado a Requerimientos EARS  

---

## 1. Escenarios de Validación BDD

### Escenario: Niño solicita visto bueno para una tarea completada [REQ-TASK-004]
```gherkin
Dado que el niño "Mateo" tiene asignada la tarea "Hacer la cama" (+20 ⭐) con estado "pending"
Cuando Mateo pulsa el botón "¡Ya la hice! 🚀" en su dashboard
Entonces el estado de la tarea cambia a "requested"
Y el botón es reemplazado por la píldora "Esperando a papá/mamá ⏳"
Y la tarea aparece en el "Centro de Aprobaciones" de los padres.
```

### Escenario: Padre aprueba tarea en 1-clic y se acreditan los puntos [REQ-TASK-005]
```gherkin
Dado que Mateo tiene un saldo de 100 puntos ⭐
Y tiene una solicitud pendiente de "Hacer la cama" (+20 ⭐)
Cuando el padre pulsa "Aprobar (+20) ✔️" en el Centro de Aprobaciones
Entonces el estado de la tarea pasa a "approved"
Y se genera una transacción de tipo "task_reward" por +20 puntos
Y el saldo de Mateo se actualiza a 120 puntos ⭐
Y se dispara una animación de confeti en la pantalla.
```

### Escenario: Reordenamiento secuencial de tareas por los padres [REQ-TASK-001] [REQ-TASK-002]
```gherkin
Dado que Mateo tiene asignadas las tareas en orden:
  | 1 | Hacer la cama        |
  | 2 | Desayunar saludable  |
  | 3 | Deberes Escolares    |
Cuando el padre arrastra o pulsa la flecha para mover "Deberes Escolares" a la posición 1
Entonces el sistema actualiza los "orderIndex" correspondientes
Y al abrir la vista de Mateo, "Deberes Escolares" se muestra en la primera posición.
```

### Escenario: Visualización de nota explicativa desplegable [REQ-TASK-003]
```gherkin
Dado que la tarea "Deberes Escolares" tiene la nota: "Página 45 del libro de matemáticas"
Cuando el niño o el padre pulsa "[ ℹ️ Ver detalle / nota ▾ ]"
Entonces se despliega un panel suave con el texto íntegro de la nota
Y al volver a pulsar se colapsa nuevamente.
```

### Escenario: Aprobación masiva de tareas pendientes [REQ-TASK-008]
```gherkin
Dado que existen 3 tareas solicitadas por validar con un valor combinado de 60 puntos ⭐
Cuando el padre pulsa el botón flotante "Aprobar Todas las Tareas (3) 🚀"
Entonces las 3 tareas quedan en estado "approved"
Y se acreditan los 60 puntos de forma inmediata en el saldo de los niños correspondientes.
```

### Escenario: Marcado y completitud de tareas en orden no lineal / práctico [REQ-TASK-004] [REQ-TASK-011]
```gherkin
Dado que Mateo tiene asignadas para hoy en orden secuencial:
  | 1 | Hacer la cama        (pending) |
  | 2 | Desayunar saludable  (pending) |
  | 3 | Deberes Escolares    (pending) |
Cuando Mateo realiza primero sus tareas escolares y pulsa "¡Ya la hice! 🚀" en "Deberes Escolares"
Entonces "Deberes Escolares" cambia su estado a "requested"
Y las tareas "Hacer la cama" y "Desayunar saludable" permanecen en estado "pending" sin verse bloqueadas
Y el sistema permite al padre validar "Deberes Escolares" sin requerir que las anteriores hayan sido completadas.
```

### Escenario: Normalización correlativa de orderIndex al eliminar tareas de la jornada [REQ-TASK-010]
```gherkin
Dado que Mateo tiene 4 tareas asignadas con orderIndex "1, 2, 3, 4"
Cuando el padre elimina la tarea con orderIndex 2 desde la Ficha Diaria
Entonces las tareas restantes se recalculan automáticamente con orderIndex "1, 2, 3" sin huecos
Y al agregar una nueva tarea rápida, esta toma el orderIndex 4 sin generar colisiones numéricas.
```

### Escenario: Padre rechaza solicitud de tarea [REQ-TASK-006] (`TASK-TASK-05`)
```gherkin
Dado que Mateo tiene una tarea "Tender la cama" (+20 ⭐) en estado "requested"
Cuando el padre pulsa "Rechazar ✕" en el Centro de Aprobaciones
Entonces el estado vuelve a "pending" para que Mateo pueda reintentarla
Y el saldo de puntos de Mateo permanece sin cambios.
```

### Escenario: Tarea exclusiva de control parental [REQ-TASK-007] (`TASK-TASK-04`)
```gherkin
Dado que Mateo tiene asignada la tarea "Tomar medicina" con "approvalMode: parent_only"
Cuando Mateo visualiza su dashboard infantil
Entonces la tarea muestra la leyenda "Marcado por Padres 👨‍👩‍👦" y no muestra el botón "¡Ya la hice! 🚀".
```

### Escenario: Edición puntual de tarea para hoy sin alterar catálogo maestro [REQ-TASK-009] (`TASK-TASK-06`)
```gherkin
Dado que Mateo tiene asignada hoy la tarea "Leer 15 min" (+15 ⭐) vinculada a la tarea maestra "mt-leer"
Cuando el padre edita la tarea de hoy a "Leer 30 min" (+25 ⭐) en la Ficha Diaria
Entonces la instancia de hoy muestra "Leer 30 min" (+25 ⭐)
Y la plantilla "mt-leer" en la Biblioteca Maestra conserva intactos "Leer 15 min" y 15 puntos.
```

### Escenario: Preservación de masterTaskId y progresión de nivel al aprobar [REQ-TASK-005] [REQ-TASK-012]
```gherkin
Dado que Mateo tiene asignada una tarea diaria proveniente de la plantilla maestra "mt-1"
Cuando el padre aprueba dicha tarea
Entonces la tarea conserva su propiedad "masterTaskId: mt-1"
Y el total histórico "totalPointsEarned" de Mateo se incrementa con el valor de la tarea
Y su nivel gamificado se recalcula automáticamente según el total histórico de tareas aprobadas.
```

### Escenario: Tarea obligatoria bloquea canjes hasta aprobación [REQ-TASK-013]
```gherkin
Dado que Mateo tiene 150 puntos ⭐ y tiene asignada la tarea obligatoria "Ordenar escritorio" en estado "pending"
Cuando Mateo intenta solicitar el canje de un premio de 80 puntos en la tienda
Entonces el sistema bloquea el canje indicando las tareas obligatorias pendientes
Y una vez que el padre aprueba "Ordenar escritorio", Mateo puede solicitar el canje normalmente.
```

### Escenario: Aviso rápido de tareas olvidadas al día siguiente [REQ-TASK-014]
```gherkin
Dado que ayer Mateo marcó "Lavarse los dientes" (+10 ⭐) como realizada ("requested") y el padre no alcanzó a revisarla antes del cierre
Cuando el sistema ejecuta el cierre diario ("executeDailyReset")
Entonces la tarea queda archivada con estado "unreviewed" (distinto de "missed")
Y al día siguiente aparece la tarjeta de "Aviso Rápido" en el Centro de Aprobaciones
Y cuando el padre pulsa "Aprobar (+10)", los 10 puntos se acreditan inmediatamente al saldo de hoy.
```

