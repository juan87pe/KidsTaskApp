# Especificación de Requerimientos: 01. Autenticación, Selector de Perfiles y Miembros del Hogar

> **Módulo:** `01-auth-and-profiles`  
> **Sintaxis:** EARS (*Easy Approach to Requirements Syntax*)  

---

## 1. Requerimientos Funcionales en Sintaxis EARS

### [REQ-AUTH-001] Selección de Perfil Familiar
- El sistema deberá presentar una pantalla inicial (`ProfileSelector`) mostrando la lista de avatares de los hijos registrados y un botón de acceso a *"Modo Padres"*.

### [REQ-AUTH-002] Entrada Directa para Niños
- **CUANDO** el usuario pulse sobre la tarjeta/avatar de un hijo en el selector de perfiles, el sistema deberá conmutar el rol a `child`, establecer dicho hijo como `activeChildId` y redirigir inmediatamente a `KidDashboard` sin solicitar contraseña.

### [REQ-AUTH-003] Compuerta de Seguridad PIN para Padres
- **CUANDO** el usuario seleccione *"Modo Padres"* desde el selector de perfil o desde el botón de candado en la vista infantil, el sistema deberá desplegar el teclado numérico virtual de 4 dígitos (`PinGateModal`).

### [REQ-AUTH-004] Validación Exitosa de PIN
- **CUANDO** el usuario introduzca los 4 dígitos cuyo hash con salt coincida con `family.masterPinHash`, el sistema deberá reiniciar el contador de fallos, conmutar el rol a `parent`, cerrar el modal y redirigir al `ParentDashboard`.

### [REQ-AUTH-005] Manejo de PIN Erróneo y Bloqueo Progresivo
- **SI** el usuario introduce una combinación de 4 dígitos que no coincide con `family.masterPinHash`, **ENTONCES** el sistema deberá activar una animación de sacudida (*shake feedback*), limpiar los dígitos ingresados, incrementar el contador persistido de intentos fallidos y aplicar un bloqueo temporal exponencial tras 3 fallos consecutivos (`30s -> 120s -> 300s`).

### [REQ-AUTH-006] Alta de Nuevo Hijo
- **CUANDO** un padre autenticado (`activeRole === 'parent'`) complete el formulario `AddChildModal` con nombre, avatar, tema de color y saldo inicial, el sistema deberá persistir el nuevo registro en `children` (inicializando `totalPointsEarned` y su asiento de apertura en `transactions` si saldo inicial > 0).

### [REQ-AUTH-007] Gestión Multi-Tutor
- **CUANDO** un padre autenticado agregue un nuevo tutor desde `AddTutorModal` con nombre y rol (`'admin' | 'tutor'`), el sistema deberá registrar el nuevo tutor en `tutors`.

### [REQ-AUTH-008] Actualización de PIN Maestro
- **CUANDO** un padre autenticado confirme el cambio de PIN maestro en `HouseholdSettings`, el sistema deberá calcular y persistir el nuevo `family.masterPinHash` y `family.masterPinSalt`, exigiendo el nuevo PIN en el siguiente acceso.

### [REQ-AUTH-009] Respaldo y Recuperación de PIN por WebAuthn
- **CUANDO** el padre pulse *"¿Olvidaste tu PIN?"* en `PinGateModal` y exista una credencial WebAuthn registrada (`family.webAuthnCredentialId`) en un navegador compatible (`navigator.credentials`), el sistema deberá invocar `navigator.credentials.get()` y, tras verificación exitosa, permitir restablecer un nuevo PIN de 4 dígitos y conmutar el rol a `parent`. **SI** el dispositivo no soporta WebAuthn o no hay credencial registrada, el sistema deberá informar la limitación sin conceder acceso automático.
