# ADR 0004: Biblioteca Maestra, Constructor de Rutinas y Detección de Duplicados

> **Estado:** Aceptado  
> **Fecha:** 2026-08-28 (Actualizado: 2026-11-14)  
> **Decisores:** Equipo de Arquitectura KidsTaskApp  

---

## 1. Contexto y Problema

Las familias repiten decenas de tareas a lo largo de la semana. Forzar a los padres a escribir tareas desde cero todos los días genera abandono de la app. Además, al armar rutinas (ej. *"Rutina Mañana"*), los padres necesitan reusar tareas existentes y definir el orden secuencial de ejecución. Por último, asignar una rutina no debe duplicar accidentalmente tareas que el niño ya tenía programadas para hoy, a menos que sea una intención explícita (ej. lavarse los dientes dos veces al día).

### Metas y No-Metas
- **Metas:** Desacoplar catálogo maestro y ejecución diaria, soportar 6 modalidades de programación temporal (incluyendo `weekdays`), prevenir duplicados accidentales y expirar pausas/omisiones por fecha.
- **No-Metas:** Sincronización bidireccional retroactiva (editar una plantilla maestra no altera tareas ya completadas en el historial).

---

## 2. Decisión

Se adopta un **Modelo de Catálogo Desacoplado con Motor de Programación Temporal y Detección Preventiva**:
1. **Banco de Tareas Maestras (`masterTasks`):** CRUD centralizado con título, puntos predeterminados, modo de aprobación, icono y descripción/instrucciones opcionales.
2. **Constructor de Rutinas (`masterRoutines`):** Permite ensamblar paquetes de tareas reutilizando elementos del banco de tareas o creando nuevos al vuelo, asignando un `orderIndex` secuencial a cada una.
3. **Motor de Programación Temporal:** Permite programar cualquier tarea o rutina bajo 6 modalidades:
   - *Hoy (Día actual)* (`today`).
   - *Diaria continua* (`daily`).
   - *Lunes a Viernes* (`weekdays`).
   - *Semanal (Días fijos `[L][M][X][J][V][S][D]`)* (`weekly`).
   - *Fecha específica (`YYYY-MM-DD`)* (`specific_date`).
   - *Rango de fechas / Período (`fechaInicio` a `fechaFin`)* (`date_range`).
4. **Visor de Asignaciones en Tiempo Real:** Al pulsar cualquier tarea o rutina de la biblioteca, se muestran los hijos que la tienen asignada, sus reglas de recurrencia (`scheduleType`, `scheduleDetails`, `scheduleText`) y opciones de modificar/pausar.
5. **Evaluación de Vigencia Temporal (`shouldScheduleApplyOnDate`):** Al asignar una tarea maestra o inyectar una rutina, la regla se persiste en el catálogo maestro, pero la tarea **solo se inyecta en la lista del día actual (`todayAssignments`) si la regla de programación aplica efectivamente para la fecha de hoy**.
6. **Detector Inteligente de Duplicados (`DuplicateDetectionModal`):** Si una asignación (individual o por rutina) coincide con una tarea activa del día para ese niño, se ofrece elegir entre:
   - `Omitir duplicado (Recomendado)`: Evita sobrecargar la lista e inflar puntos; guarda la regla de asignación recurrente sin duplicar la tarjeta en la jornada de hoy.
   - `Permitir como tarea adicional (x2)`: Registra la instancia como tarea extra deliberada con `instanceTag: 'instance_2'` y `masterTaskId`.
7. **Expiración Dinámica de Pausas y Omisiones Temporales:** Las pausas temporales (`pause`) se evalúan dinámicamente comparando la fecha actual contra `pausedUntil` (reactivándose solas al vencer el lapso), y las omisiones de "solo por hoy" se registran vinculadas a la fecha activa (`skippedDate`), expirando automáticamente al iniciar el día siguiente.
8. **Preservación de Metadatos y Normalización Secuencial de `orderIndex`:** Toda tarea inyectada o creada preserva su enlace `masterTaskId`. Al eliminar o reordenar tareas en la Ficha Diaria, el sistema normaliza la secuencia de `orderIndex` de forma continua (`1, 2, 3, ...`), evitando colisiones o índices corruptos.
9. **Visibilidad Unificada de Tareas de Rutina en el Catálogo General:** Todas las tareas que integran una rutina también se muestran de forma accesible e independiente en el Catálogo General de Tareas Maestras (`masterTasks`), identificadas con una insignia que indica a qué rutina(s) pertenecen (ej. `[🏷️ Rutina Mañanera]`). Si un tutor crea una nueva tarea al vuelo dentro de una rutina, esta se registra automáticamente en el catálogo maestro, permitiendo su asignación y reutilización individual.

---

## 3. Alternativas Consideradas

| Alternativa | Descripción | Razón de Rechazo |
| :--- | :--- | :--- |
| **Lista plana sin catálogo maestro** | Crear tareas diarias manualmente cada jornada. | Alta fricción diaria para los tutores. |
| **Bloqueo duro de duplicados** | Impedir crear dos tareas con el mismo nombre el mismo día. | Impide hábitos legítimos múltiples (ej. cepillado de dientes mañana y noche). |

---

## 4. Consecuencias, Riesgos y Límites

### Positivas:
- **Eficiencia para Padres:** Asignación en pocos clics de semanas completas de actividades.
- **Prevención de Inflación de Puntos:** No se duplican tareas por descuido.
- **Flexibilidad:** Soporta tanto rutinas estándar como hábitos repetitivos de varias veces al día.

### Riesgos y Mitigaciones:
- *Riesgo:* Pausas u omisiones temporales que quedan activas indefinidamente si se guardan solo como booleanos.
- *Mitigación:* Evaluar `pausedUntil` y `skippedDate` contra `YYYY-MM-DD` actual para expiración automática al cambiar de fecha.
