# Matriz de Validación y Criterios BDD: 03. Biblioteca Familiar y Rutinas

> **Módulo:** `03-master-library-and-routines`  
> **Formato:** Gherkin / BDD vinculado a Requerimientos EARS  

---

## 1. Escenarios de Validación BDD

### Escenario: Creación de tarea maestra con nota explicativa [REQ-LIB-001] [REQ-LIB-002]
```gherkin
Dado que un padre se encuentra en la pestaña "Banco de Tareas"
Cuando abre "TaskMasterModal" e ingresa:
  | Título       | Recoger juguetes del salón             |
  | Puntos       | 15                                      |
  | Aprobación   | Solicitud Niño                          |
  | Nota         | Guardar legos en la caja roja y muñecos |
Y pulsa "Guardar Tarea Maestra"
Entonces la tarea aparece disponible en el catálogo familiar
Y su nota de instrucciones queda registrada para futuras asignaciones.
```

### Escenario: Inyección de rutina con detección preventiva de duplicado [REQ-LIB-003] [REQ-LIB-006] [REQ-LIB-009]
```gherkin
Dado que el niño "Mateo" ya tiene asignada la tarea "Hacer la cama" para el día de hoy
Y el padre pulsa "🚀 Inyectar Rutina Mañanera" (la cual contiene "Hacer la cama" y "Lavarse los dientes")
Cuando el sistema procesa la inserción
Entonces se despliega el modal "DuplicateDetectionModal" alertando: "Hacer la cama ya existe para hoy"
Cuando el padre selecciona "🔘 Omitir duplicado (Recomendado)"
Entonces "Hacer la cama" no se duplica en el día de Mateo
Y "Lavarse los dientes" se agrega correctamente manteniendo la correlación de puntos.
```

### Escenario: Programación temporal semanal en días fijos [REQ-LIB-005]
```gherkin
Dado que el padre selecciona la tarea maestra "Regar las plantas"
Cuando abre el modal de asignación y selecciona "⚪ Semanal / Días Fijos"
Y marca los días "[ M ] Martes" y "[ J ] Jueves" para el hijo "Mateo"
Entonces el sistema guarda la regla de asignación recurrente para Mateo
Y el visor interactivo de la tarea muestra: "Mateo: Semanal (Martes y Jueves)".
```

### Escenario: Visor interactivo y apertura del diálogo contextual de desasignación [REQ-LIB-007] [REQ-LIB-008]
```gherkin
Dado que la tarea "Pasear al perro" está asignada a "Sofía" con programación "Diaria continua"
Cuando el padre pulsa la tarjeta de la tarea en la biblioteca
Entonces se expande la ficha con la información de asignación de Sofía
Cuando el padre pulsa "[ ❌ Desasignar / Pausar ]"
Entonces el sistema abre el modal "UnassignOrPauseModal" mostrando:
  | Opción 1 | 🔘 Solo por el día de hoy |
  | Opción 2 | ⚪ Pausar temporalmente por varios días |
  | Opción 3 | ⚪ Desasignar de futuras asignaciones (Permanente) |
```

### Escenario: Desasignar solo por el día de hoy manteniendo regla activa [REQ-LIB-008]
```gherkin
Dado que "Mateo" tiene asignada la tarea "Hacer la cama" con programación diaria
Y la tarea figura en la lista de hoy de Mateo
Cuando el padre pulsa "[ ❌ Desasignar / Pausar ]" y selecciona "🔘 Solo por el día de hoy"
Y confirma la acción
Entonces la tarea "Hacer la cama" se retira de la lista de hoy de Mateo
Pero Mateo continúa figurando en la biblioteca con su programación diaria activa
Y la plantilla maestra permanece intacta en el catálogo.
```

### Escenario: Pausa temporal de tarea por N días [REQ-LIB-008]
```gherkin
Dado que "Mateo" tiene asignada una tarea diaria
Cuando el padre pulsa "[ ❌ Desasignar / Pausar ]"
Y selecciona "⚪ Pausar temporalmente por varios días" especificando "3 días"
Y confirma la acción
Entonces el visor interactivo muestra el estado pausado indicando la fecha de reactivación
Y la tarea no se genera durante el período de pausa
Y la plantilla maestra permanece intacta.
```

### Escenario: Desasignación permanente de futuras asignaciones sin borrar plantilla [REQ-LIB-008]
```gherkin
Dado que la tarea "Pasear al perro" está asignada a "Sofía"
Cuando el padre pulsa "[ ❌ Desasignar / Pausar ]"
Y selecciona "⚪ Desasignar de futuras asignaciones (Permanente)"
Y confirma la acción
Entonces Sofía deja de tener la tarea programada en la biblioteca
Y la plantilla "Pasear al perro" permanece intacta en el catálogo familiar para futuros usos.
```

### Escenario: Visualización y disponibilidad de tareas de rutinas en el catálogo general [REQ-LIB-010]
```gherkin
Dado que existe la rutina "Rutina Mañanera" que contiene las tareas "Hacer la cama" y "Lavarse los dientes"
Cuando el padre navega a la pestaña "Banco de Tareas" del catálogo general
Entonces ambas tareas ("Hacer la cama" y "Lavarse los dientes") se muestran en la lista de tareas maestras
Y cada una muestra una insignia visible indicando "[🏷️ Rutina Mañanera]"
Y el padre puede pulsar "[ 🚀 Asignar Tarea ]" sobre cualquiera de ellas de forma individual e independiente de la rutina.
```

### Escenario: Asignación de tarea para fecha futura no se inyecta en el día actual [REQ-LIB-005]
```gherkin
Dado que el padre abre "AssignMasterTaskModal" para la tarea "Regar las plantas"
Y selecciona la modalidad "⚪ Fecha Específica" con una fecha futura
Y confirma la asignación para Mateo
Entonces la regla queda registrada en el visor de la biblioteca con sus metadatos
Pero la tarea "Regar las plantas" no se añade a la lista de hoy "todayAssignments" de Mateo.
```

### Escenario: Detección preventiva de duplicado en asignación de tarea maestra individual [REQ-LIB-006]
```gherkin
Dado que Mateo ya tiene asignada la tarea "Hacer la cama" en su lista de hoy
Cuando el padre intenta asignar "Hacer la cama" para hoy desde la biblioteca
Entonces el sistema despliega el modal "DuplicateDetectionModal" alertando la duplicidad
Cuando el padre selecciona "🔘 Omitir duplicado (Recomendado)"
Entonces no se crea una segunda tarjeta idéntica en la jornada de hoy.
```

### Escenario: Programación Lunes a Viernes y diálogo contextual de pausa [REQ-LIB-005] [REQ-LIB-008] (`TASK-LIB-05`)
```gherkin
Dado que el padre selecciona la tarea maestra "Hacer mochila escolar"
Cuando abre "AssignMasterTaskModal" y selecciona la modalidad "Lunes a Viernes (weekdays)" para Mateo
Entonces el sistema guarda "scheduleType: weekdays" en la biblioteca
Y al abrir "UnassignOrPauseModal" para esa asignación se muestran las opciones contextuales de hoy, pausa temporal y desasignación permanente.
```

### Escenario: Expiración dinámica de pausa temporal [REQ-LIB-008]
```gherkin
Dado que una tarea fue pausada hasta una fecha ya vencida respecto a hoy
Cuando el sistema evalúa la vigencia de asignación o se carga el visor de la biblioteca
Entonces la tarea no figura como pausada
Y queda habilitada para su ejecución automática en el día correspondiente.
```

### Escenario: Edición de tarea maestra existente desde la Biblioteca Familiar [REQ-LIB-002]
```gherkin
Dado que un padre se encuentra en la pestaña "Banco de Tareas" de la Biblioteca Familiar
Cuando pulsa el botón de edición sobre una tarea maestra existente
Entonces se abre "TaskMasterModal" en modo edición ("✏️ Editar Tarea Maestra") precargado con los valores vigentes de la tarea
Cuando el padre modifica el título y los puntos y pulsa "Guardar Tarea Maestra"
Entonces la tarea maestra se actualiza en el catálogo familiar sin duplicarse.
```

### Escenario: Selección de tarea maestra con buscador al asignar desde Día a Día [REQ-LIB-005]
```gherkin
Dado que el padre se encuentra en la vista "Día a Día" de un hijo
Cuando pulsa "Asignar Tarea Maestra"
Entonces se abre "AssignMasterTaskModal" con buscador de texto y lista de todas las tareas maestras
Cuando busca "Regar" y selecciona "Regar las plantas" para el día actual
Entonces se asigna "Regar las plantas" y no "Hacer la cama".
```

### Escenario: Programación temporal al inyectar rutina desde Día a Día [REQ-LIB-009]
```gherkin
Dado que el padre abre "Inyectar Rutina" desde "Día a Día"
Entonces visualiza las modalidades de programación temporal (Hoy, Diaria, Lunes a Viernes, Semanal/Días fijos, Fecha específica y Rango)
Cuando selecciona "Rutina Mañanera" con modalidad "Lunes a Viernes" o "Semanal" (ej. Lunes y Miércoles) y confirma
Entonces las reglas de programación se guardan en las tareas maestras de la rutina
Y solo se inyectan a hoy si la modalidad elegida aplica a la fecha actual.
```

### Escenario: Edición de plantilla de rutina existente desde la Biblioteca Familiar [REQ-LIB-003] [REQ-LIB-004]
```gherkin
Dado que un padre se encuentra en la pestaña "Plantillas de Rutinas" de la Biblioteca Familiar
Cuando pulsa el botón de edición sobre una rutina existente
Entonces se abre "RoutineMasterModal" en modo edición ("✏️ Editar Rutina") precargado con el título, icono, descripción y pasos actuales
Cuando el padre modifica el título, reordena pasos o añade una tarea y pulsa "Guardar Rutina"
Entonces la rutina se actualiza en sitio sin duplicarse y con su secuencia recalculada correlativamente (1, 2, 3, ...).
```

### Escenario: Selector IconPicker con categorías, búsqueda sin tildes, variantes y Recientes [REQ-LIB-002] [REQ-LIB-003]
```gherkin
Dado que un padre abre "TaskMasterModal" o "RoutineMasterModal"
Cuando busca "cepillo" o "leon" sin tildes en "IconPicker", elige una variante de diseño y vuelve a abrir la pestaña "Recientes"
Entonces se guarda la clave corta "svg:<id>", aparece en "Recientes" y se renderiza en las tarjetas mediante "AppIcon".
```

