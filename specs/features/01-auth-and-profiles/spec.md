# Especificación de Requerimientos: 01. Autenticación, Selector de Perfiles y Miembros del Hogar

> **Módulo:** `01-auth-and-profiles`  
> **Sintaxis:** EARS (*Easy Approach to Requirements Syntax*)  
> **Versión:** 2.0.0 (Google Auth + Firestore Sync + Onboarding Limpio + PIN-only)

---

## 1. Requerimientos Funcionales en Sintaxis EARS

### [REQ-AUTH-001] Selección de Perfil Familiar
- El sistema deberá presentar una pantalla inicial (`ProfileSelector`) mostrando la lista de avatares de los hijos registrados (o un estado vacío claro que invite a los padres a agregar hijos) y un botón de acceso a *"Modo Padres"*.

### [REQ-AUTH-002] Entrada Directa para Niños
- **CUANDO** el usuario pulse sobre la tarjeta/avatar de un hijo en el selector de perfiles, el sistema deberá conmutar el rol a `child`, establecer dicho hijo como `activeChildId` y redirigir inmediatamente a `KidDashboard` sin solicitar contraseña.

### [REQ-AUTH-003] Compuerta de Seguridad PIN para Padres (Solo PIN Habilitado)
- **CUANDO** el usuario seleccione *"Modo Padres"* desde el selector de perfil o desde el botón de candado en la vista infantil, el sistema deberá desplegar el teclado numérico virtual de 4 dígitos (`PinGateModal`). En la fase actual, **únicamente la validación por PIN** deberá estar habilitada en la interfaz parental.

### [REQ-AUTH-004] Validación Exitosa de PIN
- **CUANDO** el usuario introduzca los 4 dígitos cuyo hash con salt coincida con `family.masterPinHash`, el sistema deberá reiniciar el contador de fallos, conmutar el rol a `parent`, cerrar el modal y redirigir al `ParentDashboard`.

### [REQ-AUTH-005] Manejo de PIN Erróneo y Bloqueo Progresivo
- **SI** el usuario introduce una combinación de 4 dígitos que no coincide con `family.masterPinHash`, **ENTONCES** el sistema deberá activar una animación de sacudida (*shake feedback*), limpiar los dígitos ingresados, incrementar el contador persistido de intentos fallidos y aplicar un bloqueo temporal exponencial tras 3 fallos consecutivos (`30s -> 120s -> 300s`).

### [REQ-AUTH-006] Alta de Nuevo Hijo
- **CUANDO** un padre autenticado (`activeRole === 'parent'`) complete el formulario `AddChildModal` con nombre, avatar (seleccionado mediante `IconPicker` en ámbito `avatar_child` guardando clave corta `svg:<id>` o emoji retrocompatible), tema de color y saldo inicial (admitiendo `0`), el sistema deberá persistir el nuevo registro en `children`, preservando el color seleccionado (`bgColor`, `borderColor`) y generando asiento de apertura en `transactions` únicamente si el saldo inicial es mayor que `0`.

### [REQ-AUTH-007] Gestión Multi-Tutor
- **CUANDO** un padre autenticado agregue un nuevo tutor desde `AddTutorModal` con nombre, avatar (`IconPicker` en ámbito `avatar_tutor` con clave corta `svg:<id>` o emoji) y rol (`'admin' | 'tutor'`), el sistema deberá registrar el nuevo tutor en `tutors`.

### [REQ-AUTH-008] Actualización de PIN Maestro y Nombre de Familia
- **CUANDO** un padre autenticado confirme el cambio de PIN maestro o nombre del hogar en `HouseholdSettings`, el sistema deberá calcular y persistir el nuevo `family.masterPinHash`, `family.masterPinSalt` y `family.name`, exigiendo el nuevo PIN en el siguiente acceso.

### [REQ-AUTH-009] Respaldo Biométrico WebAuthn (Diferido)
- La recuperación y registro biométrico WebAuthn permanecen **deshabilitados en la UI** mientras solo se habilite el acceso por PIN para los padres. Se reactivarán en una iteración posterior sin afectar la arquitectura de hash del PIN.

### [REQ-AUTH-010] Autenticación Multidispositivo con Cuenta de Google (Firebase Auth)
- **CUANDO** la aplicación esté configurada con Firebase (`VITE_FIREBASE_*`), el sistema deberá presentar una pantalla de inicio de sesión (`AuthScreen`) con el botón *"Continuar con Google"* mediante Firebase Auth (`GoogleAuthProvider`). **CUANDO** el usuario inicie sesión, el sistema deberá vincular su `uid` en `users/{uid}` y sincronizar en tiempo real el documento familiar `families/{familyId}` mediante Cloud Firestore (`onSnapshot`).
- **MIENTRAS** existan cambios locales pendientes de confirmación en Cloud Firestore, el sistema no deberá sobrescribir el estado local con *snapshots* remotos anteriores ni cancelar el guardado pendiente.
- **SI** Cloud Firestore rechaza una escritura, **ENTONCES** el sistema deberá mostrar un aviso visible con el código de error devuelto sin silenciarlo.

### [REQ-AUTH-011] Onboarding Inicial Limpio (Sin Datos de Prueba)
- **CUANDO** una cuenta autenticada o sesión local nueva no posea una familia registrada, el sistema deberá iniciar el asistente `FamilyOnboarding` para configurar: nombre del hogar, nombre del padre/madre administrador, PIN maestro de 4 dígitos (con confirmación), regla de puntos y, opcionalmente, el primer hijo. Al completarse, **las tareas maestras (`masterTasks`), rutinas/plantillas (`masterRoutines`), asignaciones del día (`todayAssignments`), premios (`rewards`), historial (`calendarHistory`) y transacciones (`transactions`) deberán iniciar vacíos**.
- **SI** el usuario todavía no configura variables de Firebase en su entorno local, el sistema deberá permitir continuar en **Modo Local en este dispositivo** mediante el mismo onboarding limpio (sin cargar datos demo).

### [REQ-AUTH-012] Invitación y Unión de Segundo Padre/Tutor por Correo de Google
- **CUANDO** el padre propietario (`family.ownerUid`) cree una invitación desde *Ajustes del Hogar* (`InviteParentModal`) indicando el correo de Google del segundo padre/tutor y su rol (`'admin' | 'tutor'`), el sistema deberá generar un código único (`invites/{inviteCode}`) con estado `'pending'`, un enlace compartible (`?invite=<CODE>`) y la opción de revocar invitaciones pendientes.
- **CUANDO** un segundo usuario autenticado con Google cuyo correo coincida exactamente con `invitedEmail` abra el enlace de invitación o ingrese el código en `FamilyOnboarding` (*"Unirme a una familia existente"*), el sistema deberá ejecutar una operación atómica (`writeBatch`) que: (1) agregue su `uid` a `family.memberUids` y su perfil a `tutors`, (2) marque la invitación como `'accepted'`, y (3) vincule `users/{uid}` al `familyId` compartido para sincronizar el hogar en tiempo real entre ambos dispositivos.
- **SI** el correo autenticado no coincide con `invitedEmail` o la invitación está revocada/expirada/ya aceptada, **ENTONCES** el sistema deberá rechazar la unión con un mensaje claro sin modificar la familia.
