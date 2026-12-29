# Matriz de Validación y Criterios BDD: 01. Autenticación y Perfiles

> **Módulo:** `01-auth-and-profiles`  
> **Formato:** Gherkin / BDD vinculado a Requerimientos EARS  

---

## 1. Escenarios de Validación BDD

### Escenario: Entrada directa de un niño a su dashboard [REQ-AUTH-001] [REQ-AUTH-002]
```gherkin
Dado que la aplicación se encuentra en la pantalla de "Selector de Perfil"
Y existen registrados los hijos "Mateo" y "Sofía"
Cuando el usuario pulsa sobre la tarjeta de "Mateo"
Entonces el sistema conmuta el rol activo a "child"
Y se establece "Mateo" como el hijo activo
Y se visualiza el "Dashboard Principal del Niño" con el saludo y saldo de Mateo
Y no se solicita ninguna contraseña ni PIN.
```

### Escenario: Acceso exitoso a Modo Padres mediante PIN [REQ-AUTH-003] [REQ-AUTH-004]
```gherkin
Dado que el usuario se encuentra en el "Selector de Perfil"
Y el PIN maestro configurado es "1234"
Cuando el usuario pulsa el botón "Panel de Padres 🔒"
Entonces se despliega el modal "PinGateModal" con el teclado de 4 dígitos
Cuando el usuario pulsa secuencialmente "1", "2", "3", "4"
Entonces el modal se cierra automáticamente
Y el rol activo cambia a "parent"
Y se visualiza el "Dashboard General 360° de Padres".
```

### Escenario: Intento de acceso parental con PIN erróneo [REQ-AUTH-005]
```gherkin
Dado que el modal "PinGateModal" está abierto con PIN maestro "1234"
Cuando el usuario ingresa "9", "9", "9", "9"
Entonces los 4 indicadores parpadean en rojo con animación de sacudida
Y los dígitos ingresados se limpian a "0000"
Y el usuario permanece bloqueado en el modal sin acceder al Modo Padres.
```

### Escenario: Alta de un nuevo hijo en el hogar [REQ-AUTH-006]
```gherkin
Dado que un padre autenticado se encuentra en "Ajustes del Hogar"
Cuando abre "AddChildModal" e ingresa el nombre "Lucas", avatar "🚀", y saldo inicial "50"
Y pulsa "Guardar Hijo"
Entonces "Lucas" aparece en la lista de hijos del hogar
Y se refleja como opción seleccionable en el "Selector de Perfil".
```

### Escenario: Alta de un nuevo tutor en el hogar [REQ-AUTH-007] (`TASK-AUTH-06`)
```gherkin
Dado que un padre autenticado se encuentra en "Ajustes del Hogar"
Cuando abre "AddTutorModal" e ingresa el nombre "Abuela Rosa" con rol "tutor"
Y pulsa "Guardar Tutor"
Entonces "Abuela Rosa" aparece en la lista de tutores del hogar con rol "tutor".
```

### Escenario: Actualización de PIN maestro [REQ-AUTH-008] (`TASK-AUTH-05`)
```gherkin
Dado que un padre autenticado se encuentra en "Ajustes del Hogar"
Cuando ingresa y confirma el nuevo PIN "5678"
Entonces el sistema actualiza "family.masterPinHash" con el hash del nuevo PIN
Y al cerrar sesión parental, el acceso requiere "5678" y rechaza "1234".
```

### Escenario: Bloqueo temporal tras 3 intentos fallidos de PIN [REQ-AUTH-005] (`TASK-AUTH-04`)
```gherkin
Dado que el modal "PinGateModal" está abierto
Cuando el usuario ingresa 3 combinaciones erróneas consecutivas
Entonces el teclado PIN queda bloqueado temporalmente mostrando la cuenta regresiva del cooldown.
```

### Escenario: Onboarding inicial limpio sin datos demo [REQ-AUTH-011]
```gherkin
Dado que un usuario abre la aplicación por primera vez (autenticado con Google o en modo local)
Y no existe un documento familiar configurado
Cuando completa "FamilyOnboarding" con nombre de familia, tutor administrador, PIN de 4 dígitos y opcionalmente un primer hijo
Entonces se crea la familia con "masterTasks", "masterRoutines", "todayAssignments", "rewards", "calendarHistory" y "transactions" vacíos
Y el acceso al Modo Padres queda protegido por el nuevo PIN configurado (sin aceptar "1234").
```

### Escenario: Solo opción de PIN habilitada en PinGateModal [REQ-AUTH-003] [REQ-AUTH-009]
```gherkin
Dado que el usuario abre "PinGateModal" para acceder al Modo Padres
Entonces se muestra únicamente el teclado numérico de 4 dígitos
Y NO se muestra la opción de desbloqueo biométrico / huella.
```

### Escenario: Invitación y unión de segundo padre por correo de Google [REQ-AUTH-012]
```gherkin
Dado que el padre propietario se encuentra en "Ajustes del Hogar"
Cuando crea una invitación en "InviteParentModal" para el correo "mama@gmail.com"
Entonces el sistema genera un código único "invites/{inviteCode}" con estado "pending" y enlace "?invite=<CODE>"
Cuando la madre inicia sesión con Google usando "mama@gmail.com" y acepta el código en "FamilyOnboarding"
Entonces su UID se agrega a "family.memberUids", su perfil se agrega a "tutors", la invitación pasa a "accepted" y "users/{uid}" queda vinculado al "familyId" compartido.
```

### Escenario Negativo: Rechazo de invitación con correo distinto [REQ-AUTH-012]
```gherkin
Dado que existe una invitación pendiente para "mama@gmail.com"
Cuando un usuario autenticado con "otro@gmail.com" intenta aceptar ese código
Entonces el sistema rechaza la unión sin modificar "family.memberUids".
```

### Escenario: Persistencia de segundo hijo y aviso ante fallo de guardado en nube [REQ-AUTH-006] [REQ-AUTH-010]
```gherkin
Dado que un padre autenticado con Google se encuentra en "Ajustes del Hogar" con 1 hijo registrado
Cuando agrega un segundo hijo y existe un snapshot remoto previo en tránsito
Entonces el estado local no se revierte mientras la escritura está pendiente
Y el segundo hijo permanece visible tras completar el guardado y recargar la página
Y si Cloud Firestore rechazara la escritura, se muestra un aviso visible con el código de error.
```
> *Nota de cobertura:* Verificado en vivo en `https://kids-task-app-ten.vercel.app/`; los tests automatizados con emulador de Firestore (`@firebase/rules-unit-testing`) siguen pendientes en `TASK-AUTH-19`.

### Escenario: Selección de avatar SVG Kindred Play y compatibilidad con emojis [REQ-AUTH-006] [REQ-AUTH-007]
```gherkin
Dado que un padre abre "AddChildModal", "AddTutorModal" o "FamilyOnboarding"
Cuando busca o selecciona una ilustración SVG en "IconPicker" (o un emoji existente)
Entonces el sistema guarda la clave corta "svg:<id>" (o el emoji) y la renderiza con "AppIcon" en todas las vistas.
```

### Escenario: Respaldo y recuperación de PIN mediante WebAuthn [REQ-AUTH-009] (Diferido)
> Temporalmente deshabilitado en UI por alcance PIN-only. La lógica interna de `AppContext` se conserva para reactivación futura.

